import { useState } from 'react'
import { 
  Plus, 
  Scale, 
  Apple,
  Coffee,
  Sun,
  Moon,
  AlertCircle,
  CheckCircle,
  Utensils,
  Target,
  Trash2,
  Info,
  Settings,
  TrendingUp,
  BarChart3,
  Edit3
} from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts'
import useStore from '../store/useStore'

// Food database with nutritional info per 100g (including micronutrients)
const FOOD_DATABASE = [
  // Proteins
  { id: 1, name: 'Куриная грудка', calories: 165, protein: 31, carbs: 0, fat: 3.6, iron: 1, magnesium: 25, calcium: 15, vitaminB12: 0.3, category: 'protein' },
  { id: 2, name: 'Яйцо (1 шт)', calories: 155, protein: 13, carbs: 1.1, fat: 11, iron: 1.8, magnesium: 12, calcium: 56, vitaminB12: 1.1, vitaminD: 2, category: 'protein' },
  { id: 3, name: 'Творог 5%', calories: 121, protein: 17, carbs: 1.8, fat: 5, calcium: 164, magnesium: 23, iron: 0.4, vitaminB12: 1.0, category: 'protein' },
  { id: 4, name: 'Лосось', calories: 208, protein: 20, carbs: 0, fat: 13, iron: 0.8, magnesium: 27, vitaminD: 11, vitaminB12: 3.2, omega3: 2.3, category: 'protein' },
  { id: 5, name: 'Говядина', calories: 250, protein: 26, carbs: 0, fat: 15, iron: 2.6, zinc: 6, vitaminB12: 2.5, magnesium: 21, category: 'protein' },
  { id: 6, name: 'Тунец', calories: 132, protein: 29, carbs: 0, fat: 1, iron: 1, magnesium: 50, vitaminB12: 2.2, vitaminD: 2, category: 'protein' },
  
  // Carbs
  { id: 10, name: 'Рис', calories: 130, protein: 2.7, carbs: 28, fat: 0.3, iron: 0.2, magnesium: 12, fiber: 0.4, category: 'carbs' },
  { id: 11, name: 'Овсянка', calories: 68, protein: 2.5, carbs: 12, fat: 1.4, iron: 1.5, magnesium: 27, fiber: 1.7, zinc: 1, category: 'carbs' },
  { id: 12, name: 'Гречка', calories: 110, protein: 4.2, carbs: 21, fat: 1.1, iron: 2.2, magnesium: 51, fiber: 2.7, category: 'carbs' },
  { id: 13, name: 'Банан (1 шт)', calories: 89, protein: 1.1, carbs: 23, fat: 0.3, potassium: 358, magnesium: 27, vitaminC: 9, fiber: 2.6, category: 'carbs' },
  { id: 14, name: 'Хлеб цельнозерновой', calories: 247, protein: 13, carbs: 41, fat: 3.4, iron: 2.5, magnesium: 76, fiber: 7, category: 'carbs' },
  { id: 15, name: 'Картофель', calories: 77, protein: 2, carbs: 17, fat: 0.1, potassium: 421, vitaminC: 20, magnesium: 23, fiber: 2.2, category: 'carbs' },
  
  // Vegetables
  { id: 20, name: 'Брокколи', calories: 34, protein: 2.8, carbs: 7, fat: 0.4, vitaminC: 89, vitaminA: 31, calcium: 47, iron: 0.7, fiber: 2.6, category: 'vegetables' },
  { id: 21, name: 'Огурец', calories: 16, protein: 0.7, carbs: 3.6, fat: 0.1, vitaminC: 2.8, potassium: 147, magnesium: 13, category: 'vegetables' },
  { id: 22, name: 'Помидор', calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, vitaminC: 14, vitaminA: 42, potassium: 237, category: 'vegetables' },
  { id: 23, name: 'Морковь', calories: 41, protein: 0.9, carbs: 10, fat: 0.2, vitaminA: 835, vitaminC: 6, potassium: 320, fiber: 2.8, category: 'vegetables' },
  { id: 24, name: 'Шпинат', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, iron: 2.7, magnesium: 79, vitaminA: 469, vitaminC: 28, calcium: 99, category: 'vegetables' },
  
  // Dairy
  { id: 30, name: 'Молоко 2.5%', calories: 52, protein: 2.9, carbs: 4.7, fat: 2.5, calcium: 113, vitaminD: 1, vitaminB12: 0.5, category: 'dairy' },
  { id: 31, name: 'Йогурт натуральный', calories: 59, protein: 10, carbs: 3.6, fat: 0.7, calcium: 110, vitaminB12: 0.5, magnesium: 11, category: 'dairy' },
  { id: 32, name: 'Сыр', calories: 402, protein: 25, carbs: 1.3, fat: 33, calcium: 721, vitaminB12: 1.5, zinc: 3, category: 'dairy' },
  
  // Fats
  { id: 40, name: 'Авокадо (1/2)', calories: 160, protein: 2, carbs: 9, fat: 15, potassium: 485, magnesium: 29, vitaminE: 2.1, fiber: 7, category: 'fats' },
  { id: 41, name: 'Оливковое масло (1 ст.л.)', calories: 119, protein: 0, carbs: 0, fat: 14, vitaminE: 1.9, omega3: 0.1, category: 'fats' },
  { id: 42, name: 'Миндаль (30г)', calories: 164, protein: 6, carbs: 6, fat: 14, magnesium: 76, vitaminE: 7.3, calcium: 76, iron: 1, category: 'fats' },
  { id: 43, name: 'Грецкие орехи (30г)', calories: 196, protein: 4.6, carbs: 4, fat: 20, magnesium: 45, omega3: 2.6, zinc: 0.9, category: 'fats' },
]

