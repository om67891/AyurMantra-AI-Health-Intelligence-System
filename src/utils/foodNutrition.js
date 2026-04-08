export const FOOD_COLUMN_MAP = {
  dishName: 'Dish Name',
  calories: 'Calories (kcal)',
  carbohydrates: 'Carbohydrates (g)',
  protein: 'Protein (g)',
  fats: 'Fats (g)',
  freeSugar: 'Free Sugar (g)',
  fiber: 'Fiber (g)',
  sodium: 'Sodium (mg)',
  calcium: 'Calcium (mg)',
  iron: 'Iron (mg)',
  vitaminC: 'Vitamins C (mg)',
  folate: 'Folate (μ g)'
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

const toNumber = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export const mapFoodRow = (row) => ({
  id: row.id,
  createdAt: row.created_at,
  dishName: row[FOOD_COLUMN_MAP.dishName] || '',
  calories: toNumber(row[FOOD_COLUMN_MAP.calories]),
  carbohydrates: toNumber(row[FOOD_COLUMN_MAP.carbohydrates]),
  protein: toNumber(row[FOOD_COLUMN_MAP.protein]),
  fats: toNumber(row[FOOD_COLUMN_MAP.fats]),
  freeSugar: toNumber(row[FOOD_COLUMN_MAP.freeSugar]),
  fiber: toNumber(row[FOOD_COLUMN_MAP.fiber]),
  sodium: toNumber(row[FOOD_COLUMN_MAP.sodium]),
  calcium: toNumber(row[FOOD_COLUMN_MAP.calcium]),
  iron: toNumber(row[FOOD_COLUMN_MAP.iron]),
  vitaminC: toNumber(row[FOOD_COLUMN_MAP.vitaminC]),
  folate: toNumber(row[FOOD_COLUMN_MAP.folate])
})

export const scaleFoodNutrition = (food, quantity) => {
  const multiplier = toNumber(quantity) / 100

  return FOOD_NUTRIENT_FIELDS.reduce(
    (acc, field) => {
      const scaledValue = Number((toNumber(food[field.key]) * multiplier).toFixed(2))
      acc[field.key] = scaledValue
      return acc
    },
    { quantity: toNumber(quantity) }
  )
}

export const aggregateNutrition = (foodLog) =>
  foodLog.reduce(
    (acc, item) => {
      FOOD_NUTRIENT_FIELDS.forEach((field) => {
        acc[field.key] += toNumber(item[field.key])
      })
      return acc
    },
    {
      calories: 0,
      carbohydrates: 0,
      protein: 0,
      fats: 0,
      freeSugar: 0,
      fiber: 0,
      sodium: 0,
      calcium: 0,
      iron: 0,
      vitaminC: 0,
      folate: 0
    }
  )

export const DAILY_TARGETS = {
  calories: 2200,
  protein: 75,
  carbohydrates: 275,
  vitaminC: 90
}
