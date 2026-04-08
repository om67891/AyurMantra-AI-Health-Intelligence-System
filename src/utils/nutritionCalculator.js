// utils/nutritionCalculator.js

// Hardcoded IFCT food data (sample)
const FOOD_DATABASE = {
  "roasted_peanut": {
    name: { en: "Roasted Peanut", hi: "भुना हुआ मूंगफली" },
    nutrients: {
      fat: 50,       // per 100g
      fiber: 8,
      protein: 25,
      sugar: 3,
      polyphenols: 0.2
    },
    category: "nuts"
  },
  // Add more foods...
};

// Dosha calculation coefficients
const DOSHA_COEFFICIENTS = {
  kapha: {
    fat: 0.03,
    protein: 0.005,
    sugar: 0.03,
    fiber: -0.02,
    polyphenols: -0.015
  },
  pitta: {
    fat: 0.01,
    protein: 0.002,
    sugar: 0.05,
    fiber: -0.01,
    polyphenols: -0.01
  },
  vata: {
    fat: -0.02,
    protein: 0.003,
    sugar: 0.02,
    fiber: 0.01,
    polyphenols: 0.005
  }
};

export const calculateDoshaEffects = (foodId, servingGrams = 100) => {
  const food = FOOD_DATABASE[foodId];
  if (!food) return null;

  const perGramNutrients = {};
  Object.entries(food.nutrients).forEach(([key, value]) => {
    perGramNutrients[key] = value / 100;
  });

  const results = {};
  
  ['kapha', 'pitta', 'vata'].forEach(dosha => {
    let rawScore = 0;
    Object.entries(perGramNutrients).forEach(([nutrient, value]) => {
      if (DOSHA_COEFFICIENTS[dosha][nutrient]) {
        rawScore += value * DOSHA_COEFFICIENTS[dosha][nutrient];
      }
    });
    
    // For serving size
    results[dosha] = rawScore * servingGrams;
  });

  return normalizeDoshaScores(results);
};

const normalizeDoshaScores = (rawScores) => {
  // Normalize to -2 to +2 scale
  const normalized = {};
  Object.entries(rawScores).forEach(([dosha, score]) => {
    if (score > 0.8) normalized[dosha] = 2;
    else if (score > 0.4) normalized[dosha] = 1;
    else if (score > -0.4) normalized[dosha] = 0;
    else if (score > -0.8) normalized[dosha] = -1;
    else normalized[dosha] = -2;
  });
  
  return normalized;
};