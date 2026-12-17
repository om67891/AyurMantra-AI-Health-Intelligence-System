import React, { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { supabase } from '../lib/supabase'

const UserContext = createContext()
const PROFILE_GENDER_COLUMN = import.meta.env.VITE_SUPABASE_PROFILE_GENDER_COLUMN || 'gender'
const PROFILE_BMI_COLUMN = import.meta.env.VITE_SUPABASE_PROFILE_BMI_COLUMN || 'bmi'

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
    measurement: 'metric',
    dietMode: 'auto',
    dietaryPreference: 'any',
    allergies: '',
    goal: 'balance'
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
  const bmi = row?.[PROFILE_BMI_COLUMN] ?? row?.bmi ?? ''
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

function getInitialUserState(id) {
  try {
    localStorage.removeItem('prakurti_user')
    const preferences = id && JSON.parse(localStorage.getItem('ayur:preferences:'+id))
    return {...DEFAULT_STATE, preferences: {...DEFAULT_STATE.preferences, ...preferences}}
  } catch {
    return DEFAULT_STATE
  }
}

// Context and its public hook share one module.
// eslint-disable-next-line react-refresh/only-export-components
export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

export const UserProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth()
  const [userState, setUserState] = useState(() => getInitialUserState(user?.id))
  const [profileLoading, setProfileLoading] = useState(false)
  const [assessmentLoading, setAssessmentLoading] = useState(false)
  const [profileInitialized, setProfileInitialized] = useState(false)
  const [hasProfileRecord, setHasProfileRecord] = useState(false)

  const [assessmentError,setAssessmentError] = useState(false)
  const [profileError,setProfileError] = useState(false)
  const [seasonCache, setSeasonCacheState] = useState(null)

  const setSeasonCache = (nextCache) => {
    setSeasonCacheState(nextCache)
    try {
      if (user?.id) {
        if (nextCache) {
          localStorage.setItem('ayur:seasonCache:' + user.id, JSON.stringify(nextCache))
        } else {
          localStorage.removeItem('ayur:seasonCache:' + user.id)
        }
      }
    } catch {
      // Ignore storage errors in private browsing.
    }
  }

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setProfileInitialized(false)
      setHasProfileRecord(false)
      setSeasonCacheState(null)
      setUserState(DEFAULT_STATE)
      return
    }

    let savedPreferences = {}
    let savedSeasonCache = null
    try {
      savedPreferences = JSON.parse(localStorage.getItem('ayur:preferences:' + user.id)) || {}
      savedSeasonCache = JSON.parse(localStorage.getItem('ayur:seasonCache:' + user.id)) || null
    } catch {
      savedPreferences = {}
      savedSeasonCache = null
    }

    setSeasonCacheState(savedSeasonCache)
    setUserState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        id: user.id || prev.profile.id,
        name: user.name || prev.profile.name,
        email: user.email || prev.profile.email,
        avatar: user.avatar || prev.profile.avatar
      },
      preferences: {
        ...DEFAULT_STATE.preferences,
        ...savedPreferences
      }
    }))
  }, [isAuthenticated, user])

  const fetchProfile = async userId => {
    const {data,error} = await supabase.from('profiles').select('*').eq('id',userId).maybeSingle()
    if (error) throw error
    return data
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
          fetchProfile(user.id),
          loadLatestAssessment(user.id)
        ])

        setAssessmentError(assessmentResult.status === 'rejected')
        setProfileError(profileResult.status === 'rejected')
        const latestAssessment =
          assessmentResult.status === 'fulfilled' ? assessmentResult.value : null

        if (profileResult.status === 'fulfilled') {
          const data = profileResult.value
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
      } catch {
        setProfileError(true)
        setAssessmentError(true)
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
      ...(hasProfileRecord ? {} : {role: 'user'}),
      height: Number(mergedProfile.height),
      weight: Number(mergedProfile.weight),
      [PROFILE_BMI_COLUMN]: bmi,
      bmi_status: bmiStatus
    }

    const missingField = REQUIRED_PROFILE_FIELDS.find((field) => {
      const value = mergedProfile[field]
      return value === '' || value === null || value === undefined
    })

    if (missingField || !payload.name || !(payload.age > 0 && payload.height > 0 && payload.weight > 0)) {
      throw new Error('Please complete all required profile fields.')
    }

    setProfileLoading(true)

    const { data, error } = await supabase
      .from('profiles')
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
    setAssessmentError(false)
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
    !profileError && (!hasProfileRecord || !isProfileComplete)

  const value = {
    seasonCache,setSeasonCache,
    ...userState,
    profileLoading,
    assessmentLoading: assessmentLoading || !profileInitialized,
    assessmentError, profileError,
    profileInitialized,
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
