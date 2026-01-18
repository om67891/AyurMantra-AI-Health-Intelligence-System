import React from 'react'

const QuestionStep = ({ question, options, selectedValue, onSelect, currentStep, totalSteps, doshaType }) => {
  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Question {currentStep} of {totalSteps}</span>
          <span>{Math.round((currentStep / totalSteps) * 100)}% complete</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className={`h-full ${
              doshaType === 'Vata' ? 'bg-gradient-to-r from-blue-500 to-blue-600' :
              doshaType === 'Pitta' ? 'bg-gradient-to-r from-amber-500 to-amber-600' :
              'bg-gradient-to-r from-green-500 to-green-600'
            }`}
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Dosha type badge */}
      <div className="mb-6">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
          doshaType === 'Vata' ? 'bg-blue-100 text-blue-800' :
          doshaType === 'Pitta' ? 'bg-amber-100 text-amber-800' :
          'bg-green-100 text-green-800'
        }`}>
          {doshaType} Dosha Question
        </span>
      </div>

      {/* Question */}
      <div className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{question}</h2>
        <p className="text-gray-600">Select the option that best describes you</p>
      </div>

      {/* Options */}
      <div className="space-y-4 mb-10">
        {options.map((option, index) => (
          <div
            key={index}
            className={`p-6 border-2 rounded-xl cursor-pointer transition-all ${
              selectedValue === option.value
                ? 'border-green-500 bg-green-50'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
            onClick={() => onSelect(option.value)}
          >
            <div className="flex items-center">
              <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center mr-4 ${
                selectedValue === option.value
                  ? 'border-green-500 bg-green-500'
                  : 'border-gray-300'
              }`}>
                {selectedValue === option.value && (
                  <div className="h-2 w-2 rounded-full bg-white"></div>
                )}
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">{option.text}</div>
                {option.description && (
                  <div className="text-sm text-gray-600 mt-1">{option.description}</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation buttons */}
      <div className="flex justify-between pt-6 border-t border-gray-200">
        <button
          onClick={() => {/* Handle back */}}
          disabled={currentStep === 1}
          className={`px-6 py-3 rounded-lg font-medium ${
            currentStep === 1
              ? 'text-gray-400 cursor-not-allowed'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          ← Back
        </button>
        <button
          onClick={() => {/* Handle next or submit */}}
          className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700"
        >
          {currentStep === totalSteps ? 'Complete Assessment' : 'Next →'}
        </button>
      </div>
    </div>
  )
}

export default QuestionStep