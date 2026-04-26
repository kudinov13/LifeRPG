import { useState } from 'react'
import { 
  Plus, 
  Calendar,
  Target,
  Clock,
  BookOpen,
  Dumbbell,
  Brain,
  Flame,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Edit3,
  Save,
  X,
  BarChart3,
  Scale,
  Utensils
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import useStore from '../store/useStore'

// Activity types with units
const ACTIVITY_TYPES = {
  workout: { 
    label: 'Тренировка', 
    icon: '💪', 
    units: [
      { id: 'reps', label: 'Повторения', format: (v) => `${v} повт.` },
      { id: 'sets_reps', label: 'Подходы × Повторения', format: (s, r) => `${s}×${r}` },
      { id: 'minutes', label: 'Минуты', format: (v) => `${v} мин` },
    ],
    color: 'orange'
  },
  reading: { 
    label: 'Чтение', 
    icon: '📚', 
    units: [
      { id: 'minutes', label: 'Минуты', format: (v) => `${v} мин` },
      { id: 'pages', label: 'Страницы', format: (v) => `${v} стр.` },
      { id: 'chapters', label: 'Главы', format: (v) => `${v} гл.` },
    ],
    color: 'blue'
  },
  meditation: { 
    label: 'Медитация', 
    icon: '🧘', 
    units: [
      { id: 'minutes', label: 'Минуты', format: (v) => `${v} мин` },
    ],
    color: 'purple'
  },
  learning: { 
    label: 'Обучение', 
    icon: '🎓', 
    units: [
      { id: 'minutes', label: 'Минуты', format: (v) => `${v} мин` },
      { id: 'lessons', label: 'Уроки', format: (v) => `${v} ур.` },
      { id: 'tasks', label: 'Задания', format: (v) => `${v} зад.` },
    ],
    color: 'green'
  },
  creative: { 
    label: 'Творчество', 
    icon: '🎨', 
    units: [
      { id: 'minutes', label: 'Минуты', format: (v) => `${v} мин` },
      { id: 'items', label: 'Единицы', format: (v) => `${v} шт.` },
    ],
    color: 'pink'
  },
  custom: { 
    label: 'Своё', 
    icon: '⚡', 
    units: [
      { id: 'minutes', label: 'Минуты', format: (v) => `${v} мин` },
      { id: 'reps', label: 'Повторения', format: (v) => `${v} повт.` },
      { id: 'items', label: 'Единицы', format: (v) => `${v} шт.` },
    ],
    color: 'cyan'
  },
}

const DAYS_OF_WEEK = [
  { id: 0, short: 'Вс', full: 'Воскресенье' },
  { id: 1, short: 'Пн', full: 'Понедельник' },
  { id: 2, short: 'Вт', full: 'Вторник' },
  { id: 3, short: 'Ср', full: 'Среда' },
  { id: 4, short: 'Чт', full: 'Четверг' },
  { id: 5, short: 'Пт', full: 'Пятница' },
  { id: 6, short: 'Сб', full: 'Суббота' },
]

function ActivityPlan() {
  const { 
    activityPlans = [],
    activityLogs = [],
    bodyStats,
    meals = [],
    addActivityPlan,
    updateActivityPlan,
    deleteActivityPlan,
    logActivityCompletion,
    getBMI,
    getBMICategory,
    getWeeklyWorkoutStats,
  } = useStore()
  
  const [selectedDay, setSelectedDay] = useState(new Date().getDay())
  const [showAddPlan, setShowAddPlan] = useState(false)
  const [editingPlan, setEditingPlan] = useState(null)
  const [showLogForm, setShowLogForm] = useState(null)
  const [viewMode, setViewMode] = useState('week') // 'week' | 'stats'
  
  const [newPlan, setNewPlan] = useState({
    name: '',
    activityType: 'workout',
    unitType: 'sets_reps',
    scheduleDays: [1, 2, 3, 4, 5], // Mon-Fri by default
    exercises: [{ name: '', targetSets: 3, targetReps: 10 }],
    dailyGoal: { value: 30 },
    linkedHabitId: null,
  })
  
  const [logData, setLogData] = useState({
    completedValue: 0,
    completedSets: 0,
    completedReps: 0,
    notes: '',
    exerciseResults: [],
  })

  // Get today's date info
  const today = new Date()
  const todayDayId = today.getDay()
  
  // Filter plans for selected day
  const plansForDay = activityPlans.filter(plan => 
    plan.scheduleDays?.includes(selectedDay)
  )
  
  // Get logs for today
  const todayStr = today.toDateString()
  const todayLogs = activityLogs.filter(log => 
    new Date(log.date).toDateString() === todayStr
  )

  // Calculate weekly stats
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 7)
  const weekLogs = activityLogs.filter(log => new Date(log.date) >= weekStart)
  
  // Calculate calories from activities
  const calculateCaloriesBurned = () => {
    let total = 0
    weekLogs.forEach(log => {
      const plan = activityPlans.find(p => p.id === log.planId)
      if (!plan) return
      
      if (plan.activityType === 'workout') {
        // MET-based calculation
        const met = 6.0 // Average for strength training
        const minutes = log.exerciseResults?.reduce((sum, ex) => {
          return sum + ((ex.completedSets || 0) * (ex.completedReps || 0) * 3) / 60
        }, 0) || log.completedValue || 0
        total += Math.round(met * bodyStats.weight * (minutes / 60))
      }
    })
    return total
  }
  
  // Calculate nutrition stats for the week
  const calculateWeeklyNutrition = () => {
    const weekMeals = meals.filter(m => new Date(m.date) >= weekStart)
    return {
      totalCalories: weekMeals.reduce((sum, m) => sum + (m.calories || 0), 0),
      avgDailyCalories: Math.round(weekMeals.reduce((sum, m) => sum + (m.calories || 0), 0) / 7),
      totalProtein: weekMeals.reduce((sum, m) => sum + (m.protein || 0), 0),
    }
  }

  const handleAddPlan = () => {
    if (!newPlan.name.trim()) return
    
    // For workout: filter out empty exercises
    const cleanedExercises = newPlan.activityType === 'workout'
      ? newPlan.exercises.filter(ex => ex.name.trim())
      : []
    
    if (newPlan.activityType === 'workout' && cleanedExercises.length === 0) {
      alert('Добавьте хотя бы одно упражнение с названием')
      return
    }
    
    addActivityPlan({
      ...newPlan,
      exercises: cleanedExercises,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    })
    
    setNewPlan({
      name: '',
      activityType: 'workout',
      unitType: 'sets_reps',
      scheduleDays: [1, 2, 3, 4, 5],
      exercises: [{ name: '', targetSets: 3, targetReps: 10 }],
      dailyGoal: { value: 30 },
      linkedHabitId: null,
    })
    setShowAddPlan(false)
  }

  const handleLogCompletion = (planId) => {
    const plan = activityPlans.find(p => p.id === planId)
    if (!plan) return
    
    logActivityCompletion({
      planId,
      date: new Date().toISOString(),
      ...logData,
      completionPercent: calculateCompletionPercent(plan, logData),
    })
    
    setShowLogForm(null)
    setLogData({
      completedValue: 0,
      completedSets: 0,
      completedReps: 0,
      notes: '',
      exerciseResults: [],
    })
  }

  const calculateCompletionPercent = (plan, data) => {
    // If we have exercise results, calculate from them
    if (data.exerciseResults && data.exerciseResults.length > 0) {
      let totalPlanned = 0
      let totalCompleted = 0
      data.exerciseResults.forEach(ex => {
        totalPlanned += (ex.targetSets || 0) * (ex.targetReps || 0)
        totalCompleted += (ex.completedSets || 0) * (ex.completedReps || 0)
      })
      return totalPlanned > 0 ? Math.round((totalCompleted / totalPlanned) * 100) : 100
    }
    
    if (plan.unitType === 'sets_reps') {
      const planned = plan.dailyGoal.sets * plan.dailyGoal.reps
      const completed = data.completedSets * data.completedReps
      return planned > 0 ? Math.round((completed / planned) * 100) : 0
    }
    return plan.dailyGoal.value > 0 
      ? Math.round((data.completedValue / plan.dailyGoal.value) * 100) 
      : 0
  }

  const addExercise = () => {
    setNewPlan({
      ...newPlan,
      exercises: [...newPlan.exercises, { name: '', targetSets: 3, targetReps: 10 }]
    })
  }

  const updateExercise = (index, field, value) => {
    const updated = [...newPlan.exercises]
    updated[index] = { ...updated[index], [field]: value }
    setNewPlan({ ...newPlan, exercises: updated })
  }

  const removeExercise = (index) => {
    setNewPlan({
      ...newPlan,
      exercises: newPlan.exercises.filter((_, i) => i !== index)
    })
  }

  const isPlanCompletedToday = (planId) => {
    return todayLogs.some(log => log.planId === planId)
  }

  const bmi = getBMI()
  const bmiCategory = getBMICategory()
  const caloriesBurned = calculateCaloriesBurned()
  const weeklyNutrition = calculateWeeklyNutrition()
  const weightDiff = bodyStats.weight - bodyStats.targetWeight
  const netCalories = weeklyNutrition.totalCalories - caloriesBurned
  const estimatedWeightChange = Math.round((caloriesBurned / 7700) * 100) / 100

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Calendar className="w-8 h-8 text-purple-400" />
            План занятий
          </h1>
          <p className="text-gray-400 mt-1">Расписание и цели на каждый день</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode('week')}
              className={`px-4 py-2 rounded-md text-sm transition-all ${
                viewMode === 'week' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Неделя
            </button>
            <button
              onClick={() => setViewMode('stats')}
              className={`px-4 py-2 rounded-md text-sm transition-all ${
                viewMode === 'stats' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Статистика
            </button>
          </div>
          
          <button 
            onClick={() => setShowAddPlan(true)}
            className="btn-rpg flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Добавить план
          </button>
        </div>
      </div>

      {viewMode === 'week' ? (
        <>
          {/* Day Selector */}
          <div className="card-rpg">
            <div className="flex items-center justify-between mb-4">
              <button 
                onClick={() => setSelectedDay(prev => prev === 0 ? 6 : prev - 1)}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              
              <div className="flex gap-2">
                {DAYS_OF_WEEK.map(day => (
                  <button
                    key={day.id}
                    onClick={() => setSelectedDay(day.id)}
                    className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center transition-all ${
                      selectedDay === day.id
                        ? 'bg-purple-600 text-white scale-110'
                        : day.id === todayDayId
                        ? 'bg-green-600/30 text-green-400 border border-green-500/30'
                        : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                    }`}
                  >
                    <span className="text-xs">{day.short}</span>
                    {day.id === todayDayId && <span className="text-[10px]">Сегодня</span>}
                  </button>
                ))}
              </div>
              
              <button 
                onClick={() => setSelectedDay(prev => prev === 6 ? 0 : prev + 1)}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            
            <h2 className="text-xl font-bold text-white text-center">
              {DAYS_OF_WEEK.find(d => d.id === selectedDay)?.full}
            </h2>
          </div>

          {/* Plans for Selected Day */}
          <div className="space-y-4">
            {plansForDay.length === 0 ? (
              <div className="card-rpg text-center py-12">
                <div className="text-6xl mb-4">📅</div>
                <h3 className="text-xl font-bold text-white mb-2">Нет планов на этот день</h3>
                <p className="text-gray-400 mb-4">Добавь занятие, чтобы начать!</p>
                <button onClick={() => setShowAddPlan(true)} className="btn-rpg">
                  <Plus className="w-5 h-5 inline mr-2" />
                  Добавить план
                </button>
              </div>
            ) : (
              plansForDay.map(plan => {
                const actType = ACTIVITY_TYPES[plan.activityType] || ACTIVITY_TYPES.custom
                const isCompleted = isPlanCompletedToday(plan.id)
                const todayLog = todayLogs.find(l => l.planId === plan.id)
                
                return (
                  <div 
                    key={plan.id}
                    className={`card-rpg transition-all ${
                      isCompleted ? 'border-green-500/30 bg-green-900/10' : ''
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl bg-${actType.color}-500/20`}>
                        {actType.icon}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                          <span className={`text-xs px-2 py-0.5 rounded bg-${actType.color}-500/20 text-${actType.color}-400`}>
                            {actType.label}
                          </span>
                        </div>
                        
                        {/* Goal Display - only for non-workout */}
                        {plan.activityType !== 'workout' && (
                          <div className="text-sm text-gray-400 mb-3">
                            Цель: {plan.dailyGoal.value} {ACTIVITY_TYPES[plan.activityType]?.units.find(u => u.id === plan.unitType)?.label || ''}
                          </div>
                        )}
                        
                        {/* Exercises List */}
                        {plan.exercises?.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-3">
                            {plan.exercises.map((ex, i) => (
                              <span key={i} className="text-xs px-2 py-1 bg-gray-800 rounded text-gray-300">
                                {ex.name}: {ex.targetSets}×{ex.targetReps}
                              </span>
                            ))}
                          </div>
                        )}
                        
                        {/* Completion Status */}
                        {isCompleted ? (
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-green-400">
                              <Target className="w-5 h-5" />
                              <span className="font-medium">Выполнено!</span>
                              {todayLog?.completionPercent !== undefined && (
                                <span className="text-sm">({todayLog.completionPercent}%)</span>
                              )}
                            </div>
                            {todayLog?.notes && (
                              <span className="text-sm text-gray-500">"{todayLog.notes}"</span>
                            )}
                          </div>
                        ) : selectedDay === todayDayId ? (
                          <button
                            onClick={() => {
                              setShowLogForm(plan.id)
                              if (plan.exercises?.length > 0) {
                                setLogData({
                                  ...logData,
                                  exerciseResults: plan.exercises.map(ex => ({
                                    name: ex.name,
                                    targetSets: ex.targetSets,
                                    targetReps: ex.targetReps,
                                    completedSets: ex.targetSets,
                                    completedReps: ex.targetReps,
                                  }))
                                })
                              }
                            }}
                            className="btn-rpg !py-2 !px-4 !bg-gradient-to-r !from-green-600 !to-emerald-600"
                          >
                            ✓ Отметить выполнение
                          </button>
                        ) : (
                          <span className="text-sm text-gray-500">
                            {selectedDay < todayDayId ? 'Прошедший день' : 'Запланировано'}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditingPlan(plan)}
                          className="p-2 text-gray-500 hover:text-white hover:bg-gray-700 rounded-lg"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteActivityPlan(plan.id)}
                          className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </>
      ) : (
        /* Stats View */
        <div className="grid grid-cols-2 gap-6">
          {/* Weight & BMI */}
          <div className="card-rpg">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Scale className="w-5 h-5 text-blue-400" />
              Вес и ИМТ
            </h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-white">{bodyStats.weight}</div>
                <div className="text-gray-400 text-sm">Текущий вес (кг)</div>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-purple-400">{bodyStats.targetWeight}</div>
                <div className="text-gray-400 text-sm">Цель (кг)</div>
              </div>
            </div>
            
            <div className="bg-gray-800/50 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-400">ИМТ</span>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-white">{bmi}</span>
                  <span className={`text-sm ${bmiCategory.color}`}>{bmiCategory.label}</span>
                </div>
              </div>
              
              {weightDiff !== 0 && (
                <div className={`mt-3 p-3 rounded-lg ${
                  weightDiff > 0 ? 'bg-yellow-500/10 border border-yellow-500/30' : 'bg-blue-500/10 border border-blue-500/30'
                }`}>
                  <p className={weightDiff > 0 ? 'text-yellow-300' : 'text-blue-300'}>
                    🎯 {weightDiff > 0 ? `Сбросить ${weightDiff} кг` : `Набрать ${Math.abs(weightDiff)} кг`}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Calories Balance */}
          <div className="card-rpg">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-400" />
              Баланс калорий за неделю
            </h3>
            
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="bg-gray-800/50 rounded-lg p-3 text-center">
                <div className="text-xl font-bold text-green-400">+{weeklyNutrition.totalCalories}</div>
                <div className="text-gray-400 text-xs">Потреблено</div>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-3 text-center">
                <div className="text-xl font-bold text-red-400">-{caloriesBurned}</div>
                <div className="text-gray-400 text-xs">Сожжено</div>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-3 text-center">
                <div className={`text-xl font-bold ${netCalories > 0 ? 'text-yellow-400' : 'text-blue-400'}`}>
                  {netCalories > 0 ? '+' : ''}{netCalories}
                </div>
                <div className="text-gray-400 text-xs">Баланс</div>
              </div>
            </div>
            
            <div className="bg-gray-800/50 rounded-lg p-4">
              <p className="text-sm text-gray-400 mb-2">Средние калории в день:</p>
              <p className="text-2xl font-bold text-white">{weeklyNutrition.avgDailyCalories} ккал</p>
              
              <div className="mt-3 text-sm">
                <p className="text-gray-400">
                  Сожжено через тренировки: <span className="text-orange-400">{caloriesBurned} ккал</span>
                </p>
                <p className="text-gray-400 mt-1">
                  Примерное изменение веса: <span className="text-blue-400">{estimatedWeightChange} кг</span>
                </p>
              </div>
            </div>
          </div>

          {/* Weekly Progress */}
          <div className="card-rpg col-span-2">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              Прогресс за неделю
            </h3>
            
            {activityPlans.length === 0 ? (
              <p className="text-gray-400 text-center py-8">Добавьте план занятий, чтобы видеть прогресс</p>
            ) : (
              <div className="grid grid-cols-4 gap-4">
                {activityPlans.slice(0, 4).map(plan => {
                  const planLogs = weekLogs.filter(l => l.planId === plan.id)
                  const avgCompletion = planLogs.length > 0
                    ? Math.round(planLogs.reduce((s, l) => s + (l.completionPercent || 0), 0) / planLogs.length)
                    : 0
                  const actType = ACTIVITY_TYPES[plan.activityType] || ACTIVITY_TYPES.custom
                  
                  return (
                    <div key={plan.id} className="bg-gray-800/50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xl">{actType.icon}</span>
                        <span className="text-white font-medium text-sm truncate">{plan.name}</span>
                      </div>
                      
                      <div className="text-3xl font-bold text-center mb-2 text-purple-400">
                        {avgCompletion}%
                      </div>
                      
                      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full bg-gradient-to-r ${
                            avgCompletion >= 100 ? 'from-green-500 to-emerald-500' :
                            avgCompletion >= 50 ? 'from-yellow-500 to-orange-500' :
                            'from-red-500 to-pink-500'
                          }`}
                          style={{ width: `${Math.min(100, avgCompletion)}%` }}
                        />
                      </div>
                      
                      <p className="text-xs text-gray-500 mt-2 text-center">
                        {planLogs.length} из {plan.scheduleDays?.length || 7} дней
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
          
          {/* Weekly Summary Report */}
          <div className="card-rpg col-span-2">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              📊 Итоги недели
            </h3>
            
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-gray-400">Тренировки</h4>
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-400">Тренировок выполнено:</span>
                    <span className="text-white font-bold">{weekLogs.length}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-400">Калорий сожжено:</span>
                    <span className="text-orange-400 font-bold">{caloriesBurned} ккал</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Эквивалент жира:</span>
                    <span className="text-blue-400 font-bold">{estimatedWeightChange} кг</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-gray-400">Питание</h4>
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-400">Калорий потреблено:</span>
                    <span className="text-green-400 font-bold">{weeklyNutrition.totalCalories} ккал</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-400">В среднем в день:</span>
                    <span className="text-white font-bold">{weeklyNutrition.avgDailyCalories} ккал</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Белка за неделю:</span>
                    <span className="text-purple-400 font-bold">{weeklyNutrition.totalProtein} г</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Weight Change Estimate */}
            <div className={`mt-4 p-4 rounded-lg ${
              netCalories > 500 * 7 ? 'bg-red-500/10 border border-red-500/30' :
              netCalories < -500 * 7 ? 'bg-green-500/10 border border-green-500/30' :
              'bg-blue-500/10 border border-blue-500/30'
            }`}>
              <div className="flex items-center gap-3">
                <div className="text-3xl">
                  {netCalories > 500 * 7 ? '📈' : netCalories < -500 * 7 ? '📉' : '⚖️'}
                </div>
                <div>
                  <p className={`font-bold ${
                    netCalories > 500 * 7 ? 'text-red-300' :
                    netCalories < -500 * 7 ? 'text-green-300' :
                    'text-blue-300'
                  }`}>
                    {netCalories > 500 * 7 
                      ? `Набор веса: ~${Math.round(netCalories / 7700 * 10) / 10} кг за неделю`
                      : netCalories < -500 * 7
                      ? `Потеря веса: ~${Math.round(Math.abs(netCalories) / 7700 * 10) / 10} кг за неделю`
                      : 'Поддержание веса'
                    }
                  </p>
                  <p className="text-gray-400 text-sm mt-1">
                    Баланс калорий: {netCalories > 0 ? '+' : ''}{netCalories} ккал
                    {weightDiff > 0 && ` • До цели: ${weightDiff} кг`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Plan Modal */}
      {showAddPlan && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 overflow-auto py-8">
          <div className="card-rpg w-full max-w-2xl mx-4">
            <h2 className="text-2xl font-bold text-white mb-6">Новый план занятий</h2>
            
            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-gray-400 text-sm mb-2">Название</label>
                <input
                  type="text"
                  value={newPlan.name}
                  onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                  className="input-rpg"
                  placeholder="Например: Утренняя тренировка, Чтение книг..."
                />
              </div>
              
              {/* Activity Type */}
              <div>
                <label className="block text-gray-400 text-sm mb-2">Тип занятия</label>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(ACTIVITY_TYPES).map(([key, type]) => (
                    <button
                      key={key}
                      onClick={() => {
                        const firstNonSetsUnit = type.units.find(u => u.id !== 'sets_reps') || type.units[0]
                        setNewPlan({ 
                          ...newPlan, 
                          activityType: key,
                          unitType: key === 'workout' ? 'sets_reps' : firstNonSetsUnit.id 
                        })
                      }}
                      className={`p-3 rounded-lg flex items-center gap-2 transition-all ${
                        newPlan.activityType === key
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                      }`}
                    >
                      <span className="text-xl">{type.icon}</span>
                      <span className="text-sm">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Unit Type - only for non-workout types */}
              {newPlan.activityType !== 'workout' && (
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Единица измерения</label>
                  <div className="flex gap-2 flex-wrap">
                    {ACTIVITY_TYPES[newPlan.activityType]?.units.filter(u => u.id !== 'sets_reps').map(unit => (
                      <button
                        key={unit.id}
                        onClick={() => setNewPlan({ ...newPlan, unitType: unit.id })}
                        className={`px-4 py-2 rounded-lg text-sm transition-all ${
                          newPlan.unitType === unit.id
                            ? 'bg-purple-600 text-white'
                            : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                        }`}
                      >
                        {unit.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Daily Goal - only for non-workout types */}
              {newPlan.activityType !== 'workout' && (
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Ежедневная цель</label>
                  <input
                    type="number"
                    value={newPlan.dailyGoal.value}
                    onChange={(e) => setNewPlan({ 
                      ...newPlan, 
                      dailyGoal: { ...newPlan.dailyGoal, value: parseInt(e.target.value) || 0 }
                    })}
                    className="input-rpg"
                    min="1"
                    placeholder="Например: 30"
                  />
                </div>
              )}
              
              {/* Exercises (for workout type) */}
              {newPlan.activityType === 'workout' && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-gray-400 text-sm font-medium">Упражнения</label>
                    <button
                      type="button"
                      onClick={addExercise}
                      className="text-purple-400 hover:text-purple-300 text-sm flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Добавить упражнение
                    </button>
                  </div>
                  
                  {newPlan.exercises.map((ex, index) => (
                    <div key={index} className="flex items-end gap-2 mb-3 p-3 bg-gray-800/50 rounded-lg">
                      <div className="flex-1 min-w-0">
                        <label className="text-xs text-gray-500 block mb-1">Название упражнения</label>
                        <input
                          type="text"
                          value={ex.name}
                          onChange={(e) => updateExercise(index, 'name', e.target.value)}
                          className="input-rpg w-full"
                          placeholder="Напр., Отжимания"
                        />
                      </div>
                      <div className="w-16 flex-shrink-0">
                        <label className="text-xs text-gray-500 block mb-1 text-center">Подходы</label>
                        <input
                          type="number"
                          value={ex.targetSets}
                          onChange={(e) => updateExercise(index, 'targetSets', parseInt(e.target.value) || 0)}
                          className="input-rpg w-full text-center !px-1"
                          min="1"
                        />
                      </div>
                      <span className="text-gray-500 pb-3">×</span>
                      <div className="w-16 flex-shrink-0">
                        <label className="text-xs text-gray-500 block mb-1 text-center">Повторы</label>
                        <input
                          type="number"
                          value={ex.targetReps}
                          onChange={(e) => updateExercise(index, 'targetReps', parseInt(e.target.value) || 0)}
                          className="input-rpg w-full text-center !px-1"
                          min="1"
                        />
                      </div>
                      <button
                        onClick={() => removeExercise(index)}
                        className="p-2 text-red-400 hover:bg-red-500/10 rounded flex-shrink-0"
                        title="Удалить"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Schedule Days */}
              <div>
                <label className="block text-gray-400 text-sm mb-2">Дни недели</label>
                <div className="flex gap-2">
                  {DAYS_OF_WEEK.map(day => (
                    <button
                      key={day.id}
                      onClick={() => {
                        const days = newPlan.scheduleDays.includes(day.id)
                          ? newPlan.scheduleDays.filter(d => d !== day.id)
                          : [...newPlan.scheduleDays, day.id]
                        setNewPlan({ ...newPlan, scheduleDays: days })
                      }}
                      className={`w-12 h-12 rounded-lg text-sm font-medium transition-all ${
                        newPlan.scheduleDays.includes(day.id)
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                      }`}
                    >
                      {day.short}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={handleAddPlan} className="btn-rpg flex-1">
                <Save className="w-5 h-5 inline mr-2" />
                Сохранить
              </button>
              <button 
                onClick={() => setShowAddPlan(false)}
                className="px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Log Completion Modal */}
      {showLogForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 overflow-auto py-8">
          <div className="card-rpg w-full max-w-lg mx-4">
            {(() => {
              const plan = activityPlans.find(p => p.id === showLogForm)
              if (!plan) return null
              const actType = ACTIVITY_TYPES[plan.activityType] || ACTIVITY_TYPES.custom
              
              return (
                <>
                  <h2 className="text-2xl font-bold text-white mb-2">Отметить выполнение</h2>
                  <p className="text-gray-400 mb-6">{actType.icon} {plan.name}</p>
                  
                  <div className="space-y-4">
                    {plan.exercises?.length > 0 ? (
                      // Exercise-based logging
                      logData.exerciseResults.map((ex, index) => (
                        <div key={index} className="bg-gray-800/50 rounded-lg p-4">
                          <h4 className="text-white font-medium mb-3">{ex.name}</h4>
                          <div className="flex items-center gap-4">
                            <div className="flex-1">
                              <label className="text-xs text-gray-500">Подходы</label>
                              <input
                                type="number"
                                value={ex.completedSets}
                                onChange={(e) => {
                                  const updated = [...logData.exerciseResults]
                                  updated[index].completedSets = parseInt(e.target.value) || 0
                                  setLogData({ ...logData, exerciseResults: updated })
                                }}
                                className="input-rpg"
                                min="0"
                              />
                            </div>
                            <span className="text-gray-500 pt-5">×</span>
                            <div className="flex-1">
                              <label className="text-xs text-gray-500">Повторения</label>
                              <input
                                type="number"
                                value={ex.completedReps}
                                onChange={(e) => {
                                  const updated = [...logData.exerciseResults]
                                  updated[index].completedReps = parseInt(e.target.value) || 0
                                  setLogData({ ...logData, exerciseResults: updated })
                                }}
                                className="input-rpg"
                                min="0"
                              />
                            </div>
                          </div>
                          <p className="text-xs text-gray-500 mt-2">
                            Цель: {ex.targetSets} × {ex.targetReps}
                          </p>
                        </div>
                      ))
                    ) : plan.unitType === 'sets_reps' ? (
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <label className="text-gray-400 text-sm">Подходы</label>
                          <input
                            type="number"
                            value={logData.completedSets}
                            onChange={(e) => setLogData({ ...logData, completedSets: parseInt(e.target.value) || 0 })}
                            className="input-rpg"
                            min="0"
                          />
                        </div>
                        <span className="text-gray-500 pt-5">×</span>
                        <div className="flex-1">
                          <label className="text-gray-400 text-sm">Повторения</label>
                          <input
                            type="number"
                            value={logData.completedReps}
                            onChange={(e) => setLogData({ ...logData, completedReps: parseInt(e.target.value) || 0 })}
                            className="input-rpg"
                            min="0"
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="text-gray-400 text-sm">
                          {ACTIVITY_TYPES[plan.activityType]?.units.find(u => u.id === plan.unitType)?.label || 'Значение'}
                        </label>
                        <input
                          type="number"
                          value={logData.completedValue}
                          onChange={(e) => setLogData({ ...logData, completedValue: parseInt(e.target.value) || 0 })}
                          className="input-rpg"
                          min="0"
                        />
                        <p className="text-xs text-gray-500 mt-1">Цель: {plan.dailyGoal.value}</p>
                      </div>
                    )}
                    
                    <div>
                      <label className="text-gray-400 text-sm">Заметки</label>
                      <textarea
                        value={logData.notes}
                        onChange={(e) => setLogData({ ...logData, notes: e.target.value })}
                        className="input-rpg h-20 resize-none"
                        placeholder="Как прошло занятие?"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button onClick={() => handleLogCompletion(showLogForm)} className="btn-rpg flex-1">
                      Сохранить
                    </button>
                    <button 
                      onClick={() => {
                        setShowLogForm(null)
                        setLogData({ completedValue: 0, completedSets: 0, completedReps: 0, notes: '', exerciseResults: [] })
                      }}
                      className="px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      Отмена
                    </button>
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      )}
    </div>
  )
}

export default ActivityPlan
