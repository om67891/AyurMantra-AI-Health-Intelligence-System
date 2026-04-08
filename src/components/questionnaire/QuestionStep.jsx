import React from 'react'

const getDoshaStyles = (doshaType) => {
  if (doshaType === 'Vata') {
    return {
      progress: 'bg-gradient-to-r from-blue-500 to-blue-600',
      badge: 'bg-blue-100 text-blue-800'
    }
  }

  if (doshaType === 'Pitta') {
    return {
      progress: 'bg-gradient-to-r from-amber-500 to-amber-600',
      badge: 'bg-amber-100 text-amber-800'
    }
  }

  return {
    progress: 'bg-gradient-to-r from-green-500 to-green-600',
    badge: 'bg-green-100 text-green-800'
  }
}

const QuestionStep = ({
  question,
  options,
  image,
  selectedValue,
  onSelect,
  onBack,
  onNext,
  currentStep,
  totalSteps,
  doshaType,
  isSubmitting
}) => {
  const doshaStyles = getDoshaStyles(doshaType)
  const isLastStep = currentStep === totalSteps
  const canProceed = Boolean(selectedValue) && !isSubmitting

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Question {currentStep} of {totalSteps}</span>
          <span>{Math.round((currentStep / totalSteps) * 100)}% complete</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full ${doshaStyles.progress}`}
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="mb-6">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${doshaStyles.badge}`}>
          {doshaType || 'Prakriti'} Question
        </span>
      </div>

      <div className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{question}</h2>
        <p className="text-gray-600">Select the option that best describes you</p>
      </div>

      {image && (
        <div className="mb-8 overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
          <img
            src={image}
            alt={question}
            className="h-56 w-full object-cover md:h-72"
            loading="lazy"
          />
        </div>
      )}

      <div className="space-y-4 mb-10">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`w-full p-6 border-2 rounded-xl text-left transition-all ${
              selectedValue === option.id
                ? 'border-green-500 bg-green-50'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
            onClick={() => onSelect(option.id)}
          >
            <div className="flex items-center">
              <div
                className={`h-6 w-6 rounded-full border-2 flex items-center justify-center mr-4 ${
                  selectedValue === option.id
                    ? 'border-green-500 bg-green-500'
                    : 'border-gray-300'
                }`}
              >
                {selectedValue === option.id && <div className="h-2 w-2 rounded-full bg-white"></div>}
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">{option.text}</div>
                {option.description && <div className="text-sm text-gray-600 mt-1">{option.description}</div>}
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="flex justify-between pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={onBack}
          disabled={currentStep === 1 || isSubmitting}
          className={`px-6 py-3 rounded-lg font-medium ${
            currentStep === 1 || isSubmitting
              ? 'text-gray-400 cursor-not-allowed'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!canProceed}
          className={`px-6 py-3 rounded-lg font-medium transition-colors ${
            canProceed
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? 'Saving...' : isLastStep ? 'Complete Assessment' : 'Next'}
        </button>
      </div>
    </div>
  )
}

export default QuestionStep
