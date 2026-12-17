import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FiRefreshCw, FiRotateCcw, FiSend, FiShield } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useUser } from '../context/UserContext'
import { useDiet } from '../context/DietContext'
import { supabase } from '../lib/supabase'

const CHATBOT_CONTEXT_ENDPOINT = '/api/chatbot/context/me'
const CHATBOT_QUERY_ENDPOINT = '/api/chatbot/query'
const MAX_HISTORY_TURNS = 8

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  isWelcome: true,
  usedPersonalContext: false,
  content:
    'Hello! Ask me general Ayurvedic or nutrition questions anytime, or enable personal context below to ask about your Prakriti, food logs, and personalized recommendations.'
}

const Chatbot = () => {
  const { isAuthenticated, loading, session } = useAuth()
  const { preferences } = useUser()
  const { dietPlan } = useDiet()
  const [context, setContext] = useState(null)
  const [contextLoading, setContextLoading] = useState(false)
  const [contextNote, setContextNote] = useState('')
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [usePersonalContext, setUsePersonalContext] = useState(false)
  const chatEndRef = useRef(null)

  const accessToken = useMemo(() => session?.access_token || null, [session])

  const getAccessToken = useCallback(async () => {
    if (accessToken) {
      return accessToken
    }

    const { data } = await supabase.auth.getSession()
    return data?.session?.access_token || null
  }, [accessToken])

  const fetchChatbotContext = useCallback(async () => {
    setContextLoading(true)
    setContextNote('')

    try {
      const token = await getAccessToken()
      if (!token) {
        throw new Error('No authenticated Supabase session found.')
      }

      const response = await fetch(CHATBOT_CONTEXT_ENDPOINT, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.status === 401) {
        setContext(null)
        setContextNote('Your session has expired. Please sign in again.')
        return
      }
      const body = await response.json()
      if (!response.ok || !body.data) {
        throw new Error(body.error || 'Failed to fetch context snapshot')
      }

      setContext(body.data)
    } catch {
      setContext(null)
      setContextNote('Context snapshot unavailable right now. General AI chat still works normally.')
    } finally {
      setContextLoading(false)
    }
  }, [getAccessToken])

  const scrollToBottom = () => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }

  useEffect(() => {
    if (!loading && isAuthenticated) {
      fetchChatbotContext()
    }
  }, [loading, isAuthenticated, fetchChatbotContext])

  useEffect(() => {
    if (messages.length > 1) scrollToBottom()
  }, [messages])

  const buildHistoryPayload = (currentMessages, pendingQuery, personalEnabled) => {
    const conversational = currentMessages.filter(
      (m) =>
        !m.isWelcome &&
        (m.role === 'user' || m.role === 'assistant') &&
        (personalEnabled || !m.usedPersonalContext)
    )
    const trimmed =
      conversational.at(-1)?.role === 'user' && conversational.at(-1).content === pendingQuery
        ? conversational.slice(0, -1)
        : conversational

    return trimmed.slice(-MAX_HISTORY_TURNS).map((m) => ({
      role: m.role,
      content: m.content.slice(0, 1200)
    }))
  }

  const aiKnownOffline = context !== null && context.ai === false

  const sendQuery = async () => {
    const query = draft.trim()
    if (!query || status !== 'idle') {
      return
    }
    if (aiKnownOffline && !usePersonalContext) {
      return
    }

    const history = buildHistoryPayload(messages, query, usePersonalContext)

    setDraft('')
    setError('')
    setMessages((prev) => [
      ...(prev.at(-1)?.role === 'user' && prev.at(-1).content === query ? prev.slice(0, -1) : prev),
      { id: `user-${Date.now()}`, role: 'user', content: query, usedPersonalContext: usePersonalContext }
    ])
    setStatus('loading')

    try {
      const token = await getAccessToken()
      if (!token) {
        throw new Error('No authenticated Supabase session found.')
      }

      const mode = aiKnownOffline ? 'records' : 'chat'
      const response = await fetch(CHATBOT_QUERY_ENDPOINT, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query,
          consent: usePersonalContext,
          usePersonalContext,
          mode,
          offset: new Date().getTimezoneOffset(),
          history,
          ...(usePersonalContext
            ? {
                preferences: {
                  dietaryPreference: preferences?.dietaryPreference || 'any',
                  allergies: preferences?.allergies || '',
                  goal: preferences?.goal || 'balance'
                },
                savedDietPlan: dietPlan
              }
            : {})
        })
      })

      if (response.status === 401) {
        setError('Your session expired. Sign in again to continue.')
        setContext(null)
        setDraft(query)
        return
      }
      if (response.status === 429) {
        setError('Please wait a minute before sending another question.')
        setDraft(query)
        return
      }
      const body = await response.json().catch(() => ({}))
      if (!response.ok || !body.answer) {
        throw new Error(body.error || 'Unable to generate a response.')
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: body.answer,
          source: body.source,
          provider: body.provider,
          usedPersonalContext: Boolean(body.usedPersonalContext),
          contextUnavailable: Boolean(body.contextUnavailable),
          contextUsed: body.contextUsed || []
        }
      ])
    } catch (err) {
      setDraft(query)
      setError(err?.message || 'Couldn’t get a reply. Please try again.')
    } finally {
      setStatus('idle')
    }
  }

  const resetConversation = () => {
    setMessages([WELCOME_MESSAGE])
    setError('')
    setDraft('')
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendQuery()
    }
  }

  const hasHiddenPersonalHistory =
    !usePersonalContext && messages.some((m) => !m.isWelcome && m.usedPersonalContext)

  const suggestedPrompts = aiKnownOffline
    ? ['What is my dominant Dosha?', 'What foods have I logged recently?', 'Calories today?']
    : usePersonalContext
    ? [
        'What is my dominant Dosha?',
        'Suggest a breakfast considering my Prakriti',
        'What foods have I logged recently?',
        'Why are seasonal foods important right now?'
      ]
    : [
        'What is Ayurveda?',
        'Explain Vata, Pitta and Kapha',
        'What are some general winter wellness tips?',
        'Suggest some balanced breakfast ideas'
      ]

  const canSend =
    status !== 'loading' && Boolean(draft.trim()) && (!aiKnownOffline || usePersonalContext)

  return (
    <div className="space-y-6">
      <div className="assistant-title">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="eyebrow mb-1">Conversational Wellness Guide</p>
            <h1 className="text-2xl font-semibold text-gray-900">AyurMantra Assistant</h1>
            <p className="mt-1 text-sm text-gray-600">
              {aiKnownOffline
                ? 'Record lookup only · AI generation is offline.'
                : usePersonalContext
                ? `Personalized mode · Sharing relevant records on request${context?.provider ? ` (${context.provider})` : ''}.`
                : `General AI mode · Works without personal records${context?.provider ? ` (${context.provider})` : ''}.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={status === 'loading' || messages.length <= 1}
              onClick={resetConversation}
              className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <FiRotateCcw size={15} />
              New chat
            </button>
            <button
              type="button"
              disabled={contextLoading}
              onClick={fetchChatbotContext}
              className="inline-flex items-center gap-2 rounded-full bg-green-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-600 disabled:opacity-60"
            >
              <FiRefreshCw size={15} />
              {contextLoading ? 'Refreshing…' : context ? 'Refresh records' : 'Load records'}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900">
          <p className="font-semibold">Couldn’t complete the request</p>
          <p className="mt-1 text-sm">{error}</p>
          {draft && (
            <button
              type="button"
              disabled={!canSend}
              className="mt-2 text-sm font-semibold underline"
              onClick={sendQuery}
            >
              Retry question
            </button>
          )}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.55fr]">
        <section className="flex min-h-[460px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex-1 max-h-[54vh] overflow-y-auto p-5 scrollbar-thin">
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={message.id || index}
                  className={`flex ${message.role === 'assistant' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`rounded-2xl border px-5 py-4 shadow-sm max-w-[88%] ${
                      message.role === 'assistant'
                        ? 'bg-gray-50 border-gray-200 text-gray-900'
                        : 'bg-green-700 border-green-700 text-white'
                    }`}
                  >
                    <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold opacity-80">
                        {message.role === 'assistant' ? 'AyurMantra Assistant' : 'You'}
                      </span>
                      {message.source === 'records' && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-900">
                          From your records
                        </span>
                      )}
                      {message.source === 'ai' && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-900">
                          {message.usedPersonalContext
                            ? 'AI · Personalized context'
                            : message.contextUsed?.includes('catalog')
                            ? 'AI · General + Food catalog'
                            : 'AI · General knowledge'}
                        </span>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap text-[15px] leading-6">{message.content}</p>
                  </div>
                </div>
              ))}

              {status === 'loading' && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 shadow-sm max-w-[75%]">
                    <div className="flex items-center gap-3">
                      <span className="h-2.5 w-2.5 rounded-full bg-green-600 animate-pulse" />
                      <span
                        className="h-2.5 w-2.5 rounded-full bg-green-600 animate-pulse"
                        style={{ animationDelay: '0.15s' }}
                      />
                      <span
                        className="h-2.5 w-2.5 rounded-full bg-green-600 animate-pulse"
                        style={{ animationDelay: '0.3s' }}
                      />
                      <span className="text-sm text-gray-600">
                        {usePersonalContext ? 'Thinking with your context…' : 'Preparing reply…'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div ref={chatEndRef} />
          </div>

          <div className="border-t border-gray-200 bg-gray-50/60 p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {suggestedPrompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="prompt-chip"
                  disabled={status === 'loading'}
                  onClick={() => setDraft(q)}
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-3 space-y-1.5">
              <label className="flex items-start gap-2.5 text-sm text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={usePersonalContext}
                  onChange={(e) => setUsePersonalContext(e.target.checked)}
                />
                <span>
                  <strong>Use personal health context</strong>{' '}
                  {aiKnownOffline
                    ? '(required for saved-record lookups while AI is offline).'
                    : `— share relevant Prakriti scores, logged meals, preferences, or saved visits with ${context?.provider || 'the AI provider'} when asked. Names and contact details are never sent.`}
                </span>
              </label>
              {hasHiddenPersonalHistory && (
                <p className="flex items-center gap-1.5 text-xs text-emerald-800 pl-6">
                  <FiShield size={13} />
                  Personal context is off: earlier personal turns are hidden from the AI provider.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <textarea
                aria-label="Your question"
                maxLength={800}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleKeyDown}
                rows={3}
                placeholder={
                  usePersonalContext
                    ? 'Ask about your Prakriti, logged nutrition, or request personalized meal ideas…'
                    : 'Ask a general Ayurveda or nutrition question (no personal data shared)…'
                }
                className="min-h-[84px] w-full resize-none rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
              />
              <button
                type="button"
                onClick={sendQuery}
                disabled={!canSend}
                className="cta shrink-0 h-14 px-6 disabled:opacity-50"
              >
                <FiSend size={16} />
                {status === 'loading' ? 'Sending…' : 'Send'}
              </button>
            </div>
          </div>
        </section>

        <aside className="space-y-5 self-start rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div>
            <p className="eyebrow">Optional context snapshot</p>
            <h2 className="mt-1 text-lg font-semibold text-gray-900">Your records</h2>
          </div>
          {context ? (
            <dl className="space-y-3 text-sm">
              <div className="rounded-xl bg-gray-50 p-3">
                <dt className="text-gray-500">Latest Prakriti</dt>
                <dd className="mt-0.5 font-semibold text-gray-900">
                  {context.assessment?.latest?.dominant_dosha || 'Not assessed yet'}
                </dd>
              </div>
              <div className="rounded-xl bg-gray-50 p-3">
                <dt className="text-gray-500">Meals logged (7 days)</dt>
                <dd className="mt-0.5 font-semibold text-gray-900">
                  {context.food?.summary?.total_logs ?? 0} entries
                  {context.food?.summary?.totals?.calories != null
                    ? ` · ${context.food.summary.totals.calories.toFixed(0)} kcal`
                    : ''}
                </dd>
              </div>
              <div className="rounded-xl bg-gray-50 p-3">
                <dt className="text-gray-500">Next saved visit</dt>
                <dd className="mt-0.5 font-semibold text-gray-900">
                  {context.consultancy?.appointments?.[0]?.appointment_date || 'None listed'}
                </dd>
              </div>
              {preferences?.dietaryPreference && preferences.dietaryPreference !== 'any' && (
                <div className="rounded-xl bg-gray-50 p-3">
                  <dt className="text-gray-500">Dietary preference</dt>
                  <dd className="mt-0.5 font-semibold capitalize text-gray-900">
                    {preferences.dietaryPreference}
                  </dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="text-sm text-gray-600">
              {contextNote || 'Records snapshot not loaded. General AI chat remains available.'}
            </p>
          )}
          <div className="border-t border-gray-200 pt-4 text-xs leading-5 text-gray-600 space-y-2">
            <p>
              <strong>Conversation memory:</strong> Remembers up to {MAX_HISTORY_TURNS} recent messages in this chat.
              Use <em>New chat</em> to reset.
            </p>
            <p>
              <strong>Wellness disclaimer:</strong> Provides general Ayurvedic and nutritional information only, not
              medical diagnoses or prescriptions.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default Chatbot
