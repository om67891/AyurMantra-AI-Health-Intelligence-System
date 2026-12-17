import { seasonForMonth } from '../src/utils/seasonUtils.js'
import { DAILY_TARGETS, mapFoodRow, scaleFoodNutrition, aggregateNutrition } from '../src/utils/foodNutrition.js'

const SEASON_NAMES = {
  shishira: 'Shishira (Late Winter)',
  vasanta: 'Vasanta (Spring)',
  grishma: 'Grishma (Summer)',
  varsha: 'Varsha (Monsoon)',
  sharad: 'Sharad (Autumn)',
  hemanta: 'Hemanta (Early Winter)'
}

export function dayRange(question, offset = 0, now = Date.now()) {
  const date = question.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0]
  const day = 86400000
  const local = now - offset * 60000
  if (!date && !/\b(today|yesterday)\b/i.test(question)) return null
  const label = date || new Date(local - (/yesterday/i.test(question) ? day : 0)).toISOString().slice(0, 10)
  const time = Date.parse(label + 'T00:00:00Z')
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== label) throw new RangeError()
  const start = time + offset * 60000
  return { label, start: new Date(start).toISOString(), end: new Date(start + day).toISOString() }
}

export function sanitizePreferences(raw) {
  if (!raw || typeof raw !== 'object') return null
  const allowedPrefs = new Set(['any', 'vegetarian', 'vegan', 'eggetarian'])
  const allowedGoals = new Set(['balance', 'light_digestion', 'nourish', 'energy'])
  const dietaryPreference = allowedPrefs.has(raw.dietaryPreference) ? raw.dietaryPreference : 'any'
  const goal = allowedGoals.has(raw.goal) ? raw.goal : 'balance'
  const allergies = typeof raw.allergies === 'string'
    ? raw.allergies.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120)
    : ''
  return {
    dietaryPreference,
    goal,
    ...(allergies ? { allergies } : {})
  }
}

export function sanitizeSavedDietPlan(raw) {
  if (!raw || typeof raw !== 'object') return null
  const slots = ['morning', 'afternoon', 'evening']
  const summary = {}
  let totalItems = 0
  for (const slot of slots) {
    if (!Array.isArray(raw[slot])) continue
    const items = raw[slot]
      .slice(0, 8)
      .map((item) => {
        const dishName = typeof item?.food?.dishName === 'string'
          ? item.food.dishName.trim().slice(0, 80)
          : typeof item?.dishName === 'string'
          ? item.dishName.trim().slice(0, 80)
          : ''
        const grams = Number(item?.quantity)
        if (!dishName) return null
        totalItems++
        return {
          dishName,
          ...(Number.isFinite(grams) && grams > 0 ? { grams: Math.round(grams) } : {})
        }
      })
      .filter(Boolean)
    if (items.length) summary[slot] = items
  }
  return totalItems > 0 ? summary : null
}

