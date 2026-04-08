import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'
import { supabase } from '../lib/supabase'
import { aggregateNutrition, DAILY_TARGETS, mapFoodRow, scaleFoodNutrition } from '../utils/foodNutrition'

const DietContext = createContext()

const USER_ACTIVITY_TABLE = import.meta.env.VITE_SUPABASE_USER_ACTIVITY_TABLE || 'user_activity'
const FOODS_TABLE = import.meta.env.VITE_SUPABASE_FOODS_TABLE || 'foods'
const USER_ACTIVITY_CREATED_AT_COLUMN = import.meta.env.VITE_SUPABASE_USER_ACTIVITY_CREATED_AT_COLUMN || 'consumed_at'
const USER_ACTIVITY_QUANTITY_COLUMN = import.meta.env.VITE_SUPABASE_USER_ACTIVITY_QUANTITY_COLUMN || 'quantity'

const getDateBounds = (dateInput = new Date()) => {
  const sourceDate = dateInput instanceof Date ? dateInput : new Date(dateInput)
  const start = new Date(sourceDate.getFullYear(), sourceDate.getMonth(), sourceDate.getDate())
  const end = new Date(sourceDate.getFullYear(), sourceDate.getMonth(), sourceDate.getDate() + 1)

  return {
    startIso: start.toISOString(),
    endIso: end.toISOString(),
    label: start.toDateString()
  }
}

const mapActivityRowsToLogItems = (activityRows, foodRows) => {
  const foodsById = new Map((foodRows || []).map((row) => [row.id, mapFoodRow(row)]))

  return (activityRows || [])
    .map((row) => {
      const food = foodsById.get(row.food_id)
      if (!food) {
        return null
      }

      const quantity = Number(row[USER_ACTIVITY_QUANTITY_COLUMN]) || 100
      const scaled = scaleFoodNutrition(food, quantity)

      return {
        id: row.id,
        userId: row.user_id,
        foodId: row.food_id,
        mealTime: row.meal_time || '',
        createdAt: row[USER_ACTIVITY_CREATED_AT_COLUMN],
        quantity,
        dishName: food.dishName,
        foodName: food.dishName,
        name: food.dishName,
        ...scaled
      }
    })
    .filter(Boolean)
}

export const useDiet = () => {
  const context = useContext(DietContext)
  if (!context) throw new Error('useDiet must be used within a DietProvider')
  return context
}

