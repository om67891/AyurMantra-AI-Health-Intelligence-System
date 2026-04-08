import React, { useEffect, useMemo, useState } from 'react'
import { useDiet } from '../context/DietContext'
import { FOOD_NUTRIENT_FIELDS, aggregateNutrition } from '../utils/foodNutrition'

const getLocalDateKey = (value) => {
  const date = new Date(value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const formatHistoryDate = (dateKey) =>
  new Date(`${dateKey}T00:00:00`).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

const TrackHistory = () => {
  const { foodHistory, foodHistoryLoading, loadFoodHistory } = useDiet()
  const [historyDateFilter, setHistoryDateFilter] = useState('')
  const [expandedItems, setExpandedItems] = useState({})

  useEffect(() => {
    loadFoodHistory()
  }, [])

  const historyGroups = useMemo(() => {
    const filteredHistory = historyDateFilter
      ? foodHistory.filter((item) => getLocalDateKey(item.createdAt) === historyDateFilter)
      : foodHistory

    const grouped = filteredHistory.reduce((acc, item) => {
      const dateKey = getLocalDateKey(item.createdAt)

      if (!acc[dateKey]) {
        acc[dateKey] = []
      }

      acc[dateKey].push(item)
      return acc
    }, {})

    return Object.entries(grouped)
      .sort(([left], [right]) => (left < right ? 1 : -1))
      .map(([dateKey, items]) => ({
        dateKey,
        label: formatHistoryDate(dateKey),
        items,
        summary: aggregateNutrition(items)
      }))
  }, [foodHistory, historyDateFilter])

  const toggleMicronutrients = (itemId) => {
    setExpandedItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId]
    }))
  }

  return (
    <div className="max-w-7xl mx-auto min-w-0">
      <div className="mb-8 rounded-[2rem] border border-amber-100 bg-gradient-to-br from-white via-amber-50 to-emerald-50 p-8 shadow-lg shadow-amber-100/60 min-w-0">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl min-w-0">
            <p className="inline-flex rounded-full border border-amber-200 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
              Track History
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 break-words">
              Review every meal you have tracked, day by day
            </h1>
            <p className="mt-3 text-base text-gray-600">
              Browse your complete food history in a cleaner timeline and use the calendar filter to jump directly to a specific day.
            </p>
          </div>

          <div className="w-full max-w-xs">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search by date</label>
            <input
              type="date"
              value={historyDateFilter}
              onChange={(event) => setHistoryDateFilter(event.target.value)}
              className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm focus:border-green-500 focus:outline-none focus:ring-4 focus:ring-green-100"
            />
          </div>
        </div>
      </div>

      {foodHistoryLoading ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
          Loading tracked history...
        </div>
      ) : historyGroups.length > 0 ? (
        <div className="space-y-6 min-w-0">
          {historyGroups.map((group) => (
            <section key={group.dateKey} className="rounded-[2rem] border border-gray-200 bg-white p-6 shadow-md min-w-0">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between mb-6">
                <div className="min-w-0">
                  <h2 className="text-2xl font-semibold text-gray-900 break-words">{group.label}</h2>
                  <p className="text-sm text-gray-500">
                    {group.items.length} logged item{group.items.length > 1 ? 's' : ''}
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 min-w-0">
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 min-w-0">
                    <div className="text-xs uppercase tracking-wide text-emerald-700">Calories</div>
                    <div className="mt-2 text-xl font-bold text-gray-900 break-words">{group.summary.calories.toFixed(1)}</div>
                  </div>
                  <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 min-w-0">
                    <div className="text-xs uppercase tracking-wide text-blue-700">Protein</div>
                    <div className="mt-2 text-xl font-bold text-gray-900 break-words">{group.summary.protein.toFixed(1)} g</div>
                  </div>
                  <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4 min-w-0">
                    <div className="text-xs uppercase tracking-wide text-amber-700">Carbs</div>
                    <div className="mt-2 text-xl font-bold text-gray-900 break-words">{group.summary.carbohydrates.toFixed(1)} g</div>
                  </div>
                  <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 min-w-0">
                    <div className="text-xs uppercase tracking-wide text-rose-700">Fats</div>
                    <div className="mt-2 text-xl font-bold text-gray-900 break-words">{group.summary.fats.toFixed(1)} g</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 min-w-0">
                {group.items.map((item) => (
                  <article key={item.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-5 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 break-words">{item.dishName}</h3>
                        <p className="text-sm text-gray-600 capitalize break-words">
                          {item.mealTime} | {item.quantity}g |{' '}
                          {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                        <div className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-green-700 border border-green-100">
                          {item.calories.toFixed(1)} kcal
                        </div>
                    </div>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => toggleMicronutrients(item.id)}
                        className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-green-400 hover:text-green-700"
                      >
                        {expandedItems[item.id] ? 'Hide nutrition details' : 'Show nutrition details'}
                      </button>
                    </div>

                    {expandedItems[item.id] && (
                      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3 min-w-0">
                        {FOOD_NUTRIENT_FIELDS.map((field) => (
                          <div key={field.key} className="rounded-xl border border-gray-200 bg-white p-3 min-w-0">
                            <div className="text-xs text-gray-500">{field.label}</div>
                            <div className="text-sm font-semibold text-gray-900 break-words">
                              {Number(item[field.key] || 0).toFixed(2)} {field.unit}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
          {historyDateFilter ? 'No tracked items found for that date.' : 'No tracked history yet.'}
        </div>
      )}
    </div>
  )
}

export default TrackHistory
