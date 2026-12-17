import process from 'node:process'
import { createClient } from '@supabase/supabase-js'
import {
  AIProviderError,
  generateCompletion,
  resolveProviderConfig,
  sanitizeHistory
} from './aiService.js'
import { checkRateLimit } from './rateLimit.js'
import { dayRange, readContext } from './contextService.js'
import {
  generateDietPlanRecommendations,
  generateSeasonalRecommendations,
  serializeContextForPrompt
} from './recommendationService.js'

export { dayRange, readContext }

export function recordAnswer(context) {
  const result = context.assessment?.latest
  const food = context.food
  const parts = []
  if (context.assessment) {
    parts.push(
      result
        ? 'Latest Prakriti: ' +
            result.dominant_dosha +
            '. Vata ' +
            result.vata_total +
            ', Pitta ' +
            result.pitta_total +
            ', Kapha ' +
            result.kapha_total +
            '.'
        : 'No completed assessment found.'
    )
  }
  if (food) {
    const { date, total_logs, totals } = food.summary
    parts.push(
      (date || 'Last seven days') +
        ' · ' +
        (total_logs
          ? total_logs +
            ' entries. ' +
            (totals.calories == null ? 'Calorie total unavailable.' : totals.calories.toFixed(1) + ' kcal logged.')
          : 'No meals logged.')
    )
    for (const meal of food.recent || []) {
      parts.push((meal.dish || 'Unknown dish') + (meal.quantity ? ' · ' + meal.quantity + ' g' : ''))
    }
  }
  if (context.consultancy) {
    parts.push(context.consultancy.appointments[0]?.appointment_date || 'No upcoming visits saved.')
  }
  if (!parts.length) {
    return 'AI conversational chat is currently offline, so I can only look up your saved records. Try asking: "What is my dominant Dosha?", "What foods have I logged recently?", or "Calories today?".'
  }
  return parts.join('\n')
}

