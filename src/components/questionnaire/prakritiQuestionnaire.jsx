// src/components/questionnaire/PrakritiQuestionnaire.jsx
import React, { useState } from 'react';
import QuestionStep from './QuestionStep';

const QUESTIONS = [
  {
    id: 1,
    question: "What is your body frame?",
    options: [
      { text: "Narrow", scores: { vata: 2, pitta: 1, kapha: -1 } },
      { text: "Medium", scores: { vata: 0, pitta: 0, kapha: 0 } },
      { text: "Wide", scores: { vata: -1, pitta: 1, kapha: 2 } }
    ]
  },
  // Add 14 more questions...
];

export default function PrakritiQuestionnaire({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [doshaScores, setDoshaScores] = useState({ vata: 0, pitta: 0, kapha: 0 });

  const handleAnswer = (answer) => {
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);
    
    // Calculate cumulative scores
    const newScores = { vata: 0, pitta: 0, kapha: 0 };
    newAnswers.forEach(ans => {
      newScores.vata += ans.scores.vata || 0;
      newScores.pitta += ans.scores.pitta || 0;
      newScores.kapha += ans.scores.kapha || 0;
    });
    
    setDoshaScores(newScores);
    
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Calculate final prakriti
      const maxScore = Math.max(newScores.vata, newScores.pitta, newScores.kapha);
      let prakriti = "";
      if (maxScore === newScores.vata) prakriti = "Vata";
      else if (maxScore === newScores.pitta) prakriti = "Pitta";
      else prakriti = "Kapha";
      
      onComplete({ doshaScores: newScores, prakriti });
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Prakriti Assessment</h2>
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span>Progress</span>
          <span>{currentStep + 1}/{QUESTIONS.length}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-green-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentStep + 1) / QUESTIONS.length) * 100}%` }}
          ></div>
        </div>
      </div>
      
      <QuestionStep
        question={QUESTIONS[currentStep]}
        onSelect={handleAnswer}
      />
      
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-bold mb-2">Current Dosha Scores:</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className={`p-3 rounded ${doshaScores.vata >= doshaScores.pitta && doshaScores.vata >= doshaScores.kapha ? 'bg-blue-100 border-2 border-blue-300' : 'bg-gray-100'}`}>
            <div className="font-bold">Vata</div>
            <div className="text-xl">{doshaScores.vata}</div>
          </div>
          <div className={`p-3 rounded ${doshaScores.pitta >= doshaScores.vata && doshaScores.pitta >= doshaScores.kapha ? 'bg-yellow-100 border-2 border-yellow-300' : 'bg-gray-100'}`}>
            <div className="font-bold">Pitta</div>
            <div className="text-xl">{doshaScores.pitta}</div>
          </div>
          <div className={`p-3 rounded ${doshaScores.kapha >= doshaScores.vata && doshaScores.kapha >= doshaScores.pitta ? 'bg-green-100 border-2 border-green-300' : 'bg-gray-100'}`}>
            <div className="font-bold">Kapha</div>
            <div className="text-xl">{doshaScores.kapha}</div>
          </div>
        </div>
      </div>
    </div>
  );
}