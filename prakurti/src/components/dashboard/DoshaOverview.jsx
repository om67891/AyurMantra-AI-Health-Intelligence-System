import React from 'react'
import { useUser } from '../../context/UserContext'

const DoshaOverview = () => {
  const { doshaScores, prakriti } = useUser()

  const doshaData = [
    {
      name: 'Vata',
      value: doshaScores.vata || 32,
      status: doshaScores.vata < 40 ? 'Balanced' : doshaScores.vata < 60 ? 'Mildly Elevated' : 'High',
      statusColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      color: 'blue',
      description: 'Air + Ether • Movement principle'
    },
    {
      name: 'Pitta',
      value: doshaScores.pitta || 45,
      status: doshaScores.pitta < 40 ? 'Balanced' : doshaScores.pitta < 60 ? 'Mildly Elevated' : 'High',
      statusColor: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      color: 'amber',
      description: 'Fire + Water • Transformation principle'
    },
    {
      name: 'Kapha',
      value: doshaScores.kapha || 48,
      status: doshaScores.kapha < 40 ? 'Balanced' : doshaScores.kapha < 60 ? 'Mildly Elevated' : 'High',
      statusColor: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      color: 'green',
      description: 'Earth + Water • Structure principle'
    }
  ]

  const getColorClass = (color, type) => {
    const colors = {
      blue: {
        bg: 'bg-blue-500',
        text: 'text-blue-500',
        light: 'bg-blue-100'
      },
      amber: {
        bg: 'bg-amber-500',
        text: 'text-amber-500',
        light: 'bg-amber-100'
      },
      green: {
        bg: 'bg-green-500',
        text: 'text-green-500',
        light: 'bg-green-100'
      }
    }
    return colors[color][type]
  }

  return (
    <div className="space-y-6">
      {/* Prakriti Summary */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl shadow-md p-6 border border-green-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Your Ayurvedic Constitution</h3>
            <p className="text-gray-600 mt-1">Based on your Prakriti assessment</p>
          </div>
          {prakriti ? (
            <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-green-100 to-amber-100 text-gray-900 border border-green-200">
              <span className="h-2 w-2 rounded-full bg-green-500 mr-2"></span>
              {prakriti} Dominant
            </span>
          ) : (
            <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-gray-100 text-gray-700 border border-gray-300">
              <span className="h-2 w-2 rounded-full bg-gray-500 mr-2"></span>
              Assessment Pending
            </span>
          )}
        </div>
        
        {prakriti ? (
          <p className="mt-3 text-gray-700">
            Your {prakriti.toLowerCase()} constitution influences your physical traits, digestion, and energy patterns.
            Understanding this helps personalize your health recommendations.
          </p>
        ) : (
          <div className="mt-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
            <div className="flex items-center">
              <svg className="h-5 w-5 text-amber-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <p className="text-sm text-gray-700">
                Complete your Prakriti assessment for personalized dosha insights and recommendations.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Dosha Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {doshaData.map((dosha) => (
          <div 
            key={dosha.name}
            className={`${dosha.bgColor} rounded-2xl shadow-md p-6 border ${dosha.borderColor}`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{dosha.name} Dosha</h3>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getColorClass(dosha.color, 'light')} ${getColorClass(dosha.color, 'text')}`}>
                {dosha.status}
              </span>
            </div>
            
            <div className="mb-6">
              <div className="flex items-end justify-between mb-2">
                <span className={`text-4xl font-bold ${getColorClass(dosha.color, 'text')}`}>
                  {dosha.value}%
                </span>
                <span className="text-sm text-gray-500">Balance level</span>
              </div>
              
              {/* Progress bar */}
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${getColorClass(dosha.color, 'bg')}`}
                  style={{ width: `${dosha.value}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-gray-600">{dosha.description}</p>
              
              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center text-sm text-gray-500">
                  <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {dosha.value < 40 ? 'Balanced' : dosha.value < 60 ? 'Monitor' : 'Needs attention'}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Dosha Balance Tips */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl shadow-md p-6 border border-blue-200">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Dosha Balance Tips</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg border border-blue-100">
            <div className="flex items-center mb-2">
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                <span className="text-blue-600">🌬️</span>
              </div>
              <h5 className="font-medium text-gray-900">Vata Balance</h5>
            </div>
            <p className="text-sm text-gray-600">
              Maintain regular routines, warm foods, and adequate rest. Avoid excessive cold and dry foods.
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-amber-100">
            <div className="flex items-center mb-2">
              <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center mr-3">
                <span className="text-amber-600">🔥</span>
              </div>
              <h5 className="font-medium text-gray-900">Pitta Balance</h5>
            </div>
            <p className="text-sm text-gray-600">
              Favor cooling foods, avoid excessive heat and spicy foods. Practice moderation in all activities.
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-green-100">
            <div className="flex items-center mb-2">
              <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center mr-3">
                <span className="text-green-600">🌱</span>
              </div>
              <h5 className="font-medium text-gray-900">Kapha Balance</h5>
            </div>
            <p className="text-sm text-gray-600">
              Stay active, favor light and warm foods. Avoid excessive sleep and heavy, oily foods.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DoshaOverview