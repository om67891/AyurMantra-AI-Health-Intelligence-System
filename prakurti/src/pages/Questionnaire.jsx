import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useUser } from '../context/UserContext'
import QuestionStep from '../components/questionnaire/QuestionStep'

const QUESTIONS = [
  {
    id: 1,
    question: "What is your body frame?",
    doshaType: "Vata",
    options: [
      { value: "narrow", text: "Narrow, light, bony", scores: { vata: 3, pitta: 1, kapha: -1 } },
      { value: "medium", text: "Medium, proportionate", scores: { vata: 1, pitta: 2, kapha: 1 } },
      { value: "wide", text: "Broad, heavy, solid", scores: { vata: -1, pitta: 1, kapha: 3 } }
    ]
  },
  {
    id: 2,
    question: "How is your skin texture?",
    doshaType: "Pitta",
    options: [
      { value: "dry", text: "Dry, rough, cool", scores: { vata: 3, pitta: -1, kapha: 0 } },
      { value: "oily", text: "Oily, warm, reddish", scores: { vata: -1, pitta: 3, kapha: 1 } },
      { value: "moist", text: "Moist, cool, thick", scores: { vata: 0, pitta: -1, kapha: 3 } }
    ]
  },
  {
    id: 3,
    question: "What describes your hair?",
    doshaType: "Kapha",
    options: [
      { value: "dry_hair", text: "Dry, brittle, thin", scores: { vata: 3, pitta: 0, kapha: -1 } },
      { value: "oily_hair", text: "Oily, fine, early graying", scores: { vata: -1, pitta: 3, kapha: 1 } },
      { value: "thick_hair", text: "Thick, oily, wavy", scores: { vata: -1, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 4,
    question: "How is your appetite?",
    doshaType: "Vata",
    options: [
      { value: "irregular", text: "Irregular, sometimes strong, sometimes weak", scores: { vata: 3, pitta: 0, kapha: -1 } },
      { value: "strong", text: "Strong, intense, can't skip meals", scores: { vata: -1, pitta: 3, kapha: 0 } },
      { value: "steady", text: "Steady, moderate, can skip meals easily", scores: { vata: -1, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 5,
    question: "How do you handle stress?",
    doshaType: "Pitta",
    options: [
      { value: "anxious", text: "Get anxious, worried, nervous", scores: { vata: 3, pitta: 1, kapha: -1 } },
      { value: "angry", text: "Get irritable, angry, critical", scores: { vata: 0, pitta: 3, kapha: -1 } },
      { value: "withdrawn", text: "Withdraw, become quiet, avoid", scores: { vata: 1, pitta: -1, kapha: 3 } }
    ]
  },
  {
    id: 6,
    question: "What is your sleep pattern?",
    doshaType: "Kapha",
    options: [
      { value: "light_sleep", text: "Light sleeper, easily disturbed", scores: { vata: 3, pitta: 0, kapha: -1 } },
      { value: "moderate_sleep", text: "Moderate, wake up refreshed", scores: { vata: 0, pitta: 2, kapha: 1 } },
      { value: "deep_sleep", text: "Deep, heavy, hard to wake up", scores: { vata: -1, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 7,
    question: "What is your typical energy level?",
    doshaType: "Vata",
    options: [
      { value: "bursts", text: "Bursts of energy, then fatigue", scores: { vata: 3, pitta: 0, kapha: -1 } },
      { value: "consistent", text: "Consistent, enduring", scores: { vata: 0, pitta: 2, kapha: 1 } },
      { value: "slow", text: "Slow, steady, good stamina", scores: { vata: -1, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 8,
    question: "How is your digestion?",
    doshaType: "Pitta",
    options: [
      { value: "irregular_digestion", text: "Irregular, prone to gas and bloating", scores: { vata: 3, pitta: 0, kapha: 0 } },
      { value: "strong_digestion", text: "Strong, quick digestion, prone to acidity", scores: { vata: -1, pitta: 3, kapha: -1 } },
      { value: "slow_digestion", text: "Slow, steady, heavy after meals", scores: { vata: 0, pitta: -1, kapha: 3 } }
    ]
  },
  {
    id: 9,
    question: "How do you adapt to change?",
    doshaType: "Kapha",
    options: [
      { value: "quick_change", text: "Quickly adapt, but anxious", scores: { vata: 3, pitta: 1, kapha: -1 } },
      { value: "controlled_change", text: "Plan carefully, get irritable if rushed", scores: { vata: 0, pitta: 3, kapha: 0 } },
      { value: "resistant_change", text: "Resist change, prefer routine", scores: { vata: -1, pitta: 0, kapha: 3 } }
    ]
  }
]

const Questionnaire = () => {
  const navigate = useNavigate()
  const { completeFirstLogin } = useAuth()
  const { setPrakriti } = useUser()
  
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState([])
  const [doshaScores, setDoshaScores] = useState({ vata: 0, pitta: 0, kapha: 0 })
  const [selectedOption, setSelectedOption] = useState(null)

  const handleAnswer = (optionValue) => {
    const question = QUESTIONS[currentStep]
    const selectedOption = question.options.find(opt => opt.value === optionValue)
    
    const newAnswers = [...answers, { questionId: question.id, option: selectedOption }]
    setAnswers(newAnswers)
    
    const newScores = { vata: 0, pitta: 0, kapha: 0 }
    newAnswers.forEach(ans => {
      newScores.vata += ans.option.scores.vata || 0
      newScores.pitta += ans.option.scores.pitta || 0
      newScores.kapha += ans.option.scores.kapha || 0
    })
    setDoshaScores(newScores)
    setSelectedOption(optionValue)
    
    setTimeout(() => {
      if (currentStep < QUESTIONS.length - 1) {
        setCurrentStep(currentStep + 1)
        setSelectedOption(null)
      } else {
        handleComplete(newScores)
      }
    }, 500)
  }

  const handleComplete = (scores) => {
    const totalScore = Math.abs(scores.vata) + Math.abs(scores.pitta) + Math.abs(scores.kapha)
    const vataPercent = Math.round((Math.abs(scores.vata) / totalScore) * 100)
    const pittaPercent = Math.round((Math.abs(scores.pitta) / totalScore) * 100)
    const kaphaPercent = Math.round((Math.abs(scores.kapha) / totalScore) * 100)
    
    let prakriti = ""
    if (vataPercent >= 40 && vataPercent > pittaPercent && vataPercent > kaphaPercent) prakriti = "Vata"
    else if (pittaPercent >= 40 && pittaPercent > vataPercent && pittaPercent > kaphaPercent) prakriti = "Pitta"
    else if (kaphaPercent >= 40 && kaphaPercent > vataPercent && kaphaPercent > pittaPercent) prakriti = "Kapha"
    else if (vataPercent >= 30 && pittaPercent >= 30) prakriti = "Vata-Pitta"
    else if (vataPercent >= 30 && kaphaPercent >= 30) prakriti = "Vata-Kapha"
    else if (pittaPercent >= 30 && kaphaPercent >= 30) prakriti = "Pitta-Kapha"
    else prakriti = "Vata-Pitta"
    
    setPrakriti(prakriti, { vata: vataPercent, pitta: pittaPercent, kapha: kaphaPercent })
    completeFirstLogin()
    navigate('/dashboard')
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
      const prevAnswer = answers[currentStep - 1]
      setSelectedOption(prevAnswer ? prevAnswer.option.value : null)
      
      const newAnswers = answers.slice(0, -1)
      const newScores = { vata: 0, pitta: 0, kapha: 0 }
      newAnswers.forEach(ans => {
        newScores.vata += ans.option.scores.vata || 0
        newScores.pitta += ans.option.scores.pitta || 0
        newScores.kapha += ans.option.scores.kapha || 0
      })
      setDoshaScores(newScores)
    }
  }

  const currentQuestion = QUESTIONS[currentStep]

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Prakriti Assessment</h1>
        <p className="text-gray-600 mt-2">Discover your Ayurvedic constitution through these 9 questions</p>
      </div>

      <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
        <div className="mb-8">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600">Progress</span>
            <span className="font-medium">{currentStep + 1} of {QUESTIONS.length}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-600 h-2 rounded-full transition-all"
              style={{ width: `${((currentStep + 1) / QUESTIONS.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <QuestionStep
          question={currentQuestion.question}
          options={currentQuestion.options}
          selectedValue={selectedOption}
          onSelect={handleAnswer}
          currentStep={currentStep + 1}
          totalSteps={QUESTIONS.length}
          doshaType={currentQuestion.doshaType}
          onBack={handleBack}
        />

        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-bold mb-4">Current Dosha Scores:</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className={`p-3 rounded ${doshaScores.vata > doshaScores.pitta && doshaScores.vata > doshaScores.kapha ? 'bg-blue-100 border-2 border-blue-300' : 'bg-gray-100'}`}>
              <div className="font-bold text-blue-700">Vata</div>
              <div className="text-xl">{doshaScores.vata}</div>
            </div>
            <div className={`p-3 rounded ${doshaScores.pitta > doshaScores.vata && doshaScores.pitta > doshaScores.kapha ? 'bg-amber-100 border-2 border-amber-300' : 'bg-gray-100'}`}>
              <div className="font-bold text-amber-700">Pitta</div>
              <div className="text-xl">{doshaScores.pitta}</div>
            </div>
            <div className={`p-3 rounded ${doshaScores.kapha > doshaScores.vata && doshaScores.kapha > doshaScores.pitta ? 'bg-green-100 border-2 border-green-300' : 'bg-gray-100'}`}>
              <div className="font-bold text-green-700">Kapha</div>
              <div className="text-xl">{doshaScores.kapha}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Questionnaire