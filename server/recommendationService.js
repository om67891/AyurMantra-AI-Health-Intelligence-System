import { seasonalLabels } from '../src/utils/seasonUtils.js'
import { aggregateNutrition, DAILY_TARGETS, scaleFoodNutrition } from '../src/utils/foodNutrition.js'
import { AIProviderError, extractJsonObject, generateCompletion } from './aiService.js'

export function serializeContextForPrompt(context) {
  if (!context || typeof context !== 'object') return {}
  const clean = {}
  for (const [k, v] of Object.entries(context)) {
    if (k.startsWith('_')) continue
    clean[k] = v
  }
  return clean
}

export async function generateSeasonalRecommendations({ context, env }) {
  const promptContext = serializeContextForPrompt(context)
  const catalogById = context._catalogById || new Map()

  const systemPrompt = [
    'Generate personalized Ayurvedic seasonal wellness guidance in JSON.',
    'Return ONLY a JSON object with these exact keys:',
    '- "diet": 2-3 specific sentences on dietary approach for the current season and user constitution/nutrition.',
    '- "foods": 2-3 specific sentences naming suitable dishes (preferring items from the supplied catalog where appropriate) and tastes/foods to moderate.',
    '- "lifestyle": 2-3 specific sentences on daily routine (Dinacharya), movement, hydration, and rest for this season.',
    '- "precautions": 2-3 specific sentences on seasonal precautions, avoiding generic filler.',
    '- "why": 2-3 sentences explaining how these choices connect the current Ayurvedic season, the user\'s Prakriti/dosha scores (or general seasonal balance if assessment is missing), and recent intake/preferences.',
    '- "recommendedFoodIds": array of up to 5 dish IDs copied verbatim from records.catalog that suit this season and profile.',
    'Do not invent food IDs, nutrient values, or user dietary restrictions not present in the records. State missing assessment or empty food history transparently in "why" when applicable.'
  ].join('\n')

  const result = await generateCompletion({
    systemPrompt,
    messages: [
      {
        role: 'user',
        content: JSON.stringify({
          task: 'personalized_seasonal_recommendations',
          records: promptContext
        })
      }
    ],
    jsonMode: true,
    maxTokens: 1400,
    temperature: 0.4,
    env
  })

  const parsed = extractJsonObject(result.content)
  const recommendations = {}
  for (const key of Object.keys(seasonalLabels)) {
    if (typeof parsed[key] !== 'string' || !parsed[key].trim()) {
      throw new AIProviderError(502, 'AI_INCOMPLETE_SEASONAL', `Missing seasonal field: ${key}`)
    }
    recommendations[key] = parsed[key].trim()
  }

  const recommendedFoods = Array.isArray(parsed.recommendedFoodIds)
    ? parsed.recommendedFoodIds
        .map((id) => catalogById.get(String(id)))
        .filter(Boolean)
        .slice(0, 5)
        .map((food) => ({
          id: food.id,
          dishName: food.dishName,
          calories: food.calories
        }))
    : []

  return {
    recommendations,
    recommendedFoods,
    meta: {
      season: context.season,
      seasonLabel: context.seasonLabel,
      provider: result.providerLabel,
      model: result.model,
      generatedAt: new Date().toISOString()
    }
  }
}

