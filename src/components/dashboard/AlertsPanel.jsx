import React from 'react'
import { useUser } from '../../context/UserContext'
import { useDiet } from '../../context/DietContext'

const AlertsPanel = () => {
  const { prakriti, doshaScores } = useUser()
  const { dailyCalories, foodLog } = useDiet()

  // Generate alerts based on user data
  const generateAlerts = () => {
    const alerts = []
    
    // Prakriti-based alerts
    if (prakriti) {
      if (prakriti.includes('Vata')) {
        alerts.push({
          id: 1,
          type: 'info',
          title: 'Vata-Sensitive Alert',
          description: 'As a Vata-dominant type, consider warm, moist foods and regular meal times.',
          icon: '🌬️',
          color: 'blue',
          time: 'Based on your Prakriti',
          priority: 'medium'
        })
      }
      
      if (prakriti.includes('Pitta')) {
        alerts.push({
          id: 2,
          type: 'warning',
          title: 'Pitta-Sensitive Foods',
          description: 'Moderate spicy, sour, and fermented foods to maintain Pitta balance.',
          icon: '🔥',
          color: 'amber',
          time: 'Based on your Prakriti',
          priority: 'high'
        })
      }
      
      if (prakriti.includes('Kapha')) {
        alerts.push({
          id: 3,
          type: 'info',
          title: 'Kapha-Balancing Tip',
          description: 'Favor light, warm foods and regular exercise to balance Kapha energy.',
          icon: '🌱',
          color: 'green',
          time: 'Based on your Prakriti',
          priority: 'medium'
        })
      }
    } else {
      alerts.push({
        id: 0,
        type: 'warning',
        title: 'Prakriti Assessment Required',
        description: 'Complete your Prakriti assessment for personalized Ayurvedic insights.',
        icon: '📋',
        color: 'amber',
        time: 'First step',
        priority: 'high'
      })
    }
    
    // Dosha balance alerts
    if (doshaScores) {
      if (doshaScores.vata > 60) {
        alerts.push({
          id: 4,
          type: 'warning',
          title: 'Elevated Vata Detected',
          description: 'High Vata may cause restlessness. Consider grounding foods and routines.',
          icon: '🌪️',
          color: 'blue',
          time: 'Dosha analysis',
          priority: 'high'
        })
      }
      
      if (doshaScores.pitta > 60) {
        alerts.push({
          id: 5,
          type: 'warning',
          title: 'Elevated Pitta Detected',
          description: 'High Pitta may cause irritability. Include cooling foods in your diet.',
          icon: '🌡️',
          color: 'amber',
          time: 'Dosha analysis',
          priority: 'high'
        })
      }
      
      if (doshaScores.kapha > 60) {
        alerts.push({
          id: 6,
          type: 'info',
          title: 'Elevated Kapha Detected',
          description: 'High Kapha may cause lethargy. Increase light, warm foods and activity.',
          icon: '⏳',
          color: 'green',
          time: 'Dosha analysis',
          priority: 'medium'
        })
      }
    }
    
    // Calorie-based alerts
    if (dailyCalories.consumed > dailyCalories.target * 1.2) {
      alerts.push({
        id: 7,
        type: 'warning',
        title: 'Calorie Intake High',
        description: `You've consumed ${Math.round(dailyCalories.consumed - dailyCalories.target)} calories above target.`,
        icon: '📈',
        color: 'red',
        time: 'Today',
        priority: 'high'
      })
    } else if (dailyCalories.consumed < dailyCalories.target * 0.7) {
      alerts.push({
        id: 8,
        type: 'info',
        title: 'Low Calorie Intake',
        description: `You have ${dailyCalories.remaining} calories remaining for today.`,
        icon: '📉',
        color: 'blue',
        time: 'Today',
        priority: 'medium'
      })
    }
    
    // Food diversity alert
    const loggedMealTimes = new Set(foodLog.map(item => item.mealTime).filter(Boolean))
    if (loggedMealTimes.size < 3 && foodLog.length > 0) {
      alerts.push({
        id: 9,
        type: 'suggestion',
        title: 'Food Diversity Suggestion',
        description: 'Try logging foods across more meal times for a more balanced daily record.',
        icon: '🥗',
        color: 'green',
        time: 'Today',
        priority: 'low'
      })
    }
    
    // Sort by priority (high, medium, low)
    const priorityOrder = { high: 3, medium: 2, low: 1 }
    return alerts.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority])
  }

  const alerts = generateAlerts()

  const getColorClasses = (color) => {
    const colors = {
      blue: 'border-blue-200 bg-blue-50',
      amber: 'border-amber-200 bg-amber-50',
      green: 'border-green-200 bg-green-50',
      red: 'border-red-200 bg-red-50',
      purple: 'border-purple-200 bg-purple-50'
    }
    return colors[color] || 'border-gray-200 bg-white'
  }

  const getTypeBadge = (type) => {
    const types = {
      warning: { text: 'Warning', color: 'bg-amber-100 text-amber-800' },
      info: { text: 'Info', color: 'bg-blue-100 text-blue-800' },
      suggestion: { text: 'Suggestion', color: 'bg-green-100 text-green-800' },
      reminder: { text: 'Reminder', color: 'bg-purple-100 text-purple-800' }
    }
    return types[type] || { text: 'Alert', color: 'bg-gray-100 text-gray-800' }
  }

  const getPriorityBadge = (priority) => {
    const priorities = {
      high: { text: 'High', color: 'bg-red-100 text-red-800' },
      medium: { text: 'Medium', color: 'bg-amber-100 text-amber-800' },
      low: { text: 'Low', color: 'bg-blue-100 text-blue-800' }
    }
    return priorities[priority] || { text: 'Info', color: 'bg-gray-100 text-gray-800' }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xl font-semibold text-gray-900">Health Alerts & Advisories</h2>
        <span className="text-sm text-gray-500">{alerts.length} active alerts</span>
      </div>
      
      {alerts.length > 0 ? (
        alerts.map((alert) => {
          const typeBadge = getTypeBadge(alert.type)
          const priorityBadge = getPriorityBadge(alert.priority)
          
          return (
            <div 
              key={alert.id}
              className={`${getColorClasses(alert.color)} rounded-xl border p-5 transition-all hover:shadow-md`}
            >
              <div className="flex items-start">
                <div className="mr-4 text-2xl">{alert.icon}</div>
                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-2">
                    <h4 className="font-semibold text-gray-900">{alert.title}</h4>
                    <div className="flex space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeBadge.color}`}>
                        {typeBadge.text}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityBadge.color}`}>
                        {priorityBadge.text}
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-600 mb-3">{alert.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">{alert.time}</span>
                    <div className="flex space-x-2">
                      {alert.id === 0 && (
                        <button className="text-sm font-medium text-green-600 hover:text-green-700">
                          Start Assessment →
                        </button>
                      )}
                      {(alert.type === 'warning' || alert.priority === 'high') && (
                        <button className="text-sm font-medium text-gray-700 hover:text-gray-900">
                          View Details →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })
      ) : (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-8 border border-green-200 text-center">
          <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">All Systems Balanced</h3>
          <p className="text-gray-600">No active alerts. Your dosha balance and diet are within optimal ranges.</p>
        </div>
      )}
      
      {/* Alert Summary */}
      <div className="mt-6 bg-gray-50 rounded-xl p-4 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium text-gray-900">Alert Summary</h4>
            <p className="text-sm text-gray-600">Generated from your Prakriti, dosha scores, and daily intake</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">{alerts.length}</div>
            <div className="text-xs text-gray-500">total alerts</div>
          </div>
        </div>
        
        {prakriti && (
          <div className="mt-4 p-3 bg-white rounded-lg border border-gray-200">
            <div className="flex items-center">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 via-amber-500 to-green-500 flex items-center justify-center mr-3">
                <span className="text-white text-sm font-bold">प्</span>
              </div>
              <div>
                <div className="font-medium text-gray-900">Your Prakriti: {prakriti}</div>
                <div className="text-sm text-gray-600">Personalized alerts based on your Ayurvedic constitution</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AlertsPanel