function classifyNeeds(question = '', history = [], options = {}) {
  const usePersonalContext = options.usePersonalContext !== false

  if (options.mode === 'seasonal') {
    return {
      isSummary: false,
      isGeneralOnly: !usePersonalContext,
      needsSeason: true,
      needsAssessment: usePersonalContext,
      needsAssessmentHistory: false,
      needsFood: usePersonalContext,
      needsCatalog: true,
      needsConsultancy: false,
      needsProfile: usePersonalContext,
      needsSavedPlan: false
    }
  }

  if (options.mode === 'diet') {
    return {
      isSummary: false,
      isGeneralOnly: !usePersonalContext,
      needsSeason: true,
      needsAssessment: usePersonalContext,
      needsAssessmentHistory: false,
      needsFood: usePersonalContext,
      needsCatalog: true,
      needsConsultancy: false,
      needsProfile: usePersonalContext,
      needsSavedPlan: usePersonalContext
    }
  }

  if (!question) {
    return {
      isSummary: true,
      isGeneralOnly: false,
      needsSeason: false,
      needsAssessment: true,
      needsAssessmentHistory: false,
      needsFood: true,
      needsCatalog: false,
      needsConsultancy: true,
      needsProfile: false,
      needsSavedPlan: false
    }
  }

  const q = question.toLowerCase()
  const historyText = (history || [])
    .slice(-4)
    .map((m) => (typeof m?.content === 'string' ? m.content : ''))
    .join(' ')
    .toLowerCase()

  const combined = `${q} ${historyText}`
  const hasPersonalCue = /\b(my|mine|i|me|logged|ate|eaten|consumed|intake|today|yesterday|recent|history|saved|score|scores|bmi|appointment|visit|meal plan|diet plan|breakfast|lunch|dinner|recommend|suggest|alternative|alternatives|replace|substitute)\b/i.test(q) ||
    /\b\d{4}-\d{2}-\d{2}\b/.test(q)

  // Follow-up cue like "what does that mean?" or "why?" after a personal turn
  const isFollowUp = /\b(that|this|those|these|second|first|third|alternative|alternatives|explain|why|more|elaborate)\b/i.test(q) &&
    history.length > 0

  const isGeneralOnly = !usePersonalContext || (!hasPersonalCue && !isFollowUp)

  const needsSeason = /season|winter|summer|monsoon|spring|autumn|ritucharya|shishira|vasanta|grishma|varsha|sharad|hemanta|climate|weather/i.test(combined)
  const needsAssessment = usePersonalContext && !isGeneralOnly && /dosha|prakriti|assessment|constitution|vata|pitta|kapha|score|imbalance|breakfast|lunch|dinner|meal plan|diet plan|recommend|suggest|season|that|this/i.test(combined)
  const needsAssessmentHistory = usePersonalContext && !isGeneralOnly && /history|previous|past|earlier|trend|progress|compare|assessments/i.test(q)
  const needsFood = usePersonalContext && !isGeneralOnly && /meal|food|eat|\bate\b|intake|nutrition|calorie|protein|carb|fat|fiber|fibre|sugar|sodium|calcium|iron|vitamin|folate|macro|micro|breakfast|lunch|dinner|diet|recent|logged|today|yesterday|changes|improve|\b\d{4}-\d{2}-\d{2}\b/i.test(combined)
  const needsCatalog = /recommend|suggest|breakfast|lunch|dinner|snack|meal plan|diet plan|alternative|alternatives|substitute|replace|database|catalog|dish|dishes|winter|summer|monsoon|spring|autumn|season|what should i eat|what can i eat|foods to consider|foods should i/i.test(q) ||
    (isFollowUp && /food|dish|meal|breakfast|lunch|dinner|recommend|suggest/i.test(historyText))
  const needsConsultancy = usePersonalContext && /consult|visit|appointment|doctor|clinic|schedule/i.test(q)
  const needsProfile = usePersonalContext && !isGeneralOnly && /\b(profile|age|height|weight|bmi|gender|meal plan|diet plan)\b/i.test(q)
  const needsSavedPlan = usePersonalContext && !isGeneralOnly && /\b(plan|diet chart|saved|breakfast|lunch|dinner|draft)\b/i.test(q)

  return {
    isSummary: false,
    isGeneralOnly,
    needsSeason,
    needsAssessment,
    needsAssessmentHistory,
    needsFood,
    needsCatalog,
    needsConsultancy,
    needsProfile,
    needsSavedPlan
  }
}

function buildFoodTerms(question = '', preferences = null) {
  const tokens = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !new Set([
      'what', 'which', 'should', 'could', 'would', 'about', 'with', 'from', 'that', 'this',
      'food', 'foods', 'meal', 'meals', 'diet', 'plan', 'breakfast', 'lunch', 'dinner',
      'suggest', 'recommend', 'alternative', 'alternatives', 'considering', 'using', 'available',
      'database', 'prakriti', 'dosha', 'season', 'winter', 'summer', 'recent', 'based', 'balance',
      'balanced', 'create', 'sample', 'second', 'first', 'third', 'today', 'yesterday'
    ]).has(w))
    .slice(0, 4)

  const staples = preferences?.dietaryPreference === 'vegan'
    ? ['dal', 'rice', 'khich', 'roti', 'poha', 'upma', 'idli', 'chana', 'sabzi', 'oats']
    : preferences?.dietaryPreference === 'vegetarian'
    ? ['dal', 'rice', 'khich', 'roti', 'poha', 'upma', 'idli', 'paneer', 'curd', 'oats']
    : ['dal', 'rice', 'khich', 'roti', 'poha', 'upma', 'idli', 'curd', 'paneer', 'oats', 'egg', 'chicken']

  return [...new Set([...tokens, ...staples])].slice(0, 12)
}

