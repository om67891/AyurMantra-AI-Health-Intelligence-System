import React, { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { supabase } from '../lib/supabase'

const UserContext = createContext()
const PROFILE_TABLE_CANDIDATES = [
  import.meta.env.VITE_SUPABASE_PROFILE_TABLE,
  'profile',
  'profiles'
].filter(Boolean)
const PROFILE_GENDER_COLUMN = import.meta.env.VITE_SUPABASE_PROFILE_GENDER_COLUMN || 'gender'
const PROFILE_BMI_COLUMN = import.meta.env.VITE_SUPABASE_PROFILE_BMI_COLUMN || 'BMI'

const DEFAULT_PROFILE = {
  id: '',
  name: 'Guest User',
  email: 'guest@example.com',
  age: '',
  gender: '',
  role: 'user',
  height: '',
  weight: '',
  bmi: '',
  bmiStatus: '',
  createdAt: null,
  avatar: 'GU'
}

const DEFAULT_STATE = {
  profile: DEFAULT_PROFILE,
  prakriti: null,
  doshaScores: { vata: 0, pitta: 0, kapha: 0 },
  healthMetrics: {
    bmi: '',
    bmiStatus: '',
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

const REQUIRED_PROFILE_FIELDS = ['name', 'age', 'gender', 'role', 'height', 'weight']

const calculateBMIValues = (height, weight) => {
  const parsedHeight = Number(height)
  const parsedWeight = Number(weight)

  if (!parsedHeight || !parsedWeight) {
    return { bmi: '', bmiStatus: '' }
  }

  const heightInMeters = parsedHeight / 100
  const bmiValue = parsedWeight / (heightInMeters * heightInMeters)
  const bmi = Number(bmiValue.toFixed(1))

  let bmiStatus = 'Underweight'
  if (bmi >= 18.5 && bmi < 25) bmiStatus = 'Normal'
  else if (bmi >= 25 && bmi < 30) bmiStatus = 'Overweight'
  else if (bmi >= 30) bmiStatus = 'Obese'

  return { bmi, bmiStatus }
}

const getInitials = (name) =>
  (name || 'Guest User')
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'GU'

const mapProfileRowToState = (row, authUser) => {
  const bmi = row?.[PROFILE_BMI_COLUMN] ?? row?.BMI ?? row?.bmi ?? ''
  const bmiStatus = row?.bmi_status ?? ''

  return {
    id: row?.id || authUser?.id || '',
    name: row?.name || authUser?.name || 'Guest User',
    email: authUser?.email || 'guest@example.com',
    age: row?.age ?? '',
    gender: row?.[PROFILE_GENDER_COLUMN] || row?.gender || row?.geneder || '',
    role: row?.role || 'user',
    height: row?.height ?? '',
    weight: row?.weight ?? '',
    bmi,
    bmiStatus,
    createdAt: row?.created_at || null,
    avatar: getInitials(row?.name || authUser?.name)
  }
}

const getInitialUserState = () => {
  try {
    const savedUser = localStorage.getItem('prakurti_user')
    if (savedUser) {
      const parsed = JSON.parse(savedUser)
      return {
        profile: {
          ...DEFAULT_PROFILE,
          ...parsed.profile
        },
        prakriti: parsed.prakriti || null,
        doshaScores: parsed.doshaScores || { vata: 0, pitta: 0, kapha: 0 },
        healthMetrics: parsed.healthMetrics || DEFAULT_STATE.healthMetrics,
        preferences: parsed.preferences || DEFAULT_STATE.preferences
      }
    }
  } catch (error) {
    console.error('Error loading user state:', error)
  }

  return DEFAULT_STATE
}

export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

export const UserProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth()
  const [userState, setUserState] = useState(getInitialUserState)
  const [profileLoading, setProfileLoading] = useState(false)
  const [assessmentLoading, setAssessmentLoading] = useState(false)
  const [profileInitialized, setProfileInitialized] = useState(false)
  const [profileTableName, setProfileTableName] = useState(PROFILE_TABLE_CANDIDATES[0] || 'profile')
  const [hasProfileRecord, setHasProfileRecord] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem('prakurti_user', JSON.stringify(userState))
    } catch (error) {
      console.error('Error saving user state:', error)
    }
  }, [userState])

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setProfileInitialized(false)
      setHasProfileRecord(false)
      setUserState(DEFAULT_STATE)
      return
    }

    setUserState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        id: user.id || prev.profile.id,
        name: user.name || prev.profile.name,
        email: user.email || prev.profile.email,
        avatar: user.avatar || prev.profile.avatar
      }
    }))
  }, [isAuthenticated, user])

  const fetchProfileFromCandidateTables = async (userId) => {
    let lastError = null

    for (const tableName of PROFILE_TABLE_CANDIDATES) {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (!error) {
        return { data, tableName }
      }

      lastError = error

      if (!error.message?.toLowerCase().includes('schema cache')) {
        throw error
      }
    }

    throw lastError
  }

  const loadLatestAssessment = async (userId) => {
    if (!supabase || !userId) {
      return null
    }

    const { data, error } = await supabase
      .from('results')
      .select('dominant_dosha, vata_total, pitta_total, kapha_total, created_at')
      .eq('user_id', userId)
      .eq('is_final', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) {
      throw error
    }

    return data
  }

  useEffect(() => {
    if (!isAuthenticated || !user?.id || !supabase) {
      return
    }

    const loadProfile = async () => {
      setProfileLoading(true)
      setAssessmentLoading(true)

      try {
        const [profileResult, assessmentResult] = await Promise.allSettled([
          fetchProfileFromCandidateTables(user.id),
          loadLatestAssessment(user.id)
        ])

        const latestAssessment =
          assessmentResult.status === 'fulfilled' ? assessmentResult.value : null

        if (assessmentResult.status === 'rejected') {
          console.error('Error loading latest assessment:', assessmentResult.reason)
        }

        if (profileResult.status === 'fulfilled') {
          const { data, tableName } = profileResult.value
          setProfileTableName(tableName)
          setHasProfileRecord(Boolean(data))

          setUserState((prev) => {
            const nextProfile = mapProfileRowToState(data, user)

            return {
              ...prev,
              profile: {
                ...DEFAULT_PROFILE,
                ...nextProfile
              },
              prakriti: latestAssessment?.dominant_dosha || null,
              doshaScores: latestAssessment
                ? {
                    vata: latestAssessment.vata_total || 0,
                    pitta: latestAssessment.pitta_total || 0,
                    kapha: latestAssessment.kapha_total || 0
                  }
                : { vata: 0, pitta: 0, kapha: 0 },
              healthMetrics: {
                ...prev.healthMetrics,
                bmi: nextProfile.bmi,
                bmiStatus: nextProfile.bmiStatus
              }
            }
          })
        } else {
          console.error('Error loading profile:', profileResult.reason)
          setHasProfileRecord(false)
          setUserState((prev) => ({
            ...prev,
            profile: {
              ...DEFAULT_PROFILE,
              id: user.id,
              name: user.name || DEFAULT_PROFILE.name,
              email: user.email || DEFAULT_PROFILE.email,
              role: 'user',
              avatar: getInitials(user.name)
            },
            healthMetrics: {
              ...prev.healthMetrics,
              bmi: '',
              bmiStatus: ''
            },
            prakriti: latestAssessment?.dominant_dosha || null,
            doshaScores: latestAssessment
              ? {
                  vata: latestAssessment.vata_total || 0,
                  pitta: latestAssessment.pitta_total || 0,
                  kapha: latestAssessment.kapha_total || 0
                }
              : { vata: 0, pitta: 0, kapha: 0 }
          }))
        }
      } catch (error) {
        console.error('Error loading profile:', error)
        setHasProfileRecord(false)
        setUserState((prev) => ({
          ...prev,
          profile: {
            ...DEFAULT_PROFILE,
            id: user.id,
            name: user.name || DEFAULT_PROFILE.name,
            email: user.email || DEFAULT_PROFILE.email,
            role: 'user',
            avatar: getInitials(user.name)
          },
          healthMetrics: {
            ...prev.healthMetrics,
            bmi: '',
            bmiStatus: ''
          },
          prakriti: null,
          doshaScores: { vata: 0, pitta: 0, kapha: 0 }
        }))
      } finally {
        setProfileInitialized(true)
        setProfileLoading(false)
        setAssessmentLoading(false)
      }
    }

    loadProfile()
  }, [isAuthenticated, user])

  const updateProfile = (profileData) => {
    const nextProfile = {
      ...userState.profile,
      ...profileData
    }

    const { bmi, bmiStatus } = calculateBMIValues(nextProfile.height, nextProfile.weight)

    setUserState((prev) => ({
      ...prev,
      profile: {
        ...nextProfile,
        bmi,
        bmiStatus,
        avatar: getInitials(nextProfile.name)
      },
      healthMetrics: {
        ...prev.healthMetrics,
        bmi,
        bmiStatus
      }
    }))
  }

  const saveProfile = async (profileData) => {
    if (!user?.id || !supabase) {
      throw new Error('You must be logged in to save your profile.')
    }

    const mergedProfile = {
      ...userState.profile,
      ...profileData,
      id: user.id,
      email: user.email || userState.profile.email
    }

    const { bmi, bmiStatus } = calculateBMIValues(mergedProfile.height, mergedProfile.weight)

    const payload = {
      id: user.id,
      name: mergedProfile.name.trim(),
      age: Number(mergedProfile.age),
      [PROFILE_GENDER_COLUMN]: mergedProfile.gender,
      role: mergedProfile.role,
      height: Number(mergedProfile.height),
      weight: Number(mergedProfile.weight),
      [PROFILE_BMI_COLUMN]: bmi,
      bmi_status: bmiStatus
    }

    const missingField = REQUIRED_PROFILE_FIELDS.find((field) => {
      const value = mergedProfile[field]
      return value === '' || value === null || value === undefined
    })

    if (missingField) {
      throw new Error('Please complete all required profile fields.')
    }

    setProfileLoading(true)

    const { data, error } = await supabase
      .from(profileTableName)
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single()

    setProfileLoading(false)

    if (error) {
      throw new Error(error.message || 'Unable to save profile right now.')
    }

    const nextProfile = mapProfileRowToState(data, user)
    setHasProfileRecord(true)

    setUserState((prev) => ({
      ...prev,
      profile: nextProfile,
      healthMetrics: {
        ...prev.healthMetrics,
        bmi: nextProfile.bmi,
        bmiStatus: nextProfile.bmiStatus
      }
    }))

    return nextProfile
  }

  const setPrakriti = (prakriti, doshaScores) => {
    setUserState((prev) => ({
      ...prev,
      prakriti,
      doshaScores: doshaScores || prev.doshaScores
    }))
  }

  const updateDoshaScores = (scores) => {
    setUserState((prev) => ({
      ...prev,
      doshaScores: {
        ...prev.doshaScores,
        ...scores
      }
    }))
  }

  const updatePreferences = (preferences) => {
    setUserState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        ...preferences
      }
    }))
  }

  const calculateBMI = () => {
    const { bmi, bmiStatus } = calculateBMIValues(userState.profile.height, userState.profile.weight)

    setUserState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        bmi,
        bmiStatus
      },
      healthMetrics: {
        ...prev.healthMetrics,
        bmi,
        bmiStatus
      }
    }))

    return { bmi, bmiStatus }
  }

  const clearPrakriti = () => {
    setUserState((prev) => ({
      ...prev,
      prakriti: null,
      doshaScores: { vata: 0, pitta: 0, kapha: 0 }
    }))
  }

  const isProfileComplete = REQUIRED_PROFILE_FIELDS.every((field) => {
    const value = userState.profile[field]
    return value !== '' && value !== null && value !== undefined
  })

  const shouldShowRequiredProfileModal =
    isAuthenticated &&
    profileInitialized &&
    !profileLoading &&
    (!hasProfileRecord || !isProfileComplete)

  const value = {
    ...userState,
    profileLoading,
    assessmentLoading,
    profileInitialized,
    profileTableName,
    hasProfileRecord,
    isProfileComplete,
    shouldShowRequiredProfileModal,
    setPrakriti,
    updateProfile,
    saveProfile,
    updateDoshaScores,
    updatePreferences,
    calculateBMI,
    clearPrakriti
  }

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

export default UserContext
