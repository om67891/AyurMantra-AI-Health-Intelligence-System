import React, { createContext, useState, useContext, useEffect } from 'react'

const UserContext = createContext()

export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

export const UserProvider = ({ children }) => {
  // Get initial state from localStorage
  const getInitialUserState = () => {
    try {
      const savedUser = localStorage.getItem('prakurti_user')
      if (savedUser) {
        const parsed = JSON.parse(savedUser)
        // Ensure backward compatibility
        return {
          profile: {
            name: parsed.profile?.name || 'Guest User',
            email: parsed.profile?.email || 'guest@example.com',
            age: parsed.profile?.age || 30,
            gender: parsed.profile?.gender || 'prefer-not-to-say',
            height: parsed.profile?.height || 170,
            weight: parsed.profile?.weight || 65,
            location: parsed.profile?.location || 'India',
            avatar: parsed.profile?.avatar || 'GU'
          },
          prakriti: parsed.prakriti || null, // Single source of truth
          doshaScores: parsed.doshaScores || { vata: 0, pitta: 0, kapha: 0 },
          healthMetrics: parsed.healthMetrics || {
            bmi: 22.5,
            bmiStatus: 'Normal',
            lastCheckup: new Date().toISOString().split('T')[0],
            bloodGroup: 'Not set'
          },
          preferences: parsed.preferences || {
            language: 'EN',
            notifications: true,
            darkMode: false,
            measurement: 'metric'
          }
        }
      }
    } catch (error) {
      console.error('Error loading user state:', error)
    }
    
    // Default state for new users
    return {
      profile: {
        name: 'Guest User',
        email: 'guest@example.com',
        age: 30,
        gender: 'prefer-not-to-say',
        height: 170,
        weight: 65,
        location: 'India',
        avatar: 'GU'
      },
      prakriti: null, // NULL = assessment not completed
      doshaScores: { vata: 0, pitta: 0, kapha: 0 },
      healthMetrics: {
        bmi: 22.5,
        bmiStatus: 'Normal',
        lastCheckup: new Date().toISOString().split('T')[0],
        bloodGroup: 'Not set'
      },
      preferences: {
        language: 'EN',
        notifications: true,
        darkMode: false,
        measurement: 'metric'
      }
    }
  }

  const [userState, setUserState] = useState(getInitialUserState())

  // Persist to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem('prakurti_user', JSON.stringify(userState))
    } catch (error) {
      console.error('Error saving user state:', error)
    }
  }, [userState])

  // Set prakriti after assessment
  const setPrakriti = (prakriti, doshaScores) => {
    setUserState(prev => ({
      ...prev,
      prakriti,
      doshaScores: doshaScores || prev.doshaScores,
      // Assessment is now complete
    }))
  }

  // Update profile
  const updateProfile = (profileData) => {
    setUserState(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...profileData
      }
    }))
  }

  // Update dosha scores
  const updateDoshaScores = (scores) => {
    setUserState(prev => ({
      ...prev,
      doshaScores: {
        ...prev.doshaScores,
        ...scores
      }
    }))
  }

  // Update preferences
  const updatePreferences = (preferences) => {
    setUserState(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        ...preferences
      }
    }))
  }

  // Calculate BMI from current profile
  const calculateBMI = () => {
    const heightInMeters = userState.profile.height / 100
    const bmi = userState.profile.weight / (heightInMeters * heightInMeters)
    let bmiStatus = 'Underweight'
    if (bmi >= 18.5 && bmi < 25) bmiStatus = 'Normal'
    else if (bmi >= 25 && bmi < 30) bmiStatus = 'Overweight'
    else if (bmi >= 30) bmiStatus = 'Obese'

    const newHealthMetrics = {
      ...userState.healthMetrics,
      bmi: parseFloat(bmi.toFixed(1)),
      bmiStatus
    }

    setUserState(prev => ({
      ...prev,
      healthMetrics: newHealthMetrics
    }))

    return { bmi: parseFloat(bmi.toFixed(1)), bmiStatus }
  }

  // Clear prakriti (for testing/reset)
  const clearPrakriti = () => {
    setUserState(prev => ({
      ...prev,
      prakriti: null,
      doshaScores: { vata: 0, pitta: 0, kapha: 0 }
    }))
  }

  const value = {
    ...userState,
    setPrakriti,
    updateProfile,
    updateDoshaScores,
    updatePreferences,
    calculateBMI,
    clearPrakriti
  }

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

export default UserContext