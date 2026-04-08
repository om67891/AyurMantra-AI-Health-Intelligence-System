const foodDatabase = [
  {
    id: 1,
    canonicalName: "Apple",
    aliases: ["apple", "seb", "safar chand", "ആപ്പിൾ"],
    caloriesPer100g: 52,
    category: "Fruit"
  },
  {
    id: 2,
    canonicalName: "Banana",
    aliases: ["banana", "kela", "വാഴപ്പഴം", "arati pazham"],
    caloriesPer100g: 89,
    category: "Fruit"
  },
  {
    id: 3,
    canonicalName: "Rice",
    aliases: ["rice", "chawal", "അരി", "arisi"],
    caloriesPer100g: 130,
    category: "Grain"
  },
  {
    id: 4,
    canonicalName: "Chapati",
    aliases: ["chapati", "roti", "ചപ്പാത്തി", "phulka"],
    caloriesPer100g: 70,
    category: "Grain"
  },
  {
    id: 5,
    canonicalName: "Dal",
    aliases: ["dal", "lentils", "പരിപ്പ്", "paruppu"],
    caloriesPer100g: 116,
    category: "Pulse"
  },
  {
    id: 6,
    canonicalName: "Milk",
    aliases: ["milk", "doodh", "പാൽ", "paal"],
    caloriesPer100g: 42,
    category: "Dairy"
  },
  {
    id: 7,
    canonicalName: "Curd",
    aliases: ["curd", "yogurt", "തൈര്", "dahi"],
    caloriesPer100g: 60,
    category: "Dairy"
  },
  {
    id: 8,
    canonicalName: "Ghee",
    aliases: ["ghee", "clarified butter", "നെയ്യ്", "neyy"],
    caloriesPer100g: 884,
    category: "Dairy"
  },
  {
    id: 9,
    canonicalName: "Potato",
    aliases: ["potato", "aloo", "ഉരുളക്കിഴങ്ങ്", "urulaikilangu"],
    caloriesPer100g: 77,
    category: "Vegetable"
  },
  {
    id: 10,
    canonicalName: "Tomato",
    aliases: ["tomato", "tamatar", "തക്കാളി", "thakkali"],
    caloriesPer100g: 18,
    category: "Vegetable"
  },
  {
    id: 11,
    canonicalName: "Onion",
    aliases: ["onion", "pyaaz", "ഉള്ളി", "ulli"],
    caloriesPer100g: 40,
    category: "Vegetable"
  },
  {
    id: 12,
    canonicalName: "Chicken",
    aliases: ["chicken", "murgi", "ചിക്കൻ", "kozhi"],
    caloriesPer100g: 239,
    category: "Meat"
  },
  {
    id: 13,
    canonicalName: "Fish",
    aliases: ["fish", "machli", "മീൻ", "meen"],
    caloriesPer100g: 206,
    category: "Meat"
  },
  {
    id: 14,
    canonicalName: "Egg",
    aliases: ["egg", "anda", "മുട്ട", "muttai"],
    caloriesPer100g: 155,
    category: "Meat"
  },
  {
    id: 15,
    canonicalName: "Almonds",
    aliases: ["almonds", "badam", "ബദാം", "badam"],
    caloriesPer100g: 579,
    category: "Nuts"
  },
  {
    id: 16,
    canonicalName: "Walnuts",
    aliases: ["walnuts", "akhrot", "അക്രോട്ട്", "akroot"],
    caloriesPer100g: 654,
    category: "Nuts"
  },
  {
    id: 17,
    canonicalName: "Coconut",
    aliases: ["coconut", "nariyal", "തേങ്ങ", "thengai"],
    caloriesPer100g: 354,
    category: "Nuts"
  },
  {
    id: 18,
    canonicalName: "Mango",
    aliases: ["mango", "aam", "മാങ്ങ", "mambazham"],
    caloriesPer100g: 60,
    category: "Fruit"
  },
  {
    id: 19,
    canonicalName: "Orange",
    aliases: ["orange", "santra", "ഓറഞ്ച്", "naranga"],
    caloriesPer100g: 47,
    category: "Fruit"
  },
  {
    id: 20,
    canonicalName: "Bread",
    aliases: ["bread", "double roti", "ബ്രെഡ്", "bread"],
    caloriesPer100g: 265,
    category: "Grain"
  },
  {
    id: 21,
    canonicalName: "Butter",
    aliases: ["butter", "makhan", "വെണ്ണ", "vennai"],
    caloriesPer100g: 717,
    category: "Dairy"
  },
  {
    id: 22,
    canonicalName: "Cheese",
    aliases: ["cheese", "paneer", "ചീസ്", "paneer"],
    caloriesPer100g: 402,
    category: "Dairy"
  },
  {
    id: 23,
    canonicalName: "Carrot",
    aliases: ["carrot", "gajar", "കാരറ്റ്", "carrot"],
    caloriesPer100g: 41,
    category: "Vegetable"
  },
  {
    id: 24,
    canonicalName: "Cucumber",
    aliases: ["cucumber", "kheera", "വെള്ളരിക്ക", "vellarikkai"],
    caloriesPer100g: 15,
    category: "Vegetable"
  },
  {
    id: 25,
    canonicalName: "Spinach",
    aliases: ["spinach", "palak", "ചീര", "keerai"],
    caloriesPer100g: 23,
    category: "Vegetable"
  },
  {
    id: 26,
    canonicalName: "Sugar",
    aliases: ["sugar", "chini", "പഞ്ചസാര", "sakkarai"],
    caloriesPer100g: 387,
    category: "Sweetener"
  },
  {
    id: 27,
    canonicalName: "Honey",
    aliases: ["honey", "shahad", "തേൻ", "then"],
    caloriesPer100g: 304,
    category: "Sweetener"
  },
  {
    id: 28,
    canonicalName: "Tea",
    aliases: ["tea", "chai", "ചായ", "tea"],
    caloriesPer100g: 1,
    category: "Beverage"
  },
  {
    id: 29,
    canonicalName: "Coffee",
    aliases: ["coffee", "kaapi", "കോഫി", "coffee"],
    caloriesPer100g: 1,
    category: "Beverage"
  },
  {
    id: 30,
    canonicalName: "Water",
    aliases: ["water", "pani", "ജലം", "neer"],
    caloriesPer100g: 0,
    category: "Beverage"
  }
]

export const searchFoods = (query) => {
  if (!query.trim()) return []
  
  const searchTerm = query.toLowerCase()
  return foodDatabase.filter(food => 
    food.canonicalName.toLowerCase().includes(searchTerm) ||
    food.aliases.some(alias => alias.toLowerCase().includes(searchTerm))
  )
}

export const calculateCalories = (food, quantity) => {
  return Math.round((food.caloriesPer100g * quantity) / 100)
}

export const getFoodById = (id) => {
  return foodDatabase.find(food => food.id === id)
}

export const getAllFoods = () => {
  return foodDatabase
}

export default foodDatabase