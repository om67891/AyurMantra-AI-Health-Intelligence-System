import React from 'react'

const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="mt-16 border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between md:flex-row">
          <div className="mb-8 md:mb-0">
            <div className="flex items-center mb-4">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 via-amber-500 to-green-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">P</span>
              </div>
              <div className="ml-3">
                <h2 className="text-lg font-bold text-gray-900">Prakurti</h2>
                <p className="text-sm text-gray-600">Ayurvedic Health System</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-gray-500 max-w-md">
              AYUSH-aligned decision support system for holistic health management based on traditional Ayurvedic principles.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end">
            <div className="mb-6 text-center md:text-right">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-sm font-medium mb-3">
                <svg className="h-4 w-4 mr-1 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Health Information Platform
              </div>
              <p className="text-sm text-gray-600">
                This platform provides Ayurvedic health insights for educational purposes.
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Not a substitute for professional medical advice, diagnosis, or treatment.
              </p>
            </div>

            <div className="flex space-x-6 mb-4">
              <a href="#" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                Contact
              </a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                FAQ
              </a>
            </div>

            <div className="text-center md:text-right">
              <p className="text-xs text-gray-400">
                © {currentYear} Prakurti Ayurvedic Health System. All rights reserved.
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Developed for Smart India Hackathon 2025 • HealthTech Category
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-100 pt-6">
          <div className="flex flex-col items-center justify-between md:flex-row">
            <div className="mb-4 md:mb-0">
              <div className="flex items-center space-x-2">
                <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="h-3 w-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">
                  AYUSH Principles Aligned
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Based on traditional Ayurvedic wisdom with modern health informatics
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-xs text-gray-400">
                Version 1.0 • Local Storage
              </div>
              <div className="h-2 w-2 rounded-full bg-green-500"></div>
              <div className="text-xs text-gray-400">
                All data stored locally
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer