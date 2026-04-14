import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useUser } from '../../context/UserContext'

const Sidebar = ({ isMobile, setSidebarOpen }) => {
  const location = useLocation()
  const { prakriti, assessmentCompleted } = useUser()

  const navigationItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      active: true,
      comingSoon: false,
      hideWhenCompleted: false,
    },
    ...(assessmentCompleted !== true ? [{
      name: 'Prakriti Assessment',
      path: '/questionnaire',
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      active: false,
      comingSoon: false,
      required: true,
      hideWhenCompleted: true,
    }] : []),
    {
      name: 'Food Log',
      path: '/food-database',
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
        </svg>
      ),
      active: false,
      comingSoon: false,
      hideWhenCompleted: false,
    },
    {
      name: 'Tracked History',
      path: '/track-history',
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10m-11 9h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v11a2 2 0 002 2z" />
        </svg>
      ),
      active: false,
      comingSoon: false,
      hideWhenCompleted: false,
    },
    {
      name: 'AI Health Chat',
      path: '/chatbot',
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h8M8 14h6M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      active: false,
      comingSoon: false,
      hideWhenCompleted: false,
    },
    {
      name: 'Diet Chart',
      path: '/diet-chart',
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      active: false,
      comingSoon: false,
      hideWhenCompleted: false,
    },
    {
      name: 'Seasonal Tips',
      path: '/seasonal-tips',
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      active: false,
      comingSoon: false,
      hideWhenCompleted: false,
    },
    {
      name: 'Profile',
      path: '/profile',
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      active: false,
      comingSoon: false,
      hideWhenCompleted: false,
    },
    {
      name: 'Doctor Consultation',
      path: '/consultancy',
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      active: false,
      comingSoon: false,
      hideWhenCompleted: false,
    },
    {
      name: 'Settings',
      path: '/settings',
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      active: false,
      comingSoon: false,
      hideWhenCompleted: false,
    },
  ]

  return (
    <div className={`flex flex-col ${isMobile ? 'h-full' : 'h-screen'} w-64 bg-white border-r border-gray-200`}>
      {/* Logo section */}
      <div className="flex h-16 items-center justify-center border-b border-gray-200 px-4">
        <div className="flex items-center">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 via-amber-500 to-green-500"></div>
          <div className="ml-3">
            <h2 className="text-lg font-semibold text-gray-900">AyurMantra</h2>
            <p className="text-xs text-gray-500">Ayurvedic System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-4 py-6">
        {navigationItems
          .filter(item => !(item.hideWhenCompleted && assessmentCompleted === true))
          .map((item) => (
            <NavLink
              key={item.name}
              to={item.comingSoon ? '#' : item.path}
              onClick={(e) => {
                if (item.comingSoon) {
                  e.preventDefault()
                }
                if (isMobile) {
                  setSidebarOpen(false)
                }
              }}
              className={({ isActive }) =>
                `group flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive && item.path === location.pathname
                    ? 'bg-blue-50 text-blue-700'
                    : item.comingSoon
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <div className={`mr-3 ${item.comingSoon ? 'text-gray-300' : ''}`}>
                {item.icon}
              </div>
              <span className="flex-1">{item.name}</span>
              {item.required && (
                <span className="ml-2 rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-800">
                  Required
                </span>
              )}
              {item.comingSoon && !item.required && (
                <span className="ml-2 rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-500">
                  Soon
                </span>
              )}
            </NavLink>
          ))}
      </nav>

      {/* User profile footer - Clickable to navigate to Profile */}
      <NavLink
        to="/profile"
        onClick={() => {
          if (isMobile) {
            setSidebarOpen(false)
          }
        }}
        className={({ isActive }) =>
          `border-t border-gray-200 p-4 transition-colors ${
            isActive
              ? 'bg-blue-50'
              : 'hover:bg-gray-50'
          }`
        }
      >
        <div className="flex items-center">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center text-white font-semibold text-sm">
            PP
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">Patient Profile</p>
            <p className="text-xs text-gray-500">
              {prakriti ? prakriti : 'Prakriti not assessed'}
            </p>
          </div>
        </div>
      </NavLink>
    </div>
  )
}

export default Sidebar