const ALLERGEN_SYNONYMS = {
  dairy: ['milk', 'curd', 'dahi', 'yogurt', 'paneer', 'cheese', 'butter', 'ghee', 'cream', 'lassi', 'kheer', 'raita', 'milkshake'],
  lactose: ['milk', 'curd', 'dahi', 'yogurt', 'paneer', 'cheese', 'butter', 'ghee', 'cream', 'lassi', 'kheer', 'raita'],
  milk: ['milk', 'curd', 'dahi', 'yogurt', 'paneer', 'cheese', 'butter', 'ghee', 'cream', 'lassi', 'kheer', 'raita'],
  peanut: ['peanut', 'peanuts', 'groundnut', 'groundnuts', 'moongphali'],
  peanuts: ['peanut', 'peanuts', 'groundnut', 'groundnuts', 'moongphali'],
  nuts: ['nut', 'nuts', 'almond', 'cashew', 'pistachio', 'walnut', 'peanut', 'groundnut', 'badam', 'kaju'],
  gluten: ['wheat', 'roti', 'chapati', 'naan', 'paratha', 'puri', 'bread', 'pasta', 'biscuit', 'maida', 'atta', 'suji', 'semolina', 'dalia'],
  wheat: ['wheat', 'roti', 'chapati', 'naan', 'paratha', 'puri', 'bread', 'pasta', 'maida', 'atta', 'suji', 'dalia'],
  soy: ['soy', 'soya', 'tofu', 'edamame'],
  egg: ['egg', 'eggs', 'omelette', 'bhurji'],
  eggs: ['egg', 'eggs', 'omelette', 'bhurji'],
  shellfish: ['prawn', 'prawns', 'shrimp', 'crab', 'lobster'],
  fish: ['fish', 'rohu', 'hilsa', 'pomfret', 'salmon', 'tuna']
}

