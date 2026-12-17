import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured, SUPABASE_CONFIG_ERROR } from '../lib/supabase'

const AuthContext = createContext()

const DEFAULT_STATE = {
  isAuthenticated: false,
  isFirstLogin: false,
  loading: isSupabaseConfigured,
  user: null,
  session: null,
  role: 'patient'
}

const getFirstLoginStorageKey = (userId) => `prakurti_first_login_${userId}`

const getIsFirstLogin = (userId) => {
  if (!userId) {
    return false
  }

  const savedValue = localStorage.getItem(getFirstLoginStorageKey(userId))
  return savedValue !== 'false'
}

const setFirstLoginFlag = (userId, value) => {
  if (!userId) {
    return
  }

  localStorage.setItem(getFirstLoginStorageKey(userId), String(value))
}

const mapSupabaseUser = (supabaseUser) => {
  if (!supabaseUser) {
    return null
  }

  const fullName =
    supabaseUser.user_metadata?.full_name ||
    supabaseUser.user_metadata?.name ||
    supabaseUser.email?.split('@')[0] ||
    'Guest User'

  const avatar = fullName
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return {
    id: supabaseUser.id,
    name: fullName,
    email: supabaseUser.email || '',
    avatar,
    role: supabaseUser.user_metadata?.role || 'patient'
  }
}

const buildAuthState = (session) => {
  const user = mapSupabaseUser(session?.user ?? null)

  return {
    isAuthenticated: Boolean(session?.user),
    isFirstLogin: user ? getIsFirstLogin(user.id) : false,
    loading: false,
    user,
    session,
    role: user?.role || 'patient'
  }
}

const normalizeAuthError = (error) => {
  if (!error) {
    return 'Authentication failed. Please try again.'
  }

  const message = error.message || ''
  const normalizedMessage = message.toLowerCase()

  if (normalizedMessage.includes('invalid login credentials')) {
    return 'Invalid email or password.'
  }

  if (normalizedMessage.includes('email not confirmed')) {
    return 'Your email is not confirmed yet. Please check your inbox and verify your email before signing in.'
  }

  if (normalizedMessage.includes('invalid login')) return 'Check your email and password and try again.'
  return 'Unable to continue. Please try again shortly.'
}

// Context and its public hook share one module.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(DEFAULT_STATE)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined
    }

    let isMounted = true

    const initializeAuth = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (!isMounted) {
        return
      }

      if (error) {

        setAuthState({
          ...DEFAULT_STATE,
          loading: false
        })
        return
      }

      setAuthState(buildAuthState(data.session))
    }

    initializeAuth()

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) {
        return
      }

      setAuthState(buildAuthState(session))
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signIn = async ({ email, password }) => {
    if (!supabase) {
      throw new Error(SUPABASE_CONFIG_ERROR)
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      throw new Error(normalizeAuthError(error))
    }

    return data
  }

  const signUp = async ({ email, password, name }) => {
    if (!supabase) {
      throw new Error(SUPABASE_CONFIG_ERROR)
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin + '/login',
        data: {
          full_name: name,
          role: 'patient'
        }
      }
    })

    if (error) {
      throw new Error(normalizeAuthError(error))
    }

    if (data.user?.id) {
      setFirstLoginFlag(data.user.id, true)
    }

    return {
      ...data,
      needsEmailConfirmation: !data.session
    }
  }

  const resendConfirmation = async (email) => {
    if (!supabase) {
      throw new Error(SUPABASE_CONFIG_ERROR)
    }

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/login`
      }
    })

    if (error) {
      throw new Error(normalizeAuthError(error))
    }
  }

  const logout = async () => {
    if (!supabase) {
      setAuthState({
        ...DEFAULT_STATE,
        loading: false
      })
      return
    }

    const { error } = await supabase.auth.signOut()

    if (error) {
      throw new Error(normalizeAuthError(error))
    }
  }

  const updateUser = (userData) => {
    setAuthState((prev) => ({
      ...prev,
      user: prev.user
        ? {
            ...prev.user,
            ...userData
          }
        : prev.user
    }))
  }

  const completeFirstLogin = () => {
    setAuthState((prev) => {
      if (prev.user?.id) {
        setFirstLoginFlag(prev.user.id, false)
      }

      return {
        ...prev,
        isFirstLogin: false
      }
    })
  }

  const value = useMemo(
    () => ({
      ...authState,
      signIn,
      signUp,
      resendConfirmation,
      logout,
      updateUser,
      completeFirstLogin,
      isSupabaseConfigured
    }),
    [authState]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext
