import React from 'react'

const QuickActions = () => {
  const actions = [
    {
      id: 1,
      title: 'Scan Meal',
      description: 'Use camera to identify food',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      color: 'bg-blue-500 hover:bg-blue-600',
      disabled: false
    },
    {
      id: 2,
      title: 'Log Food',
      description: 'Manual food entry',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
      color: 'bg-green-500 hover:bg-green-600',
      disabled: false
    },
    {
      id: 3,
      title: 'View Diet Chart',
      description: 'Personalized weekly plan',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      color: 'bg-amber-500 hover:bg-amber-600',
      disabled: true
    },
    {
      id: 4,
      title: 'Quick Assessment',
      description: '5-min dosha check',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-purple-500 hover:bg-purple-600',
      disabled: false
    }
  ]

  return (
    <div className="grid grid-cols-2 gap-4">
      {actions.map((action) => (
        <button
          key={action.id}
          disabled={action.disabled}
          className={`${action.disabled ? 'opacity-50 cursor-not-allowed' : ''} flex flex-col items-center justify-center rounded-xl p-5 text-white shadow-md transition-all hover:shadow-lg ${action.color}`}
        >
          <div className="mb-3">{action.icon}</div>
          <div className="text-center">
            <div className="font-semibold">{action.title}</div>
            <div className="text-xs opacity-90 mt-1">{action.description}</div>
          </div>
          {action.disabled && (
            <div className="mt-2 text-xs bg-white/20 px-2 py-1 rounded-full">
              Coming Soon
            </div>
          )}
        </button>
      ))}
    </div>
  )
}

export default QuickActions