import { useState } from 'react'
import { 
  Plus, 
  CheckCircle, 
  Circle, 
  Trash2, 
  Filter,
  Calendar,
  Sparkles,
  Trophy
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import useStore from '../store/useStore'

const PRIORITY_COLORS = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#10b981',
}

const CATEGORY_ICONS = {
  general: '📋',
  work: '💼',
  personal: '👤',
  health: '❤️',
  learning: '📚',
  finance: '💰',
}

function Tasks() {
  const { tasks, addTask, completeTask, deleteTask, checkAchievements } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('all')
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    category: 'general',
    deadline: '',
  })
  const [notification, setNotification] = useState(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!newTask.title.trim()) return
    
    addTask(newTask)
    setNewTask({
      title: '',
      description: '',
      priority: 'medium',
      category: 'general',
      deadline: '',
    })
    setShowForm(false)
  }

  const handleComplete = (taskId) => {
    const result = completeTask(taskId)
    if (result) {
      setNotification({
        type: 'xp',
        message: `+${result.xpGained} XP!`,
        levelUp: result.leveledUp,
      })
      setTimeout(() => setNotification(null), 2000)
      checkAchievements()
    }
  }

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true
    if (filter === 'active') return !task.completed
    if (filter === 'completed') return task.completed
    return task.priority === filter
  })

  // Stats for charts
  const completedCount = tasks.filter(t => t.completed).length
  const pendingCount = tasks.filter(t => !t.completed).length
  
  const priorityStats = [
    { name: 'Высокий', value: tasks.filter(t => t.priority === 'high' && !t.completed).length, fill: '#ef4444' },
    { name: 'Средний', value: tasks.filter(t => t.priority === 'medium' && !t.completed).length, fill: '#f59e0b' },
    { name: 'Низкий', value: tasks.filter(t => t.priority === 'low' && !t.completed).length, fill: '#10b981' },
  ]

  const categoryStats = Object.keys(CATEGORY_ICONS).map(cat => ({
    name: cat,
    completed: tasks.filter(t => t.category === cat && t.completed).length,
    pending: tasks.filter(t => t.category === cat && !t.completed).length,
  })).filter(c => c.completed > 0 || c.pending > 0)

  return (
    <div className="space-y-8">
      {/* Notification */}
      {notification && (
        <div className="fixed top-8 right-8 z-50 animate-bounce">
          <div className={`px-6 py-4 rounded-xl shadow-lg ${
            notification.levelUp 
              ? 'bg-gradient-to-r from-yellow-500 to-orange-500 shadow-rpg-gold'
              : 'bg-gradient-to-r from-purple-500 to-blue-500 shadow-rpg'
          }`}>
            <div className="flex items-center gap-3">
              {notification.levelUp ? (
                <Trophy className="w-6 h-6 text-white" />
              ) : (
                <Sparkles className="w-6 h-6 text-white" />
              )}
              <span className="font-bold text-white text-lg">
                {notification.levelUp ? 'LEVEL UP! ' : ''}{notification.message}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Квесты и Задачи 📜</h1>
          <p className="text-gray-400">
            Выполнено {completedCount} из {completedCount + pendingCount} задач
          </p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="btn-rpg flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Новый квест
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl font-bold text-purple-400">{tasks.length}</div>
          <div className="text-gray-400 text-sm">Всего</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl font-bold text-yellow-400">{pendingCount}</div>
          <div className="text-gray-400 text-sm">В процессе</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl font-bold text-green-400">{completedCount}</div>
          <div className="text-gray-400 text-sm">Выполнено</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl font-bold text-blue-400">
            {tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0}%
          </div>
          <div className="text-gray-400 text-sm">Прогресс</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        {/* Priority Distribution */}
        <div className="card-rpg">
          <h3 className="text-lg font-bold text-white mb-4">По приоритету</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {priorityStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f2937', 
                    border: '1px solid #8b5cf6',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            {priorityStats.map((stat) => (
              <div key={stat.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stat.fill }} />
                <span className="text-sm text-gray-400">{stat.name}: {stat.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Stats */}
        <div className="card-rpg">
          <h3 className="text-lg font-bold text-white mb-4">По категориям</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStats} layout="vertical">
                <XAxis type="number" stroke="#6b7280" />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  stroke="#6b7280"
                  tickFormatter={(value) => CATEGORY_ICONS[value] || value}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f2937', 
                    border: '1px solid #8b5cf6',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="completed" fill="#10b981" name="Выполнено" stackId="a" />
                <Bar dataKey="pending" fill="#8b5cf6" name="В процессе" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <Filter className="w-5 h-5 text-gray-400" />
        {['all', 'active', 'completed', 'high', 'medium', 'low'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === f 
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {f === 'all' && 'Все'}
            {f === 'active' && 'Активные'}
            {f === 'completed' && 'Выполненные'}
            {f === 'high' && '🔴 Высокий'}
            {f === 'medium' && '🟡 Средний'}
            {f === 'low' && '🟢 Низкий'}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="card-rpg text-center py-12">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-bold text-white mb-2">Нет задач</h3>
            <p className="text-gray-400">Создайте новый квест, чтобы начать!</p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div 
              key={task.id}
              className={`card-rpg !p-4 flex items-center gap-4 transition-all ${
                task.completed ? 'opacity-60' : ''
              }`}
            >
              <button
                onClick={() => !task.completed && handleComplete(task.id)}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                  task.completed 
                    ? 'bg-green-500 text-white'
                    : 'border-2 border-gray-600 hover:border-purple-500 hover:bg-purple-500/20'
                }`}
              >
                {task.completed ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-400" />
                )}
              </button>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{CATEGORY_ICONS[task.category]}</span>
                  <h3 className={`font-semibold ${task.completed ? 'line-through text-gray-500' : 'text-white'}`}>
                    {task.title}
                  </h3>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    task.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                    task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {task.priority === 'high' ? 'Высокий' : task.priority === 'medium' ? 'Средний' : 'Низкий'}
                  </span>
                </div>
                {task.description && (
                  <p className="text-gray-400 text-sm mt-1">{task.description}</p>
                )}
                {task.deadline && (
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(task.deadline).toLocaleDateString('ru-RU')}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-purple-400 font-semibold">+{task.xpReward} XP</span>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Task Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="card-rpg w-full max-w-lg">
            <h2 className="text-2xl font-bold text-white mb-6">Новый квест ⚔️</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Название квеста</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="input-rpg"
                  placeholder="Что нужно сделать?"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Описание</label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="input-rpg h-24 resize-none"
                  placeholder="Детали задачи..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Приоритет</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="input-rpg"
                  >
                    <option value="low">🟢 Низкий (+15 XP)</option>
                    <option value="medium">🟡 Средний (+30 XP)</option>
                    <option value="high">🔴 Высокий (+50 XP)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-400 text-sm mb-2">Категория</label>
                  <select
                    value={newTask.category}
                    onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                    className="input-rpg"
                  >
                    <option value="general">📋 Общее</option>
                    <option value="work">💼 Работа</option>
                    <option value="personal">👤 Личное</option>
                    <option value="health">❤️ Здоровье</option>
                    <option value="learning">📚 Обучение</option>
                    <option value="finance">💰 Финансы</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Дедлайн (опционально)</label>
                <input
                  type="date"
                  value={newTask.deadline}
                  onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                  className="input-rpg"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn-rpg flex-1">
                  Создать квест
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

export default Tasks