const NUTRIENT_LABELS = {
  calories: 'Калории',
  protein: 'Белок',
  carbs: 'Углеводы', 
  fat: 'Жиры',
  fiber: 'Клетчатка',
  iron: 'Железо',
  calcium: 'Кальций',
  magnesium: 'Магний',
  potassium: 'Калий',
  zinc: 'Цинк',
  vitaminA: 'Витамин A',
  vitaminC: 'Витамин C',
  vitaminD: 'Витамин D',
  vitaminB12: 'Витамин B12',
  vitaminE: 'Витамин E',
  omega3: 'Омега-3',
}

const NUTRIENT_UNITS = {
  calories: 'ккал',
  protein: 'г',
  carbs: 'г',
  fat: 'г',
  fiber: 'г',
  iron: 'мг',
  calcium: 'мг',
  magnesium: 'мг',
  potassium: 'мг',
  zinc: 'мг',
  vitaminA: 'мкг',
  vitaminC: 'мг',
  vitaminD: 'мкг',
  vitaminB12: 'мкг',
  vitaminE: 'мг',
  omega3: 'г',
}

const MEAL_TYPES = {
  breakfast: { label: 'Завтрак', icon: Coffee, time: '7:00 - 10:00' },
  lunch: { label: 'Обед', icon: Sun, time: '12:00 - 14:00' },
  dinner: { label: 'Ужин', icon: Moon, time: '18:00 - 20:00' },
  snack: { label: 'Перекус', icon: Apple, time: 'В течение дня' },
}

const DEFICIENCY_RECOMMENDATIONS = {
  protein: [
    { name: 'Куриная грудка', amount: '150г', value: 46 },
    { name: 'Творог', amount: '200г', value: 34 },
    { name: 'Яйца', amount: '3 шт', value: 39 },
    { name: 'Тунец', amount: '100г', value: 29 },
  ],
  carbs: [
    { name: 'Овсянка', amount: '100г', value: 66 },
    { name: 'Рис', amount: '150г', value: 42 },
    { name: 'Бананы', amount: '2 шт', value: 46 },
    { name: 'Гречка', amount: '150г', value: 31 },
  ],
  fat: [
    { name: 'Авокадо', amount: '1 шт', value: 30 },
    { name: 'Орехи', amount: '50г', value: 27 },
    { name: 'Оливковое масло', amount: '2 ст.л.', value: 28 },
    { name: 'Лосось', amount: '150г', value: 19 },
  ],
  iron: [
    { name: 'Говядина', amount: '150г', value: 4 },
    { name: 'Шпинат', amount: '200г', value: 5.4 },
    { name: 'Гречка', amount: '200г', value: 4.4 },
    { name: 'Чечевица', amount: '150г', value: 5 },
  ],
  magnesium: [
    { name: 'Шпинат', amount: '200г', value: 158 },
    { name: 'Миндаль', amount: '50г', value: 135 },
    { name: 'Авокадо', amount: '1 шт', value: 58 },
    { name: 'Гречка', amount: '150г', value: 76 },
  ],
  calcium: [
    { name: 'Сыр', amount: '50г', value: 360 },
    { name: 'Творог', amount: '200г', value: 328 },
    { name: 'Молоко', amount: '250мл', value: 282 },
    { name: 'Йогурт', amount: '200г', value: 220 },
  ],
  vitaminC: [
    { name: 'Апельсин', amount: '1 шт', value: 70 },
    { name: 'Брокколи', amount: '150г', value: 133 },
    { name: 'Киви', amount: '2 шт', value: 140 },
    { name: 'Болгарский перец', amount: '1 шт', value: 190 },
  ],
  vitaminD: [
    { name: 'Лосось', amount: '100г', value: 11 },
    { name: 'Яйца', amount: '2 шт', value: 4 },
    { name: 'Грибы', amount: '100г', value: 7 },
    { name: 'Сардины', amount: '100г', value: 5 },
  ],
  vitaminB12: [
    { name: 'Лосось', amount: '100г', value: 3.2 },
    { name: 'Говядина', amount: '100г', value: 2.5 },
    { name: 'Яйца', amount: '2 шт', value: 2.2 },
    { name: 'Молоко', amount: '250мл', value: 1.2 },
  ],
  fiber: [
    { name: 'Авокадо', amount: '1 шт', value: 10 },
    { name: 'Чечевица', amount: '100г', value: 8 },
    { name: 'Овсянка', amount: '100г', value: 10 },
    { name: 'Брокколи', amount: '200г', value: 5 },
  ],
  potassium: [
    { name: 'Банан', amount: '2 шт', value: 716 },
    { name: 'Картофель', amount: '200г', value: 842 },
    { name: 'Авокадо', amount: '1 шт', value: 970 },
    { name: 'Шпинат', amount: '200г', value: 1116 },
  ],
  zinc: [
    { name: 'Говядина', amount: '100г', value: 6 },
    { name: 'Тыквенные семечки', amount: '30г', value: 2.2 },
    { name: 'Сыр', amount: '50г', value: 1.5 },
    { name: 'Овсянка', amount: '100г', value: 2.3 },
  ],
  vitaminA: [
    { name: 'Морковь', amount: '100г', value: 835 },
    { name: 'Шпинат', amount: '100г', value: 469 },
    { name: 'Батат', amount: '100г', value: 709 },
    { name: 'Тыква', amount: '100г', value: 426 },
  ],
}

