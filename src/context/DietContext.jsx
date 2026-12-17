import React, { createContext, useContext, useCallback, useEffect, useMemo, useState } from 'react'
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
      const food = foodsById.get(row.food_id) || {dishName: 'Food unavailable'}
      const quantity = row[USER_ACTIVITY_QUANTITY_COLUMN]
      const scaled = scaleFoodNutrition(food, quantity)

      return {
        id: row.id,
        userId: row.user_id,
        foodId: row.food_id,
        food,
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

// Context and its public hook share one module.
// eslint-disable-next-line react-refresh/only-export-components
export const useDiet = () => {
  const context = useContext(DietContext)
  if (!context) throw new Error('useDiet must be used within a DietProvider')
  return context
}

export const DietProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth()
  const [foodLog, setFoodLog] = useState([])
  const [popularFoods, setPopularFoods] = useState([])
  const planKey = user?.id ? 'ayur:plan:' + user.id : null
  const [dietPlan, setDietPlan] = useState({ morning: [], afternoon: [], evening: [] })
  const [dietPlanMeta, setDietPlanMeta] = useState(null)

  useEffect(() => {
    if (!user?.id) {
      setDietPlan({ morning: [], afternoon: [], evening: [] })
      setDietPlanMeta(null)
      return
    }
    try {
      const saved = JSON.parse(localStorage.getItem('ayur:plan:' + user.id))
      if (saved && ['morning', 'afternoon', 'evening'].every((slot) => Array.isArray(saved[slot]))) {
        setDietPlan({
          morning: saved.morning,
          afternoon: saved.afternoon,
          evening: saved.evening
        })
        setDietPlanMeta(saved.aiMeta || null)
        return
      }
    } catch {
      /* Private browsing can block storage. */
    }
    setDietPlan({ morning: [], afternoon: [], evening: [] })
    setDietPlanMeta(null)
  }, [user?.id])

  const saveDietPlan = () => {
    if (!planKey) return
    localStorage.setItem(
      planKey,
      JSON.stringify({
        ...dietPlan,
        ...(dietPlanMeta ? { aiMeta: dietPlanMeta } : {})
      })
    )
  }
  const [foodLogError, setFoodLogError] = useState(false)
  const [foodLogLoading, setFoodLogLoading] = useState(false)
  const [foodHistory, setFoodHistory] = useState([])
  const [foodHistoryError, setFoodHistoryError] = useState(false)
  const [foodHistoryLoading, setFoodHistoryLoading] = useState(false)
  const [foodSearchLoading, setFoodSearchLoading] = useState(false)
  const [popularFoodsError, setPopularFoodsError] = useState(false)
  const [popularFoodsLoading, setPopularFoodsLoading] = useState(false)

  const { label } = getDateBounds()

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

    setPopularFoodsError(false)
    setPopularFoodsLoading(true)

    const { data, error } = await supabase
      .from(FOODS_TABLE)
      .select('*')
      .limit(8)

    setPopularFoodsLoading(false)

    if (error) {
      setPopularFoodsError(true)
      setPopularFoods([])
      return
    }

    setPopularFoods((data || []).map(mapFoodRow))
  }

  const fetchMappedFoodLog = useCallback(async ({ startIso: rangeStartIso, endIso: rangeEndIso }) => {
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
      return mapActivityRowsToLogItems(activityRows, [])
    }

    const { data: foodRows, error: foodsError } = await supabase
      .from(FOODS_TABLE)
      .select('*')
      .in('id', foodIds)

    if (foodsError) {
      throw foodsError
    }

    return mapActivityRowsToLogItems(activityRows, foodRows)
  }, [isAuthenticated, user?.id])

  const loadFoodLog = useCallback(async (dateInput = new Date()) => {
    if (!supabase || !isAuthenticated || !user?.id) {
      setFoodLog([])
      return
    }

    const bounds = getDateBounds(dateInput)
    setFoodLogError(false)
    setFoodLogLoading(true)

    try {
      const mappedLog = await fetchMappedFoodLog({
        startIso: bounds.startIso,
        endIso: bounds.endIso
      })

      setFoodLog(mappedLog)
      return mappedLog
    } catch {
      setFoodLogError(true)
      setFoodLog([])
      return []
    } finally {
      setFoodLogLoading(false)
    }
  }, [isAuthenticated, user?.id, fetchMappedFoodLog])

  const loadFoodHistory = useCallback(async () => {
    if (!supabase || !isAuthenticated || !user?.id) {
      setFoodHistory([])
      return []
    }

    setFoodHistoryError(false)
    setFoodHistoryLoading(true)

    try {
      const mappedHistory = await fetchMappedFoodLog({})
      setFoodHistory(mappedHistory)
      return mappedHistory
    } catch {
      setFoodHistoryError(true)
      setFoodHistory([])
      return []
    } finally {
      setFoodHistoryLoading(false)
    }
  }, [isAuthenticated, user?.id, fetchMappedFoodLog])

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
  }, [isAuthenticated, user?.id, loadFoodLog])

  const searchFoods = useCallback(async (query) => {
    if (!supabase || !query.trim()) {
      return []
    }

    setFoodSearchLoading(true)
    const safeQuery = query.trim()

    const { data, error } = await supabase
      .from(FOODS_TABLE)
      .select('*')
      .ilike('dish_name', `%${safeQuery}%`)
      .limit(10)

    setFoodSearchLoading(false)

    if (error) {

      throw new Error(error.message || 'Unable to search foods right now.')
    }

    return (data || []).map(mapFoodRow)
  }, [])

  const addFoodToLog = async ({ food, quantity, mealTime }) => {
    if (!supabase || !user?.id) {
      throw new Error('You must be logged in to add food.')
    }

    if (!Number.isFinite(Number(quantity)) || quantity <= 0) throw new Error('Enter a quantity in grams.')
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
      food,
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
    const { startIso, endIso } = getDateBounds()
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

  const updateDietPlan = (slot,items) => setDietPlan(prev=>({...prev,[slot]:items}))

  const addItemToDietPlan = (slot,food,quantity) => {
    const item = { id:crypto.randomUUID(), food, ...scaleFoodNutrition(food,quantity) }
    updateDietPlan(slot,[...dietPlan[slot],item])
  }

  const updateDietItemQuantity = (slot,id,grams) => {
    if (!Number.isFinite(grams) || grams <= 0) return
    updateDietPlan(slot,dietPlan[slot].map(item => item.id === id
      ? {...item,...scaleFoodNutrition(item.food,grams)} : item))
  }

  const removeItemFromDietPlan = (timeSlot, itemId) => {
    updateDietPlan(
      timeSlot,
      dietPlan[timeSlot].filter((item) => item.id !== itemId)
    )
  }

  const regenerateDietPlan = async () => {
    const history = await loadFoodHistory()
    const next = { morning:[], afternoon:[], evening:[] }
    for (const item of history) {
      if (!item.quantity || !item.food.id || item.calories == null) continue
      const slot = item.mealTime === 'night' ? 'evening' : item.mealTime
      if (Object.hasOwn(next,slot) && !next[slot].length) {
        next[slot].push({id:crypto.randomUUID(),food:item.food,...scaleFoodNutrition(item.food,item.quantity)})
      }
    }
    if (!Object.values(next).flat().length) return false
    setDietPlan(next)
    setDietPlanMeta(null)
    return true
  }

  const generateAiDietPlan = async ({ accessToken, preferences, consent, usePersonalContext = true }) => {
    if (!accessToken) {
      throw new Error('Authentication required.')
    }
    if (usePersonalContext && consent !== true) {
      throw new Error('Consent is required to include personal records.')
    }
    const response = await fetch('/api/chatbot/query', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        mode: 'diet',
        consent: Boolean(usePersonalContext && consent),
        usePersonalContext,
        offset: new Date().getTimezoneOffset(),
        preferences: preferences
          ? {
              dietaryPreference: preferences.dietaryPreference,
              allergies: preferences.allergies,
              goal: preferences.goal
            }
          : undefined
      })
    })
    const body = await response.json().catch(() => ({}))
    if (response.status === 429) {
      throw new Error('Please wait a minute before generating another AI meal plan.')
    }
    if (!response.ok || !body?.plan) {
      throw new Error(body?.error || 'AI meal planning is currently unavailable.')
    }

    const slots = ['morning', 'afternoon', 'evening']
    const next = { morning: [], afternoon: [], evening: [] }
    for (const slot of slots) {
      next[slot] = (body.plan[slot] || []).map((entry) => ({
        id: crypto.randomUUID(),
        food: entry.food,
        ...scaleFoodNutrition(entry.food, entry.quantity),
        aiReason: entry.aiReason || ''
      }))
    }

    setDietPlan(next)
    setDietPlanMeta({
      summary: body.summary || '',
      ayurvedicNotes: body.ayurvedicNotes || '',
      limitations: body.limitations || '',
      slotReasons: body.slotReasons || {},
      usedPersonalContext: usePersonalContext,
      meta: body.meta || null
    })
    return body
  }

  const suggestPlan = async prakriti => {
    // Presentation groups follow the existing warm, mild and light food guidance.
    // They are not dosha-effect scores or portion prescriptions.
    const groups = {
      Vata:['porridge','mixed dal','plain khitchdi'],
      Pitta:['idli','curd rice','washed moong dal'],
      Kapha:['vegetable upma','sprouted moong','arhar with spinach']
    }
    const types = prakriti.split('-').filter(key=>groups[key])
    if (!types.length) return false
    const terms = [0,1,2].map(i=>groups[types[i%types.length]][i])
    const {data,error} = await supabase.from(FOODS_TABLE).select('*')
      .or(terms.map(term=>'dish_name.ilike.*'+term+'*').join(',')).order('id').limit(60)
    if (error) throw error
    const foods = data.map(mapFoodRow).filter(food=>food.calories > 0)
    const next = {morning:[],afternoon:[],evening:[]}
    for (const [index,slot] of Object.keys(next).entries()) {
      const food = foods.find(item=>item.dishName.toLowerCase().includes(terms[index]))
      if (!food) return false
      const quantity = [...foodLog,...foodHistory].find(row=>row.foodId === food.id && row.quantity)?.quantity || 100
      next[slot].push({id:crypto.randomUUID(),food,...scaleFoodNutrition(food,quantity)})
    }
    setDietPlan(next)
    setDietPlanMeta(null)
    return true
  }

  const value = {
    foodLog,
    popularFoods,
    dietPlan,
    dietPlanMeta,
    setDietPlanMeta,
    dailyCalories,
    nutritionSummary,
    dailyTargets: DAILY_TARGETS,
    foodLogError,
    foodLogLoading,
    foodHistory,
    foodHistoryError,
    foodHistoryLoading,
    foodSearchLoading,
    popularFoodsError,
    popularFoodsLoading,
    searchFoods,
    addFoodToLog,
    removeFoodFromLog,
    clearFoodLog,
    loadFoodLog,
    loadFoodHistory,
    loadPopularFoods,
    updateDietPlan,
    saveDietPlan,
    addItemToDietPlan,
    updateDietItemQuantity,
    removeItemFromDietPlan,
    suggestPlan,
    regenerateDietPlan,
    generateAiDietPlan
  }

  return <DietContext.Provider value={value}>{children}</DietContext.Provider>
}

export default DietContext
