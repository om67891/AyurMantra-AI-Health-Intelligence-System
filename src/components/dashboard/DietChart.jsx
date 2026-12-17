import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiCpu, FiRefreshCw, FiSliders, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { useDiet } from '../../context/DietContext'
import { useUser } from '../../context/UserContext'
import { aggregateNutrition } from '../../utils/foodNutrition'
import { seasonForMonth } from '../../utils/seasonUtils'

const slots = ['morning', 'afternoon', 'evening']

export default function DietChart() {
  const { session } = useAuth()
  const {
    dietPlan,
    dietPlanMeta,
    dailyTargets,
    addItemToDietPlan,
    updateDietItemQuantity,
    removeItemFromDietPlan,
    saveDietPlan,
    regenerateDietPlan,
    generateAiDietPlan,
    foodHistoryLoading,
    foodHistoryError,
    searchFoods,
    foodSearchLoading
  } = useDiet()
  const { prakriti, preferences } = useUser()
  const [busy, setBusy] = useState(false)
  const [aiError, setAiError] = useState('')
  const [usePersonalContext, setUsePersonalContext] = useState(true)
  const [slot, setSlot] = useState('morning')
  const [results, setResults] = useState(null)
  const [grams, setGrams] = useState(100)

  const items = slots.flatMap((key) => dietPlan[key] || [])
  const totals = aggregateNutrition(items)
  const season = seasonForMonth(new Date().getMonth())

  const generateFromMeals = async () => {
    if (items.length && !confirm('Replace this draft with your latest logged dishes?')) return
    setAiError('')
    if (!(await regenerateDietPlan())) {
      toast('No usable meal history found. Add dishes manually.')
    }
  }

  const generateWithAi = async () => {
    if (busy) return
    if (items.length && !confirm('Replace your current draft with a new AI meal plan?')) return
    setBusy(true)
    setAiError('')
    try {
      await generateAiDietPlan({
        accessToken: session?.access_token,
        preferences,
        consent: usePersonalContext,
        usePersonalContext
      })
      toast.success('AI meal plan created from verified food database dishes.')
    } catch (err) {
      const msg = err?.message || 'Couldn’t generate AI meal plan right now.'
      setAiError(msg)
      toast.error(msg)
    } finally {
      setBusy(false)
    }
  }

  const save = () => {
    try {
      saveDietPlan()
      toast.success('Plan saved in this browser.')
    } catch {
      toast.error('Couldn’t save. Check your browser storage settings.')
    }
  }

  const search = async (event) => {
    event.preventDefault()
    const query = new FormData(event.currentTarget).get('dish')
    setResults(null)
    try {
      setResults(await searchFoods(query))
    } catch {
      toast.error('Search unavailable. Try again.')
    }
  }

  const getPrakritiAdvice = () => {
    if (!prakriti) return 'Complete your Prakriti assessment for constitution-tailored Ayurvedic guidance.'

    const advice = {
      Vata: 'Focus on warm, cooked, and moist foods. Moderate cold, dry, and raw foods.',
      Pitta: 'Favor cooling, sweet, and bitter foods. Moderate very spicy, sour, and salty foods.',
      Kapha: 'Choose light, warm, and spiced foods. Moderate heavy, oily, and cold foods.',
      'Vata-Pitta': 'Balance warming and cooling foods. Avoid extremes of temperature and spice.',
      'Vata-Kapha': 'Focus on warm, light, freshly cooked foods. Moderate cold and heavy foods.',
      'Pitta-Kapha': 'Favor light, cooling, gently spiced foods. Moderate heavy, fried, or heating foods.'
    }

    return advice[prakriti] || 'Eat according to your hunger and maintain regular meal times.'
  }

  return (
    <div className="space-y-6">
      {preferences.dietMode !== 'custom' && (
        <section className="panel space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow flex items-center gap-2">
                <FiCpu size={14} />
                AI-Assisted Meal Planning · {season} · {prakriti || 'General'}
              </p>
              <h2 className="mt-1">Personalized AI meal plan</h2>
            </div>
            <Link
              to="/settings"
              className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <FiSliders size={13} />
              Preference: <span className="capitalize font-semibold">{preferences?.dietaryPreference || 'any'}</span>
              {preferences?.allergies ? ` · Avoid: ${preferences.allergies}` : ''}
            </Link>
          </div>

          <p className="text-sm text-gray-600">
            Selects real dishes from the AyurMantra food database for morning, afternoon, and evening using your
            Prakriti, current season, recent nutrition, and dietary preferences. Calorie and nutrient totals are
            calculated deterministically from database values.
          </p>

          <label className="flex items-start gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              className="mt-1"
              checked={usePersonalContext}
              onChange={(e) => setUsePersonalContext(e.target.checked)}
            />
            <span>
              Include my Prakriti scores and recent meal summary for a personalized plan (names and contact details
              are never sent). Uncheck to generate a general seasonal meal plan from the food catalog.
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              className="cta disabled:opacity-60"
              disabled={busy || (usePersonalContext && foodHistoryLoading)}
              onClick={generateWithAi}
            >
              {busy ? (
                'Generating AI meal plan…'
              ) : dietPlanMeta ? (
                <>
                  <FiRefreshCw size={15} /> Regenerate AI meal plan
                </>
              ) : usePersonalContext ? (
                'Generate personalized AI plan'
              ) : (
                'Generate general AI plan'
              )}
            </button>

            <button
              type="button"
              disabled={busy || foodHistoryLoading}
              className="text-sm font-semibold text-green-700 underline"
              onClick={generateFromMeals}
            >
              {foodHistoryLoading ? 'Loading…' : 'Build from recent meals'}
            </button>
          </div>

          {aiError && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
              {aiError}
            </p>
          )}
          {foodHistoryError && <p role="alert">Meal history unavailable. Please try again.</p>}

          {dietPlanMeta && (dietPlanMeta.summary || dietPlanMeta.ayurvedicNotes || dietPlanMeta.limitations) && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-900">
                  AI Rationale &amp; Traditional Ayurvedic Guidance
                </span>
                {dietPlanMeta.meta?.provider && (
                  <span className="text-xs text-emerald-800">{dietPlanMeta.meta.provider}</span>
                )}
              </div>
              {dietPlanMeta.summary && <p className="text-gray-800">{dietPlanMeta.summary}</p>}
              {dietPlanMeta.ayurvedicNotes && (
                <p className="text-gray-700">
                  <strong>Ayurvedic context:</strong> {dietPlanMeta.ayurvedicNotes}
                </p>
              )}
              {dietPlanMeta.limitations && (
                <p className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-amber-900">
                  <strong>Note &amp; limitations:</strong> {dietPlanMeta.limitations}
                </p>
              )}
            </div>
          )}
        </section>
      )}

      <section className="panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2>Daily plan &amp; customization</h2>
            <p className="text-sm text-gray-600">
              Edit portions in grams, add dishes from the verified food catalog, and save to this device.
            </p>
          </div>
          <button type="button" className="cta" onClick={save}>
            Save on this device
          </button>
        </div>

        <form className="flex gap-3 flex-wrap items-end" onSubmit={search}>
          <label className="grid gap-1">
            Meal
            <select className="border rounded-lg p-3 capitalize" value={slot} onChange={(e) => setSlot(e.target.value)}>
              {slots.map((key) => (
                <option key={key}>{key}</option>
              ))}
            </select>
          </label>
          <label className="flex-1 grid gap-1 min-w-36">
            Dish
            <input required className="border rounded-lg p-3" name="dish" placeholder="Search database by dish name" />
          </label>
          <label className="grid gap-1">
            Grams
            <input
              className="border rounded-lg p-3 w-24"
              type="number"
              min="1"
              value={grams}
              onChange={(e) => setGrams(e.target.value)}
              required
            />
          </label>
          <button className="cta" disabled={foodSearchLoading}>
            {foodSearchLoading ? 'Finding…' : 'Find food'}
          </button>
        </form>

        {results?.length === 0 && <p>No matches. Try another dish.</p>}
        {results?.map((food) => (
          <button
            type="button"
            key={food.id}
            disabled={!(grams > 0)}
            className="block text-left text-green-700 underline"
            onClick={() => {
              addItemToDietPlan(slot, food, grams)
              setResults(null)
            }}
          >
            + Add {food.dishName} ({food.calories ?? '—'} kcal/100g) to {slot}
          </button>
        ))}
      </section>

      <div className="grid xl:grid-cols-3 gap-4">
        {slots.map((key) => (
          <section key={key} className="panel space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="capitalize">{key}</h2>
              <span className="text-xs text-gray-500">{dietPlan[key]?.length || 0} item(s)</span>
            </div>
            {!dietPlan[key]?.length && <p className="text-gray-600 text-sm">No dish added yet.</p>}
            {dietPlan[key]?.map((item) => (
              <div key={item.id} className="border-t border-gray-100 pt-3 space-y-1.5">
                <p className="font-medium text-gray-900">{item.food.dishName}</p>
                {item.aiReason && <p className="text-xs text-emerald-800">{item.aiReason}</p>}
                <div className="flex items-center gap-2 mt-2 flex-wrap text-sm">
                  <input
                    key={item.quantity}
                    aria-label={item.food.dishName + ' grams'}
                    className="border rounded-lg p-2 w-20"
                    type="number"
                    min="1"
                    defaultValue={item.quantity}
                    onBlur={(e) => {
                      if (e.target.valueAsNumber > 0) updateDietItemQuantity(key, item.id, e.target.valueAsNumber)
                      else e.target.value = item.quantity
                    }}
                  />{' '}
                  g · <strong>{item.calories ?? '—'} kcal</strong>
                  {item.protein != null ? ` · P ${item.protein}g` : ''}
                  <button
                    type="button"
                    className="ml-auto p-2 text-red-700"
                    aria-label={'Remove ' + item.food.dishName}
                    onClick={() => removeItemFromDietPlan(key, item.id)}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>

      <section className="panel space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2>Verified nutrition summary</h2>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
            Deterministic calculation from database values
          </span>
        </div>
        {items.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="rounded-xl bg-gray-50 p-3">
              <p className="text-xs text-gray-500">Calories</p>
              <p className="text-lg font-bold">{totals.calories?.toFixed(1) ?? '—'} kcal</p>
              <p className="text-xs text-gray-500">Ref: {dailyTargets.calories} kcal</p>
            </div>
            <div className="rounded-xl bg-gray-50 p-3">
              <p className="text-xs text-gray-500">Protein</p>
              <p className="text-lg font-bold">{totals.protein?.toFixed(1) ?? '—'} g</p>
              <p className="text-xs text-gray-500">Ref: {dailyTargets.protein} g</p>
            </div>
            <div className="rounded-xl bg-gray-50 p-3">
              <p className="text-xs text-gray-500">Carbohydrates</p>
              <p className="text-lg font-bold">{totals.carbohydrates?.toFixed(1) ?? '—'} g</p>
              <p className="text-xs text-gray-500">Ref: {dailyTargets.carbohydrates} g</p>
            </div>
            <div className="rounded-xl bg-gray-50 p-3">
              <p className="text-xs text-gray-500">Fats / Fiber</p>
              <p className="text-lg font-bold">
                {totals.fats?.toFixed(1) ?? '—'} / {totals.fiber?.toFixed(1) ?? '—'} g
              </p>
              <p className="text-xs text-gray-500">Vit C: {totals.vitaminC?.toFixed(1) ?? '—'} mg</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-600">Add a dish or generate an AI meal plan to calculate verified nutrients.</p>
        )}
        {totals.calories != null && (
          <p className="text-sm text-gray-600">
            {Math.round((totals.calories * 100) / dailyTargets.calories)}% of the general {dailyTargets.calories} kcal
            reference. Individual calorie needs vary.
          </p>
        )}
        <p className="text-sm text-gray-700 border-t border-gray-100 pt-3">
          <strong>Traditional Prakriti guidance:</strong> {getPrakritiAdvice()}
        </p>
      </section>
    </div>
  )
}
