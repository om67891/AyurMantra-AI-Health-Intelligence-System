import React from 'react'

const Loader = ({ type = 'spinner', size = 'medium', text = 'Loading...', fullScreen = false }) => {
  const sizeClasses = {
    small: 'h-8 w-8',
    medium: 'h-12 w-12',
    large: 'h-16 w-16'
  }

  const textSizes = {
    small: 'text-sm',
    medium: 'text-base',
    large: 'text-lg'
  }

  const loaderContent = () => {
    switch (type) {
      case 'spinner':
        return (
          <div className={`${sizeClasses[size]} animate-spin rounded-full border-4 border-solid border-green-300 border-t-green-600`}></div>
        )
      case 'dots':
        return (
          <div className="flex space-x-2">
            <div className="h-3 w-3 animate-bounce rounded-full bg-green-600"></div>
            <div className="h-3 w-3 animate-bounce rounded-full bg-green-600 animation-delay-150"></div>
            <div className="h-3 w-3 animate-bounce rounded-full bg-green-600 animation-delay-300"></div>
          </div>
        )
      case 'pulse':
        return (
          <div className={`${sizeClasses[size]} animate-pulse rounded-full bg-gradient-to-r from-green-400 to-green-600`}></div>
        )
      default:
        return (
          <div className={`${sizeClasses[size]} animate-spin rounded-full border-4 border-solid border-green-300 border-t-green-600`}></div>
        )
    }
  }

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white bg-opacity-90">
        {loaderContent()}
        {text && (
          <p className={`mt-4 font-medium text-gray-700 ${textSizes[size]}`}>
            {text}
          </p>
        )}
        <p className="mt-2 text-sm text-gray-500">
          Preparing your Ayurvedic health dashboard...
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center">
      {loaderContent()}
      {text && (
        <p className={`mt-3 font-medium text-gray-700 ${textSizes[size]}`}>
          {text}
        </p>
      )}
    </div>
  )
}

export default Loader