import React from 'react'

const SeasonalPreview = () => {
  const seasonalData = {
    currentSeason: 'Grishma (Summer)',
    dates: 'Mid-May to Mid-July',
    dominantDosha: 'Pitta',
    advice: 'Stay hydrated and favor cooling, sweet foods. Avoid spicy and sour tastes.',
    recommendations: [
      'Drink coconut water',
      'Eat sweet fruits',
      'Use sandalwood oil',
      'Avoid midday sun'
    ]
  }

  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl shadow-md p-6 border border-amber-200">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center">
            <span className="text-2xl mr-2">☀️</span>
            <h3 className="font-semibold text-gray-900">Current Season</h3>
          </div>
          <p className="text-sm text-gray-600 mt-1">{seasonalData.dates}</p>
        </div>
        <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-medium">
          {seasonalData.currentSeason}
        </span>
      </div>

      <div className="mb-6">
        <div className="flex items-center mb-3">
          <div className="h-2 w-8 bg-amber-500 rounded-full mr-2"></div>
          <span className="text-sm font-medium text-gray-900">Dominant Dosha: {seasonalData.dominantDosha}</span>
        </div>
        <p className="text-gray-700 mb-4">{seasonalData.advice}</p>
        
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-900">Key Recommendations:</h4>
          <ul className="space-y-1">
            {seasonalData.recommendations.map((rec, index) => (
              <li key={index} className="flex items-center text-sm text-gray-600">
                <svg className="h-4 w-4 text-amber-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="pt-4 border-t border-amber-200">
        <button 
          disabled
          className="w-full px-4 py-2 bg-white border border-amber-300 text-amber-700 rounded-lg font-medium hover:bg-amber-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          View Seasonal Details
        </button>
        <p className="text-xs text-center text-gray-500 mt-2">Full seasonal regimen coming soon</p>
      </div>
    </div>
  )
}

export default SeasonalPreview