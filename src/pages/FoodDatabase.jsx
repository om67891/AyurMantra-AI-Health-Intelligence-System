import React, { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useDiet } from '../context/DietContext'
import FoodLogger from '../components/dashboard/FoodLogger'
import { FOOD_NUTRIENT_FIELDS, scaleFoodNutrition } from '../utils/foodNutrition'

const MEAL_TIMES = ['morning', 'afternoon', 'evening', 'night']

const FoodDatabase = () => {
  const {
    searchFoods,
    addFoodToLog,
    foodLog,
    nutritionSummary,
    dailyTargets,
    popularFoods,
    removeFoodFromLog,
    clearFoodLog,
    foodSearchLoading,
    foodLogLoading
  } = useDiet()

  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [selectedFood, setSelectedFood] = useState(null)
  const [quantity, setQuantity] = useState(100)
  const [mealTime, setMealTime] = useState('morning')
  const [addingFood, setAddingFood] = useState(false)
  const [selectedFoodNutritionOpen, setSelectedFoodNutritionOpen] = useState(false)
  const [expandedLogItems, setExpandedLogItems] = useState({})

  useEffect(() => {
    let isMounted = true

    const runSearch = async () => {
      if (!searchQuery.trim()) {
        setSearchResults([])
        return
      }

      try {
        const results = await searchFoods(searchQuery)
        if (isMounted) {
          setSearchResults(results)
        }
      } catch (error) {
        if (isMounted) {
          setSearchResults([])
          toast.error(error.message || 'Unable to search foods.')
        }
      }
    }

    const timeoutId = setTimeout(runSearch, 250)

    return () => {
      isMounted = false
      clearTimeout(timeoutId)
    }
  }, [searchQuery])

  const scaledNutrition = useMemo(() => {
    if (!selectedFood) {
      return null
    }

    return scaleFoodNutrition(selectedFood, quantity)
  }, [quantity, selectedFood])

  const handleFoodSelect = (food) => {
    setSelectedFood(food)
    setSearchQuery(food.dishName)
    setSearchResults([])
    setQuantity(100)
    setMealTime('morning')
    setSelectedFoodNutritionOpen(false)
  }

  const handleAddFood = async () => {
    if (!selectedFood) return

    setAddingFood(true)

    try {
      await addFoodToLog({
        food: selectedFood,
        quantity,
        mealTime
      })

      toast.success('Food added to your log.')
      setSelectedFood(null)
      setSearchQuery('')
      setQuantity(100)
      setMealTime('morning')
      setSelectedFoodNutritionOpen(false)
    } catch (error) {
      toast.error(error.message || 'Unable to add food.')
    } finally {
      setAddingFood(false)
    }
  }

  const handleRemoveLoggedItem = async (logId) => {
    if (!window.confirm('Delete this logged food item?')) {
      return
    }

    try {
      await removeFoodFromLog(logId)
      toast.success('Logged food deleted.')
    } catch (error) {
      toast.error(error.message || 'Unable to delete this logged item.')
    }
  }

  const handleClearAll = async () => {
    if (!window.confirm('Clear all food logs for today?')) {
      return
    }

    try {
      await clearFoodLog()
      toast.success("Today's food log cleared.")
    } catch (error) {
      toast.error(error.message || "Unable to clear today's log.")
    }
  }

  const toggleLoggedNutrition = (itemId) => {
    setExpandedLogItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId]
    }))
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Food Database</h1>
        <p className="text-gray-600 mt-2">
          Search foods from Supabase, scale nutrients by quantity, and track your daily intake.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6 min-w-0">
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search for food</label>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Search dish name from your Supabase foods table"
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('')
                      setSearchResults([])
                    }}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  >
                    x
                  </button>
                )}
              </div>
            </div>

            {foodSearchLoading && <div className="text-sm text-gray-500">Searching foods...</div>}

            {searchResults.length > 0 && (
              <div className="mt-4 border border-gray-200 rounded-lg max-h-72 overflow-y-auto">
                {searchResults.map((food) => (
                  <button
                    key={food.id}
                    type="button"
                    className="w-full p-4 border-b border-gray-100 hover:bg-gray-50 text-left last:border-b-0"
                    onClick={() => handleFoodSelect(food)}
                  >
                    <div className="flex flex-wrap justify-between items-center gap-4">
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 break-words">{food.dishName}</div>
                        <div className="text-sm text-gray-600">{food.calories.toFixed(1)} kcal per 100g</div>
                      </div>
                      <div className="text-sm text-green-700 font-medium">Select</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {selectedFood && scaledNutrition && (
              <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-5 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                  <div className="min-w-0">
                    <h3 className="text-xl font-semibold text-gray-900 break-words">{selectedFood.dishName}</h3>
                    <p className="text-sm text-gray-600">
                      All nutrition values are available in the dropdown and scaled from the foods table per 100g.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedFood(null)
                      setSelectedFoodNutritionOpen(false)
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    x
                  </button>
                </div>

                <div className="mb-5">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Meal Time</label>
                  <div className="flex flex-wrap gap-2">
                    {MEAL_TIMES.map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setMealTime(value)}
                        className={`rounded-full px-4 py-2 text-sm font-medium border transition ${
                          mealTime === value
                            ? 'bg-green-600 text-white border-green-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-green-400'
                        }`}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-5">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Quantity (grams)</label>
                  <div className="flex items-center">
                    <button
                      onClick={() => setQuantity((prev) => Math.max(1, prev - 10))}
                      className="h-11 w-11 rounded-l-lg border border-gray-300 bg-white flex items-center justify-center hover:bg-gray-100"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(event) => setQuantity(Math.max(1, parseInt(event.target.value, 10) || 1))}
                      className="h-11 w-full border-y border-gray-300 text-center min-w-0"
                    />
                    <button
                      onClick={() => setQuantity((prev) => prev + 10)}
                      className="h-11 w-11 rounded-r-lg border border-gray-300 bg-white flex items-center justify-center hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-4 mb-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="font-semibold text-gray-900">Nutrition Details</h4>
                      <p className="text-sm text-gray-600">Open the dropdown to view all nutrients for this serving.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedFoodNutritionOpen((prev) => !prev)}
                      className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:border-green-400 hover:text-green-700"
                    >
                      {selectedFoodNutritionOpen ? 'Hide details' : 'Show details'}
                    </button>
                  </div>

                  {selectedFoodNutritionOpen && (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                      {FOOD_NUTRIENT_FIELDS.map((field) => (
                        <div key={field.key} className="rounded-xl bg-gray-50 border border-gray-200 p-4 min-w-0">
                          <div className="text-sm text-gray-500">{field.label}</div>
                          <div className="text-lg font-semibold text-gray-900 break-words">
                            {scaledNutrition[field.key].toFixed(2)} {field.unit}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleAddFood}
                    disabled={addingFood}
                    className="rounded-xl bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {addingFood ? 'Adding...' : 'Add to Log'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-4">Popular Food Items</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {popularFoods.map((food) => (
                <button
                  key={food.id}
                  onClick={() => handleFoodSelect(food)}
                  className="p-4 border border-gray-200 rounded-xl hover:bg-gray-50 text-left min-w-0"
                >
                  <div className="font-medium text-gray-900 break-words">{food.dishName}</div>
                  <div className="text-sm text-gray-500 mt-1">{food.calories.toFixed(1)} kcal / 100g</div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <h3 className="font-semibold text-gray-900">Logged Items ({foodLog.length})</h3>
              {foodLogLoading && <span className="text-sm text-gray-500">Refreshing...</span>}
            </div>

            {foodLog.length > 0 ? (
              <div className="space-y-4">
                {foodLog.map((item) => {
                  const isExpanded = Boolean(expandedLogItems[item.id])

                  return (
                    <div key={item.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-4 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h4 className="font-semibold text-gray-900 break-words">{item.dishName}</h4>
                          <div className="text-sm text-gray-600 capitalize break-words">
                            {item.mealTime} | {item.quantity}g | {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveLoggedItem(item.id)}
                          className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                        >
                          x
                        </button>
                      </div>

                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() => toggleLoggedNutrition(item.id)}
                          className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:border-green-400 hover:text-green-700"
                        >
                          {isExpanded ? 'Hide nutrition details' : 'Show nutrition details'}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="mt-4 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                          {FOOD_NUTRIENT_FIELDS.map((field) => (
                            <div key={field.key} className="rounded-xl bg-white border border-gray-200 p-3 min-w-0">
                              <div className="text-xs text-gray-500">{field.label}</div>
                              <div className="text-sm font-semibold text-gray-900 break-words">
                                {Number(item[field.key] || 0).toFixed(2)} {field.unit}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center text-gray-500">
                No foods logged today. Search above and add your first meal.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 min-w-0">
          <FoodLogger
            todayLog={foodLog}
            nutritionSummary={nutritionSummary}
            dailyTargets={dailyTargets}
            onClearLog={handleClearAll}
          />
        </div>
      </div>
    </div>
  )
}

export default FoodDatabase