export async function generateDietPlanRecommendations({ context, env }) {
  const catalogById = context._catalogById || new Map()
  if (catalogById.size === 0) {
    throw new AIProviderError(503, 'CATALOG_UNAVAILABLE', 'Food database catalog is unavailable.')
  }

  const promptContext = serializeContextForPrompt(context)

  const systemPrompt = [
    'Create a practical 1-day Ayurvedic-informed meal plan using ONLY foods from the supplied "catalog" array.',
    'Return ONLY a JSON object with this structure:',
    '{',
    '  "morning": [{ "foodId": "<exact id from catalog>", "grams": <number 50..350>, "reason": "<short reason>" }],',
    '  "afternoon": [{ "foodId": "<exact id from catalog>", "grams": <number 50..350>, "reason": "<short reason>" }],',
    '  "evening": [{ "foodId": "<exact id from catalog>", "grams": <number 50..350>, "reason": "<short reason>" }],',
    '  "summary": "<2-3 sentences explaining the overall plan based on Prakriti, season, recent meals, and preferences>",',
    '  "ayurvedicNotes": "<1-2 sentences of traditional Ayurvedic meal-timing and balancing context>",',
    '  "limitations": "<1-2 sentences noting any missing Prakriti assessment, dietary preference constraints, or why totals may differ from the 2200 kcal general reference>"',
    '}',
    'Rules:',
    '- Pick 1 to 2 distinct dishes per slot (morning, afternoon, evening).',
    '- Every foodId MUST exist verbatim in records.catalog.',
    '- Respect records.preferences (dietaryPreference, allergies, goal) if present.',
    '- Do NOT invent calorie or nutrient values; the server will calculate exact nutrition deterministically from database values and grams.',
    '- Note that catalog dosha_effect fields are not populated, so base Ayurvedic suitability on traditional properties of the dish and user Prakriti/season.'
  ].join('\n')

  const result = await generateCompletion({
    systemPrompt,
    messages: [
      {
        role: 'user',
        content: JSON.stringify({
          task: 'personalized_diet_plan',
          records: promptContext,
          dailyReferenceTargets: DAILY_TARGETS
        })
      }
    ],
    jsonMode: true,
    maxTokens: 1000,
    temperature: 0.35,
    env
  })

  const parsed = extractJsonObject(result.content)
  const slots = ['morning', 'afternoon', 'evening']
  const plan = { morning: [], afternoon: [], evening: [] }
  const slotReasons = { morning: [], afternoon: [], evening: [] }
  const allItems = []

  for (const slot of slots) {
    const rawItems = Array.isArray(parsed[slot]) ? parsed[slot] : []
    const seenIds = new Set()
    for (const entry of rawItems.slice(0, 3)) {
      const foodId = entry?.foodId != null ? String(entry.foodId) : ''
      const food = foodId ? catalogById.get(foodId) : null
      if (!food || seenIds.has(String(food.id))) continue
      seenIds.add(String(food.id))

      const rawGrams = Number(entry?.grams)
      const grams = Number.isFinite(rawGrams)
        ? Math.min(500, Math.max(25, Math.round(rawGrams)))
        : 150

      const scaled = scaleFoodNutrition(food, grams)
      const reason = typeof entry?.reason === 'string' ? entry.reason.trim().slice(0, 220) : ''
      const planItem = {
        food,
        ...scaled,
        aiReason: reason
      }
      plan[slot].push(planItem)
      if (reason) slotReasons[slot].push(`${food.dishName}: ${reason}`)
      allItems.push(planItem)
    }
  }

  if (allItems.length < 2) {
    throw new AIProviderError(502, 'AI_INVALID_DIET_PLAN', 'AI did not return enough valid catalog dishes.')
  }

  const nutritionTotals = aggregateNutrition(allItems)
  const missingPrakritiNote = !context.assessment
    ? 'Generated as a general meal plan without personal Prakriti or meal-history records.'
    : !context.assessment?.latest
    ? 'No completed Prakriti assessment was found, so this plan adapts primarily to the current season, preferences, and general nutrition targets.'
    : ''

  const allergyNote = context.preferences?.allergies
    ? `Dishes matching "${context.preferences.allergies}" by name were excluded, but the database lacks full ingredient lists and cross-contamination data—verify ingredients before eating.`
    : ''

  const aiLimitations = typeof parsed.limitations === 'string' ? parsed.limitations.trim() : ''
  const targetGapNote =
    nutritionTotals.calories != null && nutritionTotals.calories < DAILY_TARGETS.calories * 0.65
      ? `The suggested three-slot dishes provide ${nutritionTotals.calories.toFixed(0)} kcal (calculated from per-100g catalog estimates), below the ${DAILY_TARGETS.calories} kcal general reference; add snacks or adjust portions in grams as needed.`
      : ''

  const combinedLimitations = [aiLimitations, missingPrakritiNote, allergyNote, targetGapNote]
    .filter(Boolean)
    .join(' ')

  return {
    plan,
    slotReasons,
    summary: typeof parsed.summary === 'string' ? parsed.summary.trim() : '',
    ayurvedicNotes: typeof parsed.ayurvedicNotes === 'string' ? parsed.ayurvedicNotes.trim() : '',
    limitations: combinedLimitations,
    nutritionTotals,
    targets: DAILY_TARGETS,
    meta: {
      season: context.season,
      seasonLabel: context.seasonLabel,
      provider: result.providerLabel,
      model: result.model,
      generatedAt: new Date().toISOString()
    }
  }
}
