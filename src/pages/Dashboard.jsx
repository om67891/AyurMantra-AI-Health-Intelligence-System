import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { useUser } from '../context/UserContext'
import { useDiet } from '../context/DietContext'
import DoshaOverview from '../components/dashboard/DoshaOverview'
import DoshaChart from '../components/dashboard/DoshaChart'
import AlertsPanel from '../components/dashboard/AlertsPanel'
import QuickActions from '../components/dashboard/QuickActions'
import DailySnapshot from '../components/dashboard/DailySnapshot'
import SeasonalPreview from '../components/dashboard/SeasonalPreview'
import RequiredProfileModal from '../components/profile/RequiredProfileModal'

const Dashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { prakriti, profile, saveProfile, profileLoading, shouldShowRequiredProfileModal } = useUser()
  const { dailyCalories, foodLog } = useDiet()
  
  const [dashboardStats, setDashboardStats] = useState({
    mealsToday: 0,
    waterIntake: 0,
    exerciseMinutes: 0,
    sleepHours: 7.5
  })

  // Calculate stats immediately
  useEffect(() => {
    const mealsToday = foodLog.length
    const waterItems = foodLog.filter(item => 
      item.category === 'Beverage' || 
      (item.name && (
        item.name.toLowerCase().includes('water') || 
        item.name.toLowerCase().includes('tea') ||
        item.name.toLowerCase().includes('juice')
      ))
    )
    const waterIntake = waterItems.length * 200 // mL per beverage

    setDashboardStats({
      mealsToday,
      waterIntake,
      exerciseMinutes: 45, // Static for now
      sleepHours: 7.5
    })
  }, [foodLog])

  const handleStartAssessment = () => {
    navigate('/questionnaire')
  }

  // Get season based on month (static calculation, no async)
  const getCurrentSeason = () => {
    const month = new Date().getMonth()
    if (month >= 2 && month <= 4) return 'Spring'
    if (month >= 5 && month <= 7) return 'Summer'
    if (month >= 8 && month <= 10) return 'Autumn'
    return 'Winter'
  }

  const currentSeason = getCurrentSeason()

  const handleRequiredProfileSave = async (formData) => {
    try {
      await saveProfile(formData)
      toast.success('Profile saved successfully.')
    } catch (error) {
      toast.error(error.message || 'Unable to save profile.')
    }
  }

  return (
    <>
      <RequiredProfileModal
        open={shouldShowRequiredProfileModal}
        profile={profile}
        email={user?.email || profile.email}
        saving={profileLoading}
        onSubmit={handleRequiredProfileSave}
      />

      <div className="space-y-8">
      {/* Welcome Hero Section */}
      <div className="relative bg-gradient-to-r from-blue-50 via-amber-50 to-green-50 rounded-2xl shadow-md p-6 border border-gray-100 overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-64 h-64 opacity-10">
          <div className="absolute top-4 right-4 w-32 h-32 rounded-full bg-blue-300"></div>
          <div className="absolute top-16 right-16 w-24 h-24 rounded-full bg-green-300"></div>
          <div className="absolute top-8 right-32 w-16 h-16 rounded-full bg-amber-300"></div>
        </div>
        
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center mb-4">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center mr-4">
                  <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name || 'User'}</h1>
                  <p className="text-gray-600 mt-1">Your Ayurvedic health dashboard for today</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3 mb-6">
                <div className="flex items-center bg-white/70 backdrop-blur-sm px-3 py-1.5 rounded-full border border-gray-200">
                  <div className="h-2.5 w-2.5 rounded-full bg-green-500 mr-2"></div>
                  <span className="text-sm text-gray-700">Health status: Good</span>
                </div>
                <div className="flex items-center bg-white/70 backdrop-blur-sm px-3 py-1.5 rounded-full border border-gray-200">
                  <svg className="h-4 w-4 text-blue-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm text-gray-700">{profile.role === 'doctor' ? 'Doctor Account' : 'User Account'}</span>
                </div>
                <div className="flex items-center bg-white/70 backdrop-blur-sm px-3 py-1.5 rounded-full border border-gray-200">
                  <svg className="h-4 w-4 text-amber-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm text-gray-700">{currentSeason} Season</span>
                </div>
              </div>
            </div>

            {/* Health Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="text-center p-4 bg-white/90 backdrop-blur-sm rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center mx-auto mb-2">
                  <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </div>
                <div className="text-xl font-bold text-gray-900">{dashboardStats.mealsToday}</div>
                <div className="text-xs text-gray-600">Meals Today</div>
              </div>
              
              <div className="text-center p-4 bg-white/90 backdrop-blur-sm rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center mx-auto mb-2">
                  <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="text-xl font-bold text-gray-900">{dailyCalories.consumed}</div>
                <div className="text-xs text-gray-600">Calories</div>
              </div>
              
              <div className="text-center p-4 bg-white/90 backdrop-blur-sm rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="h-10 w-10 rounded-lg bg-cyan-100 flex items-center justify-center mx-auto mb-2">
                  <svg className="h-5 w-5 text-cyan-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4 4 0 003 15z" />
                  </svg>
                </div>
                <div className="text-xl font-bold text-gray-900">{dashboardStats.waterIntake}</div>
                <div className="text-xs text-gray-600">Water (ml)</div>
              </div>
              
              <div className="text-center p-4 bg-white/90 backdrop-blur-sm rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center mx-auto mb-2">
                  <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <div className="text-xl font-bold text-gray-900">{dashboardStats.exerciseMinutes}</div>
                <div className="text-xs text-gray-600">Exercise (min)</div>
              </div>
            </div>
          </div>

          {/* Assessment Banner */}
          {!prakriti && (
            <div className="mt-8 p-5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center mr-4">
                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Begin Your Ayurvedic Journey</h3>
                    <p className="text-gray-600">Complete your Prakriti assessment for personalized health insights</p>
                  </div>
                </div>
                <button
                  onClick={handleStartAssessment}
                  className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold hover:shadow-lg transition-shadow whitespace-nowrap"
                >
                  Start Assessment
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Ayurvedic Profile Section */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-blue-100 to-cyan-100 flex items-center justify-center mr-3">
                  <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Ayurvedic Profile</h2>
              </div>
              {prakriti && (
                <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-gradient-to-r from-green-100 to-amber-100 text-gray-900 border border-amber-200">
                  {prakriti} Constitution
                </span>
              )}
            </div>
            <DoshaOverview />
          </section>

          {/* Dosha Visualization */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center mb-6">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-purple-100 to-pink-100 flex items-center justify-center mr-3">
                <svg className="h-5 w-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Dosha Balance Visualization</h2>
            </div>
            <DoshaChart />
          </section>

          {/* Health Alerts & Advisories */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center mb-6">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-red-100 to-orange-100 flex items-center justify-center mr-3">
                <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Health Alerts & Advisories</h2>
            </div>
            <AlertsPanel />
          </section>
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-8">
          {/* Quick Actions Panel */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center mb-6">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-green-100 to-emerald-100 flex items-center justify-center mr-3">
                <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
            </div>
            <QuickActions />
          </section>

          {/* Daily Snapshot */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center mb-6">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-cyan-100 to-blue-100 flex items-center justify-center mr-3">
                <svg className="h-5 w-5 text-cyan-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Today's Snapshot</h2>
            </div>
            <DailySnapshot />
          </section>

          {/* Seasonal Context Preview */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center mb-6">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-amber-100 to-yellow-100 flex items-center justify-center mr-3">
                <svg className="h-5 w-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Seasonal Context</h2>
            </div>
            <SeasonalPreview />
          </section>
        </div>
      </div>
      </div>
    </>
  )
}

export default Dashboard
