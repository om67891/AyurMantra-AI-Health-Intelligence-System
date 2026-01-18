import React, { useState } from 'react'

const FoodLogger = ({ todayLog, totalCalories, onRemoveItem, onClearLog }) => {
  const [dailyTarget] = useState(2200) // Mock daily target

  // Calculate calories remaining
  const caloriesRemaining = dailyTarget - totalCalories

  // Get today's date formatted
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })

  // Group foods by category for summary
  const foodsByCategory = todayLog.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = { items: 0, calories: 0 }
    }
    acc[item.category].items += 1
    acc[item.category].calories += item.calories
    return acc
  }, {})

  return (
    <div className="space-y-8">
      {/* Today's Intake Header */}
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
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

        {/* Daily Summary Card */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200 mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <div className="text-sm text-gray-600">Total Calories Consumed Today</div>
              <div className="text-3xl font-bold text-gray-900">{totalCalories.toFixed(0)}</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600">Daily Target</div>
              <div className="text-xl font-bold text-gray-900">{dailyTarget}</div>
            </div>
          </div>
          
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span>{((totalCalories / dailyTarget) * 100).toFixed(1)}% of target</span>
            </div>
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`h-full ${
                  totalCalories > dailyTarget 
                    ? 'bg-red-500' 
                    : totalCalories > dailyTarget * 0.8 
                    ? 'bg-amber-500' 
                    : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(100, (totalCalories / dailyTarget) * 100)}%` }}
              ></div>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <div className={`text-sm font-medium ${
              caloriesRemaining > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {caloriesRemaining > 0 
                ? `${caloriesRemaining.toFixed(0)} calories remaining`
                : `${Math.abs(caloriesRemaining).toFixed(0)} calories over target`
              }
            </div>
            <div className="text-xs text-gray-500">
              {/* BMI and recommended calorie limits will be applied in future phase */}
              Based on standard 2200 calorie target
            </div>
          </div>
        </div>

        {/* Category Summary */}
        {Object.keys(foodsByCategory).length > 0 && (
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-3">Summary by Category</h3>
            <div className="space-y-2">
              {Object.entries(foodsByCategory).map(([category, data]) => (
                <div key={category} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="h-2 w-2 rounded-full bg-green-500 mr-3"></div>
                    <span className="font-medium text-gray-900">{category}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">{data.items} items</div>
                    <div className="text-xs text-gray-500">{data.calories.toFixed(0)} cal</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-sm text-gray-500 mt-4">
          {/* This data will be used for BMI & diet planning */}
          Daily calorie tracking helps maintain balanced nutrition. This data will be used for personalized BMI calculations and diet planning in future phases.
        </p>
      </div>

      {/* Food Items List */}
      {todayLog.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4">Logged Items ({todayLog.length})</h3>
          <div className="space-y-3">
            {todayLog.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg group">
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <h4 className="font-medium text-gray-900">{item.foodName}</h4>
                      <div className="text-sm text-gray-600">{item.quantity}g • {item.category}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-gray-900">{item.calories.toFixed(1)}</div>
                      <div className="text-xs text-gray-500">calories</div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">
                    Added at {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <button
                  onClick={() => onRemoveItem(item.id)}
                  className="ml-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100 text-center">
          <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">No Food Logged Today</h3>
          <p className="text-gray-600 mb-4">Search for foods above and add them to your daily log</p>
          <div className="text-sm text-gray-500">
            Track your meals to monitor nutritional intake and Ayurvedic balance
          </div>
        </div>
      )}

      {/* Quick Tips */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-5 border border-blue-200">
        <div className="flex items-center mb-3">
          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
            <span className="text-blue-600">💡</span>
          </div>
          <h3 className="font-semibold text-gray-900">Tracking Tips</h3>
        </div>
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-start">
            <svg className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Log foods immediately after eating for accurate tracking
          </li>
          <li className="flex items-start">
            <svg className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Use precise quantities for better calorie calculation
          </li>
          <li className="flex items-start">
            <svg className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Check dosha impact for Ayurvedic balance (coming soon)
          </li>
        </ul>
      </div>
    </div>
  )
}

export default FoodLogger