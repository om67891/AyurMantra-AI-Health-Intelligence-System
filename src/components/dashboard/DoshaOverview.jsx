import React from 'react'
import { useUser } from '../../context/UserContext'

const DoshaOverview = () => {
  const { doshaScores, prakriti } = useUser()
  const hasAssessment = Boolean(prakriti)
  const maxScore = Math.max(
    Math.abs(doshaScores.vata || 0),
    Math.abs(doshaScores.pitta || 0),
    Math.abs(doshaScores.kapha || 0),
    1
  )

  const doshaData = [
    {
      name: 'Vata',
      value: doshaScores.vata || 0,
      status: prakriti?.includes('Vata') ? 'Primary' : 'Recorded',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      color: {
        bg: 'bg-blue-500',
        text: 'text-blue-600',
        light: 'bg-blue-100 text-blue-700'
      },
      description: 'Air + Ether | Movement principle'
    },
    {
      name: 'Pitta',
      value: doshaScores.pitta || 0,
      status: prakriti?.includes('Pitta') ? 'Primary' : 'Recorded',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      color: {
        bg: 'bg-amber-500',
        text: 'text-amber-600',
        light: 'bg-amber-100 text-amber-700'
      },
      description: 'Fire + Water | Transformation principle'
    },
    {
      name: 'Kapha',
      value: doshaScores.kapha || 0,
      status: prakriti?.includes('Kapha') ? 'Primary' : 'Recorded',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      color: {
        bg: 'bg-green-500',
        text: 'text-green-600',
        light: 'bg-green-100 text-green-700'
      },
      description: 'Earth + Water | Structure principle'
    }
  ]

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl shadow-md p-6 border border-green-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Your Ayurvedic Constitution</h3>
            <p className="text-gray-600 mt-1">Based on your latest saved assessment</p>
          </div>
          {hasAssessment ? (
            <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-green-100 to-amber-100 text-gray-900 border border-green-200">
              <span className="h-2 w-2 rounded-full bg-green-500 mr-2"></span>
              {prakriti}
            </span>
          ) : (
            <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-gray-100 text-gray-700 border border-gray-300">
              Assessment Pending
            </span>
          )}
        </div>

        {hasAssessment ? (
          <p className="mt-3 text-gray-700">
            Your latest questionnaire result has been saved and these score cards now reflect the stored Vata,
            Pitta, and Kapha totals.
          </p>
        ) : (
          <div className="mt-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
            <p className="text-sm text-gray-700">
              Complete your Prakriti assessment to save your scores and unlock personalized insights.
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {doshaData.map((dosha) => (
          <div key={dosha.name} className={`${dosha.bgColor} rounded-2xl shadow-md p-6 border ${dosha.borderColor}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{dosha.name} Dosha</h3>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${dosha.color.light}`}>
                {dosha.status}
              </span>
            </div>

            <div className="mb-6">
              <div className="flex items-end justify-between mb-2">
                <span className={`text-4xl font-bold ${dosha.color.text}`}>{dosha.value}</span>
                <span className="text-sm text-gray-500">Score</span>
              </div>

              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${dosha.color.bg}`}
                  style={{ width: `${hasAssessment ? (Math.abs(dosha.value) / maxScore) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-gray-600">{dosha.description}</p>
              <div className="pt-4 border-t border-gray-200 text-sm text-gray-500">
                {hasAssessment ? 'Saved from your latest assessment result' : 'No saved score yet'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default DoshaOverview
