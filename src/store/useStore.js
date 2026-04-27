import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const calculateLevel = (xp) => {
  return Math.floor(Math.sqrt(xp / 100)) + 1
}

const calculateXpForLevel = (level) => {
  return Math.pow(level - 1, 2) * 100
}

const calculateXpForNextLevel = (level) => {
  return Math.pow(level, 2) * 100
}

const useStore = create(
  persist(
    (set, get) => ({
      // Character
      character: {
        name: 'Герой',
        level: 1,
        xp: 0,
        health: 100,
        energy: 100,
        focus: 50,
        discipline: 50,
        streak: 0,
        totalTasksCompleted: 0,
        totalHabitsCompleted: 0,
        avatar: '🧙‍♂️',
      },
      
      // Stats history for charts
      statsHistory: [],
      
      addXp: (amount) => {
        const { character } = get()
        const newXp = character.xp + amount
        const newLevel = calculateLevel(newXp)
        const leveledUp = newLevel > character.level
        
        set({
          character: {
            ...character,
            xp: newXp,
            level: newLevel,
          }
        })
        
        return leveledUp
      },
      
      updateCharacter: (updates) => {
        set((state) => ({
          character: { ...state.character, ...updates }
        }))
      },
      
      // Tasks
      tasks: [],
      
      addTask: (task) => {
        const newTask = {
          id: Date.now(),
          title: task.title,
          description: task.description || '',
          priority: task.priority || 'medium',
          category: task.category || 'general',
          deadline: task.deadline || null,
          completed: false,
          completedAt: null,
          createdAt: new Date().toISOString(),
          xpReward: task.priority === 'high' ? 50 : task.priority === 'medium' ? 30 : 15,
        }
        set((state) => ({ tasks: [...state.tasks, newTask] }))
      },
      
      completeTask: (taskId) => {
        const { tasks, addXp, character } = get()
        const task = tasks.find(t => t.id === taskId)
        if (!task || task.completed) return
        
        const leveledUp = addXp(task.xpReward)
        
        set((state) => ({
          tasks: state.tasks.map(t => 
            t.id === taskId 
              ? { ...t, completed: true, completedAt: new Date().toISOString() }
              : t
          ),
          character: {
            ...state.character,
            totalTasksCompleted: state.character.totalTasksCompleted + 1,
            discipline: Math.min(100, state.character.discipline + 2),
          }
        }))
        
        return { leveledUp, xpGained: task.xpReward }
      },
      
      deleteTask: (taskId) => {
        set((state) => ({
          tasks: state.tasks.filter(t => t.id !== taskId)
        }))
      },
      
      // =====================
      // HABITS (Extended)
      // =====================
      habits: [],
      habitLogs: [],
      
      addHabit: (habit) => {
        const newHabit = {
          id: Date.now(),
          title: habit.title,
          description: habit.description || '',
          frequency: habit.frequency || 'daily', // daily, weekly, custom
          scheduleDays: habit.scheduleDays || [0, 1, 2, 3, 4, 5, 6], // 0=Sun, 1=Mon, etc
          category: habit.category || 'health',
          icon: habit.icon || '✨',
          streak: 0,
          longestStreak: 0,
          totalCompletions: 0,
          createdAt: new Date().toISOString(),
          xpReward: 20,
          // Training plan support
          hasPlan: habit.hasPlan || false,
          planItems: habit.planItems || [], // [{name: "Подтягивания", targetSets: 3, targetReps: 10}]
          linkedSkillId: habit.linkedSkillId || null,
        }
        set((state) => ({ habits: [...state.habits, newHabit] }))
      },
      
      updateHabit: (habitId, updates) => {
        set((state) => ({
          habits: state.habits.map(h => h.id === habitId ? { ...h, ...updates } : h)
        }))
      },
      
      completeHabit: (habitId, completionData = {}) => {
        const { habits, habitLogs, addXp, character } = get()
        const habit = habits.find(h => h.id === habitId)
        if (!habit) return
        
        const today = new Date().toDateString()
        const alreadyCompleted = habitLogs.some(
          log => log.habitId === habitId && new Date(log.date).toDateString() === today
        )
        
        if (alreadyCompleted) return
        
        const yesterday = new Date(Date.now() - 86400000).toDateString()
        const completedYesterday = habitLogs.some(
          log => log.habitId === habitId && new Date(log.date).toDateString() === yesterday
        )
        
        const newStreak = completedYesterday ? habit.streak + 1 : 1
        const streakBonus = Math.floor(newStreak / 7) * 10
        const totalXp = habit.xpReward + streakBonus
        
        const leveledUp = addXp(totalXp)
        
        set((state) => ({
          habits: state.habits.map(h =>
            h.id === habitId
              ? {
                  ...h,
                  streak: newStreak,
                  longestStreak: Math.max(h.longestStreak, newStreak),
                  totalCompletions: h.totalCompletions + 1,
                }
              : h
          ),
          habitLogs: [...state.habitLogs, {
            id: Date.now(),
            habitId,
            date: new Date().toISOString(),
            // Training log data
            planResults: completionData.planResults || [], // [{name, completedSets, completedReps}]
            notes: completionData.notes || '',
            completionPercent: completionData.completionPercent || 100,
          }],
          character: {
            ...state.character,
            totalHabitsCompleted: state.character.totalHabitsCompleted + 1,
            energy: Math.min(100, state.character.energy + 1),
          }
        }))
        
        return { leveledUp, xpGained: totalXp, newStreak }
      },
      
      deleteHabit: (habitId) => {
        set((state) => ({
          habits: state.habits.filter(h => h.id !== habitId),
          habitLogs: state.habitLogs.filter(log => log.habitId !== habitId)
        }))
      },
      
      isHabitCompletedToday: (habitId) => {
        const { habitLogs } = get()
        const today = new Date().toDateString()
        return habitLogs.some(
          log => log.habitId === habitId && new Date(log.date).toDateString() === today
        )
      },
      
      isHabitScheduledToday: (habitId) => {
        const { habits } = get()
        const habit = habits.find(h => h.id === habitId)
        if (!habit) return false
        if (!habit.frequency || habit.frequency === 'daily') return true
        const today = new Date().getDay()
        const scheduleDays = habit.scheduleDays || [0, 1, 2, 3, 4, 5, 6]
        return scheduleDays.includes(today)
      },
      
      getHabitWeeklyProgress: (habitId) => {
        const { habitLogs, habits } = get()
        const habit = habits.find(h => h.id === habitId)
        if (!habit) return { completedDays: 0, scheduledDays: 7, totalPlanned: 0, totalCompleted: 0, progressPercent: 0, logs: [] }
        
        const scheduleDays = habit.scheduleDays || [0, 1, 2, 3, 4, 5, 6]
        
        const weekStart = new Date()
        weekStart.setDate(weekStart.getDate() - weekStart.getDay())
        weekStart.setHours(0, 0, 0, 0)
        
        const weekLogs = (habitLogs || []).filter(log => 
          log.habitId === habitId && new Date(log.date) >= weekStart
        )
        
        const totalPlanned = weekLogs.reduce((sum, log) => {
          if (!log.planResults) return sum
          return sum + log.planResults.reduce((s, p) => s + (p.targetSets * p.targetReps || 0), 0)
        }, 0)
        
        const totalCompleted = weekLogs.reduce((sum, log) => {
          if (!log.planResults) return sum
          return sum + log.planResults.reduce((s, p) => s + (p.completedSets * p.completedReps || 0), 0)
        }, 0)
        
        return {
          completedDays: weekLogs.length,
          scheduledDays: scheduleDays.length,
          totalPlanned,
          totalCompleted,
          progressPercent: totalPlanned > 0 ? Math.round((totalCompleted / totalPlanned) * 100) : 0,
          logs: weekLogs,
        }
      },
      
      // =====================
      // SKILLS & META-SKILLS
      // =====================
      metaSkills: [],
      skills: [],
      
      addMetaSkill: (metaSkill) => {
        const newMetaSkill = {
          id: Date.now(),
          title: metaSkill.title,
          description: metaSkill.description || '',
          icon: metaSkill.icon || '🧠',
          level: 1,
          xp: 0,
          targetLevel: metaSkill.targetLevel || 10,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ metaSkills: [...state.metaSkills, newMetaSkill] }))
      },
      
      updateMetaSkill: (id, updates) => {
        set((state) => ({
          metaSkills: state.metaSkills.map(m => m.id === id ? { ...m, ...updates } : m)
        }))
      },
      
      deleteMetaSkill: (id) => {
        set((state) => ({
          metaSkills: state.metaSkills.filter(m => m.id !== id),
          skills: state.skills.filter(s => s.metaSkillId !== id)
        }))
      },
      
      addSkill: (skill) => {
        const newSkill = {
          id: Date.now(),
          title: skill.title,
          description: skill.description || '',
          icon: skill.icon || '⚡',
          metaSkillId: skill.metaSkillId || null,
          level: 1,
          xp: 0,
          targetLevel: skill.targetLevel || 10,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ skills: [...state.skills, newSkill] }))
      },
      
      updateSkill: (id, updates) => {
        set((state) => ({
          skills: state.skills.map(s => s.id === id ? { ...s, ...updates } : s)
        }))
      },
      
      deleteSkill: (id) => {
        set((state) => ({
          skills: state.skills.filter(s => s.id !== id),
          habits: state.habits.map(h => h.linkedSkillId === id ? { ...h, linkedSkillId: null } : h)
        }))
      },
      
      addSkillXp: (skillId, amount) => {
        const { skills, metaSkills } = get()
        const skill = skills.find(s => s.id === skillId)
        if (!skill) return
        
        const newXp = skill.xp + amount
        const newLevel = Math.floor(Math.sqrt(newXp / 50)) + 1
        
        set((state) => ({
          skills: state.skills.map(s => 
            s.id === skillId ? { ...s, xp: newXp, level: newLevel } : s
          )
        }))
        
        // Also add XP to parent meta-skill
        if (skill.metaSkillId) {
          const metaSkill = metaSkills.find(m => m.id === skill.metaSkillId)
          if (metaSkill) {
            const metaNewXp = metaSkill.xp + Math.floor(amount / 2)
            const metaNewLevel = Math.floor(Math.sqrt(metaNewXp / 100)) + 1
            set((state) => ({
              metaSkills: state.metaSkills.map(m =>
                m.id === skill.metaSkillId ? { ...m, xp: metaNewXp, level: metaNewLevel } : m
              )
            }))
          }
        }
      },
      
      // Finances
      income: 0,
      expenses: [],
      shoppingList: [], // {id, name, amount, priority, paid, category, createdAt}
      availableMoney: 0, // Деньги доступные для распределения
      budgetSettings: {
        transport: 10,
        food: 30,
        entertainment: 15,
        savings: 25,
        other: 20,
      },
      
      setAvailableMoney: (amount) => {
        set({ availableMoney: amount })
      },
      
      addShoppingItem: (item) => {
        const newItem = {
          id: Date.now(),
          name: item.name,
          amount: item.amount || 0,
          priority: item.priority || 'medium', // high | medium | low
          category: item.category || 'other',
          paid: false,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ shoppingList: [...state.shoppingList, newItem] }))
      },
      
      updateShoppingItem: (itemId, updates) => {
        set((state) => ({
          shoppingList: state.shoppingList.map(i => 
            i.id === itemId ? { ...i, ...updates } : i
          )
        }))
      },
      
      toggleShoppingItemPaid: (itemId) => {
        set((state) => {
          const item = state.shoppingList.find(i => i.id === itemId)
          if (!item) return state
          
          const newPaid = !item.paid
          // Если помечаем как оплачено - списываем с доступных денег
          // Если снимаем отметку - возвращаем деньги
          const moneyDelta = newPaid ? -item.amount : item.amount
          
          return {
            shoppingList: state.shoppingList.map(i => 
              i.id === itemId ? { ...i, paid: newPaid, paidAt: newPaid ? new Date().toISOString() : null } : i
            ),
            availableMoney: Math.max(0, state.availableMoney + moneyDelta),
          }
        })
      },
      
      deleteShoppingItem: (itemId) => {
        set((state) => ({
          shoppingList: state.shoppingList.filter(i => i.id !== itemId)
        }))
      },
      
      setIncome: (amount) => {
        set({ income: amount })
      },
      
      updateBudgetSettings: (settings) => {
        set({ budgetSettings: settings })
      },
      
      addExpense: (expense) => {
        const newExpense = {
          id: Date.now(),
          amount: expense.amount,
          category: expense.category,
          description: expense.description || '',
          date: expense.date || new Date().toISOString(),
        }
        set((state) => ({ expenses: [...state.expenses, newExpense] }))
      },
      
      deleteExpense: (expenseId) => {
        set((state) => ({
          expenses: state.expenses.filter(e => e.id !== expenseId)
        }))
      },
      
      // =====================
      // NUTRITION (Extended)
      // =====================
      bodyStats: {
        height: 170,
        weight: 70,
        targetWeight: 70,
        age: 25,
        gender: 'male',
        activityLevel: 'moderate',
        goal: 'maintain', // 'lose', 'maintain', 'gain'
      },
      
      // BMI and fitness calculations
      getBMI: () => {
        const { bodyStats } = get()
        const heightM = bodyStats.height / 100
        return Math.round((bodyStats.weight / (heightM * heightM)) * 10) / 10
      },
      
      getBMICategory: () => {
        const bmi = get().getBMI()
        if (bmi < 18.5) return { label: 'Недовес', color: 'text-blue-400', recommendation: 'gain' }
        if (bmi < 25) return { label: 'Норма', color: 'text-green-400', recommendation: 'maintain' }
        if (bmi < 30) return { label: 'Избыточный вес', color: 'text-yellow-400', recommendation: 'lose' }
        return { label: 'Ожирение', color: 'text-red-400', recommendation: 'lose' }
      },
      
      // Calculate calories burned from exercise (MET-based estimation)
      calculateWorkoutCalories: (exerciseType, durationMinutes, sets = 1, reps = 1) => {
        const { bodyStats } = get()
        // MET values for different exercises
        const metValues = {
          'pullups': 8.0,
          'pushups': 8.0,
          'squats': 5.0,
          'running': 9.8,
          'walking': 3.5,
          'cycling': 7.0,
          'swimming': 8.0,
          'yoga': 3.0,
          'weights': 6.0,
          'hiit': 12.0,
          'default': 5.0,
        }
        
        const met = metValues[exerciseType?.toLowerCase()] || metValues.default
        // Calories = MET × weight(kg) × duration(hours)
        const hours = durationMinutes / 60
        // For rep-based: estimate ~3 seconds per rep
        const estimatedMinutes = sets && reps ? (sets * reps * 3) / 60 : durationMinutes
        const actualHours = estimatedMinutes / 60
        
        return Math.round(met * bodyStats.weight * actualHours)
      },
      
      // Get weekly workout stats
      getWeeklyWorkoutStats: () => {
        const { habitLogs, habits, bodyStats, calculateWorkoutCalories } = get()
        
        const weekStart = new Date()
        weekStart.setDate(weekStart.getDate() - 7)
        weekStart.setHours(0, 0, 0, 0)
        
        const workoutHabits = habits.filter(h => h.hasPlan && h.category === 'fitness')
        const weekLogs = habitLogs.filter(log => 
          new Date(log.date) >= weekStart && 
          workoutHabits.some(h => h.id === log.habitId)
        )
        
        let totalCaloriesBurned = 0
        let totalPlannedReps = 0
        let totalCompletedReps = 0
        
        weekLogs.forEach(log => {
          if (log.planResults) {
            log.planResults.forEach(result => {
              const planned = (result.targetSets || 0) * (result.targetReps || 0)
              const completed = (result.completedSets || 0) * (result.completedReps || 0)
              totalPlannedReps += planned
              totalCompletedReps += completed
              
              // Estimate calories for each exercise
              totalCaloriesBurned += calculateWorkoutCalories(result.name, 0, result.completedSets, result.completedReps)
            })
          }
        })
        
        // Estimate weight loss (3500 kcal ≈ 0.45 kg)
        const estimatedWeightLoss = Math.round((totalCaloriesBurned / 3500) * 0.45 * 100) / 100
        
        return {
          workoutDays: weekLogs.length,
          totalCaloriesBurned,
          totalPlannedReps,
          totalCompletedReps,
          progressPercent: totalPlannedReps > 0 ? Math.round((totalCompletedReps / totalPlannedReps) * 100) : 0,
          estimatedWeightLoss,
          bmi: get().getBMI(),
          bmiCategory: get().getBMICategory(),
        }
      },
      
      meals: [],
      customFoods: [], // User-added foods
      
      // Activity Plans (for detailed workout/reading/etc schedules)
      activityPlans: [],
      activityLogs: [],
      
      addActivityPlan: (plan) => {
        set((state) => ({ activityPlans: [...state.activityPlans, plan] }))
      },
      
      updateActivityPlan: (planId, updates) => {
        set((state) => ({
          activityPlans: state.activityPlans.map(p => 
            p.id === planId ? { ...p, ...updates } : p
          )
        }))
      },
      
      deleteActivityPlan: (planId) => {
        set((state) => ({
          activityPlans: state.activityPlans.filter(p => p.id !== planId)
        }))
      },
      
      logActivityCompletion: (log) => {
        set((state) => ({
          activityLogs: [...state.activityLogs, { ...log, id: Date.now() }]
        }))
      },
      
      updateBodyStats: (stats) => {
        set((state) => ({
          bodyStats: { ...state.bodyStats, ...stats }
        }))
      },
      
      // Custom foods management
      addCustomFood: (food) => {
        const newFood = {
          id: Date.now(),
          name: food.name,
          calories: food.calories || 0,
          protein: food.protein || 0,
          carbs: food.carbs || 0,
          fat: food.fat || 0,
          // Micronutrients
          fiber: food.fiber || 0,
          sugar: food.sugar || 0,
          iron: food.iron || 0,        // mg
          calcium: food.calcium || 0,  // mg
          magnesium: food.magnesium || 0, // mg
          potassium: food.potassium || 0, // mg
          zinc: food.zinc || 0,        // mg
          vitaminA: food.vitaminA || 0, // mcg
          vitaminC: food.vitaminC || 0, // mg
          vitaminD: food.vitaminD || 0, // mcg
          vitaminE: food.vitaminE || 0, // mg
          vitaminB12: food.vitaminB12 || 0, // mcg
          omega3: food.omega3 || 0,    // g
          category: food.category || 'other',
          isCustom: true,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ customFoods: [...state.customFoods, newFood] }))
      },
      
      updateCustomFood: (foodId, updates) => {
        set((state) => ({
          customFoods: state.customFoods.map(f => f.id === foodId ? { ...f, ...updates } : f)
        }))
      },
      
      deleteCustomFood: (foodId) => {
        set((state) => ({
          customFoods: state.customFoods.filter(f => f.id !== foodId)
        }))
      },
      
      addMeal: (meal) => {
        const foods = meal.foods || []
        const newMeal = {
          id: Date.now(),
          type: meal.type,
          foods: foods,
          date: meal.date || new Date().toISOString(),
          skipped: meal.skipped || false,
          // Macros
          totalCalories: foods.reduce((sum, f) => sum + (f.calories || 0), 0),
          totalProtein: foods.reduce((sum, f) => sum + (f.protein || 0), 0),
          totalCarbs: foods.reduce((sum, f) => sum + (f.carbs || 0), 0),
          totalFat: foods.reduce((sum, f) => sum + (f.fat || 0), 0),
          // Micronutrients
          totalFiber: foods.reduce((sum, f) => sum + (f.fiber || 0), 0),
          totalIron: foods.reduce((sum, f) => sum + (f.iron || 0), 0),
          totalCalcium: foods.reduce((sum, f) => sum + (f.calcium || 0), 0),
          totalMagnesium: foods.reduce((sum, f) => sum + (f.magnesium || 0), 0),
          totalPotassium: foods.reduce((sum, f) => sum + (f.potassium || 0), 0),
          totalZinc: foods.reduce((sum, f) => sum + (f.zinc || 0), 0),
          totalVitaminA: foods.reduce((sum, f) => sum + (f.vitaminA || 0), 0),
          totalVitaminC: foods.reduce((sum, f) => sum + (f.vitaminC || 0), 0),
          totalVitaminD: foods.reduce((sum, f) => sum + (f.vitaminD || 0), 0),
          totalVitaminB12: foods.reduce((sum, f) => sum + (f.vitaminB12 || 0), 0),
        }
        set((state) => ({ meals: [...state.meals, newMeal] }))
      },
      
      updateMeal: (mealId, updates) => {
        set((state) => ({
          meals: state.meals.map(m =>
            m.id === mealId ? { ...m, ...updates } : m
          )
        }))
      },
      
      deleteMeal: (mealId) => {
        set((state) => ({
          meals: state.meals.filter(m => m.id !== mealId)
        }))
      },
      
      // Get weekly nutrition stats
      getWeeklyNutritionStats: () => {
        const { meals, bodyStats } = get()
        const weekStart = new Date()
        weekStart.setDate(weekStart.getDate() - 7)
        
        const weekMeals = meals.filter(m => new Date(m.date) >= weekStart && !m.skipped)
        
        const totals = {
          calories: 0, protein: 0, carbs: 0, fat: 0,
          fiber: 0, iron: 0, calcium: 0, magnesium: 0,
          potassium: 0, zinc: 0, vitaminA: 0, vitaminC: 0,
          vitaminD: 0, vitaminB12: 0,
        }
        
        weekMeals.forEach(meal => {
          totals.calories += meal.totalCalories || 0
          totals.protein += meal.totalProtein || 0
          totals.carbs += meal.totalCarbs || 0
          totals.fat += meal.totalFat || 0
          totals.fiber += meal.totalFiber || 0
          totals.iron += meal.totalIron || 0
          totals.calcium += meal.totalCalcium || 0
          totals.magnesium += meal.totalMagnesium || 0
          totals.potassium += meal.totalPotassium || 0
          totals.zinc += meal.totalZinc || 0
          totals.vitaminA += meal.totalVitaminA || 0
          totals.vitaminC += meal.totalVitaminC || 0
          totals.vitaminD += meal.totalVitaminD || 0
          totals.vitaminB12 += meal.totalVitaminB12 || 0
        })
        
        // Daily recommended values (per day)
        const dailyTargets = {
          calories: 2000,
          protein: 50,
          carbs: 300,
          fat: 65,
          fiber: 25,
          iron: bodyStats.gender === 'female' ? 18 : 8,
          calcium: 1000,
          magnesium: bodyStats.gender === 'female' ? 320 : 420,
          potassium: 2600,
          zinc: bodyStats.gender === 'female' ? 8 : 11,
          vitaminA: 900,
          vitaminC: 90,
          vitaminD: 20,
          vitaminB12: 2.4,
        }
        
        // Weekly targets (7 days)
        const weeklyTargets = {}
        Object.keys(dailyTargets).forEach(key => {
          weeklyTargets[key] = dailyTargets[key] * 7
        })
        
        // Calculate deficiencies
        const deficiencies = []
        Object.keys(totals).forEach(key => {
          const percent = (totals[key] / weeklyTargets[key]) * 100
          if (percent < 70) {
            deficiencies.push({
              nutrient: key,
              current: totals[key],
              target: weeklyTargets[key],
              percent: Math.round(percent),
              deficit: weeklyTargets[key] - totals[key],
            })
          }
        })
        
        return { totals, weeklyTargets, deficiencies, daysTracked: Math.min(7, new Set(weekMeals.map(m => new Date(m.date).toDateString())).size) }
      },
      
      // Achievements
      achievements: [
        { id: 'first_task', title: 'Первый шаг', description: 'Выполни первую задачу', icon: '🎯', unlocked: false, xpReward: 100 },
        { id: 'task_master', title: 'Мастер задач', description: 'Выполни 10 задач', icon: '📋', unlocked: false, xpReward: 200 },
        { id: 'task_legend', title: 'Легенда продуктивности', description: 'Выполни 100 задач', icon: '🏆', unlocked: false, xpReward: 1000 },
        { id: 'first_habit', title: 'Новая привычка', description: 'Выполни привычку первый раз', icon: '🌱', unlocked: false, xpReward: 100 },
        { id: 'week_streak', title: 'Неделя силы', description: 'Держи привычку 7 дней подряд', icon: '🔥', unlocked: false, xpReward: 300 },
        { id: 'month_streak', title: 'Месяц дисциплины', description: 'Держи привычку 30 дней подряд', icon: '💪', unlocked: false, xpReward: 1000 },
        { id: 'budget_master', title: 'Финансовый гуру', description: 'Настрой свой бюджет', icon: '💰', unlocked: false, xpReward: 150 },
        { id: 'healthy_eater', title: 'Здоровое питание', description: 'Записывай питание 7 дней подряд', icon: '🥗', unlocked: false, xpReward: 300 },
        { id: 'level_5', title: 'Ученик', description: 'Достигни 5 уровня', icon: '⭐', unlocked: false, xpReward: 200 },
        { id: 'level_10', title: 'Воин', description: 'Достигни 10 уровня', icon: '⚔️', unlocked: false, xpReward: 500 },
        { id: 'level_25', title: 'Герой', description: 'Достигни 25 уровня', icon: '🦸', unlocked: false, xpReward: 1500 },
        { id: 'level_50', title: 'Легенда', description: 'Достигни 50 уровня', icon: '👑', unlocked: false, xpReward: 5000 },
      ],
      
      unlockAchievement: (achievementId) => {
        const { achievements, addXp } = get()
        const achievement = achievements.find(a => a.id === achievementId)
        if (!achievement || achievement.unlocked) return false
        
        addXp(achievement.xpReward)
        
        set((state) => ({
          achievements: state.achievements.map(a =>
            a.id === achievementId ? { ...a, unlocked: true, unlockedAt: new Date().toISOString() } : a
          )
        }))
        
        return true
      },
      
      checkAchievements: () => {
        const { character, tasks, habits, unlockAchievement, achievements, income } = get()
        
        // Task achievements
        const completedTasks = tasks.filter(t => t.completed).length
        if (completedTasks >= 1 && !achievements.find(a => a.id === 'first_task')?.unlocked) {
          unlockAchievement('first_task')
        }
        if (completedTasks >= 10 && !achievements.find(a => a.id === 'task_master')?.unlocked) {
          unlockAchievement('task_master')
        }
        if (completedTasks >= 100 && !achievements.find(a => a.id === 'task_legend')?.unlocked) {
          unlockAchievement('task_legend')
        }
        
        // Habit achievements
        if (character.totalHabitsCompleted >= 1 && !achievements.find(a => a.id === 'first_habit')?.unlocked) {
          unlockAchievement('first_habit')
        }
        
        const maxStreak = Math.max(...habits.map(h => h.streak), 0)
        if (maxStreak >= 7 && !achievements.find(a => a.id === 'week_streak')?.unlocked) {
          unlockAchievement('week_streak')
        }
        if (maxStreak >= 30 && !achievements.find(a => a.id === 'month_streak')?.unlocked) {
          unlockAchievement('month_streak')
        }
        
        // Budget achievement
        if (income > 0 && !achievements.find(a => a.id === 'budget_master')?.unlocked) {
          unlockAchievement('budget_master')
        }
        
        // Level achievements
        if (character.level >= 5 && !achievements.find(a => a.id === 'level_5')?.unlocked) {
          unlockAchievement('level_5')
        }
        if (character.level >= 10 && !achievements.find(a => a.id === 'level_10')?.unlocked) {
          unlockAchievement('level_10')
        }
        if (character.level >= 25 && !achievements.find(a => a.id === 'level_25')?.unlocked) {
          unlockAchievement('level_25')
        }
        if (character.level >= 50 && !achievements.find(a => a.id === 'level_50')?.unlocked) {
          unlockAchievement('level_50')
        }
      },
      
      // Utility functions
      getXpProgress: () => {
        const { character } = get()
        const currentLevelXp = calculateXpForLevel(character.level)
        const nextLevelXp = calculateXpForNextLevel(character.level)
        const progress = ((character.xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100
        return {
          current: character.xp - currentLevelXp,
          needed: nextLevelXp - currentLevelXp,
          percentage: Math.min(100, Math.max(0, progress)),
        }
      },
    }),
    {
      name: 'life-rpg-storage',
    }
  )
)

export default useStore
