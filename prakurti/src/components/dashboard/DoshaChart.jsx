import React from 'react'
import { useUser } from '../../context/UserContext'

const DoshaChart = () => {
  const { doshaScores, prakriti } = useUser()

  // Prepare data for visualization
  const chartData = [
    { name: 'Vata', value: doshaScores.vata, color: 'bg-blue-500', textColor: 'text-blue-500' },
    { name: 'Pitta', value: doshaScores.pitta, color: 'bg-amber-500', textColor: 'text-amber-500' },
    { name: 'Kapha', value: doshaScores.kapha, color: 'bg-green-500', textColor: 'text-green-500' }
  ]

  const maxValue = Math.max(...chartData.map(d => d.value))

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Dosha Balance Visualization</h3>
          <p className="text-gray-600 text-sm">Current dosha distribution and balance</p>
        </div>
        {prakriti && (
          <div className="text-right">
            <div className="text-xs text-gray-500">Primary Constitution</div>
            <div className="font-medium text-gray-900">{prakriti}</div>
          </div>
        )}
      </div>

      {/* Bar Chart Visualization */}
      <div className="space-y-4">
        {chartData.map((dosha, index) => (
          <div key={dosha.name} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`h-3 w-3 rounded-full ${dosha.color} mr-3`}></div>
                <span className="font-medium text-gray-900">{dosha.name}</span>
              </div>
              <span className={`font-semibold ${dosha.textColor}`}>{dosha.value}%</span>
            </div>
            
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className={`h-full ${dosha.color} transition-all duration-500`}
                style={{ width: `${(dosha.value / maxValue) * 100}%` }}
              ></div>
            </div>
            
            <div className="flex justify-between text-xs text-gray-500">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>
        ))}
      </div>

      {/* Balance Indicators */}
      <div className="mt-8 grid grid-cols-3 gap-4">
        <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-100">
          <div className="text-sm text-gray-600 mb-1">Vata</div>
          <div className={`text-lg font-semibold ${doshaScores.vata < 40 ? 'text-blue-600' : doshaScores.vata < 60 ? 'text-amber-600' : 'text-red-600'}`}>
            {doshaScores.vata < 40 ? '●' : doshaScores.vata < 60 ? '▲' : '⚠️'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {doshaScores.vata < 40 ? 'Balanced' : doshaScores.vata < 60 ? 'Moderate' : 'Elevated'}
          </div>
        </div>
        
        <div className="text-center p-3 bg-amber-50 rounded-lg border border-amber-100">
          <div className="text-sm text-gray-600 mb-1">Pitta</div>
          <div className={`text-lg font-semibold ${doshaScores.pitta < 40 ? 'text-blue-600' : doshaScores.pitta < 60 ? 'text-amber-600' : 'text-red-600'}`}>
            {doshaScores.pitta < 40 ? '●' : doshaScores.pitta < 60 ? '▲' : '⚠️'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {doshaScores.pitta < 40 ? 'Balanced' : doshaScores.pitta < 60 ? 'Moderate' : 'Elevated'}
          </div>
        </div>
        
        <div className="text-center p-3 bg-green-50 rounded-lg border border-green-100">
          <div className="text-sm text-gray-600 mb-1">Kapha</div>
          <div className={`text-lg font-semibold ${doshaScores.kapha < 40 ? 'text-blue-600' : doshaScores.kapha < 60 ? 'text-amber-600' : 'text-red-600'}`}>
            {doshaScores.kapha < 40 ? '●' : doshaScores.kapha < 60 ? '▲' : '⚠️'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {doshaScores.kapha < 40 ? 'Balanced' : doshaScores.kapha < 60 ? 'Moderate' : 'Elevated'}
          </div>
        </div>
      </div>

      {/* Interpretation */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-start">
          <svg className="h-5 w-5 text-gray-600 mr-2 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="font-medium text-gray-900 mb-1">Balance Interpretation</h4>
            <p className="text-sm text-gray-600">
              Ideal dosha balance varies by individual. Your unique constitution (Prakriti) determines your optimal balance.
              Current readings help track deviations from your natural state.
            </p>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Legend</h4>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center">
            <div className="h-3 w-3 rounded-full bg-blue-500 mr-2"></div>
            <span className="text-xs text-gray-600">Vata (Movement)</span>
          </div>
          <div className="flex items-center">
            <div className="h-3 w-3 rounded-full bg-amber-500 mr-2"></div>
            <span className="text-xs text-gray-600">Pitta (Transformation)</span>
          </div>
          <div className="flex items-center">
            <div className="h-3 w-3 rounded-full bg-green-500 mr-2"></div>
            <span className="text-xs text-gray-600">Kapha (Structure)</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DoshaChart