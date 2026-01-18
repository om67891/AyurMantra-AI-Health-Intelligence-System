import React from 'react'
import SeasonalTips from '../components/dashboard/SeasonalTips'

const SeasonalTipsPage = () => {
  // Get current season (same static logic as dashboard)
  const getCurrentSeason = () => {
    const month = new Date().getMonth()
    if (month >= 2 && month <= 4) return 'Spring'
    if (month >= 5 && month <= 7) return 'Summer'
    if (month >= 8 && month <= 10) return 'Autumn'
    return 'Winter'
  }

  const currentSeason = getCurrentSeason()
  
  // Season colors and icons
  const seasonConfig = {
    Spring: {
      gradient: 'from-green-100 via-emerald-50 to-teal-50',
      color: 'text-green-700',
      bgColor: 'bg-green-100',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      )
    },
    Summer: {
      gradient: 'from-amber-100 via-yellow-50 to-orange-50',
      color: 'text-amber-700',
      bgColor: 'bg-amber-100',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )
    },
    Autumn: {
      gradient: 'from-orange-100 via-amber-50 to-red-50',
      color: 'text-orange-700',
      bgColor: 'bg-orange-100',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      )
    },
    Winter: {
      gradient: 'from-blue-100 via-cyan-50 to-indigo-50',
      color: 'text-blue-700',
      bgColor: 'bg-blue-100',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      )
    }
  }

  const season = seasonConfig[currentSeason]

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Hero Banner */}
      <div className={`relative bg-gradient-to-r ${season.gradient} rounded-2xl shadow-lg p-8 border border-gray-200 overflow-hidden`}>
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 opacity-10">
          <div className="absolute top-8 right-8 w-48 h-48 rounded-full bg-gradient-to-r from-current to-transparent"></div>
          <div className="absolute top-32 right-32 w-32 h-32 rounded-full bg-gradient-to-r from-transparent to-current"></div>
        </div>
        
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="flex-1">
              <div className="flex items-center mb-4">
                <div className={`h-14 w-14 rounded-xl ${season.bgColor} flex items-center justify-center mr-4`}>
                  <div className={season.color}>
                    {season.icon}
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Seasonal Recommendations</h1>
                  <p className="text-gray-700 mt-2">Ayurvedic guidance based on seasonal changes (Ritucharya)</p>
                </div>
              </div>
              
              <div className="mt-6">
                <div className="inline-flex items-center px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full border border-gray-200">
                  <div className={`h-3 w-3 rounded-full ${season.bgColor} mr-2`}></div>
                  <span className="font-medium text-gray-900">Current Season: </span>
                  <span className={`ml-2 font-bold ${season.color}`}>{currentSeason}</span>
                </div>
                <p className="text-gray-600 mt-4 max-w-3xl">
                  According to Ayurveda, each season affects our doshas differently. Adjust your diet, lifestyle, 
                  and daily routine to maintain balance throughout the year.
                </p>
              </div>
            </div>
            
            {/* Seasonal Icon Large */}
            <div className={`h-32 w-32 rounded-2xl ${season.bgColor} flex items-center justify-center`}>
              <div className={`h-20 w-20 ${season.color}`}>
                {season.icon}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Seasonal Tips Component */}
        <div className="lg:col-span-2">
          <SeasonalTips />
        </div>

        {/* Additional Ayurvedic Insights */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-6">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-purple-100 to-pink-100 flex items-center justify-center mr-3">
              <svg className="h-5 w-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Seasonal Ayurvedic Principles</h2>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <h3 className="font-medium text-gray-900 mb-2">Ritucharya: Seasonal Regimen</h3>
              <p className="text-sm text-gray-600">
                Ayurveda divides the year into six seasons, each with specific guidelines for diet, exercise, and daily routine to maintain dosha balance.
              </p>
            </div>
            
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <h3 className="font-medium text-gray-900 mb-2">Dinacharya: Daily Routine</h3>
              <p className="text-sm text-gray-600">
                Adjust your daily routine according to the season. Wake-up times, meal timings, and exercise routines should align with seasonal changes.
              </p>
            </div>
            
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <h3 className="font-medium text-gray-900 mb-2">Ahara: Seasonal Diet</h3>
              <p className="text-sm text-gray-600">
                Choose foods that balance the dominant dosha of each season. Seasonal fruits and vegetables are naturally aligned with your body's needs.
              </p>
            </div>
          </div>
        </div>

        {/* Seasonal Transition Tips */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-6">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-cyan-100 to-blue-100 flex items-center justify-center mr-3">
              <svg className="h-5 w-5 text-cyan-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Transitioning Between Seasons</h2>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-start">
              <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center mr-3 mt-0.5">
                <svg className="h-3 w-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-gray-700">Gradually adjust your diet 1-2 weeks before the season changes</p>
            </div>
            
            <div className="flex items-start">
              <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center mr-3 mt-0.5">
                <svg className="h-3 w-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-gray-700">Increase hydration during hot seasons, warm foods during cold seasons</p>
            </div>
            
            <div className="flex items-start">
              <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center mr-3 mt-0.5">
                <svg className="h-3 w-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-gray-700">Modify exercise intensity based on seasonal energy levels</p>
            </div>
            
            <div className="flex items-start">
              <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center mr-3 mt-0.5">
                <svg className="h-3 w-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-gray-700">Pay attention to seasonal allergies and adjust accordingly</p>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
            <div className="flex items-center">
              <svg className="h-5 w-5 text-blue-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-blue-700">
                These are general Ayurvedic principles. Consider your unique Prakriti for personalized seasonal recommendations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SeasonalTipsPage