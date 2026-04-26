import { useState } from 'react'
import { 
  Plus, 
  Flame, 
  CheckCircle,
  Trash2,
  Trophy,
  Calendar,
  Sparkles,
  Link as LinkIcon
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import useStore from '../store/useStore'

const HABIT_ICONS = ['💪', '📚', '🧘', '🏃', '💧', '🍎', '😴', '✍️', '🎯', '💡', '🧠', '❤️']
const HABIT_CATEGORIES = {
  health: { label: 'Здоровье', color: 'text-red-400' },
  fitness: { label: 'Фитнес', color: 'text-orange-400' },
  learning: { label: 'Обучение', color: 'text-blue-400' },
  mindfulness: { label: 'Осознанность', color: 'text-purple-400' },
  productivity: { label: 'Продуктивность', color: 'text-green-400' },
  social: { label: 'Социальное', color: 'text-pink-400' },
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

function Habits() {
  const { 
    habits, 
    habitLogs,
    skills,
    addHabit, 
    completeHabit, 
    deleteHabit,
    isHabitCompletedToday,
    isHabitScheduledToday,
    addSkillXp,
    checkAchievements
  } = useStore()
  
  const [showForm, setShowForm] = useState(false)
  const [notification, setNotification] = useState(null)
  const [newHabit, setNewHabit] = useState({
    title: '',
    description: '',
    frequency: 'daily',
    scheduleDays: [0, 1, 2, 3, 4, 5, 6],
    category: 'health',
    icon: '💪',
    linkedSkillId: null,
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!newHabit.title.trim()) return
    
    addHabit(newHabit)
    setNewHabit({
      title: '',
      description: '',
      frequency: 'daily',
      scheduleDays: [0, 1, 2, 3, 4, 5, 6],
      category: 'health',
      icon: '💪',
      linkedSkillId: null,
    })
    setShowForm(false)
  }

  const handleComplete = (habitId) => {
    const habit = habits.find(h => h.id === habitId)
    if (!habit) return
    
    const result = completeHabit(habitId)
    if (result) {
      if (habit.linkedSkillId) {
        addSkillXp(habit.linkedSkillId, 10)
      }
      setNotification({
        xp: result.xpGained,
        streak: result.newStreak,
        levelUp: result.leveledUp,
      })
      setTimeout(() => setNotification(null), 2500)
      checkAchievements()
    }
  }

  const toggleScheduleDay = (dayId) => {
    const days = newHabit.scheduleDays.includes(dayId)
      ? newHabit.scheduleDays.filter(d => d !== dayId)
      : [...newHabit.scheduleDays, dayId]
    setNewHabit({ ...newHabit, scheduleDays: days, frequency: days.length === 7 ? 'daily' : 'custom' })
  }

  // Get habit completion history for chart (last 7 days)
  const getCompletionHistory = () => {
    const data = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toDateString()
      
      const completed = habitLogs.filter(log => 
        new Date(log.date).toDateString() === dateStr
      ).length
      
      data.push({
        day: date.toLocaleDateString('ru-RU', { weekday: 'short' }),
        completed,
        total: habits.length,
      })
    }
    return data
  }

  const chartData = getCompletionHistory()
  const todayCompleted = habits.filter(h => isHabitCompletedToday(h.id)).length
  const maxStreak = Math.max(...habits.map(h => h.streak), 0)
  const totalCompletions = habits.reduce((sum, h) => sum + h.totalCompletions, 0)

  // Generate calendar data for last 30 days
  const getCalendarData = () => {
    const data = []
    for (let i = 29; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toDateString()
      
      const completed = habitLogs.filter(log => 
        new Date(log.date).toDateString() === dateStr
      ).length
      
      const percentage = habits.length > 0 ? (completed / habits.length) * 100 : 0
      
      data.push({
        date,
        completed,
        percentage,
      })
    }
    return data
  }

  const calendarData = getCalendarData()

  return (
    <div className="space-y-8">
      {/* Notification */}
      {notification && (
        <div className="fixed top-8 right-8 z-50 animate-bounce">
          <div className={`px-6 py-4 rounded-xl shadow-lg ${
            notification.levelUp 
              ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
              : 'bg-gradient-to-r from-purple-500 to-blue-500'
          }`}>
            <div className="flex items-center gap-3">
              {notification.streak >= 7 ? (
                <Flame className="w-6 h-6 text-white" />
              ) : (
                <Sparkles className="w-6 h-6 text-white" />
              )}
              <div>
                <span className="font-bold text-white text-lg">+{notification.xp} XP!</span>
                {notification.streak > 1 && (
                  <span className="text-white/80 text-sm ml-2">🔥 {notification.streak} дней подряд!</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Ежедневные привычки 🔄</h1>
          <p className="text-gray-400">
            Формируй полезные привычки и получай награды за consistency!
          </p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="btn-rpg flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Новая привычка
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl font-bold text-purple-400">{habits.length}</div>
          <div className="text-gray-400 text-sm">Привычек</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl font-bold text-green-400">{todayCompleted}/{habits.length}</div>
          <div className="text-gray-400 text-sm">Сегодня</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl font-bold text-orange-400 flex items-center justify-center gap-1">
            <Flame className="w-6 h-6" />
            {maxStreak}
          </div>
          <div className="text-gray-400 text-sm">Макс. серия</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl font-bold text-blue-400">{totalCompletions}</div>
          <div className="text-gray-400 text-sm">Всего выполнено</div>
        </div>
      </div>

      {/* Progress Calendar */}
      <div className="card-rpg">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-purple-400" />
          <h2 className="text-xl font-bold text-white">Прогресс за 30 дней</h2>
        </div>
        <div className="flex gap-1 flex-wrap">
          {calendarData.map((day, index) => (
            <div
              key={index}
              className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium transition-all hover:scale-110 cursor-pointer ${
                day.percentage === 0 ? 'bg-gray-800 text-gray-600' :
                day.percentage < 50 ? 'bg-purple-900/50 text-purple-400' :
                day.percentage < 100 ? 'bg-purple-700/50 text-purple-300' :
                'bg-green-600 text-white'
              }`}
              title={`${day.date.toLocaleDateString('ru-RU')}: ${day.completed}/${habits.length} (${Math.round(day.percentage)}%)`}
            >
              {day.date.getDate()}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4 mt-4 text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-gray-800 rounded" />
            <span>0%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-purple-900/50 rounded" />
            <span>&lt;50%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-purple-700/50 rounded" />
            <span>50-99%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-600 rounded" />
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* Weekly Chart */}
      <div className="card-rpg">
        <h2 className="text-xl font-bold text-white mb-4">Активность за неделю</h2>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorHabits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="day" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1f2937', 
                  border: '1px solid #8b5cf6',
                  borderRadius: '8px',
                }}
                formatter={(value) => [`${value} привычек`, 'Выполнено']}
              />
              <Area 
                type="monotone" 
                dataKey="completed" 
                stroke="#8b5cf6" 
                fillOpacity={1} 
                fill="url(#colorHabits)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Habits List */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">Твои привычки</h2>
        
        {habits.length === 0 ? (
          <div className="card-rpg text-center py-12">
            <div className="text-6xl mb-4">🌱</div>
            <h3 className="text-xl font-bold text-white mb-2">Начни с малого!</h3>
            <p className="text-gray-400">Добавь свою первую привычку и начни строить лучшую версию себя.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {habits.map((habit) => {
              const isCompletedToday = isHabitCompletedToday(habit.id)
              const isScheduledToday = isHabitScheduledToday(habit.id)
              const linkedSkill = skills.find(s => s.id === habit.linkedSkillId)
              
              return (
                <div 
                  key={habit.id}
                  className={`card-rpg !p-5 transition-all ${
                    isCompletedToday ? 'border-green-500/30 bg-green-900/10' : 
                    !isScheduledToday ? 'opacity-50' : ''
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => !isCompletedToday && isScheduledToday && handleComplete(habit.id)}
                      disabled={isCompletedToday || !isScheduledToday}
                      className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all ${
                        isCompletedToday 
                          ? 'bg-green-500/20 cursor-default'
                          : !isScheduledToday
                          ? 'bg-gray-800 cursor-not-allowed'
                          : 'bg-gray-800 hover:bg-purple-600 hover:scale-110 cursor-pointer'
                      }`}
                    >
                      {isCompletedToday ? <CheckCircle className="w-6 h-6 text-green-400" /> : habit.icon}
                    </button>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className={`font-bold ${isCompletedToday ? 'text-green-400' : 'text-white'}`}>
                          {habit.title}
                        </h3>
                        <span className={`text-xs ${HABIT_CATEGORIES[habit.category]?.color || 'text-gray-400'}`}>
                          {HABIT_CATEGORIES[habit.category]?.label || habit.category}
                        </span>
                        {linkedSkill && (
                          <span className="text-xs px-1.5 py-0.5 bg-purple-600/30 text-purple-300 rounded flex items-center gap-1">
                            <LinkIcon className="w-3 h-3" /> {linkedSkill.icon}
                          </span>
                        )}
                      </div>
                      
                      {/* Schedule Days */}
                      {habit.frequency !== 'daily' && (
                        <div className="flex gap-1 mt-2">
                          {DAYS_OF_WEEK.map(day => (
                            <span 
                              key={day.id}
                              className={`w-6 h-6 rounded text-xs flex items-center justify-center ${
                                habit.scheduleDays?.includes(day.id)
                                  ? 'bg-purple-600/30 text-purple-300'
                                  : 'bg-gray-800 text-gray-600'
                              }`}
                            >
                              {day.short[0]}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      {/* Complete Button */}
                      {!isCompletedToday && isScheduledToday && (
                        <button
                          onClick={() => handleComplete(habit.id)}
                          className="mt-3 w-full py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                        >
                          <CheckCircle className="w-5 h-5" />
                          Выполнено сегодня!
                        </button>
                      )}
                      
                      {isCompletedToday && (
                        <div className="mt-3 w-full py-2 bg-green-500/20 text-green-400 rounded-lg font-medium flex items-center justify-center gap-2">
                          <CheckCircle className="w-5 h-5" />
                          Выполнено ✓
                        </div>
                      )}

                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-1">
                          <Flame className={`w-4 h-4 ${habit.streak > 0 ? 'text-orange-400' : 'text-gray-600'}`} />
                          <span className={`text-sm font-medium ${habit.streak > 0 ? 'text-orange-400' : 'text-gray-600'}`}>
                            {habit.streak} дней
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Trophy className="w-4 h-4 text-yellow-500" />
                          <span className="text-sm text-gray-400">{habit.longestStreak}</span>
                        </div>
                        <span className="text-xs text-purple-400">+{habit.xpReward} XP</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => deleteHabit(habit.id)}
                      className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Add Habit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="card-rpg w-full max-w-lg">
            <h2 className="text-2xl font-bold text-white mb-6">Новая привычка 🌟</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Выбери иконку</label>
                <div className="flex flex-wrap gap-2">
                  {HABIT_ICONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setNewHabit({ ...newHabit, icon })}
                      className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all ${
                        newHabit.icon === icon 
                          ? 'bg-purple-600 scale-110'
                          : 'bg-gray-800 hover:bg-gray-700'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Название привычки</label>
                <input
                  type="text"
                  value={newHabit.title}
                  onChange={(e) => setNewHabit({ ...newHabit, title: e.target.value })}
                  className="input-rpg"
                  placeholder="Например: Медитация 10 минут"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Описание (опционально)</label>
                <textarea
                  value={newHabit.description}
                  onChange={(e) => setNewHabit({ ...newHabit, description: e.target.value })}
                  className="input-rpg h-20 resize-none"
                  placeholder="Зачем тебе эта привычка?"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Категория</label>
                <select
                  value={newHabit.category}
                  onChange={(e) => setNewHabit({ ...newHabit, category: e.target.value })}
                  className="input-rpg"
                >
                  {Object.entries(HABIT_CATEGORIES).map(([key, { label }]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>

              {/* Schedule Days */}
              <div>
                <label className="block text-gray-400 text-sm mb-2">Дни выполнения</label>
                <div className="flex gap-2">
                  {DAYS_OF_WEEK.map((day) => (
                    <button
                      key={day.id}
                      type="button"
                      onClick={() => toggleScheduleDay(day.id)}
                      className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${
                        newHabit.scheduleDays.includes(day.id)
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                      }`}
                    >
                      {day.short}
                    </button>
                  ))}
                </div>
              </div>

              {/* Link to Skill */}
              {skills.length > 0 && (
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Связать с навыком (опционально)</label>
                  <select
                    value={newHabit.linkedSkillId || ''}
                    onChange={(e) => setNewHabit({ ...newHabit, linkedSkillId: e.target.value ? parseInt(e.target.value) : null })}
                    className="input-rpg"
                  >
                    <option value="">Не связывать</option>
                    {skills.map((skill) => (
                      <option key={skill.id} value={skill.id}>{skill.icon} {skill.title}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Link to Activity Plan */}
              <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                <p className="text-blue-300 text-sm mb-2">💡 Хочешь добавить детальный план занятий?</p>
                <Link 
                  to="/activity-plan" 
                  className="text-blue-400 hover:text-blue-300 text-sm underline"
                >
                  Перейти в План занятий →
                </Link>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn-rpg flex-1">
                  Создать привычку
                </button>
                <button 
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default Habits