const FOOD_CATEGORIES = {
  protein: 'Белковые',
  carbs: 'Углеводы',
  vegetables: 'Овощи',
  dairy: 'Молочные',
  fats: 'Жиры',
  other: 'Другое',
}

function Nutrition() {
  const { 
    bodyStats, 
    updateBodyStats, 
    meals, 
    addMeal, 
    deleteMeal,
    customFoods,
    addCustomFood,
    updateCustomFood,
    deleteCustomFood,
    getWeeklyNutritionStats
  } = useStore()
  
  const [showMealForm, setShowMealForm] = useState(false)
  const [showBodyForm, setShowBodyForm] = useState(false)
  const [showCustomFoodForm, setShowCustomFoodForm] = useState(false)
  const [showWeeklyStats, setShowWeeklyStats] = useState(false)
  const [selectedMealType, setSelectedMealType] = useState('breakfast')
  const [selectedFoods, setSelectedFoods] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [tempBodyStats, setTempBodyStats] = useState(bodyStats)
  const [newCustomFood, setNewCustomFood] = useState({
    name: '', calories: 0, protein: 0, carbs: 0, fat: 0,
    fiber: 0, iron: 0, calcium: 0, magnesium: 0, potassium: 0,
    zinc: 0, vitaminA: 0, vitaminC: 0, vitaminD: 0, vitaminB12: 0,
    category: 'other'
  })

  // Combine default foods with custom foods
  const allFoods = [...FOOD_DATABASE, ...customFoods]

  // Calculate BMR (Basal Metabolic Rate)
  const calculateBMR = () => {
    const { weight, height, age, gender } = bodyStats
    if (gender === 'male') {
      return Math.round(88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age))
    }
    return Math.round(447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age))
  }

  // Calculate TDEE (Total Daily Energy Expenditure)
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    veryActive: 1.9,
  }

  const calculateTDEE = () => {
    return Math.round(calculateBMR() * (activityMultipliers[bodyStats.activityLevel] || 1.55))
  }

  // Calculate daily macro targets
  const calculateMacros = () => {
    const tdee = calculateTDEE()
    return {
      calories: tdee,
      protein: Math.round((tdee * 0.3) / 4), // 30% from protein, 4 cal per gram
      carbs: Math.round((tdee * 0.4) / 4),   // 40% from carbs, 4 cal per gram
      fat: Math.round((tdee * 0.3) / 9),      // 30% from fat, 9 cal per gram
    }
  }

  const targets = calculateMacros()
  const bmi = (bodyStats.weight / Math.pow(bodyStats.height / 100, 2)).toFixed(1)

  // Get today's meals
  const today = new Date().toDateString()
  const todayMeals = meals.filter(m => new Date(m.date).toDateString() === today)

  // Calculate today's totals
  const todayTotals = todayMeals.reduce((acc, meal) => ({
    calories: acc.calories + meal.totalCalories,
    protein: acc.protein + meal.totalProtein,
    carbs: acc.carbs + meal.totalCarbs,
    fat: acc.fat + meal.totalFat,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 })

  // Check for skipped meals
  const mealStatus = {
    breakfast: todayMeals.some(m => m.type === 'breakfast'),
    lunch: todayMeals.some(m => m.type === 'lunch'),
    dinner: todayMeals.some(m => m.type === 'dinner'),
  }

  // Macro progress for radial chart
  const macroProgress = [
    { name: 'Калории', value: Math.min(100, (todayTotals.calories / targets.calories) * 100), fill: '#8b5cf6' },
    { name: 'Белок', value: Math.min(100, (todayTotals.protein / targets.protein) * 100), fill: '#ef4444' },
    { name: 'Углеводы', value: Math.min(100, (todayTotals.carbs / targets.carbs) * 100), fill: '#f59e0b' },
    { name: 'Жиры', value: Math.min(100, (todayTotals.fat / targets.fat) * 100), fill: '#10b981' },
  ]

  // Deficiencies
  const getDeficiencies = () => {
    const deficiencies = []
    const proteinPercent = (todayTotals.protein / targets.protein) * 100
    const carbsPercent = (todayTotals.carbs / targets.carbs) * 100
    const fatPercent = (todayTotals.fat / targets.fat) * 100

    if (proteinPercent < 80) deficiencies.push({ type: 'protein', deficit: targets.protein - todayTotals.protein })
    if (carbsPercent < 80) deficiencies.push({ type: 'carbs', deficit: targets.carbs - todayTotals.carbs })
    if (fatPercent < 80) deficiencies.push({ type: 'fat', deficit: targets.fat - todayTotals.fat })

    return deficiencies
  }

  const deficiencies = getDeficiencies()

  // Filter foods (including custom)
  const filteredFoods = allFoods.filter(food =>
    food.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleAddFood = (food) => {
    const existing = selectedFoods.find(f => f.id === food.id)
    if (existing) {
      setSelectedFoods(selectedFoods.map(f =>
        f.id === food.id ? { ...f, grams: f.grams + 100 } : f
      ))
    } else {
      setSelectedFoods([...selectedFoods, { ...food, grams: 100 }])
    }
  }

  const handleRemoveFood = (foodId) => {
    setSelectedFoods(selectedFoods.filter(f => f.id !== foodId))
  }

  const handleUpdateGrams = (foodId, grams) => {
    setSelectedFoods(selectedFoods.map(f =>
      f.id === foodId ? { ...f, grams: parseInt(grams) || 0 } : f
    ))
  }

  const handleSaveMeal = () => {
    if (selectedFoods.length === 0) return

    const foods = selectedFoods.map(f => ({
      name: f.name,
      grams: f.grams,
      calories: Math.round((f.calories * f.grams) / 100),
      protein: Math.round((f.protein * f.grams) / 100),
      carbs: Math.round((f.carbs * f.grams) / 100),
      fat: Math.round((f.fat * f.grams) / 100),
    }))

    addMeal({
      type: selectedMealType,
      foods,
      skipped: false,
    })

    setSelectedFoods([])
    setShowMealForm(false)
  }

  const handleSkipMeal = (mealType) => {
    addMeal({
      type: mealType,
      foods: [],
      skipped: true,
    })
  }

  const handleSaveBodyStats = () => {
    updateBodyStats(tempBodyStats)
    setShowBodyForm(false)
  }

  // Calculate selected foods totals
  const selectedTotals = selectedFoods.reduce((acc, f) => ({
    calories: acc.calories + Math.round((f.calories * f.grams) / 100),
    protein: acc.protein + Math.round((f.protein * f.grams) / 100),
    carbs: acc.carbs + Math.round((f.carbs * f.grams) / 100),
    fat: acc.fat + Math.round((f.fat * f.grams) / 100),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 })

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Трекер питания 🍎</h1>
          <p className="text-gray-400">
            Следи за своим питанием и достигай идеальной формы!
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowWeeklyStats(true)}
            className="px-4 py-2 bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600/30 transition-colors flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4" />
            Неделя
          </button>
          <button 
            onClick={() => setShowCustomFoodForm(true)}
            className="px-4 py-2 bg-purple-600/20 text-purple-400 rounded-lg hover:bg-purple-600/30 transition-colors flex items-center gap-2"
          >
            <Settings className="w-4 h-4" />
            Мои продукты
          </button>
          <button 
            onClick={() => setShowBodyForm(true)}
            className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2"
          >
            <Scale className="w-4 h-4" />
            Параметры
          </button>
          <button 
            onClick={() => setShowMealForm(true)}
            className="btn-rpg flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Добавить еду
          </button>
        </div>
      </div>

      {/* Body Stats & Targets */}
      <div className="grid grid-cols-5 gap-4">
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl mb-1">⚖️</div>
          <div className="text-2xl font-bold text-white">{bodyStats.weight} кг</div>
          <div className="text-gray-400 text-sm">Вес</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl mb-1">📏</div>
          <div className="text-2xl font-bold text-white">{bodyStats.height} см</div>
          <div className="text-gray-400 text-sm">Рост</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl mb-1">📊</div>
          <div className={`text-2xl font-bold ${
            bmi < 18.5 ? 'text-blue-400' :
            bmi < 25 ? 'text-green-400' :
            bmi < 30 ? 'text-yellow-400' : 'text-red-400'
          }`}>{bmi}</div>
          <div className="text-gray-400 text-sm">BMI</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl mb-1">🔥</div>
          <div className="text-2xl font-bold text-orange-400">{calculateBMR()}</div>
          <div className="text-gray-400 text-sm">BMR (ккал)</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl mb-1">⚡</div>
          <div className="text-2xl font-bold text-purple-400">{targets.calories}</div>
          <div className="text-gray-400 text-sm">Норма (ккал)</div>
        </div>
      </div>

      {/* Today's Progress */}
      <div className="grid grid-cols-2 gap-6">
        {/* Macros Progress */}
        <div className="card-rpg">
          <h2 className="text-xl font-bold text-white mb-4">Сегодняшний прогресс</h2>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <div className="relative w-20 h-20 mx-auto mb-2">
                <svg className="w-20 h-20 transform -rotate-90">
                  <circle cx="40" cy="40" r="35" fill="none" stroke="#374151" strokeWidth="6" />
                  <circle 
                    cx="40" cy="40" r="35" 
                    fill="none" 
                    stroke="#8b5cf6" 
                    strokeWidth="6"
                    strokeDasharray={`${(todayTotals.calories / targets.calories) * 220} 220`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-purple-400">
                    {Math.round((todayTotals.calories / targets.calories) * 100)}%
                  </span>
                </div>
              </div>
              <div className="text-white font-semibold">{todayTotals.calories}</div>
              <div className="text-gray-400 text-xs">/ {targets.calories} ккал</div>
            </div>

            <div className="text-center">
              <div className="relative w-20 h-20 mx-auto mb-2">
                <svg className="w-20 h-20 transform -rotate-90">
                  <circle cx="40" cy="40" r="35" fill="none" stroke="#374151" strokeWidth="6" />
                  <circle 
                    cx="40" cy="40" r="35" 
                    fill="none" 
                    stroke="#ef4444" 
                    strokeWidth="6"
                    strokeDasharray={`${(todayTotals.protein / targets.protein) * 220} 220`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-red-400">
                    {Math.round((todayTotals.protein / targets.protein) * 100)}%
                  </span>
                </div>
              </div>
              <div className="text-white font-semibold">{todayTotals.protein}г</div>
              <div className="text-gray-400 text-xs">/ {targets.protein}г белка</div>
            </div>

            <div className="text-center">
              <div className="relative w-20 h-20 mx-auto mb-2">
                <svg className="w-20 h-20 transform -rotate-90">
                  <circle cx="40" cy="40" r="35" fill="none" stroke="#374151" strokeWidth="6" />
                  <circle 
                    cx="40" cy="40" r="35" 
                    fill="none" 
                    stroke="#f59e0b" 
                    strokeWidth="6"
                    strokeDasharray={`${(todayTotals.carbs / targets.carbs) * 220} 220`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-yellow-400">
                    {Math.round((todayTotals.carbs / targets.carbs) * 100)}%
                  </span>
                </div>
              </div>
              <div className="text-white font-semibold">{todayTotals.carbs}г</div>
              <div className="text-gray-400 text-xs">/ {targets.carbs}г углеводов</div>
            </div>

            <div className="text-center">
              <div className="relative w-20 h-20 mx-auto mb-2">
                <svg className="w-20 h-20 transform -rotate-90">
                  <circle cx="40" cy="40" r="35" fill="none" stroke="#374151" strokeWidth="6" />
                  <circle 
                    cx="40" cy="40" r="35" 
                    fill="none" 
                    stroke="#10b981" 
                    strokeWidth="6"
                    strokeDasharray={`${(todayTotals.fat / targets.fat) * 220} 220`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-green-400">
                    {Math.round((todayTotals.fat / targets.fat) * 100)}%
                  </span>
                </div>
              </div>
              <div className="text-white font-semibold">{todayTotals.fat}г</div>
              <div className="text-gray-400 text-xs">/ {targets.fat}г жиров</div>
            </div>
          </div>
        </div>

        {/* Deficiencies & Recommendations */}
        <div className="card-rpg">
          <h2 className="text-xl font-bold text-white mb-4">
            {deficiencies.length > 0 ? '⚠️ Чего не хватает?' : '✅ Отличный баланс!'}
          </h2>
          {deficiencies.length > 0 ? (
            <div className="space-y-4">
              {deficiencies.map((def) => (
                <div key={def.type} className="bg-gray-800/50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-yellow-400" />
                    <span className="font-semibold text-yellow-400">
                      {def.type === 'protein' ? 'Белок' : def.type === 'carbs' ? 'Углеводы' : 'Жиры'}
                    </span>
                    <span className="text-gray-400 text-sm">
                      (не хватает ~{def.deficit}г)
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {DEFICIENCY_RECOMMENDATIONS[def.type].slice(0, 3).map((rec, i) => (
                      <span key={i} className="px-2 py-1 bg-gray-700 rounded text-xs text-gray-300">
                        {rec.name} ({rec.amount})
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-32 text-gray-500">
              <div className="text-center">
                <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-400" />
                <p>Ваше питание сбалансировано!</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Meal Status */}
      <div className="grid grid-cols-4 gap-4">
        {Object.entries(MEAL_TYPES).map(([type, { label, icon: Icon, time }]) => {
          const meal = todayMeals.find(m => m.type === type)
          const isCompleted = !!meal && !meal.skipped
          const isSkipped = meal?.skipped
          
          return (
            <div 
              key={type}
              className={`card-rpg !p-4 transition-all ${
                isCompleted ? 'border-green-500/30 bg-green-900/10' :
                isSkipped ? 'border-red-500/30 bg-red-900/10' : ''
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  isCompleted ? 'bg-green-500/20' :
                  isSkipped ? 'bg-red-500/20' : 'bg-gray-800'
                }`}>
                  <Icon className={`w-5 h-5 ${
                    isCompleted ? 'text-green-400' :
                    isSkipped ? 'text-red-400' : 'text-gray-400'
                  }`} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{label}</h3>
                  <p className="text-xs text-gray-500">{time}</p>
                </div>
              </div>
              
              {isCompleted ? (
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between text-gray-400">
                    <span>Калории:</span>
                    <span className="text-white">{meal.totalCalories}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Белок:</span>
                    <span className="text-red-400">{meal.totalProtein}г</span>
                  </div>
                </div>
              ) : isSkipped ? (
                <div className="text-red-400 text-sm flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  Пропущено
                </div>
              ) : (
                <button
                  onClick={() => handleSkipMeal(type)}
                  className="text-gray-500 text-sm hover:text-red-400 transition-colors"
                >
                  Отметить как пропущенный
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* Today's Meals Detail */}
      <div className="card-rpg">
        <h2 className="text-xl font-bold text-white mb-4">Сегодняшние приемы пищи</h2>
        {todayMeals.filter(m => !m.skipped).length > 0 ? (
          <div className="space-y-4">
            {todayMeals.filter(m => !m.skipped).map((meal) => (
              <div key={meal.id} className="bg-gray-800/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{
                      meal.type === 'breakfast' ? '☕' :
                      meal.type === 'lunch' ? '🌞' :
                      meal.type === 'dinner' ? '🌙' : '🍎'
                    }</span>
                    <span className="font-semibold text-white">
                      {MEAL_TYPES[meal.type]?.label || meal.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-purple-400">{meal.totalCalories} ккал</span>
                    <span className="text-red-400">Б: {meal.totalProtein}г</span>
                    <span className="text-yellow-400">У: {meal.totalCarbs}г</span>
                    <span className="text-green-400">Ж: {meal.totalFat}г</span>
                    <button
                      onClick={() => deleteMeal(meal.id)}
                      className="p-1 text-gray-500 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {meal.foods.map((food, i) => (
                    <span key={i} className="px-2 py-1 bg-gray-700 rounded text-sm text-gray-300">
                      {food.name} ({food.grams}г)
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Utensils className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Нет записей о приемах пищи</p>
          </div>
        )}
      </div>

      {/* Add Meal Modal */}
      {showMealForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 overflow-auto py-8">
          <div className="card-rpg w-full max-w-2xl my-auto">
            <h2 className="text-2xl font-bold text-white mb-6">Добавить прием пищи 🍽️</h2>
            
            {/* Meal Type Selection */}
            <div className="flex gap-2 mb-6">
              {Object.entries(MEAL_TYPES).map(([type, { label }]) => (
                <button
                  key={type}
                  onClick={() => setSelectedMealType(type)}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    selectedMealType === type
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Food Search */}
            <div className="mb-4">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-rpg"
                placeholder="Поиск продуктов..."
              />
            </div>

            {/* Food List */}
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-auto mb-4">
              {filteredFoods.map((food) => (
                <button
                  key={food.id}
                  onClick={() => handleAddFood(food)}
                  className="flex items-center gap-2 p-2 bg-gray-800 rounded-lg hover:bg-gray-700 text-left transition-all"
                >
                  <Plus className="w-4 h-4 text-purple-400" />
                  <div className="flex-1">
                    <div className="text-white text-sm">{food.name}</div>
                    <div className="text-xs text-gray-500">
                      {food.calories} ккал | Б:{food.protein} У:{food.carbs} Ж:{food.fat}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Selected Foods */}
            {selectedFoods.length > 0 && (
              <div className="bg-gray-800/50 rounded-lg p-4 mb-4">
                <h3 className="font-semibold text-white mb-3">Выбранные продукты:</h3>
                <div className="space-y-2">
                  {selectedFoods.map((food) => (
                    <div key={food.id} className="flex items-center gap-3">
                      <span className="text-white flex-1">{food.name}</span>
                      <input
                        type="number"
                        value={food.grams}
                        onChange={(e) => handleUpdateGrams(food.id, e.target.value)}
                        className="w-20 px-2 py-1 bg-gray-700 rounded text-center text-white"
                        min="1"
                      />
                      <span className="text-gray-400 text-sm">г</span>
                      <button
                        onClick={() => handleRemoveFood(food.id)}
                        className="p-1 text-gray-500 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                
                {/* Totals */}
                <div className="mt-4 pt-4 border-t border-gray-700 grid grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-xl font-bold text-purple-400">{selectedTotals.calories}</div>
                    <div className="text-xs text-gray-400">ккал</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-red-400">{selectedTotals.protein}г</div>
                    <div className="text-xs text-gray-400">белок</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-yellow-400">{selectedTotals.carbs}г</div>
                    <div className="text-xs text-gray-400">углеводы</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-green-400">{selectedTotals.fat}г</div>
                    <div className="text-xs text-gray-400">жиры</div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button 
                onClick={handleSaveMeal}
                disabled={selectedFoods.length === 0}
                className="btn-rpg flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Сохранить
              </button>
              <button 
                onClick={() => {
                  setShowMealForm(false)
                  setSelectedFoods([])
                  setSearchTerm('')
                }}
                className="px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Body Stats Modal */}
      {showBodyForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="card-rpg w-full max-w-md">
            <h2 className="text-2xl font-bold text-white mb-6">Мои параметры 📊</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Рост (см)</label>
                  <input
                    type="number"
                    value={tempBodyStats.height}
                    onChange={(e) => setTempBodyStats({ ...tempBodyStats, height: parseInt(e.target.value) || 0 })}
                    className="input-rpg"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Вес (кг)</label>
                  <input
                    type="number"
                    value={tempBodyStats.weight}
                    onChange={(e) => setTempBodyStats({ ...tempBodyStats, weight: parseInt(e.target.value) || 0 })}
                    className="input-rpg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Возраст</label>
                  <input
                    type="number"
                    value={tempBodyStats.age}
                    onChange={(e) => setTempBodyStats({ ...tempBodyStats, age: parseInt(e.target.value) || 0 })}
                    className="input-rpg"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Целевой вес (кг)</label>
                  <input
                    type="number"
                    value={tempBodyStats.targetWeight}
                    onChange={(e) => setTempBodyStats({ ...tempBodyStats, targetWeight: parseInt(e.target.value) || 0 })}
                    className="input-rpg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Пол</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTempBodyStats({ ...tempBodyStats, gender: 'male' })}
                    className={`flex-1 py-2 rounded-lg transition-all ${
                      tempBodyStats.gender === 'male' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400'
                    }`}
                  >
                    👨 Мужской
                  </button>
                  <button
                    type="button"
                    onClick={() => setTempBodyStats({ ...tempBodyStats, gender: 'female' })}
                    className={`flex-1 py-2 rounded-lg transition-all ${
                      tempBodyStats.gender === 'female' ? 'bg-pink-600 text-white' : 'bg-gray-800 text-gray-400'
                    }`}
                  >
                    👩 Женский
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Уровень активности</label>
                <select
                  value={tempBodyStats.activityLevel}
                  onChange={(e) => setTempBodyStats({ ...tempBodyStats, activityLevel: e.target.value })}
                  className="input-rpg"
                >
                  <option value="sedentary">Сидячий (мало активности)</option>
                  <option value="light">Легкий (1-3 тренировки/неделю)</option>
                  <option value="moderate">Умеренный (3-5 тренировок/неделю)</option>
                  <option value="active">Активный (6-7 тренировок/неделю)</option>
                  <option value="veryActive">Очень активный (2х в день)</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-6">
              <button onClick={handleSaveBodyStats} className="btn-rpg flex-1">
                Сохранить
              </button>
              <button 
                onClick={() => {
                  setTempBodyStats(bodyStats)
                  setShowBodyForm(false)
                }}
                className="px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Food Modal */}
      {showCustomFoodForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 overflow-auto py-8">
          <div className="card-rpg w-full max-w-2xl mx-4">
            <h2 className="text-2xl font-bold text-white mb-6">Мои продукты 🍽️</h2>
            
            {/* Add new food form */}
            <div className="bg-gray-800/50 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-white mb-4">Добавить новый продукт</h3>
              <div className="grid grid-cols-3 gap-3 mb-3">
                <input
                  type="text"
                  value={newCustomFood.name}
                  onChange={(e) => setNewCustomFood({ ...newCustomFood, name: e.target.value })}
                  className="input-rpg col-span-2"
                  placeholder="Название продукта"
                />
                <select
                  value={newCustomFood.category}
                  onChange={(e) => setNewCustomFood({ ...newCustomFood, category: e.target.value })}
                  className="input-rpg"
                >
                  {Object.entries(FOOD_CATEGORIES).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-4 gap-3 mb-3">
                <div>
                  <label className="text-xs text-gray-500">Калории</label>
                  <input
                    type="number"
                    value={newCustomFood.calories}
                    onChange={(e) => setNewCustomFood({ ...newCustomFood, calories: parseFloat(e.target.value) || 0 })}
                    className="input-rpg !py-1"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Белок (г)</label>
                  <input
                    type="number"
                    value={newCustomFood.protein}
                    onChange={(e) => setNewCustomFood({ ...newCustomFood, protein: parseFloat(e.target.value) || 0 })}
                    className="input-rpg !py-1"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Углеводы (г)</label>
                  <input
                    type="number"
                    value={newCustomFood.carbs}
                    onChange={(e) => setNewCustomFood({ ...newCustomFood, carbs: parseFloat(e.target.value) || 0 })}
                    className="input-rpg !py-1"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Жиры (г)</label>
                  <input
                    type="number"
                    value={newCustomFood.fat}
                    onChange={(e) => setNewCustomFood({ ...newCustomFood, fat: parseFloat(e.target.value) || 0 })}
                    className="input-rpg !py-1"
                  />
                </div>
              </div>
              
              <details className="mb-3">
                <summary className="text-sm text-purple-400 cursor-pointer hover:text-purple-300">
                  Микроэлементы (опционально)
                </summary>
                <div className="grid grid-cols-4 gap-3 mt-3">
                  {['iron', 'calcium', 'magnesium', 'potassium', 'zinc', 'vitaminA', 'vitaminC', 'vitaminD', 'vitaminB12'].map(nutrient => (
                    <div key={nutrient}>
                      <label className="text-xs text-gray-500">{NUTRIENT_LABELS[nutrient]}</label>
                      <input
                        type="number"
                        value={newCustomFood[nutrient] || 0}
                        onChange={(e) => setNewCustomFood({ ...newCustomFood, [nutrient]: parseFloat(e.target.value) || 0 })}
                        className="input-rpg !py-1"
                      />
                    </div>
                  ))}
                </div>
              </details>
              
              <button
                onClick={() => {
                  if (newCustomFood.name.trim()) {
                    addCustomFood(newCustomFood)
                    setNewCustomFood({
                      name: '', calories: 0, protein: 0, carbs: 0, fat: 0,
                      fiber: 0, iron: 0, calcium: 0, magnesium: 0, potassium: 0,
                      zinc: 0, vitaminA: 0, vitaminC: 0, vitaminD: 0, vitaminB12: 0,
                      category: 'other'
                    })
                  }
                }}
                className="btn-rpg w-full !py-2"
              >
                Добавить продукт
              </button>
            </div>
            
            {/* Custom foods list */}
            {customFoods.length > 0 && (
              <div className="space-y-2 max-h-64 overflow-auto">
                <h3 className="font-semibold text-white mb-2">Добавленные продукты ({customFoods.length})</h3>
                {customFoods.map((food) => (
                  <div key={food.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                    <div>
                      <span className="font-medium text-white">{food.name}</span>
                      <span className="text-xs text-gray-500 ml-2">
                        {food.calories} ккал | Б:{food.protein}г У:{food.carbs}г Ж:{food.fat}г
                      </span>
                    </div>
                    <button
                      onClick={() => deleteCustomFood(food.id)}
                      className="p-1 text-gray-500 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            <button 
              onClick={() => setShowCustomFoodForm(false)}
              className="w-full mt-6 px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}

      {/* Weekly Stats Modal */}
      {showWeeklyStats && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 overflow-auto py-8">
          <div className="card-rpg w-full max-w-3xl mx-4">
            <h2 className="text-2xl font-bold text-white mb-6">Статистика за неделю 📊</h2>
            
            {(() => {
              const weeklyStats = getWeeklyNutritionStats()
              
              return (
                <>
                  <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-purple-400">{weeklyStats.daysTracked}</div>
                      <div className="text-gray-400 text-sm">Дней отслежено</div>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-yellow-400">{Math.round(weeklyStats.totals.calories)}</div>
                      <div className="text-gray-400 text-sm">Всего калорий</div>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-red-400">{Math.round(weeklyStats.totals.protein)}г</div>
                      <div className="text-gray-400 text-sm">Белка</div>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-green-400">{weeklyStats.deficiencies.length}</div>
                      <div className="text-gray-400 text-sm">Дефицитов</div>
                    </div>
                  </div>
                  
                  {/* Deficiencies */}
                  {weeklyStats.deficiencies.length > 0 && (
                    <div className="mb-6">
                      <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-orange-400" />
                        Недостаток нутриентов за неделю
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        {weeklyStats.deficiencies.map((def) => (
                          <div key={def.nutrient} className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-3">
                            <div className="flex justify-between items-center mb-2">
                              <span className="font-medium text-orange-300">
                                {NUTRIENT_LABELS[def.nutrient] || def.nutrient}
                              </span>
                              <span className="text-sm text-orange-400">{def.percent}%</span>
                            </div>
                            <div className="h-2 bg-gray-700 rounded-full overflow-hidden mb-2">
                              <div 
                                className="h-full bg-orange-500 rounded-full"
                                style={{ width: `${def.percent}%` }}
                              />
                            </div>
                            <div className="text-xs text-gray-400">
                              {Math.round(def.current)} / {Math.round(def.target)} {NUTRIENT_UNITS[def.nutrient] || ''}
                            </div>
                            
                            {/* Recommendations */}
                            {DEFICIENCY_RECOMMENDATIONS[def.nutrient] && (
                              <div className="mt-2 pt-2 border-t border-orange-500/20">
                                <div className="text-xs text-gray-500 mb-1">Рекомендации:</div>
                                <div className="flex flex-wrap gap-1">
                                  {DEFICIENCY_RECOMMENDATIONS[def.nutrient].slice(0, 2).map((rec, i) => (
                                    <span key={i} className="text-xs px-2 py-0.5 bg-gray-800 rounded text-gray-300">
                                      {rec.name} ({rec.amount})
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {weeklyStats.deficiencies.length === 0 && weeklyStats.daysTracked > 0 && (
                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-6 text-center">
                      <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
                      <p className="text-green-300">Отлично! Все нутриенты в норме за эту неделю!</p>
                    </div>
                  )}
                </>
              )
            })()}
            
            <button 
              onClick={() => setShowWeeklyStats(false)}
              className="w-full px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Nutrition
