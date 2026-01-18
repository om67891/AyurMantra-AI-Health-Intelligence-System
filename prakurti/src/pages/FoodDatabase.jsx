import React, { useState, useEffect } from 'react'
import { useDiet } from '../context/DietContext'
import FoodLogger from '../components/dashboard/FoodLogger'
import { searchFoods, calculateCalories } from '../utils/foodDatabase'

const FoodDatabase = () => {
  const { addFoodToLog, foodLog, dailyCalories, removeFoodFromLog, clearFoodLog } = useDiet()

  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [selectedFood, setSelectedFood] = useState(null)
  const [quantity, setQuantity] = useState(100)
  const [addingFood, setAddingFood] = useState(false)

  useEffect(() => {
    if (searchQuery.trim()) {
      const results = searchFoods(searchQuery)
      setSearchResults(results.slice(0, 10))
    } else {
      setSearchResults([])
    }
  }, [searchQuery])

  const handleFoodSelect = (food) => {
    setSelectedFood(food)
    setSearchQuery('')
    setSearchResults([])
  }

  const handleAddFood = () => {
    if (!selectedFood) return

    const calories = calculateCalories(selectedFood, quantity)
    
    addFoodToLog({
      foodName: selectedFood.canonicalName,
      quantity,
      unit: 'g',
      calories,
      category: selectedFood.category || 'Other',
      timestamp: new Date().toISOString()
    })

    setAddingFood(true)
    setTimeout(() => {
      setSelectedFood(null)
      setQuantity(100)
      setAddingFood(false)
    }, 1000)
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Food Database</h1>
        <p className="text-gray-600 mt-2">Search and log your food intake</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column - Food search */}
        <div className="lg:col-span-2 space-y-6">
          {/* Search bar */}
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search for food
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Search by name or Indian name (e.g., apple, seb, അപ്പിൾ)"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Search results */}
            {searchResults.length > 0 && (
              <div className="mt-4 border border-gray-200 rounded-lg max-h-64 overflow-y-auto">
                {searchResults.map((food) => (
                  <div
                    key={food.id}
                    className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                    onClick={() => handleFoodSelect(food)}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium text-gray-900">{food.canonicalName}</div>
                        <div className="text-sm text-gray-600">
                          {food.aliases.slice(0, 3).join(', ')}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-gray-900">{food.caloriesPer100g}</div>
                        <div className="text-xs text-gray-500">cal/100g</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Selected food */}
            {selectedFood && (
              <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">{selectedFood.canonicalName}</h3>
                    <p className="text-sm text-gray-600">{selectedFood.category}</p>
                  </div>
                  <button
                    onClick={() => setSelectedFood(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quantity (grams)
                    </label>
                    <div className="flex items-center">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 10))}
                        className="h-10 w-10 rounded-l-lg border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        className="h-10 w-full border-y border-gray-300 text-center"
                      />
                      <button
                        onClick={() => setQuantity(quantity + 10)}
                        className="h-10 w-10 rounded-r-lg border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                      >
                        +
                      </button>
                      <span className="ml-2 text-gray-500">grams</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-white rounded border border-gray-200">
                    <div>
                      <div className="text-sm text-gray-600">Calories</div>
                      <div className="font-medium text-gray-900">
                        {calculateCalories(selectedFood, quantity)} kcal
                      </div>
                    </div>
                    <button
                      onClick={handleAddFood}
                      disabled={addingFood}
                      className={`px-4 py-2 rounded-lg font-medium ${
                        addingFood
                          ? 'bg-green-500 text-white'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {addingFood ? '✓ Added' : 'Add to Log'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Recent searches or popular foods */}
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-4">Popular Foods</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { name: 'Rice', icon: '🍚' },
                { name: 'Chapati', icon: '🫓' },
                { name: 'Dal', icon: '🥣' },
                { name: 'Milk', icon: '🥛' },
              ].map((food) => (
                <button
                  key={food.name}
                  onClick={() => setSearchQuery(food.name)}
                  className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 text-center"
                >
                  <div className="text-2xl mb-1">{food.icon}</div>
                  <div className="text-sm text-gray-700">{food.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right column - Food log */}
        <div>
          <FoodLogger
            todayLog={foodLog}
            totalCalories={dailyCalories.consumed}
            onRemoveItem={removeFoodFromLog}
            onClearLog={clearFoodLog}
          />
        </div>
      </div>
    </div>
  )
}

export default FoodDatabase