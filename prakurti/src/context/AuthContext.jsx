import React, { createContext, useState, useContext, useEffect } from 'react'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const getInitialAuthState = () => {
    try {
      const savedAuth = localStorage.getItem('prakurti_auth')
      if (savedAuth) {
        const parsed = JSON.parse(savedAuth)
        return {
          isAuthenticated: parsed.isAuthenticated || false,
          isFirstLogin: parsed.isFirstLogin || false, // Only for auth flow
          role: parsed.role || 'patient',
          user: parsed.user || null
        }
      }
    } catch (error) {
      console.error('Error loading auth state:', error)
    }
    
    return {
      isAuthenticated: false,
      isFirstLogin: true, // New user needs assessment
      role: 'patient',
      user: null
    }
  }

  const [authState, setAuthState] = useState(getInitialAuthState())

  useEffect(() => {
    try {
      localStorage.setItem('prakurti_auth', JSON.stringify(authState))
    } catch (error) {
      console.error('Error saving auth state:', error)
    }
  }, [authState])

  // Login function
  const login = (userData) => {
    const newState = {
      isAuthenticated: true,
      isFirstLogin: userData.isFirstLogin !== false, // Default to true for new users
      role: userData.role || 'patient',
      user: {
        id: userData.id || 'user_' + Date.now(),
        name: userData.name || 'Guest User',
        email: userData.email || 'guest@example.com',
        avatar: userData.avatar || 'GU'
      }
    }
    
    setAuthState(newState)
  }

  // Logout function
  const logout = () => {
    const newState = {
      isAuthenticated: false,
      isFirstLogin: false, // They've logged in before
      role: 'patient',
      user: null
    }
    
    setAuthState(newState)
  }

  // Update user
  const updateUser = (userData) => {
    setAuthState(prev => ({
      ...prev,
      user: {
        ...prev.user,
        ...userData
      }
    }))
  }

  // Mark first login as complete
  const completeFirstLogin = () => {
    setAuthState(prev => ({
      ...prev,
      isFirstLogin: false
    }))
  }

  const value = {
    ...authState,
    login,
    logout,
    updateUser,
    completeFirstLogin
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext