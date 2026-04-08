import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useUser } from '../context/UserContext'
import ProfileFormFields from '../components/profile/ProfileFormFields'

const formatValue = (value, suffix = '') => {
  if (value === '' || value === null || value === undefined) {
    return 'Not provided'
  }

  return `${value}${suffix}`
}

const Profile = () => {
  const navigate = useNavigate()
  const {
    profile,
    prakriti,
    doshaScores,
    healthMetrics,
    saveProfile,
    profileLoading
  } = useUser()

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    role: 'user',
    height: '',
    weight: ''
  })

  useEffect(() => {
    setFormData({
      name: profile.name || '',
      age: profile.age || '',
      gender: profile.gender || '',
      role: profile.role || 'user',
      height: profile.height || '',
      weight: profile.weight || ''
    })
  }, [profile])

  const getInitials = () =>
    (profile.name || 'Guest User')
      .split(' ')
      .filter(Boolean)
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)

  const getDoshaPercentages = () => {
    const total = doshaScores.vata + doshaScores.pitta + doshaScores.kapha
    if (total === 0) return { vata: 0, pitta: 0, kapha: 0 }

    return {
      vata: Math.round((doshaScores.vata / total) * 100),
      pitta: Math.round((doshaScores.pitta / total) * 100),
      kapha: Math.round((doshaScores.kapha / total) * 100)
    }
  }

  const doshaPercentages = getDoshaPercentages()

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSave = async (event) => {
    event.preventDefault()

    try {
      await saveProfile(formData)
      toast.success('Profile updated successfully.')
    } catch (error) {
      toast.error(error.message || 'Unable to update profile.')
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-600 mt-2">View and update the details stored against your authenticated user ID.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center text-white text-3xl font-bold">
                {getInitials()}
              </div>

              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium mb-3">
                      {profile.role === 'doctor' ? 'Doctor Profile' : 'User Profile'}
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">{profile.name}</h2>
                    <div className="flex items-center text-gray-600 mt-1">
                      <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span>{profile.email}</span>
                    </div>
                    <div className="flex items-center text-gray-600 mt-1">
                      <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>User ID: {profile.id || 'Not available'}</span>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <div className="h-3 w-3 rounded-full bg-green-500 mr-2"></div>
                    <span className="text-sm font-medium text-gray-700">Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6 gap-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Basic Details</h3>
                <p className="text-sm text-gray-600 mt-1">These values are saved in your Supabase `profile` table.</p>
              </div>
              <div className="rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-sm text-gray-600">
                Created:{' '}
                <span className="font-medium text-gray-900">
                  {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'Not saved yet'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="text-sm text-gray-500">Age</div>
                <div className="text-2xl font-bold text-gray-900">{formatValue(profile.age, ' years')}</div>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="text-sm text-gray-500">Gender</div>
                <div className="text-2xl font-bold text-gray-900 capitalize">{formatValue(profile.gender)}</div>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="text-sm text-gray-500">Role</div>
                <div className="text-2xl font-bold text-gray-900 capitalize">{formatValue(profile.role)}</div>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="text-sm text-gray-500">Height</div>
                <div className="text-2xl font-bold text-gray-900">{formatValue(profile.height, ' cm')}</div>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="text-sm text-gray-500">Weight</div>
                <div className="text-2xl font-bold text-gray-900">{formatValue(profile.weight, ' kg')}</div>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="text-sm text-gray-500">BMI</div>
                <div className="text-2xl font-bold text-gray-900">{formatValue(healthMetrics.bmi)}</div>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 md:col-span-3">
                <div className="text-sm text-gray-500">BMI Status</div>
                <div className="text-2xl font-bold text-gray-900">{formatValue(healthMetrics.bmiStatus)}</div>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-gray-900">Update Details</h4>
                <p className="text-sm text-gray-600 mt-1">You can edit and save your profile anytime.</p>
              </div>

              <ProfileFormFields
                formData={formData}
                onChange={handleFieldChange}
                email={profile.email}
                disabled={profileLoading}
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={profileLoading}
                  className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {profileLoading ? 'Saving profile...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center mb-6">
              <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center mr-3">
                <svg className="h-5 w-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Ayurvedic Profile</h3>
            </div>

            {prakriti ? (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-1">Your Prakriti</div>
                      <div className="text-2xl font-bold text-gray-900">{prakriti}</div>
                      <p className="text-sm text-gray-600 mt-2">
                        Your dominant Ayurvedic constitution based on the assessment
                      </p>
                    </div>
                    <div className="h-16 w-16 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center text-white text-xl font-bold">
                      {prakriti.charAt(0)}
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-lg font-medium text-gray-900 mb-4">Dosha Balance</h4>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Vata</span>
                        <span>{doshaPercentages.vata}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${doshaPercentages.vata}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Pitta</span>
                        <span>{doshaPercentages.pitta}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 rounded-full" style={{ width: `${doshaPercentages.pitta}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Kapha</span>
                        <span>{doshaPercentages.kapha}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full" style={{ width: `${doshaPercentages.kapha}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start">
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                      <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">Complete Your Assessment</h4>
                      <p className="text-gray-600 mt-1">
                        Complete the Prakriti assessment to unlock personalized Ayurvedic recommendations.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate('/questionnaire')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 whitespace-nowrap"
                  >
                    Complete Prakriti Assessment
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Saved Account Summary</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="text-gray-700">Auth UID</div>
                <div className="font-medium text-gray-900 text-right break-all">{profile.id || 'Not available'}</div>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="text-gray-700">Role</div>
                <div className="font-medium text-gray-900 capitalize">{formatValue(profile.role)}</div>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="text-gray-700">Gender</div>
                <div className="font-medium text-gray-900 capitalize">{formatValue(profile.gender)}</div>
              </div>
              <div className="flex items-center justify-between py-3">
                <div className="text-gray-700">BMI Status</div>
                <div className="font-medium text-gray-900">{formatValue(healthMetrics.bmiStatus)}</div>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl border border-gray-200 p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Storage Details</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Profile Table</span>
                <span className="font-medium text-gray-900">Supabase</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Linked By</span>
                <span className="font-medium text-gray-900">Auth UID</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Last Assessment</span>
                <span className="font-medium text-gray-900">{prakriti ? 'Completed' : 'Not completed'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