export const DietProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth()
  const [foodLog, setFoodLog] = useState([])
  const [popularFoods, setPopularFoods] = useState([])
  const [dietPlan, setDietPlan] = useState({
    mode: 'auto',
    morning: [],
    afternoon: [],
    evening: [],
    totalCalories: 0
  })
  const [foodLogLoading, setFoodLogLoading] = useState(false)
  const [foodHistory, setFoodHistory] = useState([])
  const [foodHistoryLoading, setFoodHistoryLoading] = useState(false)
  const [foodSearchLoading, setFoodSearchLoading] = useState(false)
  const [popularFoodsLoading, setPopularFoodsLoading] = useState(false)

  const { startIso, endIso, label } = useMemo(() => getDateBounds(), [])

  const nutritionSummary = useMemo(() => aggregateNutrition(foodLog), [foodLog])

  const dailyCalories = useMemo(() => {
    const consumed = nutritionSummary.calories
    const remaining = Math.max(0, DAILY_TARGETS.calories - consumed)
    const percentage = (consumed / DAILY_TARGETS.calories) * 100

    let status = 'under'
    if (percentage > 100) status = 'over'
    else if (percentage >= 90) status = 'on_track'

    return {
      target: DAILY_TARGETS.calories,
      consumed,
      remaining,
      date: label,
      status
    }
  }, [label, nutritionSummary.calories])

  const loadPopularFoods = async () => {
    if (!supabase) {
      setPopularFoods([])
      return
    }

    setPopularFoodsLoading(true)

    const { data, error } = await supabase
      .from(FOODS_TABLE)
      .select('*')
      .limit(8)

    setPopularFoodsLoading(false)

    if (error) {
      console.error('Error loading popular foods:', error)
      setPopularFoods([])
      return
    }

    setPopularFoods((data || []).map(mapFoodRow))
  }

  const fetchMappedFoodLog = async ({ startIso: rangeStartIso, endIso: rangeEndIso }) => {
    if (!supabase || !isAuthenticated || !user?.id) {
      return []
    }

    let activityQuery = supabase
      .from(USER_ACTIVITY_TABLE)
      .select('*')
      .eq('user_id', user.id)
      .order(USER_ACTIVITY_CREATED_AT_COLUMN, { ascending: false })

    if (rangeStartIso) {
      activityQuery = activityQuery.gte(USER_ACTIVITY_CREATED_AT_COLUMN, rangeStartIso)
    }

    if (rangeEndIso) {
      activityQuery = activityQuery.lt(USER_ACTIVITY_CREATED_AT_COLUMN, rangeEndIso)
    }

    const { data: activityRows, error: activityError } = await activityQuery

    if (activityError) {
      throw activityError
    }

    const foodIds = [...new Set((activityRows || []).map((row) => row.food_id).filter(Boolean))]

    if (foodIds.length === 0) {
      return []
    }

    const { data: foodRows, error: foodsError } = await supabase
      .from(FOODS_TABLE)
      .select('*')
      .in('id', foodIds)

    if (foodsError) {
      throw foodsError
    }

    return mapActivityRowsToLogItems(activityRows, foodRows)
  }

  const loadFoodLog = async (dateInput = new Date()) => {
    if (!supabase || !isAuthenticated || !user?.id) {
      setFoodLog([])
      return
    }

    const bounds = getDateBounds(dateInput)
    setFoodLogLoading(true)

    try {
      const mappedLog = await fetchMappedFoodLog({
        startIso: bounds.startIso,
        endIso: bounds.endIso
      })

      setFoodLog(mappedLog)
      return mappedLog
    } catch (error) {
      console.error('Error loading user activity:', error)
      setFoodLog([])
      return []
    } finally {
      setFoodLogLoading(false)
    }
  }

  const loadFoodHistory = async () => {
    if (!supabase || !isAuthenticated || !user?.id) {
      setFoodHistory([])
      return []
    }

    setFoodHistoryLoading(true)

    try {
      const mappedHistory = await fetchMappedFoodLog({})
      setFoodHistory(mappedHistory)
      return mappedHistory
    } catch (error) {
      console.error('Error loading food history:', error)
      setFoodHistory([])
      return []
    } finally {
      setFoodHistoryLoading(false)
    }
  }

  useEffect(() => {
    loadPopularFoods()
  }, [])

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setFoodLog([])
      setFoodHistory([])
      return
    }

    loadFoodLog()
  }, [isAuthenticated, user?.id])

  const searchFoods = async (query) => {
    if (!supabase || !query.trim()) {
      return []
    }

    setFoodSearchLoading(true)
    const safeQuery = query.trim()

    const { data, error } = await supabase
      .from(FOODS_TABLE)
      .select('*')
      .ilike('Dish Name', `%${safeQuery}%`)
      .limit(10)

    setFoodSearchLoading(false)

    if (error) {
      console.error('Error searching foods:', error)
      throw new Error(error.message || 'Unable to search foods right now.')
    }

    return (data || []).map(mapFoodRow)
  }

  const addFoodToLog = async ({ food, quantity, mealTime }) => {
    if (!supabase || !user?.id) {
      throw new Error('You must be logged in to add food.')
    }

    const payload = {
      user_id: user.id,
      food_id: food.id,
      meal_time: mealTime,
      [USER_ACTIVITY_QUANTITY_COLUMN]: Number(quantity)
    }

    const { data, error } = await supabase
      .from(USER_ACTIVITY_TABLE)
      .insert(payload)
      .select()
      .single()

    if (error) {
      throw new Error(error.message || 'Unable to add food to log.')
    }

    const scaled = scaleFoodNutrition(food, quantity)
    const newItem = {
      id: data.id,
      userId: user.id,
      foodId: food.id,
      mealTime,
      createdAt: data[USER_ACTIVITY_CREATED_AT_COLUMN],
      quantity: Number(quantity),
      dishName: food.dishName,
      foodName: food.dishName,
      name: food.dishName,
      ...scaled
    }

    setFoodLog((prev) => [newItem, ...prev])
    setFoodHistory((prev) => [newItem, ...prev])
    return newItem
  }

  const removeFoodFromLog = async (id) => {
    if (!supabase || !user?.id) {
      throw new Error('You must be logged in to remove food.')
    }

    const { error } = await supabase
      .from(USER_ACTIVITY_TABLE)
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      throw new Error(error.message || 'Unable to delete this food log.')
    }

    setFoodLog((prev) => prev.filter((item) => item.id !== id))
    setFoodHistory((prev) => prev.filter((item) => item.id !== id))
  }

  const clearFoodLog = async () => {
    if (!supabase || !user?.id) {
      throw new Error('You must be logged in to clear food logs.')
    }

    const { error } = await supabase
      .from(USER_ACTIVITY_TABLE)
      .delete()
      .eq('user_id', user.id)
      .gte(USER_ACTIVITY_CREATED_AT_COLUMN, startIso)
      .lt(USER_ACTIVITY_CREATED_AT_COLUMN, endIso)

    if (error) {
      throw new Error(error.message || 'Unable to clear today\'s food logs.')
    }

    setFoodLog([])
    setFoodHistory((prev) =>
      prev.filter((item) => item.createdAt < startIso || item.createdAt >= endIso)
    )
  }

  const updateDietPlan = (timeSlot, updatedItems) => {
    setDietPlan((prev) => {
      const nextDietPlan = {
        ...prev,
        [timeSlot]: updatedItems
      }

      nextDietPlan.totalCalories =
        nextDietPlan.morning.reduce((sum, item) => sum + item.calories, 0) +
        nextDietPlan.afternoon.reduce((sum, item) => sum + item.calories, 0) +
        nextDietPlan.evening.reduce((sum, item) => sum + item.calories, 0)

      return nextDietPlan
    })
  }

  const updateDietMode = (mode) => {
    setDietPlan((prev) => ({
      ...prev,
      mode
    }))
  }

  const addItemToDietPlan = (timeSlot, foodItem) => {
    const newItem = {
      id: Date.now(),
      ...foodItem,
      time: 'Custom'
    }

    updateDietPlan(timeSlot, [...dietPlan[timeSlot], newItem])
  }

  const updateDietItemQuantity = (timeSlot, itemId, newQuantity) => {
    const updatedItems = dietPlan[timeSlot].map((item) => {
      if (item.id === itemId) {
        const caloriePerUnit = item.calories / item.quantity
        return {
          ...item,
          quantity: newQuantity,
          calories: Math.round(caloriePerUnit * newQuantity)
        }
      }

      return item
    })

    updateDietPlan(timeSlot, updatedItems)
  }

  const removeItemFromDietPlan = (timeSlot, itemId) => {
    updateDietPlan(
      timeSlot,
      dietPlan[timeSlot].filter((item) => item.id !== itemId)
    )
  }

  const regenerateDietPlan = (_prakriti, targetCalories = DAILY_TARGETS.calories) => {
    setDietPlan((prev) => ({
      ...prev,
      totalCalories: targetCalories
    }))
  }

  const value = {
    foodLog,
    popularFoods,
    dietPlan,
    dailyCalories,
    nutritionSummary,
    dailyTargets: DAILY_TARGETS,
    foodLogLoading,
    foodHistory,
    foodHistoryLoading,
    foodSearchLoading,
    popularFoodsLoading,
    searchFoods,
    addFoodToLog,
    removeFoodFromLog,
    clearFoodLog,
    loadFoodLog,
    loadFoodHistory,
    loadPopularFoods,
    updateDietPlan,
    updateDietMode,
    addItemToDietPlan,
    updateDietItemQuantity,
    removeItemFromDietPlan,
    regenerateDietPlan
  }

  return <DietContext.Provider value={value}>{children}</DietContext.Provider>
}

export default DietContext
