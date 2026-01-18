import React, { createContext, useState, useContext, useEffect } from 'react'

const DietContext = createContext()

export const useDiet = () => {
  const context = useContext(DietContext)
  if (!context) throw new Error('useDiet must be used within a DietProvider')
  return context
}

export const DietProvider = ({ children }) => {
  // Initial state
  const getInitialDietState = () => {
    try {
      const savedDiet = localStorage.getItem('prakurti_diet')
      if (savedDiet) {
        const parsed = JSON.parse(savedDiet)
        // Ensure we have today's date
        const today = new Date().toDateString()
        if (parsed.dailyCalories?.date !== today) {
          // Reset for new day
          return {
            foodLog: [],
            dailyCalories: {
              target: 2200,
              consumed: 0,
              remaining: 2200,
              date: today,
              status: 'under'
            },
            dietPlan: parsed.dietPlan || generateDietPlan(null, 2200),
            availableFoods: []
          }
        }
        return parsed
      }
    } catch (error) {
      console.error('Error loading diet state:', error)
    }
    
    const today = new Date().toDateString()
    return {
      foodLog: [],
      dailyCalories: {
        target: 2200,
        consumed: 0,
        remaining: 2200,
        date: today,
        status: 'under'
      },
      dietPlan: generateDietPlan(null, 2200),
      availableFoods: []
    }
  }

  const [dietState, setDietState] = useState(getInitialDietState())

  // Generate diet plan based on prakriti
  function generateDietPlan(prakritiType, targetCalories) {
    const basePlan = {
      mode: 'auto',
      morning: [],
      afternoon: [],
      evening: [],
      totalCalories: 0
    }

    // Default plan if no prakriti
    if (!prakritiType) {
      basePlan.morning = [
        { id: 1, name: 'Warm Water with Lemon', quantity: 200, unit: 'ml', calories: 5, category: 'Beverage', time: '7:00 AM' },
        { id: 2, name: 'Oats Porridge', quantity: 150, unit: 'g', calories: 130, category: 'Breakfast', time: '8:00 AM' }
      ]
      basePlan.afternoon = [
        { id: 3, name: 'Chapati (2 pieces)', quantity: 2, unit: 'pieces', calories: 140, category: 'Lunch', time: '1:00 PM' },
        { id: 4, name: 'Mixed Vegetable Sabzi', quantity: 200, unit: 'g', calories: 120, category: 'Lunch', time: '1:00 PM' }
      ]
      basePlan.evening = [
        { id: 5, name: 'Fruit Salad', quantity: 150, unit: 'g', calories: 80, category: 'Snack', time: '5:00 PM' },
        { id: 6, name: 'Vegetable Khichdi', quantity: 200, unit: 'g', calories: 180, category: 'Dinner', time: '8:00 PM' }
      ]
      basePlan.totalCalories = 655
      return basePlan
    }

    // Prakriti-specific plans
    const plans = {
      'Vata': {
        morning: ['Warm Milk with Honey', 'Cooked Oats', 'Soaked Almonds'],
        afternoon: ['Rice', 'Moong Dal', 'Cooked Vegetables', 'Ghee'],
        evening: ['Khichdi', 'Warm Milk', 'Dates']
      },
      'Pitta': {
        morning: ['Cool Milk', 'Sweet Fruits', 'Coconut Water'],
        afternoon: ['Rice', 'Moong Dal', 'Cucumber Raita', 'Ghee'],
        evening: ['Rice', 'Bitter Gourd Sabzi', 'Buttermilk']
      },
      'Kapha': {
        morning: ['Warm Water with Lemon', 'Light Fruits', 'Herbal Tea'],
        afternoon: ['Barley Roti', 'Light Dal', 'Steamed Vegetables'],
        evening: ['Vegetable Soup', 'Quinoa', 'Ginger Tea']
      }
    }

    const selectedPlan = plans[prakritiType] || plans['Vata']
    
    // Generate items with calculated calories
    const caloriePerMeal = targetCalories / 3
    
    basePlan.morning = selectedPlan.morning.map((food, index) => ({
      id: index + 1,
      name: food,
      quantity: 100,
      unit: 'g',
      calories: Math.round(caloriePerMeal / selectedPlan.morning.length),
      category: 'Breakfast',
      time: index === 0 ? '7:00 AM' : '8:30 AM'
    }))

    basePlan.afternoon = selectedPlan.afternoon.map((food, index) => ({
      id: selectedPlan.morning.length + index + 1,
      name: food,
      quantity: 150,
      unit: 'g',
      calories: Math.round(caloriePerMeal / selectedPlan.afternoon.length),
      category: 'Lunch',
      time: '1:00 PM'
    }))

    basePlan.evening = selectedPlan.evening.map((food, index) => ({
      id: selectedPlan.morning.length + selectedPlan.afternoon.length + index + 1,
      name: food,
      quantity: 100,
      unit: 'g',
      calories: Math.round(caloriePerMeal / selectedPlan.evening.length),
      category: 'Dinner',
      time: index === 0 ? '7:00 PM' : '9:00 PM'
    }))

    basePlan.totalCalories = basePlan.morning.reduce((sum, item) => sum + item.calories, 0) +
                             basePlan.afternoon.reduce((sum, item) => sum + item.calories, 0) +
                             basePlan.evening.reduce((sum, item) => sum + item.calories, 0)
    
    return basePlan
  }

  // Recalculate daily calories whenever foodLog changes
  useEffect(() => {
    const consumed = dietState.foodLog.reduce((total, item) => total + (item.calories || 0), 0)
    const remaining = Math.max(0, dietState.dailyCalories.target - consumed)
    const percentage = (consumed / dietState.dailyCalories.target) * 100
    
    let status = 'under'
    if (percentage > 100) status = 'over'
    else if (percentage >= 90) status = 'on_track'
    
    setDietState(prev => {
      const newState = {
        ...prev,
        dailyCalories: {
          ...prev.dailyCalories,
          consumed,
          remaining,
          status
        }
      }
      
      // Save to localStorage
      try {
        localStorage.setItem('prakurti_diet', JSON.stringify(newState))
      } catch (error) {
        console.error('Error saving diet state:', error)
      }
      
      return newState
    })
  }, [dietState.foodLog])

  // Add food to log
  const addFoodToLog = (foodItem) => {
    const newFoodItem = {
      id: Date.now(),
      ...foodItem,
      timestamp: new Date().toISOString()
    }
    
    setDietState(prev => ({
      ...prev,
      foodLog: [...prev.foodLog, newFoodItem]
    }))
  }

  // Remove food from log
  const removeFoodFromLog = (id) => {
    setDietState(prev => ({
      ...prev,
      foodLog: prev.foodLog.filter(item => item.id !== id)
    }))
  }

  // Clear today's food log
  const clearFoodLog = () => {
    if (window.confirm('Clear all food logs for today?')) {
      setDietState(prev => ({
        ...prev,
        foodLog: []
      }))
    }
  }

  // Update diet plan
  const updateDietPlan = (timeSlot, updatedItems) => {
    setDietState(prev => {
      const newDietPlan = {
        ...prev.dietPlan,
        [timeSlot]: updatedItems
      }
      
      // Recalculate total calories
      newDietPlan.totalCalories = 
        newDietPlan.morning.reduce((sum, item) => sum + item.calories, 0) +
        newDietPlan.afternoon.reduce((sum, item) => sum + item.calories, 0) +
        newDietPlan.evening.reduce((sum, item) => sum + item.calories, 0)
      
      const newState = {
        ...prev,
        dietPlan: newDietPlan
      }
      
      try {
        localStorage.setItem('prakurti_diet', JSON.stringify(newState))
      } catch (error) {
        console.error('Error saving diet state:', error)
      }
      
      return newState
    })
  }

  // Update diet mode
  const updateDietMode = (mode) => {
    setDietState(prev => ({
      ...prev,
      dietPlan: {
        ...prev.dietPlan,
        mode
      }
    }))
  }

  // Add item to diet plan
  const addItemToDietPlan = (timeSlot, foodItem) => {
    const newItem = {
      id: Date.now(),
      ...foodItem,
      time: 'Custom'
    }

    const updatedItems = [...dietState.dietPlan[timeSlot], newItem]
    updateDietPlan(timeSlot, updatedItems)
  }

  // Update diet item quantity
  const updateDietItemQuantity = (timeSlot, itemId, newQuantity) => {
    const updatedItems = dietState.dietPlan[timeSlot].map(item => {
      if (item.id === itemId) {
        const caloriePerUnit = item.calories / item.quantity
        const newCalories = Math.round(caloriePerUnit * newQuantity)
        return {
          ...item,
          quantity: newQuantity,
          calories: newCalories
        }
      }
      return item
    })

    updateDietPlan(timeSlot, updatedItems)
  }

  // Remove item from diet plan
  const removeItemFromDietPlan = (timeSlot, itemId) => {
    const updatedItems = dietState.dietPlan[timeSlot].filter(item => item.id !== itemId)
    updateDietPlan(timeSlot, updatedItems)
  }

  // Regenerate diet plan (when prakriti changes)
  const regenerateDietPlan = (prakriti, targetCalories = 2200) => {
    const newDietPlan = generateDietPlan(prakriti, targetCalories)
    setDietState(prev => ({
      ...prev,
      dietPlan: newDietPlan
    }))
  }

  const value = {
    ...dietState,
    addFoodToLog,
    removeFoodFromLog,
    updateDietPlan,
    updateDietMode,
    clearFoodLog,
    addItemToDietPlan,
    updateDietItemQuantity,
    removeItemFromDietPlan,
    regenerateDietPlan
  }

  return <DietContext.Provider value={value}>{children}</DietContext.Provider>
}

export default DietContext