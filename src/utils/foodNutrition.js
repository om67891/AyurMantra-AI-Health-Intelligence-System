export const FOOD_COLUMN_MAP = {
  dishName: 'dish_name', calories: 'calories', carbohydrates: 'carbs', protein: 'protein',
  fats: 'fat', freeSugar: 'free_sugar', fiber: 'fibre', sodium: 'sodium',
  calcium: 'calcium', iron: 'iron', vitaminC: 'vitamin_c', folate: 'folate'
}

export const FOOD_NUTRIENT_FIELDS = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'carbohydrates', label: 'Carbohydrates', unit: 'g' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'fats', label: 'Fats', unit: 'g' },
  { key: 'freeSugar', label: 'Free Sugar', unit: 'g' },
  { key: 'fiber', label: 'Fiber', unit: 'g' },
  { key: 'sodium', label: 'Sodium', unit: 'mg' },
  { key: 'calcium', label: 'Calcium', unit: 'mg' },
  { key: 'iron', label: 'Iron', unit: 'mg' },
  { key: 'vitaminC', label: 'Vitamin C', unit: 'mg' },
  { key: 'folate', label: 'Folate', unit: 'mcg' }
]

function number(value) {
  if (value == null || String(value).trim() === '') return null
  return Number.isFinite(Number(value)) ? Number(value) : null
}

const nutrients = calculate => Object.fromEntries(
  FOOD_NUTRIENT_FIELDS.map(({key}) => [key, calculate(key)])
)

export const mapFoodRow = row => ({
  id: row.id,
  dishName: row.dish_name?.trim() || 'Name unavailable',
  ...nutrients(key => number(row[FOOD_COLUMN_MAP[key]]))
})

export function scaleFoodNutrition(food, grams) {
  const quantity = number(grams) > 0 ? Number(grams) : null
  return {
    quantity,
    ...nutrients(key => quantity && number(food[key]) !== null
      ? Math.round(food[key] * quantity * (1 + Number.EPSILON)) / 100 : null)
  }
}

export const aggregateNutrition = items => nutrients(key =>
  items.length && items.every(item => Number.isFinite(item[key]))
    ? items.reduce((sum, item) => sum + item[key], 0) : null
)

export const DAILY_TARGETS = {
  calories: 2200,
  protein: 75,
  carbohydrates: 275,
  vitaminC: 90
}
