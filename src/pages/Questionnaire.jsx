import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { useUser } from '../context/UserContext'
import { supabase } from '../lib/supabase'
import QuestionStep from '../components/questionnaire/QuestionStep'

const normalizeDoshaType = (category) => {
  if (!category) {
    return 'Prakriti'
  }

  const normalized = String(category).trim().toLowerCase()

  if (normalized === 'vata') return 'Vata'
  if (normalized === 'pitta') return 'Pitta'
  if (normalized === 'kapha') return 'Kapha'

  return category
}

const calculateScores = (questions, answersByQuestion) =>
  questions.reduce(
    (totals, question) => {
      const selectedOption = answersByQuestion[question.id]

      if (!selectedOption) {
        return totals
      }

      totals.vata += selectedOption.scores.vata
      totals.pitta += selectedOption.scores.pitta
      totals.kapha += selectedOption.scores.kapha

      return totals
    },
    { vata: 0, pitta: 0, kapha: 0 }
  )

const getDominantDosha = (scores) => {
  const entries = [
    ['Vata', scores.vata],
    ['Pitta', scores.pitta],
    ['Kapha', scores.kapha]
  ]

  const highestScore = Math.max(...entries.map(([, score]) => score))
  const leadingDoshas = entries.filter(([, score]) => score === highestScore).map(([dosha]) => dosha)

  return leadingDoshas.join('-')
}

const formatAssessmentDate = (value) =>
  value
    ? new Date(value).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : 'Not available'

const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

const mapQuestionRows = (data) =>
  (data || []).map((question) => ({
    id: question.id,
    question: question.question_text,
    doshaType: normalizeDoshaType(question.category),
    image: question.images,
    options: (question.options || []).map((option) => ({
      id: option.id,
      text: option.option_text,
      scores: {
        vata: option.vata_score || 0,
        pitta: option.pitta_score || 0,
        kapha: option.kapha_score || 0
      }
    }))
  }))

const Questionnaire = () => {
  const navigate = useNavigate()
  const { user, completeFirstLogin } = useAuth()
  const { setPrakriti, profile } = useUser()

  const [questions, setQuestions] = useState([])
  const [assessmentHistory, setAssessmentHistory] = useState([])
  const [currentStep, setCurrentStep] = useState(0)
  const [answersByQuestion, setAnswersByQuestion] = useState({})
  const [loading, setLoading] = useState(true)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [assessmentStartedAt, setAssessmentStartedAt] = useState(null)

  const loadAssessmentHistory = async (userId) => {
    if (!supabase || !userId) {
      setAssessmentHistory([])
      return []
    }

    setHistoryLoading(true)

    try {
      const { data: resultRows, error: resultsError } = await supabase
        .from('results')
        .select(
          `
            id,
            session_id,
            vata_total,
            pitta_total,
            kapha_total,
            dominant_dosha,
            created_at,
            quiz_sessions (
              started_at,
              completed_at
            )
          `
        )
        .eq('user_id', userId)
        .eq('is_final', true)
        .order('created_at', { ascending: false })

      if (resultsError) {
        throw resultsError
      }

      const sessionIds = [...new Set((resultRows || []).map((row) => row.session_id).filter(Boolean))]

      if (sessionIds.length === 0) {
        setAssessmentHistory([])
        return []
      }

      const { data: responseRows, error: responsesError } = await supabase
        .from('responses')
        .select(
          `
            session_id,
            created_at,
            questions (
              id,
              question_text
            ),
            options (
              id,
              option_text,
              vata_score,
              pitta_score,
              kapha_score
            )
          `
        )
        .in('session_id', sessionIds)
        .order('created_at', { ascending: true })

      if (responsesError) {
        throw responsesError
      }

      const responsesBySession = (responseRows || []).reduce((acc, row) => {
        if (!acc[row.session_id]) {
          acc[row.session_id] = []
        }

        acc[row.session_id].push({
          questionText: row.questions?.question_text || 'Question unavailable',
          answerText: row.options?.option_text || 'Answer unavailable',
          effect: {
            vata: row.options?.vata_score || 0,
            pitta: row.options?.pitta_score || 0,
            kapha: row.options?.kapha_score || 0
          }
        })

        return acc
      }, {})

      const mappedHistory = (resultRows || []).map((row) => ({
        id: row.id,
        sessionId: row.session_id,
        dominantDosha: row.dominant_dosha,
        vata: row.vata_total || 0,
        pitta: row.pitta_total || 0,
        kapha: row.kapha_total || 0,
        createdAt: row.created_at,
        startedAt: row.quiz_sessions?.started_at || null,
        completedAt: row.quiz_sessions?.completed_at || null,
        responses: responsesBySession[row.session_id] || []
      }))

      setAssessmentHistory(mappedHistory)
      return mappedHistory
    } catch (error) {
      console.error('Error loading assessment history:', error)
      toast.error(error.message || 'Unable to load assessment history.')
      setAssessmentHistory([])
      return []
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      setErrorMessage('Supabase is not configured.')
      return
    }

    let isMounted = true

    const loadQuestions = async () => {
      setLoading(true)
      setErrorMessage('')

      const { data, error } = await supabase
        .from('questions')
        .select(
          `
            id,
            question_text,
            category,
            images,
            created_at,
            options (
              id,
              option_text,
              vata_score,
              pitta_score,
              kapha_score
            )
          `
        )
        .order('created_at', { ascending: true })

      if (!isMounted) {
        return
      }

      if (error) {
        console.error('Error loading questionnaire:', error)
        setErrorMessage(error.message || 'Unable to load questionnaire.')
        setLoading(false)
        return
      }

      setQuestions(mapQuestionRows(data))
      setAssessmentStartedAt(new Date().toISOString())
      setLoading(false)
    }

    loadQuestions()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (user?.id) {
      loadAssessmentHistory(user.id)
    }
  }, [user?.id])

  const doshaScores = useMemo(
    () => calculateScores(questions, answersByQuestion),
    [questions, answersByQuestion]
  )

  const currentQuestion = questions[currentStep]
  const selectedOption = currentQuestion ? answersByQuestion[currentQuestion.id] : null

  const handleSelect = (optionId) => {
    if (!currentQuestion) {
      return
    }

    const option = currentQuestion.options.find((item) => item.id === optionId)
    if (!option) {
      return
    }

    setAnswersByQuestion((prev) => ({
      ...prev,
      [currentQuestion.id]: option
    }))
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1)
    }
  }

  const handleDownloadPdf = (assessment) => {
    const rowsHtml = assessment.responses
      .map(
        (response, index) => `
          <div class="question-block">
            <div class="question-title">${index + 1}. ${escapeHtml(response.questionText)}</div>
            <div class="answer-line"><strong>Answer:</strong> ${escapeHtml(response.answerText)}</div>
            <div class="effect-line">
              <strong>Effect:</strong>
              Vata ${response.effect.vata >= 0 ? '+' : ''}${response.effect.vata},
              Pitta ${response.effect.pitta >= 0 ? '+' : ''}${response.effect.pitta},
              Kapha ${response.effect.kapha >= 0 ? '+' : ''}${response.effect.kapha}
            </div>
          </div>
        `
      )
      .join('')

    const html = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Prakriti Assessment Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 32px; color: #1f2937; }
            h1, h2, h3 { margin: 0; }
            .header { margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid #d1d5db; }
            .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 12px; }
            .score-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 20px 0; }
            .card { border: 1px solid #d1d5db; border-radius: 12px; padding: 12px; background: #f9fafb; }
            .card strong { display: block; font-size: 12px; text-transform: uppercase; color: #6b7280; margin-bottom: 6px; }
            .value { font-size: 22px; font-weight: 700; }
            .section-title { font-size: 18px; margin: 24px 0 12px; }
            .question-block { border: 1px solid #e5e7eb; border-radius: 12px; padding: 14px; margin-bottom: 12px; page-break-inside: avoid; }
            .question-title { font-weight: 700; margin-bottom: 8px; }
            .answer-line, .effect-line { margin-bottom: 6px; line-height: 1.5; }
            @media print {
              body { margin: 20px; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Prakriti Assessment Report</h1>
            <div class="grid">
              <div><strong>Name:</strong> ${escapeHtml(profile.name || user?.name || 'Not available')}</div>
              <div><strong>Email:</strong> ${escapeHtml(profile.email || user?.email || 'Not available')}</div>
              <div><strong>Age:</strong> ${escapeHtml(profile.age || 'Not available')}</div>
              <div><strong>Gender:</strong> ${escapeHtml(profile.gender || 'Not available')}</div>
              <div><strong>Height:</strong> ${escapeHtml(profile.height ? `${profile.height} cm` : 'Not available')}</div>
              <div><strong>Weight:</strong> ${escapeHtml(profile.weight ? `${profile.weight} kg` : 'Not available')}</div>
              <div><strong>Assessment Date:</strong> ${escapeHtml(formatAssessmentDate(assessment.completedAt || assessment.createdAt))}</div>
              <div><strong>Dominant Dosha:</strong> ${escapeHtml(assessment.dominantDosha || 'Not available')}</div>
            </div>
          </div>

          <h2 class="section-title">Result Summary</h2>
          <div class="score-grid">
            <div class="card"><strong>Vata</strong><div class="value">${assessment.vata}</div></div>
            <div class="card"><strong>Pitta</strong><div class="value">${assessment.pitta}</div></div>
            <div class="card"><strong>Kapha</strong><div class="value">${assessment.kapha}</div></div>
          </div>

          <h2 class="section-title">Question-wise Responses</h2>
          ${rowsHtml || '<p>No saved responses found for this assessment.</p>'}
        </body>
      </html>
    `

    const iframe = document.createElement('iframe')
    iframe.style.position = 'fixed'
    iframe.style.right = '0'
    iframe.style.bottom = '0'
    iframe.style.width = '0'
    iframe.style.height = '0'
    iframe.style.border = '0'
    iframe.setAttribute('aria-hidden', 'true')

    document.body.appendChild(iframe)

    const iframeWindow = iframe.contentWindow
    const iframeDocument = iframe.contentDocument || iframeWindow?.document

    if (!iframeWindow || !iframeDocument) {
      document.body.removeChild(iframe)
      toast.error('Unable to prepare the assessment PDF right now.')
      return
    }

    iframeDocument.open()
    iframeDocument.write(html)
    iframeDocument.close()

    const cleanup = () => {
      window.setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe)
        }
      }, 1000)
    }

    iframe.onload = () => {
      iframeWindow.focus()
      iframeWindow.print()
      cleanup()
    }

    window.setTimeout(() => {
      if (document.body.contains(iframe)) {
        iframeWindow.focus()
        iframeWindow.print()
        cleanup()
      }
    }, 500)
  }

  const persistAssessment = async () => {
    const finalScores = calculateScores(questions, answersByQuestion)
    const dominantDosha = getDominantDosha(finalScores)
    const completedAt = new Date().toISOString()

    const { error: resetSessionsError } = await supabase
      .from('quiz_sessions')
      .update({ is_latest: false })
      .eq('user_id', user.id)
      .eq('is_latest', true)

    if (resetSessionsError) {
      throw new Error(resetSessionsError.message || 'Unable to update previous sessions.')
    }

    const { data: sessionRow, error: sessionError } = await supabase
      .from('quiz_sessions')
      .insert({
        user_id: user.id,
        started_at: assessmentStartedAt || completedAt,
        completed_at: completedAt,
        is_latest: true
      })
      .select('id')
      .single()

    if (sessionError || !sessionRow?.id) {
      throw new Error(sessionError?.message || 'Unable to create quiz session.')
    }

    const responseRows = questions.map((question) => {
      const option = answersByQuestion[question.id]

      return {
        session_id: sessionRow.id,
        user_id: user.id,
        question_id: question.id,
        option_id: option.id
      }
    })

    const { error: responsesError } = await supabase.from('responses').insert(responseRows)

    if (responsesError) {
      throw new Error(responsesError.message || 'Unable to save responses.')
    }

    const { error: resultsError } = await supabase.from('results').insert({
      session_id: sessionRow.id,
      user_id: user.id,
      vata_total: finalScores.vata,
      pitta_total: finalScores.pitta,
      kapha_total: finalScores.kapha,
      dominant_dosha: dominantDosha,
      is_final: true
    })

    if (resultsError) {
      throw new Error(resultsError.message || 'Unable to save results.')
    }

    await loadAssessmentHistory(user.id)
    setPrakriti(dominantDosha, finalScores)
    completeFirstLogin()
    toast.success('Assessment completed successfully.')
    navigate('/dashboard')
  }

  const handleNext = async () => {
    if (!currentQuestion || !selectedOption) {
      return
    }

    const isLastQuestion = currentStep === questions.length - 1

    if (!isLastQuestion) {
      setCurrentStep((prev) => prev + 1)
      return
    }

    setSubmitting(true)

    try {
      await persistAssessment()
    } catch (error) {
      console.error('Error saving assessment:', error)
      toast.error(error.message || 'Unable to complete assessment.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-4">
        <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900">Prakriti Assessment</h1>
          <p className="text-gray-600 mt-2">Loading your questionnaire...</p>
        </div>
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="max-w-6xl mx-auto p-4">
        <div className="bg-white rounded-2xl shadow-md p-8 border border-red-100">
          <h1 className="text-3xl font-bold text-gray-900">Prakriti Assessment</h1>
          <p className="text-red-600 mt-3">{errorMessage}</p>
        </div>
      </div>
    )
  }

  if (!questions.length) {
    return (
      <div className="max-w-6xl mx-auto p-4">
        <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900">Prakriti Assessment</h1>
          <p className="text-gray-600 mt-2">No questions are available yet.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Prakriti Assessment</h1>
        <p className="text-gray-600 mt-2">
          Discover your Ayurvedic constitution through these {questions.length} questions
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_0.9fr] gap-8">
        <div className="min-w-0">
          <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
            <QuestionStep
              question={currentQuestion.question}
              options={currentQuestion.options}
              image={currentQuestion.image}
              selectedValue={selectedOption?.id || null}
              onSelect={handleSelect}
              onBack={handleBack}
              onNext={handleNext}
              currentStep={currentStep + 1}
              totalSteps={questions.length}
              doshaType={currentQuestion.doshaType}
              isSubmitting={submitting}
            />

            <div className="mt-8 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-bold mb-4">Current Dosha Scores:</h3>
              <div className="grid grid-cols-3 gap-4">
                <div
                  className={`p-3 rounded ${
                    doshaScores.vata >= doshaScores.pitta && doshaScores.vata >= doshaScores.kapha
                      ? 'bg-blue-100 border-2 border-blue-300'
                      : 'bg-gray-100'
                  }`}
                >
                  <div className="font-bold text-blue-700">Vata</div>
                  <div className="text-xl">{doshaScores.vata}</div>
                </div>
                <div
                  className={`p-3 rounded ${
                    doshaScores.pitta >= doshaScores.vata && doshaScores.pitta >= doshaScores.kapha
                      ? 'bg-amber-100 border-2 border-amber-300'
                      : 'bg-gray-100'
                  }`}
                >
                  <div className="font-bold text-amber-700">Pitta</div>
                  <div className="text-xl">{doshaScores.pitta}</div>
                </div>
                <div
                  className={`p-3 rounded ${
                    doshaScores.kapha >= doshaScores.vata && doshaScores.kapha >= doshaScores.pitta
                      ? 'bg-green-100 border-2 border-green-300'
                      : 'bg-gray-100'
                  }`}
                >
                  <div className="font-bold text-green-700">Kapha</div>
                  <div className="text-xl">{doshaScores.kapha}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <div className="mb-5">
              <h2 className="text-xl font-semibold text-gray-900">Assessment History</h2>
              <p className="text-sm text-gray-600 mt-1">
                Review earlier tests with date, time, saved dosha totals, and a printable PDF summary.
              </p>
            </div>

            {historyLoading ? (
              <div className="rounded-2xl border border-dashed border-gray-300 p-6 text-center text-gray-500">
                Loading assessment history...
              </div>
            ) : assessmentHistory.length > 0 ? (
              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                {assessmentHistory.map((assessment) => (
                  <div key={assessment.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-sm text-gray-500">Assessment completed</div>
                        <div className="font-semibold text-gray-900 break-words">
                          {formatAssessmentDate(assessment.completedAt || assessment.createdAt)}
                        </div>
                        <div className="mt-1 text-sm text-gray-600">
                          Dominant Dosha: <span className="font-medium text-gray-900">{assessment.dominantDosha || 'Not available'}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(assessment)}
                        className="rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                      >
                        Download PDF
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-3">
                      <div className="rounded-xl bg-white border border-blue-100 p-3">
                        <div className="text-xs uppercase tracking-wide text-blue-600">Vata</div>
                        <div className="text-xl font-bold text-gray-900">{assessment.vata}</div>
                      </div>
                      <div className="rounded-xl bg-white border border-amber-100 p-3">
                        <div className="text-xs uppercase tracking-wide text-amber-600">Pitta</div>
                        <div className="text-xl font-bold text-gray-900">{assessment.pitta}</div>
                      </div>
                      <div className="rounded-xl bg-white border border-green-100 p-3">
                        <div className="text-xs uppercase tracking-wide text-green-600">Kapha</div>
                        <div className="text-xl font-bold text-gray-900">{assessment.kapha}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-300 p-6 text-center text-gray-500">
                No previous assessments found yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Questionnaire
