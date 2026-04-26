import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  CheckSquare, 
  Repeat, 
  Wallet, 
  Utensils, 
  User,
  Sparkles,
  Zap,
  LogOut,
  Calendar
} from 'lucide-react'
import useStore from '../store/useStore'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Главная' },
  { path: '/tasks', icon: CheckSquare, label: 'Задачи' },
  { path: '/habits', icon: Repeat, label: 'Привычки' },
  { path: '/activity-plan', icon: Calendar, label: 'План занятий' },
  { path: '/skills', icon: Zap, label: 'Навыки' },
  { path: '/finance', icon: Wallet, label: 'Финансы' },
  { path: '/nutrition', icon: Utensils, label: 'Питание' },
  { path: '/character', icon: User, label: 'Персонаж' },
]

function Layout({ children }) {
  const { character, getXpProgress } = useStore()
  const { user, logout } = useAuth()
  const xpProgress = getXpProgress()

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-72 bg-gradient-to-b from-gray-900 to-gray-950 border-r border-purple-500/20 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-purple-500/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center shadow-rpg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-pixel text-sm text-purple-400">LIFE</h1>
              <h1 className="font-pixel text-lg text-white">RPG</h1>
            </div>
          </div>
        </div>

        {/* Character Mini Card */}
        <div className="p-4 border-b border-purple-500/20">
          <div className="card-rpg !p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="text-4xl">{character.avatar}</div>
              <div>
                <h3 className="font-semibold text-white">{character.name}</h3>
                <p className="text-sm text-purple-400">Уровень {character.level}</p>
              </div>
            </div>
            {/* XP Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-gray-400">
                <span>XP</span>
                <span>{xpProgress.current} / {xpProgress.needed}</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill xp-bar"
                  style={{ width: `${xpProgress.percentage}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-r from-purple-600/30 to-blue-600/30 text-white border border-purple-500/30 shadow-rpg'
                        : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Stats Quick View */}
        <div className="p-4 border-t border-purple-500/20">
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="bg-gray-800/50 rounded-lg p-2">
              <div className="text-lg font-bold text-red-400">❤️ {character.health}</div>
              <div className="text-xs text-gray-500">Здоровье</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-2">
              <div className="text-lg font-bold text-yellow-400">⚡ {character.energy}</div>
              <div className="text-xs text-gray-500">Энергия</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-2">
              <div className="text-lg font-bold text-blue-400">🎯 {character.focus}</div>
              <div className="text-xs text-gray-500">Фокус</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-2">
              <div className="text-lg font-bold text-purple-400">💪 {character.discipline}</div>
              <div className="text-xs text-gray-500">Дисциплина</div>
            </div>
          </div>
        </div>
        
        {/* User & Logout */}
        <div className="p-4 border-t border-purple-500/20">
          <div className="flex items-center justify-between">
            <div className="text-sm">
              <span className="text-gray-400">Привет, </span>
              <span className="text-purple-400 font-medium">{user?.name || 'Герой'}</span>
            </div>
            <button
              onClick={logout}
              className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
              title="Выйти"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}

export default Layout
