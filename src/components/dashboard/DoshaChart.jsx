import React from 'react'
import { useUser } from '../../context/UserContext'

const DoshaChart = () => {
  const { doshaScores, prakriti } = useUser()

  const chartData = [
    { name: 'Vata', value: doshaScores.vata || 0, color: 'bg-blue-500', textColor: 'text-blue-500' },
    { name: 'Pitta', value: doshaScores.pitta || 0, color: 'bg-amber-500', textColor: 'text-amber-500' },
    { name: 'Kapha', value: doshaScores.kapha || 0, color: 'bg-green-500', textColor: 'text-green-500' }
  ]

  const maxValue = Math.max(...chartData.map((item) => Math.abs(item.value)), 1)
  const hasAssessment = Boolean(prakriti)

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Dosha Score Visualization</h3>
          <p className="text-gray-600 text-sm">Saved scores from your latest questionnaire</p>
        </div>
        {prakriti && (
          <div className="text-right">
            <div className="text-xs text-gray-500">Dominant Dosha</div>
            <div className="font-medium text-gray-900">{prakriti}</div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {chartData.map((dosha) => (
          <div key={dosha.name} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`h-3 w-3 rounded-full ${dosha.color} mr-3`}></div>
                <span className="font-medium text-gray-900">{dosha.name}</span>
              </div>
              <span className={`font-semibold ${dosha.textColor}`}>{dosha.value}</span>
            </div>

            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${dosha.color} transition-all duration-500`}
                style={{ width: `${hasAssessment ? (Math.abs(dosha.value) / maxValue) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4">
        {chartData.map((dosha) => (
          <div key={dosha.name} className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
            <div className="text-sm text-gray-600 mb-1">{dosha.name}</div>
            <div className={`text-xl font-semibold ${dosha.textColor}`}>{dosha.value}</div>
            <div className="text-xs text-gray-500 mt-1">{hasAssessment ? 'Stored score' : 'Pending'}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <h4 className="font-medium text-gray-900 mb-1">Interpretation</h4>
        <p className="text-sm text-gray-600">
          These bars compare the saved Vata, Pitta, and Kapha totals from your most recent completed assessment.
        </p>
      </div>
    </div>
  )
}

export default DoshaChart
