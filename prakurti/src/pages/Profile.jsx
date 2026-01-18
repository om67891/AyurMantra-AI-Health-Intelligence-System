import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'

const Profile = () => {
  const navigate = useNavigate()
  const {
    profile,
    prakriti,
    doshaScores,
    healthMetrics,
    preferences
  } = useUser()

  // Get initials for avatar
  const getInitials = () => {
    return profile.name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  // Format dosha scores for display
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

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-600 mt-2">Your personal health information and Ayurvedic profile</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Profile Info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Profile Header Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              {/* Avatar */}
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center text-white text-3xl font-bold">
                {getInitials()}
              </div>
              
              {/* Profile Details */}
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium mb-3">
                      Patient Profile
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
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>{profile.location || 'Location not specified'}</span>
                    </div>
                  </div>
                  
                  {/* Status Indicator */}
                  <div className="flex items-center">
                    <div className="h-3 w-3 rounded-full bg-green-500 mr-2"></div>
                    <span className="text-sm font-medium text-gray-700">Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Health Overview Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center mb-6">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center mr-3">
                <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Health Overview</h3>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {/* Age */}
              <div className="border border-gray-100 rounded-xl p-4 bg-gray-50">
                <div className="text-sm text-gray-500 mb-1">Age</div>
                <div className="text-2xl font-bold text-gray-900">{profile.age} years</div>
              </div>
              
              {/* Gender */}
              <div className="border border-gray-100 rounded-xl p-4 bg-gray-50">
                <div className="text-sm text-gray-500 mb-1">Gender</div>
                <div className="text-2xl font-bold text-gray-900 capitalize">
                  {profile.gender.replace(/-/g, ' ')}
                </div>
              </div>
              
              {/* Height */}
              <div className="border border-gray-100 rounded-xl p-4 bg-gray-50">
                <div className="text-sm text-gray-500 mb-1">Height</div>
                <div className="text-2xl font-bold text-gray-900">{profile.height} cm</div>
              </div>
              
              {/* Weight */}
              <div className="border border-gray-100 rounded-xl p-4 bg-gray-50">
                <div className="text-sm text-gray-500 mb-1">Weight</div>
                <div className="text-2xl font-bold text-gray-900">{profile.weight} kg</div>
              </div>
              
              {/* BMI */}
              <div className="border border-gray-100 rounded-xl p-4 bg-gray-50">
                <div className="text-sm text-gray-500 mb-1">BMI</div>
                <div className="text-2xl font-bold text-gray-900">{healthMetrics.bmi}</div>
              </div>
              
              {/* BMI Status */}
              <div className="border border-gray-100 rounded-xl p-4 bg-gray-50">
                <div className="text-sm text-gray-500 mb-1">BMI Status</div>
                <div className="text-2xl font-bold text-gray-900">{healthMetrics.bmiStatus}</div>
              </div>
            </div>
          </div>

          {/* Ayurvedic Profile Section */}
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
                {/* Prakriti Card */}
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
                
                {/* Dosha Scores */}
                <div>
                  <h4 className="text-lg font-medium text-gray-900 mb-4">Dosha Balance</h4>
                  <div className="space-y-4">
                    {/* Vata */}
                    <div>
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Vata</span>
                        <span>{doshaPercentages.vata}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full" 
                          style={{ width: `${doshaPercentages.vata}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    {/* Pitta */}
                    <div>
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Pitta</span>
                        <span>{doshaPercentages.pitta}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-red-500 rounded-full" 
                          style={{ width: `${doshaPercentages.pitta}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    {/* Kapha */}
                    <div>
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Kapha</span>
                        <span>{doshaPercentages.kapha}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-green-500 rounded-full" 
                          style={{ width: `${doshaPercentages.kapha}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Assessment Not Completed Card */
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

        {/* Right Column - Preferences */}
        <div className="space-y-8">
          {/* Preferences Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center mb-6">
              <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center mr-3">
                <svg className="h-5 w-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Preferences</h3>
            </div>
            
            <div className="space-y-4">
              {/* Language */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="text-gray-700">Language</div>
                <div className="font-medium text-gray-900">{preferences.language}</div>
              </div>
              
              {/* Measurement System */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="text-gray-700">Measurement System</div>
                <div className="font-medium text-gray-900 capitalize">{preferences.measurement}</div>
              </div>
              
              {/* Notifications */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="text-gray-700">Notifications</div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${preferences.notifications ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                  {preferences.notifications ? 'On' : 'Off'}
                </div>
              </div>
              
              {/* Dark Mode */}
              <div className="flex items-center justify-between py-3">
                <div className="text-gray-700">Dark Mode</div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${preferences.darkMode ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-800'}`}>
                  {preferences.darkMode ? 'On' : 'Off'}
                </div>
              </div>
            </div>
          </div>

          {/* System Info Card */}
          <div className="bg-gray-50 rounded-2xl border border-gray-200 p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">System Information</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Profile Created</span>
                <span className="font-medium text-gray-900">Today</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Last Assessment</span>
                <span className="font-medium text-gray-900">
                  {prakriti ? 'Completed' : 'Not completed'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Data Source</span>
                <span className="font-medium text-gray-900">Local Storage</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Platform</span>
                <span className="font-medium text-gray-900">Web App</span>
              </div>
            </div>
            
            <div className="mt-6 p-3 bg-blue-50 rounded-lg border border-blue-100">
              <div className="flex items-center">
                <svg className="h-5 w-5 text-blue-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm text-blue-700">
                  This data is stored locally in your browser.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile