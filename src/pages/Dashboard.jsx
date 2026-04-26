import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  CheckSquare, 
  Repeat, 
  Wallet, 
  Utensils, 
  TrendingUp,
  Trophy,
  Flame,
  Target
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import useStore from '../store/useStore'

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899']

function Dashboard() {
  const { 
    character, 
    tasks, 
    habits, 
    expenses, 
    income,
    achievements,
    checkAchievements,
    isHabitCompletedToday
  } = useStore()

  useEffect(() => {
    checkAchievements()
  }, [tasks, habits, character])

  // Stats calculations
  const completedTasks = tasks.filter(t => t.completed).length
  const pendingTasks = tasks.filter(t => !t.completed).length
  const todayHabits = habits.filter(h => isHabitCompletedToday(h.id)).length
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0)
  const unlockedAchievements = achievements.filter(a => a.unlocked).length

  // Task completion data for chart (last 7 days)
  const getLast7DaysData = () => {
    const data = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toDateString()
      
      const completed = tasks.filter(t => 
        t.completed && new Date(t.completedAt).toDateString() === dateStr
      ).length
      
      data.push({
        day: date.toLocaleDateString('ru-RU', { weekday: 'short' }),
        completed,
      })
    }
    return data
  }

  // Expense categories for pie chart
  const getExpensesByCategory = () => {
    const categories = {}
    expenses.forEach(e => {
      categories[e.category] = (categories[e.category] || 0) + e.amount
    })
    return Object.entries(categories).map(([name, value]) => ({ name, value }))
  }

  const taskChartData = getLast7DaysData()
  const expenseChartData = getExpensesByCategory()

  const categoryLabels = {
    transport: 'Транспорт',
    food: 'Еда',
    entertainment: 'Развлечения',
    savings: 'Сбережения',
    other: 'Другое',
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Добро пожаловать, {character.name}! 👋
          </h1>
          <p className="text-gray-400">
            Уровень {character.level} • {character.xp} XP • Продолжай прокачивать свою жизнь!
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-orange-500/20 px-4 py-2 rounded-lg border border-orange-500/30">
            <Flame className="w-5 h-5 text-orange-400" />
            <span className="font-bold text-orange-400">{Math.max(...habits.map(h => h.streak), 0)}</span>
            <span className="text-gray-400 text-sm">дней подряд</span>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-6">
        <Link to="/tasks" className="card-rpg hover:scale-105 transition-transform cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
              <CheckSquare className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Задачи</p>
              <p className="text-2xl font-bold text-white">{completedTasks}/{completedTasks + pendingTasks}</p>
              <p className="text-green-400 text-xs">выполнено</p>
            </div>
          </div>
        </Link>

        <Link to="/habits" className="card-rpg hover:scale-105 transition-transform cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Repeat className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Привычки сегодня</p>
              <p className="text-2xl font-bold text-white">{todayHabits}/{habits.length}</p>
              <p className="text-blue-400 text-xs">выполнено</p>
            </div>
          </div>
        </Link>

        <Link to="/finance" className="card-rpg hover:scale-105 transition-transform cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
              <Wallet className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Баланс</p>
              <p className="text-2xl font-bold text-white">{(income - totalExpenses).toLocaleString()}₽</p>
              <p className="text-green-400 text-xs">осталось</p>
            </div>
          </div>
        </Link>

        <Link to="/character" className="card-rpg hover:scale-105 transition-transform cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
              <Trophy className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Достижения</p>
              <p className="text-2xl font-bold text-white">{unlockedAchievements}/{achievements.length}</p>
              <p className="text-yellow-400 text-xs">открыто</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-6">
        {/* Task Completion Chart */}
        <div className="card-rpg">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            <h2 className="text-xl font-bold text-white">Выполнение задач</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={taskChartData}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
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
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#8b5cf6" 
                  fillOpacity={1} 
                  fill="url(#colorCompleted)" 
                  name="Выполнено"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Pie Chart */}
        <div className="card-rpg">
          <div className="flex items-center gap-2 mb-6">
            <Wallet className="w-5 h-5 text-green-400" />
            <h2 className="text-xl font-bold text-white">Расходы по категориям</h2>
          </div>
          <div className="h-64 flex items-center">
            {expenseChartData.length > 0 ? (
              <>
                <ResponsiveContainer width="60%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {expenseChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1f2937', 
                        border: '1px solid #8b5cf6',
                        borderRadius: '8px',
                      }}
                      formatter={(value) => `${value.toLocaleString()}₽`}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {expenseChartData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-gray-400 text-sm">
                        {categoryLabels[entry.name] || entry.name}
                      </span>
                      <span className="text-white font-semibold ml-auto">
                        {entry.value.toLocaleString()}₽
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="w-full text-center text-gray-500">
                <Wallet className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Нет данных о расходах</p>
                <Link to="/finance" className="text-purple-400 text-sm hover:underline">
                  Добавить расход →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-2 gap-6">
        {/* Recent Tasks */}
        <div className="card-rpg">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-400" />
              <h2 className="text-xl font-bold text-white">Активные задачи</h2>
            </div>
            <Link to="/tasks" className="text-purple-400 text-sm hover:underline">
              Все задачи →
            </Link>
          </div>
          <div className="space-y-3">
            {tasks.filter(t => !t.completed).slice(0, 5).map(task => (
              <div key={task.id} className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${
                  task.priority === 'high' ? 'bg-red-500' :
                  task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
                <span className="text-gray-300 flex-1 truncate">{task.title}</span>
                <span className="text-xs text-purple-400">+{task.xpReward} XP</span>
              </div>
            ))}
            {tasks.filter(t => !t.completed).length === 0 && (
              <div className="text-center text-gray-500 py-8">
                <CheckSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Все задачи выполнены! 🎉</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Achievements */}
        <div className="card-rpg">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              <h2 className="text-xl font-bold text-white">Достижения</h2>
            </div>
            <Link to="/character" className="text-purple-400 text-sm hover:underline">
              Все достижения →
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {achievements.slice(0, 6).map(achievement => (
              <div 
                key={achievement.id}
                className={`p-3 rounded-lg text-center transition-all ${
                  achievement.unlocked 
                    ? 'bg-gradient-to-br from-yellow-900/30 to-orange-900/30 border border-yellow-500/30'
                    : 'bg-gray-800/50 opacity-50'
                }`}
              >
                <div className="text-2xl mb-1">{achievement.icon}</div>
                <div className="text-xs text-gray-400 truncate">{achievement.title}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