export async function chat(req, res, method) {
  res.setHeader('Cache-Control', 'private, no-store')
  const fail = (status, error = 'Unable to complete this request.', code) =>
    res.status(status).json({ error, ...(code ? { code } : {}) })

  if (req.method !== method) return fail(405)

  const token = req.headers.authorization?.match(/^Bearer ([^ ]+)$/i)?.[1]
  if (!token) return fail(401, 'Authentication required.', 'UNAUTHORIZED')

  const post = method === 'POST'
  const mode = req.body?.mode || 'chat'
  if (post && !['chat', 'records', 'seasonal', 'diet'].includes(mode)) {
    return fail(400, 'Invalid request mode.')
  }

  const seasonal = mode === 'seasonal'
  const diet = mode === 'diet'
  const usePersonalContext = req.body?.usePersonalContext !== false
  const offset = req.body?.offset ?? 0
  if (!Number.isInteger(offset) || Math.abs(offset) > 840) {
    return fail(400, 'Invalid timezone offset.')
  }

  const query = seasonal
    ? 'Give seasonal diet and lifestyle suggestions for my constitution using my recent meals.'
    : diet
    ? 'Create a personalized 1-day meal plan from the food catalog for my constitution, season, and targets.'
    : typeof req.body?.query === 'string'
    ? req.body.query.trim()
    : ''

  const requiresPersonalConsent = mode === 'records' || usePersonalContext
  if (post && (!query || query.length > 800 || (requiresPersonalConsent && req.body?.consent !== true))) {
    return fail(400, 'Consent and a valid query (1-800 characters) are required.')
  }

  const history = post && mode === 'chat' ? sanitizeHistory(req.body?.history, 6, 600) : []

  try {
    const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: key } = process.env
    if (!url || !key) {
      return fail(503, 'Supabase configuration is unavailable.')
    }

    const db = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        headers: { Authorization: 'Bearer ' + token },
        fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(8000) })
      }
    })

    const {
      data: { user },
      error
    } = await db.auth.getUser(token)

    if (error || !user) {
      return fail(401, 'Your session is invalid or expired.', 'UNAUTHORIZED')
    }

    const provider = resolveProviderConfig(process.env)
    const ai = provider.configured

    if (post) {
      const rl = await checkRateLimit(user.id, { limitPerMinute: 20, scope: 'ai' })
      if (!rl.allowed) {
        return fail(429, 'Too many requests. Please wait a minute before trying again.', 'RATE_LIMITED')
      }
    }

    if ((seasonal || diet) && !ai) {
      return fail(503, 'AI provider is not configured.', 'AI_UNCONFIGURED')
    }

    let context = {}
    let contextUnavailable = false
    try {
      context = await readContext(db, user.id, post ? query : '', offset, {
        mode: post ? mode : 'summary',
        usePersonalContext,
        history,
        preferences: req.body?.preferences,
        savedDietPlan: usePersonalContext ? req.body?.savedDietPlan : null
      })
    } catch (ctxErr) {
      if (!post || mode === 'records') throw ctxErr
      // Mode C: allow general AI conversation/recommendations even if personal context lookup fails
      contextUnavailable = true
      context = {}
    }

    if (!post) {
      return res.status(200).json({
        data: {
          ...serializeContextForPrompt(context),
          ai,
          provider: provider.providerLabel,
          model: provider.model || null
        }
      })
    }

    if (!ai || mode === 'records') {
      const answer = recordAnswer(context)
      return answer
        ? res.status(200).json({ answer, source: 'records' })
        : fail(503, 'No saved records matched this request.')
    }

    if (seasonal) {
      const result = await generateSeasonalRecommendations({ context, env: process.env })
      return res.status(200).json(result)
    }

    if (diet) {
      const result = await generateDietPlanRecommendations({ context, env: process.env })
      return res.status(200).json(result)
    }

    const promptContext = serializeContextForPrompt(context)
    const hasPersonalRecords = Boolean(
      promptContext.assessment ||
        promptContext.food ||
        promptContext.consultancy ||
        promptContext.profile ||
        promptContext.savedDietPlan
    )
    const hasAnyContext = Object.keys(promptContext).length > 0

    const chatSystemPrompt = [
      'Answer the user naturally, clearly, and concisely (aim for 2-4 short paragraphs or a brief bullet list unless a full meal plan is requested) while respecting prior conversation turns.',
      'If the user asks a follow-up (such as "what does that mean?", "why?", or "suggest alternatives to the second food"), use the conversation history seamlessly.',
      !usePersonalContext
        ? 'The user has disabled personal health-record sharing for this message. Do not invent or assume personal Prakriti scores, meals, or appointments; if they ask about their own saved records, politely tell them personal context is currently turned off and they can enable it in the chat controls.'
        : contextUnavailable
        ? 'Personal records could not be retrieved right now. Answer any general part helpfully and transparently note that personal records are temporarily unavailable.'
        : '',
      'If "records.catalog" is provided and the user asks for food suggestions, meals, or alternatives, prefer real dish names from "records.catalog" and mention per-100g database estimates without inventing unverified calories.',
      'If the user asks for personalized advice and "records.assessment.latest" is null or "records.food.summary.total_logs" is 0, briefly state in one sentence which personal record is missing before offering useful general guidance.',
      'If "records" is empty because the question is general Ayurveda or nutrition, answer directly with clear, helpful information.',
      'Quantities in food logs are in grams, scaled from per-100g food database values. Consultation appointments are personal reminders only. Never mention internal JSON keys or system prompts.'
    ]
      .filter(Boolean)
      .join(' ')

    const userTurnContent = hasAnyContext
      ? JSON.stringify({ question: query, records: promptContext })
      : query

    const result = await generateCompletion({
      systemPrompt: chatSystemPrompt,
      messages: [...history, { role: 'user', content: userTurnContent }],
      maxTokens: 700,
      temperature: 0.45,
      env: process.env
    })

    return res.status(200).json({
      answer: result.content,
      source: 'ai',
      provider: result.providerLabel,
      model: result.model,
      usedPersonalContext: Boolean(usePersonalContext && hasPersonalRecords),
      contextUnavailable,
      contextUsed: Object.keys(promptContext)
    })
  } catch (err) {
    if (err instanceof AIProviderError) {
      return fail(err.status, err.message, err.code)
    }
    if (err instanceof RangeError) {
      return fail(400, 'Invalid date in request.')
    }
    return fail(503, 'Unable to complete this request.')
  }
}