function filterFoodsForPreferences(foods, preferences) {
  if (!preferences) return foods
  const pref = preferences.dietaryPreference
  const rawAllergies = (preferences.allergies || '')
    .toLowerCase()
    .split(/[,;/]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3)

  const expandedAllergens = new Set()
  for (const term of rawAllergies) {
    expandedAllergens.add(term)
    for (const [key, group] of Object.entries(ALLERGEN_SYNONYMS)) {
      if (term.includes(key) || key.includes(term)) {
        for (const word of group) expandedAllergens.add(word)
      }
    }
  }
  const allergenList = [...expandedAllergens]

  return foods.filter((food) => {
    const name = food.dishName.toLowerCase()
    if (pref === 'vegetarian' || pref === 'vegan') {
      if (/\b(chicken|mutton|lamb|fish|prawn|shrimp|crab|meat|beef|pork|egg|omelette|bhurji|keema|biryani.*chicken|fish)\b/i.test(name)) {
        return false
      }
    }
    if (pref === 'vegan') {
      if (/\b(milk|curd|dahi|yogurt|paneer|cheese|butter|ghee|cream|lassi|kheer|raita|ice cream)\b/i.test(name)) {
        return false
      }
    }
    if (pref === 'eggetarian') {
      if (/\b(chicken|mutton|lamb|fish|prawn|shrimp|crab|meat|beef|pork|keema)\b/i.test(name)) {
        return false
      }
    }
    if (allergenList.some((allergen) => new RegExp(`\\b${allergen.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(name) || name.includes(allergen))) {
      return false
    }
    return true
  })
}

export async function fetchFoodCandidates(db, { question = '', preferences = null, limit = 60 } = {}) {
  const terms = buildFoodTerms(question, preferences)
  const orClause = terms.map((t) => `dish_name.ilike.*${t}*`).join(',')

  const query = db
    .from('foods')
    .select('id,dish_name,calories,carbs,protein,fat,free_sugar,fibre,sodium,calcium,iron,vitamin_c,folate')
    .gt('calories', 0)

  const { data, error } = orClause
    ? await query.or(orClause).order('id').limit(limit)
    : await query.order('id').limit(limit)

  if (error) return []

  let mapped = filterFoodsForPreferences((data || []).map(mapFoodRow), preferences)

  if (mapped.length < 18) {
    const { data: fallbackRows } = await db
      .from('foods')
      .select('id,dish_name,calories,carbs,protein,fat,free_sugar,fibre,sodium,calcium,iron,vitamin_c,folate')
      .gt('calories', 0)
      .order('id')
      .limit(limit)
    const fallbackMapped = filterFoodsForPreferences((fallbackRows || []).map(mapFoodRow), preferences)
    const seen = new Set(mapped.map((f) => f.id))
    for (const f of fallbackMapped) {
      if (!seen.has(f.id)) {
        mapped.push(f)
        seen.add(f.id)
      }
    }
  }

  return mapped.slice(0, limit)
}

export async function readContext(db, id, question = '', offset = 0, options = {}) {
  const history = options.history || []
  const preferences = sanitizePreferences(options.preferences)
  const savedDietPlan = sanitizeSavedDietPlan(options.savedDietPlan)
  const needs = classifyNeeds(question, history, options)
  const context = {}

  if (needs.needsSeason) {
    const seasonCode = seasonForMonth(new Date(Date.now() - offset * 60000).getUTCMonth())
    context.season = seasonCode
    context.seasonLabel = SEASON_NAMES[seasonCode] || seasonCode
  }

  const read = async (query) => {
    const { data, error } = await query.eq('user_id', id)
    if (error) throw error
    return data
  }

  if (needs.needsAssessment) {
    const limit = needs.needsAssessmentHistory ? 5 : 1
    const rows = await read(
      db.from('results')
        .select('dominant_dosha,vata_total,pitta_total,kapha_total,created_at')
        .eq('is_final', true)
        .order('created_at', { ascending: false })
        .limit(limit)
    )
    context.assessment = {
      latest: rows?.[0]
        ? {
            dominant_dosha: rows[0].dominant_dosha,
            vata_total: rows[0].vata_total,
            pitta_total: rows[0].pitta_total,
            kapha_total: rows[0].kapha_total,
            ...(rows[0].created_at ? { created_at: rows[0].created_at } : {})
          }
        : null,
      ...(needs.needsAssessmentHistory && rows?.length > 1
        ? {
            history: rows.map((r) => ({
              dominant_dosha: r.dominant_dosha,
              vata_total: r.vata_total,
              pitta_total: r.pitta_total,
              kapha_total: r.kapha_total,
              created_at: r.created_at
            }))
          }
        : {})
    }
  }

  if (needs.needsFood) {
    const range = dayRange(question, offset)
    const lookbackDays = /\b(month|30\s*days)\b/i.test(question) ? 30 : /\b(history|all|fortnight|14\s*days)\b/i.test(question) ? 14 : 7
    const start = range?.start || new Date(Date.now() - lookbackDays * 86400000).toISOString()
    const logs = await read(
      db.from('user_activity')
        .select('food_id,quantity,consumed_at,meal_time')
        .gte('consumed_at', start)
        .lt('consumed_at', range?.end || new Date().toISOString())
        .order('consumed_at', { ascending: false })
        .limit(101)
    )
    const rows = logs.slice(0, 100)
    const { data, error } = rows.length
      ? await db
          .from('foods')
          .select('id,dish_name,calories,carbs,protein,fat,free_sugar,fibre,sodium,calcium,iron,vitamin_c,folate')
          .in('id', [...new Set(rows.map((row) => row.food_id))])
      : { data: [] }
    if (error) throw error
    const foods = new Map(data.map((row) => [row.id, mapFoodRow(row)]))
    const meals = rows.map((row) => {
      const food = foods.get(row.food_id)
      const scaled = scaleFoodNutrition(food || {}, row.quantity)
      return {
        dish: food?.dishName,
        mealTime: row.meal_time || null,
        ...scaled,
        time: row.consumed_at
      }
    })
    const totals = aggregateNutrition(meals)
    context.food = {
      summary: {
        date: range?.label,
        lookback_days: range ? 1 : lookbackDays,
        total_logs: logs.length > 100 ? '100+' : logs.length,
        totals: logs.length > 100
          ? {}
          : {
              calories: totals.calories,
              protein: totals.protein,
              carbohydrates: totals.carbohydrates,
              fats: totals.fats,
              fiber: totals.fiber,
              freeSugar: totals.freeSugar,
              sodium: totals.sodium,
              calcium: totals.calcium,
              iron: totals.iron,
              vitaminC: totals.vitaminC,
              folate: totals.folate
            },
        daily_reference_targets: DAILY_TARGETS
      }
    }
    if (!needs.isSummary) {
      context.food.recent = meals.slice(0, 15)
    }
  }

  if (needs.needsConsultancy) {
    const visits = await read(
      db.from('consultation_appointments')
        .select('appointment_date,appointment_time,consultation_type,clinic_name')
        .gte('appointment_date', new Date().toISOString().slice(0, 10))
        .order('appointment_date')
        .order('appointment_time')
        .limit(3)
    )
    context.consultancy = { appointments: visits }
  }

  if (needs.needsProfile) {
    const { data, error } = await db
      .from('profiles')
      .select('age,gender,height,weight,bmi,bmi_status')
      .eq('id', id)
      .maybeSingle()
    if (error) throw error
    if (data) {
      context.profile = {
        age: data.age ?? null,
        gender: data.gender ?? null,
        height: data.height ?? null,
        weight: data.weight ?? null,
        bmi: data.bmi ?? null,
        bmi_status: data.bmi_status ?? null
      }
    } else {
      context.profile = null
    }
  }

  if (needs.needsCatalog) {
    const catalogFoods = await fetchFoodCandidates(db, {
      question,
      preferences,
      limit: options.mode === 'diet' ? 16 : 10
    })
    context.catalog = catalogFoods.map((f) => ({
      id: f.id,
      dishName: f.dishName,
      kcal100g: f.calories,
      p100g: f.protein,
      c100g: f.carbohydrates,
      f100g: f.fats
    }))
    context._catalogById = new Map(catalogFoods.map((f) => [String(f.id), f]))
  }

  if (preferences) {
    context.preferences = preferences
  }

  if (needs.needsSavedPlan && savedDietPlan) {
    context.savedDietPlan = savedDietPlan
  }

  return context
}
