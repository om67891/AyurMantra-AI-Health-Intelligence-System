import React from 'react'
import { useDiet } from '../../context/DietContext'

const DailySnapshot = () => {
  const { foodLog, dailyCalories } = useDiet()

  // Defensive filtering
  const safeFoodLog = Array.isArray(foodLog)
    ? foodLog.filter(item => item && typeof item.foodName === 'string')
    : []

  const beverages = safeFoodLog.filter(item => {
    const name = item.foodName.toLowerCase()
    return (
      name.includes('water') ||
      name.includes('tea') ||
      name.includes('coffee') ||
      name.includes('milk') ||
      name.includes('juice')
    )
  })

  const waterIntake = beverages.length * 200 // ml

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">
        Daily Health Snapshot
      </h3>

      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Calories Consumed</span>
          <span className="font-medium">
            {dailyCalories?.consumed ?? 0} kcal
          </span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Calories Remaining</span>
          <span className="font-medium">
            {dailyCalories?.remaining ?? dailyCalories?.target ?? 2200} kcal
          </span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Water Intake</span>
          <span className="font-medium">
            {waterIntake} ml
          </span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Meals Logged</span>
          <span className="font-medium">
            {safeFoodLog.length}
          </span>
        </div>
      </div>

      <div className="mt-4 text-xs text-gray-500">
        Based on today’s food log
      </div>
    </div>
  )
}

export default DailySnapshot
