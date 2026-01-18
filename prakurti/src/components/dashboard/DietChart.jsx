import React, { useState, useEffect } from 'react'
import { useDiet } from '../../context/DietContext'
import { useUser } from '../../context/UserContext'

const DietChart = () => {
  const { 
    dietPlan, 
    dailyCalories, 
    updateDietMode, 
    updateDietPlan,
    updateDietItemQuantity,
    removeItemFromDietPlan,
    addItemToDietPlan,
    availableFoods
  } = useDiet()
  
  const { prakriti } = useUser()
  const [dietMode, setDietMode] = useState(dietPlan.mode)
  const [customizing, setCustomizing] = useState(false)

  // Calculate total calories from diet plan
  const calculateDietCalories = () => {
    const allItems = [...dietPlan.morning, ...dietPlan.afternoon, ...dietPlan.evening]
    return allItems.reduce((total, item) => total + item.calories, 0)
  }

  const totalDietCalories = calculateDietCalories()
  
  // Calculate difference between planned and actual
  const calorieDifference = totalDietCalories - dailyCalories.target
  const caloriePercentage = (totalDietCalories / dailyCalories.target) * 100

  // Determine calorie status
  const getCalorieStatus = () => {
    if (caloriePercentage < 90) return { status: 'Under', color: 'text-blue-600', bgColor: 'bg-blue-100' }
    if (caloriePercentage > 110) return { status: 'Over', color: 'text-red-600', bgColor: 'bg-red-100' }
    return { status: 'On Track', color: 'text-green-600', bgColor: 'bg-green-100' }
  }

  const calorieStatus = getCalorieStatus()

  // Handle diet mode change
  const handleModeChange = (mode) => {
    setDietMode(mode)
    updateDietMode(mode)
  }

  // Handle quantity update
  const handleQuantityUpdate = (timeSlot, itemId, newQuantity) => {
    if (newQuantity < 1) return
    updateDietItemQuantity(timeSlot, itemId, newQuantity)
  }

  // Handle item removal
  const handleItemRemove = (timeSlot, itemId) => {
    removeItemFromDietPlan(timeSlot, itemId)
  }

  // Handle item addition
  const handleItemAdd = (timeSlot) => {
    // Simple dialog for adding food (in real app, this would be a modal)
    const foodName = prompt('Enter food name:')
    const calories = parseInt(prompt('Enter calories per 100g:')) || 100
    const quantity = parseInt(prompt('Enter quantity in grams:')) || 100
    
    if (foodName && !isNaN(calories) && !isNaN(quantity)) {
      const calculatedCalories = Math.round((calories * quantity) / 100)
      
      addItemToDietPlan(timeSlot, {
        name: foodName,
        quantity,
        unit: 'g',
        calories: calculatedCalories,
        category: 'Custom',
        time: 'Custom'
      })
    }
  }

  // Get prakriti-based dietary advice
  const getPrakritiAdvice = () => {
    if (!prakriti) return "Complete your Prakriti assessment for personalized advice."
    
    const advice = {
      'Vata': 'Focus on warm, cooked, and moist foods. Avoid cold, dry, and raw foods.',
      'Pitta': 'Favor cooling, sweet, and bitter foods. Avoid spicy, sour, and salty foods.',
      'Kapha': 'Choose light, warm, and dry foods. Avoid heavy, oily, and cold foods.',
      'Vata-Pitta': 'Balance warming and cooling foods. Avoid extremes of temperature.',
      'Vata-Kapha': 'Focus on warm, light foods. Avoid cold, heavy foods.',
      'Pitta-Kapha': 'Favor light, cooling foods. Avoid heavy, heating foods.'
    }
    
    return advice[prakriti] || "Eat according to your hunger and maintain regular meal times."
  }

  // Reset to auto-generated diet
  const resetToAutoDiet = () => {
    if (window.confirm('Reset to auto-generated diet plan? Your customizations will be lost.')) {
      // This would ideally reload the default diet plan
      // For now, just switch back to auto mode
      handleModeChange('auto')
    }
  }

  return (
    <div className="space-y-8">
      {/* Diet Mode Selector */}
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Diet Planning System</h2>
            <p className="text-gray-600 mt-1">Connected to your calorie tracking and Prakriti profile</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${calorieStatus.bgColor} ${calorieStatus.color}`}>
              {calorieStatus.status} Calories
            </span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <button
            onClick={() => handleModeChange('auto')}
            className={`p-4 rounded-xl border-2 transition-all ${
              dietMode === 'auto'
                ? 'border-green-500 bg-green-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center mr-3 ${
                dietMode === 'auto' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
              }`}>
                ✅
              </div>
              <div className="text-left">
                <div className="font-semibold text-gray-900">Auto-generated</div>
                <div className="text-sm text-gray-600">Based on your Prakriti</div>
              </div>
            </div>
          </button>

          <button
            onClick={() => handleModeChange('custom')}
            className={`p-4 rounded-xl border-2 transition-all ${
              dietMode === 'custom'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center mr-3 ${
                dietMode === 'custom' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
              }`}>
                ✏️
              </div>
              <div className="text-left">
                <div className="font-semibold text-gray-900">Customize</div>
                <div className="text-sm text-gray-600">Edit your diet plan</div>
              </div>
            </div>
          </button>

          <button
            disabled
            className="p-4 rounded-xl border-2 border-gray-200 opacity-50 cursor-not-allowed"
          >
            <div className="flex items-center">
              <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center mr-3 text-gray-500">
                👨‍⚕️
              </div>
              <div className="text-left">
                <div className="font-semibold text-gray-900">Doctor Review</div>
                <div className="text-sm text-gray-600">Coming Soon</div>
              </div>
            </div>
          </button>
        </div>

        {/* Calorie Summary */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{totalDietCalories}</div>
              <div className="text-sm text-gray-600">Planned Calories</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{dailyCalories.target}</div>
              <div className="text-sm text-gray-600">Daily Target</div>
            </div>
            
            <div className="text-center">
              <div className={`text-2xl font-bold ${calorieStatus.color}`}>
                {calorieDifference > 0 ? '+' : ''}{calorieDifference}
              </div>
              <div className="text-sm text-gray-600">Difference</div>
            </div>
          </div>
          
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Calorie Planning Progress</span>
              <span>{caloriePercentage.toFixed(1)}% of target</span>
            </div>
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`h-full ${calorieStatus.color.replace('text-', 'bg-')}`}
                style={{ width: `${Math.min(100, caloriePercentage)}%` }}
              ></div>
            </div>
          </div>
          
          <p className="text-sm text-gray-600 mt-4 text-center">
            Plan adjusts automatically when you log foods. Current status: <span className={`font-medium ${calorieStatus.color}`}>{calorieStatus.status}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column - Diet Plan */}
        <div className="lg:col-span-2 space-y-8">
          {/* Morning Section */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl shadow-md p-6 border border-amber-200">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center mr-3">
                  <span className="text-xl">🌅</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Morning</h3>
                  <p className="text-sm text-gray-600">6:00 AM - 12:00 PM</p>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium text-gray-900">
                  {dietPlan.morning.reduce((sum, item) => sum + item.calories, 0)} kcal
                </div>
                <div className="text-sm text-gray-600">Total calories</div>
              </div>
            </div>

            <div className="space-y-3">
              {dietPlan.morning.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-amber-100">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <div className="font-medium text-gray-900">{item.name}</div>
                      {dietMode === 'custom' && (
                        <button
                          onClick={() => handleItemRemove('morning', item.id)}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          ×
                        </button>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {item.time} • {item.category}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="font-medium text-gray-900">{item.calories} kcal</div>
                      <div className="text-sm text-gray-600">calories</div>
                    </div>
                    
                    {dietMode === 'custom' && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleQuantityUpdate('morning', item.id, item.quantity - 10)}
                          className="h-6 w-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                          disabled={item.quantity <= 10}
                        >
                          -
                        </button>
                        <div className="w-16 text-center">
                          <div className="font-medium">{item.quantity} {item.unit}</div>
                        </div>
                        <button
                          onClick={() => handleQuantityUpdate('morning', item.id, item.quantity + 10)}
                          className="h-6 w-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {dietMode === 'custom' && (
                <button
                  onClick={() => handleItemAdd('morning')}
                  className="w-full p-3 border-2 border-dashed border-amber-300 text-amber-700 rounded-lg hover:bg-amber-50 transition-colors"
                >
                  + Add Food Item
                </button>
              )}
            </div>
          </div>

          {/* Afternoon Section */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl shadow-md p-6 border border-green-200">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center mr-3">
                  <span className="text-xl">🌞</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Afternoon</h3>
                  <p className="text-sm text-gray-600">12:00 PM - 5:00 PM</p>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium text-gray-900">
                  {dietPlan.afternoon.reduce((sum, item) => sum + item.calories, 0)} kcal
                </div>
                <div className="text-sm text-gray-600">Total calories</div>
              </div>
            </div>

            <div className="space-y-3">
              {dietPlan.afternoon.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-green-100">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <div className="font-medium text-gray-900">{item.name}</div>
                      {dietMode === 'custom' && (
                        <button
                          onClick={() => handleItemRemove('afternoon', item.id)}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          ×
                        </button>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {item.time} • {item.category}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="font-medium text-gray-900">{item.calories} kcal</div>
                      <div className="text-sm text-gray-600">calories</div>
                    </div>
                    
                    {dietMode === 'custom' && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleQuantityUpdate('afternoon', item.id, item.quantity - 10)}
                          className="h-6 w-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                          disabled={item.quantity <= 10}
                        >
                          -
                        </button>
                        <div className="w-16 text-center">
                          <div className="font-medium">{item.quantity} {item.unit}</div>
                        </div>
                        <button
                          onClick={() => handleQuantityUpdate('afternoon', item.id, item.quantity + 10)}
                          className="h-6 w-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {dietMode === 'custom' && (
                <button
                  onClick={() => handleItemAdd('afternoon')}
                  className="w-full p-3 border-2 border-dashed border-green-300 text-green-700 rounded-lg hover:bg-green-50 transition-colors"
                >
                  + Add Food Item
                </button>
              )}
            </div>
          </div>

          {/* Evening Section */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl shadow-md p-6 border border-blue-200">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-400 flex items-center justify-center mr-3">
                  <span className="text-xl">🌙</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Evening</h3>
                  <p className="text-sm text-gray-600">5:00 PM - 10:00 PM</p>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium text-gray-900">
                  {dietPlan.evening.reduce((sum, item) => sum + item.calories, 0)} kcal
                </div>
                <div className="text-sm text-gray-600">Total calories</div>
              </div>
            </div>

            <div className="space-y-3">
              {dietPlan.evening.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-blue-100">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <div className="font-medium text-gray-900">{item.name}</div>
                      {dietMode === 'custom' && (
                        <button
                          onClick={() => handleItemRemove('evening', item.id)}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          ×
                        </button>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {item.time} • {item.category}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="font-medium text-gray-900">{item.calories} kcal</div>
                      <div className="text-sm text-gray-600">calories</div>
                    </div>
                    
                    {dietMode === 'custom' && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleQuantityUpdate('evening', item.id, item.quantity - 10)}
                          className="h-6 w-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                          disabled={item.quantity <= 10}
                        >
                          -
                        </button>
                        <div className="w-16 text-center">
                          <div className="font-medium">{item.quantity} {item.unit}</div>
                        </div>
                        <button
                          onClick={() => handleQuantityUpdate('evening', item.id, item.quantity + 10)}
                          className="h-6 w-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {dietMode === 'custom' && (
                <button
                  onClick={() => handleItemAdd('evening')}
                  className="w-full p-3 border-2 border-dashed border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  + Add Food Item
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right column - Controls and Information */}
        <div className="space-y-8">
          {/* Prakriti-based Advice */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl shadow-md p-6 border border-purple-200">
            <div className="flex items-center mb-4">
              <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center mr-3">
                <span className="text-purple-600 text-xl">🎯</span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Personalized Advice</h3>
                <p className="text-sm text-gray-600">Based on your Prakriti</p>
              </div>
            </div>
            
            <div className="p-4 bg-white rounded-lg border border-purple-100">
              <p className="text-gray-700">
                {getPrakritiAdvice()}
              </p>
            </div>
            
            {prakriti && (
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm text-gray-600">Your Prakriti:</span>
                <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                  {prakriti}
                </span>
              </div>
            )}
          </div>

          {/* Diet Controls */}
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Diet Controls</h3>
            
            <div className="space-y-4">
              {dietMode === 'custom' ? (
                <>
                  <button
                    onClick={resetToAutoDiet}
                    className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
                  >
                    Reset to Auto-generated Diet
                  </button>
                  
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center">
                      <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center mr-3">
                        <svg className="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <p className="text-sm text-gray-700">Your changes are saved automatically</p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <button
                    onClick={() => handleModeChange('custom')}
                    className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                  >
                    Enable Customization Mode
                  </button>
                  
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center">
                      <div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                        <svg className="h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <p className="text-sm text-gray-700">Switch to customization mode to edit quantities and add foods</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Diet Summary */}
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl shadow-md p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Diet Summary</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Morning</span>
                <span className="font-medium text-gray-900">
                  {dietPlan.morning.reduce((sum, item) => sum + item.calories, 0)} kcal
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Afternoon</span>
                <span className="font-medium text-gray-900">
                  {dietPlan.afternoon.reduce((sum, item) => sum + item.calories, 0)} kcal
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Evening</span>
                <span className="font-medium text-gray-900">
                  {dietPlan.evening.reduce((sum, item) => sum + item.calories, 0)} kcal
                </span>
              </div>
              
              <div className="pt-3 border-t border-gray-300">
                <div className="flex justify-between items-center">
                  <span className="text-gray-900 font-medium">Total Planned</span>
                  <span className="text-xl font-bold text-gray-900">{totalDietCalories} kcal</span>
                </div>
              </div>
            </div>
            
            <div className="mt-6">
              <div className="text-sm text-gray-600 mb-2">Plan Coverage</div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-400 to-blue-500"
                  style={{ width: `${Math.min(100, caloriePercentage)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0%</span>
                <span>{caloriePercentage.toFixed(0)}% of daily target</span>
                <span>100%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DietChart