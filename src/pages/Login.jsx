import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useUser } from '../context/UserContext'

const Login = () => {
  const navigate = useNavigate()
  const { signIn, signUp, resendConfirmation, isAuthenticated, isSupabaseConfigured } = useAuth()
  const { setPrakriti, updateProfile } = useUser()

  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [resendingConfirmation, setResendingConfirmation] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')
  const isEmailConfirmationError = error.toLowerCase().includes('not confirmed')

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true })
    }
  }, [isAuthenticated, navigate])

  const resetForm = (loginMode) => {
    setIsLogin(loginMode)
    setError('')
    setSuccessMessage('')
    setFormData({
      email: '',
      password: '',
      name: '',
      confirmPassword: ''
    })
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))
    setError('')
    setSuccessMessage('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      if (isLogin) {
        if (!formData.email || !formData.password) {
          throw new Error('Please fill in all fields.')
        }

        await signIn({
          email: formData.email.trim(),
          password: formData.password
        })

        updateProfile({
          email: formData.email.trim()
        })

        navigate('/dashboard', { replace: true })
        return
      }

      if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
        throw new Error('Please fill in all fields.')
      }

      if (formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match.')
      }

      if (formData.password.length < 6) {
        throw new Error('Password must be at least 6 characters.')
      }

      const result = await signUp({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password
      })

      updateProfile({
        name: formData.name.trim(),
        email: formData.email.trim(),
        avatar: formData.name
          .trim()
          .split(' ')
          .map((word) => word[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      })

      setPrakriti(null, { vata: 0, pitta: 0, kapha: 0 })

      if (result.needsEmailConfirmation) {
        setIsLogin(true)
        setError('')
        setSuccessMessage('Account created. Please check your email to confirm your account before signing in.')
        setFormData({
          email: formData.email.trim(),
          password: '',
          name: '',
          confirmPassword: ''
        })
        return
      }

      navigate('/questionnaire', { replace: true })
    } catch (submitError) {
      setError(submitError.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResendConfirmation = async () => {
    if (!formData.email.trim()) {
      setError('Enter your email first so we can resend the confirmation link.')
      return
    }

    setResendingConfirmation(true)
    setError('')
    setSuccessMessage('')

    try {
      await resendConfirmation(formData.email.trim())
      setSuccessMessage('A new confirmation email has been sent. Please check your inbox and spam folder.')
    } catch (resendError) {
      setError(resendError.message || 'Unable to resend confirmation email right now.')
    } finally {
      setResendingConfirmation(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 via-amber-500 to-green-500 mx-auto mb-4 flex items-center justify-center animate-pulse">
            <span className="text-2xl font-bold text-white">A</span>
          </div>
          <p className="text-gray-600">{isLogin ? 'Logging you in...' : 'Creating your account...'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 via-amber-500 to-green-500 mx-auto mb-4 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">A</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Prakurti</h1>
            <p className="text-gray-600 mt-2">Ayurvedic Health System</p>
            <div className="mt-4 text-sm text-gray-500">
              {isLogin ? 'Welcome back! Sign in to continue' : 'Create your Ayurvedic health profile'}
            </div>
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <span className="text-amber-800 text-sm">
                Supabase keys are missing. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your `.env` file.
              </span>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <svg className="h-5 w-5 text-red-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <span className="text-red-700">{error}</span>
              </div>
              {isEmailConfirmationError && isLogin && (
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={resendingConfirmation}
                  className="mt-3 text-sm font-medium text-red-700 underline disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {resendingConfirmation ? 'Sending confirmation email...' : 'Resend confirmation email'}
                </button>
              )}
            </div>
          )}

          {successMessage && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <span className="text-green-700 text-sm">{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter your full name"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter your password"
              />
            </div>

            {!isLogin && (
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Confirm your password"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={!isSupabaseConfigured}
              className="w-full px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6">
            <p className="text-center text-sm text-gray-600">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
              <button
                type="button"
                onClick={() => resetForm(!isLogin)}
                className="font-medium text-green-600 hover:text-green-700"
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              By signing in, you agree to our Terms of Service and Privacy Policy. This platform is for Ayurvedic health management and does not replace medical advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
