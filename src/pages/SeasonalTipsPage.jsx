import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiRefreshCw, FiSliders, FiSun } from 'react-icons/fi'
import { useUser } from '../context/UserContext'
import { useDiet } from '../context/DietContext'
import { useAuth } from '../context/AuthContext'
import { seasonForMonth, seasonalLabels } from '../utils/seasonUtils'
import SeasonalTips from '../components/dashboard/SeasonalTips'

const SEASON_DISPLAY = {
  shishira: 'Shishira (Late Winter)',
  vasanta: 'Vasanta (Spring)',
  grishma: 'Grishma (Summer)',
  varsha: 'Varsha (Monsoon)',
  sharad: 'Sharad (Autumn)',
  hemanta: 'Hemanta (Early Winter)'
}

const SeasonalTipsPage = () => {
  const { session, user } = useAuth()
  const { profile, prakriti, doshaScores, preferences, seasonCache, setSeasonCache, assessmentLoading } = useUser()
  const { foodLog, foodLogLoading } = useDiet()
  const [usePersonalContext, setUsePersonalContext] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const season = seasonForMonth(new Date().getMonth())
  const seasonTitle = SEASON_DISPLAY[season] || season

  const key = JSON.stringify([
    user?.id || 'guest',
    season,
    usePersonalContext,
    preferences?.dietaryPreference,
    preferences?.allergies,
    preferences?.goal,
    ...(usePersonalContext
      ? [
          profile?.age,
          profile?.gender,
          profile?.bmi,
          prakriti,
          doshaScores,
          foodLog.map((x) => [x.foodId || x.id, x.quantity])
        ]
      : [])
  ])

  const cached = seasonCache?.key === key && seasonCache.until > Date.now() ? seasonCache : null
  const tips = cached?.tips || null
  const recommendedFoods = cached?.recommendedFoods || []
  const meta = cached?.meta || null

  const generate = async () => {
    if (busy || !session?.access_token) return
    setError('')
    setBusy(true)
    try {
      const response = await fetch('/api/chatbot/query', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + session.access_token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          mode: 'seasonal',
          consent: usePersonalContext,
          usePersonalContext,
          offset: new Date().getTimezoneOffset(),
          preferences: {
            dietaryPreference: preferences?.dietaryPreference || 'any',
            allergies: preferences?.allergies || '',
            goal: preferences?.goal || 'balance'
          }
        })
      })
      if (response.status === 429) {
        setError('Please wait a minute before trying again.')
        return
      }
      const body = await response.json().catch(() => ({}))
      if (!response.ok || !body?.recommendations) {
        throw new Error(body?.error || 'Seasonal AI unavailable')
      }
      setSeasonCache({
        key,
        tips: body.recommendations,
        recommendedFoods: body.recommendedFoods || [],
        meta: body.meta || null,
        until: Date.now() + 3600000
      })
    } catch {
      setError('Personalized AI guidance is unavailable right now. General seasonal guidance is shown below.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">Ritucharya · {seasonTitle}</p>
          <h1>Seasonal tips</h1>
          <p className="mt-1 text-gray-600">
            Ayurvedic seasonal guidance tailored to the current season, with optional personalization from your
            constitution and logged meals.
          </p>
        </div>
        <Link
          to="/settings"
          className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <FiSliders size={15} />
          Diet preference: <span className="capitalize font-semibold">{preferences?.dietaryPreference || 'any'}</span>
        </Link>
      </div>

      <section className="panel space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <FiSun size={14} />
              {seasonTitle} · {usePersonalContext && prakriti ? `${prakriti} Prakriti` : 'General seasonal AI'}
            </p>
            <h2 className="mt-1">AI seasonal guide</h2>
          </div>
          {meta?.generatedAt && (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-900">
              AI-generated{meta.provider ? ` · ${meta.provider}` : ''} · Cached 1h
            </span>
          )}
        </div>

        {!prakriti && usePersonalContext && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            No completed Prakriti assessment found yet. Complete your{' '}
            <Link to="/questionnaire" className="font-semibold underline">
              Prakriti assessment
            </Link>{' '}
            for constitution-specific advice, or generate a guide now based on the current season and preferences.
          </div>
        )}

        {tips && (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {Object.entries(seasonalLabels).map(([field, title]) => (
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4" key={field}>
                  <h3 className="font-semibold text-gray-900 mb-1.5">{title}</h3>
                  <p className="text-sm leading-6 text-gray-700">{tips[field]}</p>
                </div>
              ))}
            </div>

            {recommendedFoods.length > 0 && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-900 mb-2">
                  Matched dishes from AyurMantra Food Database
                </p>
                <div className="flex flex-wrap gap-2">
                  {recommendedFoods.map((food) => (
                    <span
                      key={food.id}
                      className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-sm text-gray-800"
                    >
                      {food.dishName}
                      {food.calories != null ? ` · ${Math.round(food.calories)} kcal/100g` : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <label className="flex items-start gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            className="mt-1"
            checked={usePersonalContext}
            onChange={(e) => setUsePersonalContext(e.target.checked)}
          />
          <span>
            Include my Prakriti scores and recent meal summary for personalized AI guidance (names and contact details
            are never sent). Uncheck to generate a general AI seasonal guide without personal health records.
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="cta disabled:opacity-60"
            disabled={busy || (usePersonalContext && (assessmentLoading || foodLogLoading))}
            onClick={generate}
          >
            {tips && <FiRefreshCw size={15} />}
            {busy ? 'Preparing your guide…' : tips ? 'Regenerate guide' : 'Generate AI seasonal guide'}
          </button>
          {tips && (
            <span className="text-xs text-gray-500">
              Automatically updates when your Prakriti, meals, preferences, consent mode, or season change.
            </span>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
            {error}
          </p>
        )}
      </section>

      <div className="space-y-4">
        <div>
          <p className="eyebrow">Reference fallback</p>
          <h2 className="text-xl font-semibold">General seasonal guidance</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="lg:col-span-2">
            <SeasonalTips />
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Seasonal Ayurvedic Principles</h2>
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <h3 className="font-medium text-gray-900 mb-1">Ritucharya: Seasonal Regimen</h3>
                <p className="text-sm text-gray-600">
                  Ayurveda divides the year into six seasons, each with specific guidelines for diet, exercise, and
                  daily routine to maintain dosha balance.
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <h3 className="font-medium text-gray-900 mb-1">Dinacharya: Daily Routine</h3>
                <p className="text-sm text-gray-600">
                  Adjust your daily routine according to the season. Wake-up times, meal timings, and exercise routines
                  should align with seasonal changes.
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <h3 className="font-medium text-gray-900 mb-1">Ahara: Seasonal Diet</h3>
                <p className="text-sm text-gray-600">
                  Choose foods that balance the dominant dosha of each season. Seasonal fruits and vegetables are
                  naturally aligned with your body&apos;s needs.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Transitioning Between Seasons</h2>
            <div className="space-y-3">
              {[
                'Gradually adjust your diet 1-2 weeks before the season changes',
                'Increase hydration during hot seasons, warm foods during cold seasons',
                'Modify exercise intensity based on seasonal energy levels',
                'Pay attention to seasonal allergies and adjust accordingly'
              ].map((line) => (
                <div key={line} className="flex items-start">
                  <span className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center mr-3 mt-0.5 text-green-700 text-xs font-bold">
                    ✓
                  </span>
                  <p className="text-gray-700 text-sm">{line}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SeasonalTipsPage
