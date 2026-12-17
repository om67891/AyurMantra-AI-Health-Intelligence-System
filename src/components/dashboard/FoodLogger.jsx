import React from 'react'

const SummaryMetric = ({ label, current, target, unit }) => {
  const percentage = target ? Math.min(100, (current / target) * 100) : 0

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="text-sm text-gray-600">{label}</span>
        <span className="text-xs font-medium text-gray-500">
          Reference {target} {unit}
        </span>
      </div>
      <div className="text-2xl font-bold text-gray-900 break-words">
        {current?.toFixed(1) ?? '—'} <span className="text-sm font-medium text-gray-500">{unit}</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
        <div className="h-full rounded-full bg-green-500" style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  )
}

const FoodLogger = ({ todayLog, nutritionSummary, dailyTargets, onClearLog }) => {
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })

  const caloriesRemaining = nutritionSummary.calories == null ? null : Math.max(0, dailyTargets.calories - nutritionSummary.calories)

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white rounded-2xl p-6 border border-gray-100 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-gray-900">Today's Food Intake</h2>
            <p className="text-gray-600">{today}</p>
          </div>
          {todayLog.length > 0 && (
            <button
              onClick={onClearLog}
              className="px-3 py-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg"
            >
              Clear All
            </button>
          )}
        </div>

        <div className="rounded-2xl border border-green-200 bg-gray-50 p-5 mb-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="text-sm text-gray-600">Calories Consumed</div>
              <div className="text-3xl font-bold text-gray-900 break-words">{nutritionSummary.calories?.toFixed(1) ?? '—'}</div>
            </div>
            <div className="text-right min-w-0">
              <div className="text-sm text-gray-600">Calories Remaining</div>
              <div className="text-xl font-bold text-gray-900 break-words">{caloriesRemaining?.toFixed(1) ?? '—'}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SummaryMetric label="Protein" current={nutritionSummary.protein} target={dailyTargets.protein} unit="g" />
          <SummaryMetric
            label="Carbohydrates"
            current={nutritionSummary.carbohydrates}
            target={dailyTargets.carbohydrates}
            unit="g"
          />
          <SummaryMetric label="Calories" current={nutritionSummary.calories} target={dailyTargets.calories} unit="kcal" />
          <SummaryMetric label="Vitamin C" current={nutritionSummary.vitaminC} target={dailyTargets.vitaminC} unit="mg" />
        </div>
      </div>
    </div>
  )
}

export default FoodLogger
