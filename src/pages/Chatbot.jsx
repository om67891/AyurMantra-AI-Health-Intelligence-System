import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'
const CHATBOT_CONTEXT_ENDPOINT = `${BACKEND_URL}/api/chatbot/context/me`
const CHATBOT_QUERY_ENDPOINT = `${BACKEND_URL}/api/chatbot/query`

const Chatbot = () => {
  const { isAuthenticated, loading, session } = useAuth()
  const [context, setContext] = useState(null)
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hello! Ask me about your latest assessment, diet history, or consultation appointments. I will answer using only your personal health data.'
    }
  ])
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const chatEndRef = useRef(null)

  const accessToken = useMemo(() => session?.access_token || null, [session])

  const getAccessToken = useCallback(async () => {
    if (accessToken) {
      return accessToken
    }

    const { data } = await supabase.auth.getSession()
    return data?.session?.access_token || null
  }, [accessToken])

  const normalizeChatbotContext = (data) => {
    const context = data?.data ?? data ?? {}
    const foodSummary = context.food?.summary ?? context.food_summary ?? {}
    const consultations =
      Array.isArray(context.consultancy?.appointments)
        ? context.consultancy.appointments
        : Array.isArray(context.consultations)
        ? context.consultations
        : []

    return {
      profile: context.profile ?? {},
      assessment: {
        latest: context.assessment?.latest ?? {},
        history: Array.isArray(context.assessment?.history)
          ? context.assessment.history
          : []
      },
      food: {
        logs: Array.isArray(context.food?.logs) ? context.food.logs : [],
        summary: {
          lookback_days:
            foodSummary.lookback_days ?? foodSummary.days ?? 0,
          range_start: foodSummary.range_start ?? null,
          range_end: foodSummary.range_end ?? null,
          total_logs: foodSummary.total_logs ?? foodSummary.count ?? 0,
          totals: {
            calories: foodSummary.totals?.calories ?? 0,
            carbohydrates: foodSummary.totals?.carbohydrates ?? 0,
            protein: foodSummary.totals?.protein ?? 0,
            fats: foodSummary.totals?.fats ?? 0,
            freeSugar: foodSummary.totals?.freeSugar ?? 0,
            fiber: foodSummary.totals?.fiber ?? 0,
            sodium: foodSummary.totals?.sodium ?? 0,
            calcium: foodSummary.totals?.calcium ?? 0,
            iron: foodSummary.totals?.iron ?? 0,
            vitaminC: foodSummary.totals?.vitaminC ?? 0,
            folate: foodSummary.totals?.folate ?? 0
          }
        }
      },
      consultancy: {
        appointments: consultations
      },
      artifacts: {
        latest_assessment_pdf: context.artifacts?.latest_assessment_pdf ?? null
      },
      metadata: context.metadata ?? {}
    }
  }

  const fetchChatbotContext = useCallback(async () => {
    setStatus('loading')
    setError('')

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

      const body = await response.json()
      if (!response.ok) {
        throw new Error(body.message || 'Failed to fetch chatbot context')
      }

      setContext(normalizeChatbotContext(body.data))
    } catch (fetchError) {
      console.error('Chatbot context fetch failed:', fetchError)
      setError(fetchError.message || 'Unable to load chatbot context.')
      setContext(null)
    } finally {
      setStatus('idle')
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
    scrollToBottom()
  }, [messages])

  const sendQuery = async () => {
    const query = draft.trim()
    if (!query) {
      return
    }

    setDraft('')
    setError('')
    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, role: 'user', content: query }
    ])
    setStatus('loading')

    try {
      const token = await getAccessToken()
      if (!token) {
        throw new Error('No authenticated Supabase session found.')
      }

      const response = await fetch(CHATBOT_QUERY_ENDPOINT, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ query })
      })

      const body = await response.json()
      if (!response.ok) {
        throw new Error(body.error || body.message || 'Failed to query chatbot')
      }

      // const assistantReply = body.data?.answer || 'I could not generate a response.'
      const assistantReply = body.answer || 'I could not generate a response.'
      setMessages((prev) => [
        ...prev,
        { id: `assistant-${Date.now()}`, role: 'assistant', content: assistantReply }
      ])
    } catch (fetchError) {
      console.error('Chatbot query failed:', fetchError)
      setError(fetchError.message || 'Unable to get a chatbot response.')
    } finally {
      setStatus('idle')
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendQuery()
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">AyurMantra Assistant</h1>
            <p className="mt-1 text-sm text-gray-500">
              Chat with your personal health assistant. Your response is generated from your own assessment, diet, and consultation data.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchChatbotContext}
            className="inline-flex items-center rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Refresh context
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900">
          <p className="font-semibold">Error</p>
          <p className="mt-2 text-sm">{error}</p>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <section className="flex min-h-[520px] flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.role === 'assistant' ? 'justify-start' : 'justify-end'
                  }`}
                >
                  <div
                    className={`rounded-[2rem] border px-5 py-4 shadow-sm max-w-[85%] ${
                      message.role === 'assistant'
                        ? 'bg-slate-100 border-slate-200 text-slate-900'
                        : 'bg-blue-600 border-blue-500 text-white'
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>
                  </div>
                </div>
              ))}

              {status === 'loading' && (
                <div className="flex justify-start">
                  <div className="rounded-[2rem] border border-slate-200 bg-slate-100 px-5 py-4 shadow-sm max-w-[75%]">
                    <div className="flex items-center gap-3">
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-500 animate-pulse" style={{ animationDelay: '0s' }} />
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-500 animate-pulse" style={{ animationDelay: '0.15s' }} />
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-500 animate-pulse" style={{ animationDelay: '0.3s' }} />
                      <span className="text-sm text-slate-600">Typing...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div ref={chatEndRef} />
          </div>

          <div className="border-t border-gray-200 p-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleKeyDown}
                rows={3}
                placeholder="Ask about your Prakriti assessment, food history, or consultation details..."
                className="min-h-[90px] w-full resize-none rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={sendQuery}
                disabled={status === 'loading' || !draft.trim()}
                className="inline-flex h-14 items-center justify-center rounded-2xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
              >
                {status === 'loading' ? 'Responding...' : 'Send'}
              </button>
            </div>
          </div>
        </section>

        <aside className="space-y-6 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Context snapshot</h2>
            <p className="mt-2 text-sm text-gray-500">
              Your assistant is using the latest available user context from Supabase.
            </p>
          </div>

          {context ? (
            <div className="space-y-4 text-sm text-gray-700">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="font-medium text-slate-900">Latest assessment</p>
                <p className="mt-2">Dominant Dosha: {context.assessment.latest.dominant_dosha || 'N/A'}</p>
                <p>Responses: {context.assessment.latest.responses?.length ?? 0}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="font-medium text-slate-900">Food summary</p>
                <p className="mt-2">Last {context.food?.summary?.lookback_days ?? 0} days</p>
                <p>Log count: {context.food?.summary?.total_logs ?? 0}</p>
                <p>Calories total: {context.food?.summary?.totals?.calories ?? 0}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="font-medium text-slate-900">Consultations</p>
                <p className="mt-2">Appointments: {context.consultancy?.appointments?.length ?? 0}</p>
                {context.consultancy?.appointments?.[0] ? (
                  <p>Next: {context.consultancy.appointments[0].appointment_date}</p>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-yellow-50 p-4 text-sm text-yellow-900">
              Your context is not loaded yet. Refresh or re-open the page.
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

export default Chatbot