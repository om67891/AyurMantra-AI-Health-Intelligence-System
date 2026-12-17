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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <img className="mx-auto mb-4" width="52" src="/branding/mark.svg" alt="AyurMantra" />
          <p className="text-gray-600">{isLogin ? 'Logging you in...' : 'Creating your account...'}</p>
        </div>
      </div>
    )
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <section className="auth-story">
          <img src="/branding/ayurmantra.svg" alt="AyurMantra" width="220" />
          <div>
            <h1>Ayurveda,<br/>every day.</h1>
            <p>Explore your Prakriti, track meals and plan your day around the seasons.</p>
          </div>
          <svg viewBox="0 0 440 225" aria-hidden="true">
            <circle cx="297" cy="125" r="91" fill="#e9bb70"/>
            <path d="M0 85Q140 85 440 215V225H0" fill="#97bb94"/>
            <path d="M0 219Q270 182 440 85V225H0" fill="#4e8b70"/>
            <path d="M0 140Q180 150 387 225H0" fill="#20594d"/>
            <g transform="translate(86 230) rotate(-14)" fill="#113f34">
              <path d="M0 0Q42 -120 4 -219" stroke="#113f34" fill="none" strokeWidth="4"/>
              {[0,1,2,3].map(i=><g key={i} transform={`translate(${[14,21,18,9][i]} ${-46-i*43}) scale(${1-i*.14})`}>
                <path d="M0 0Q-62 2 -86 -61Q-16 -52 0 0M0 0Q12 -58 86 -64Q63 -7 0 0"/>
              </g>)}
            </g>
          </svg>
        </section>
        <div className="auth-form">
          <h2>{isLogin ? 'Welcome back' : 'Create an account'}</h2>
          <p className="mb-7 text-gray-600">{isLogin ? 'Sign in to your AyurMantra account.' : 'Get started with your personal wellness journal.'}</p>
          {!isSupabaseConfigured && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <span className="text-amber-800 text-sm">
                Sign-in is temporarily unavailable. Please try again later.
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
              AyurMantra offers general wellness guidance. For medical advice, consult a qualified professional.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Login
