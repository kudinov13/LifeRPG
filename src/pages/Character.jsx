import { useState } from 'react'
import { 
  Trophy,
  Star,
  Zap,
  Heart,
  Brain,
  Target,
  Flame,
  Shield,
  Swords,
  Crown,
  Medal,
  Edit3,
  Check
} from 'lucide-react'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts'
import useStore from '../store/useStore'

const AVATARS = ['🧙‍♂️', '🦸‍♂️', '🧝‍♂️', '🧛‍♂️', '🥷', '👨‍🚀', '🧑‍💻', '👩‍🔬', '🦹‍♀️', '🧝‍♀️', '🧙‍♀️', '👸']

const LEVEL_TITLES = {
  1: 'Новичок',
  5: 'Ученик',
  10: 'Воин',
  15: 'Ветеран',
  20: 'Мастер',
  25: 'Герой',
  30: 'Чемпион',
  40: 'Легенда',
  50: 'Бог',
}

const getTitle = (level) => {
  const titles = Object.entries(LEVEL_TITLES).reverse()
  for (const [lvl, title] of titles) {
    if (level >= parseInt(lvl)) return title
  }
  return 'Новичок'
}

function Character() {
  const { 
    character, 
    updateCharacter, 
    getXpProgress, 
    achievements,
    tasks,
    habits,
    habitLogs
  } = useStore()
  
  const [isEditingName, setIsEditingName] = useState(false)
  const [newName, setNewName] = useState(character.name)
  const [showAvatarPicker, setShowAvatarPicker] = useState(false)

  const xpProgress = getXpProgress()
  const title = getTitle(character.level)

  // Calculate stats for radar chart
  const completedTasks = tasks.filter(t => t.completed).length
  const totalTasks = tasks.length
  const maxStreak = Math.max(...habits.map(h => h.streak), 0)
  const totalHabitCompletions = habitLogs.length

  const radarData = [
    { stat: 'Здоровье', value: character.health, fullMark: 100 },
    { stat: 'Энергия', value: character.energy, fullMark: 100 },
    { stat: 'Фокус', value: character.focus, fullMark: 100 },
    { stat: 'Дисциплина', value: character.discipline, fullMark: 100 },
    { stat: 'Продуктивность', value: Math.min(100, completedTasks * 5), fullMark: 100 },
    { stat: 'Постоянство', value: Math.min(100, maxStreak * 10), fullMark: 100 },
  ]

  // Stats breakdown
  const stats = [
    { 
      name: 'Здоровье', 
      value: character.health, 
      icon: Heart, 
      color: 'text-red-400',
      bgColor: 'bg-red-500',
      description: 'Отражает ваше физическое состояние'
    },
    { 
      name: 'Энергия', 
      value: character.energy, 
      icon: Zap, 
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500',
      description: 'Растет с выполнением привычек'
    },
    { 
      name: 'Фокус', 
      value: character.focus, 
      icon: Target, 
      color: 'text-blue-400',
      bgColor: 'bg-blue-500',
      description: 'Способность концентрироваться'
    },
    { 
      name: 'Дисциплина', 
      value: character.discipline, 
      icon: Shield, 
      color: 'text-purple-400',
      bgColor: 'bg-purple-500',
      description: 'Растет с выполнением задач'
    },
  ]

  // Achievements
  const unlockedAchievements = achievements.filter(a => a.unlocked)
  const lockedAchievements = achievements.filter(a => !a.unlocked)

  const handleSaveName = () => {
    if (newName.trim()) {
      updateCharacter({ name: newName.trim() })
    }
    setIsEditingName(false)
  }

  const handleSelectAvatar = (avatar) => {
    updateCharacter({ avatar })
    setShowAvatarPicker(false)
  }

  // Calculate total XP earned
  const totalXpEarned = character.xp + unlockedAchievements.reduce((sum, a) => sum + a.xpReward, 0)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Твой персонаж 🎮</h1>
          <p className="text-gray-400">
            Прокачивай своего героя, выполняя задачи и формируя привычки!
          </p>
        </div>
      </div>

      {/* Character Card */}
      <div className="card-rpg relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-transparent to-blue-600/10" />
        
        <div className="relative flex items-start gap-8">
          {/* Avatar */}
          <div className="relative">
            <button
              onClick={() => setShowAvatarPicker(true)}
              className="w-32 h-32 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center text-6xl shadow-rpg hover:scale-105 transition-transform"
            >
              {character.avatar}
            </button>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center font-bold text-black shadow-lg">
              {character.level}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="input-rpg !py-1 !px-3 text-2xl font-bold"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  />
                  <button onClick={handleSaveName} className="p-2 bg-green-600 rounded-lg">
                    <Check className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="text-3xl font-bold text-white">{character.name}</h2>
                  <button 
                    onClick={() => setIsEditingName(true)}
                    className="p-2 text-gray-500 hover:text-purple-400"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
            
            <div className="flex items-center gap-4 mb-4">
              <span className="px-3 py-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full text-sm font-semibold">
                {title}
              </span>
              <span className="text-gray-400">Уровень {character.level}</span>
              {maxStreak > 0 && (
                <span className="flex items-center gap-1 text-orange-400">
                  <Flame className="w-4 h-4" />
                  {maxStreak} дней подряд
                </span>
              )}
            </div>

            {/* XP Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Опыт</span>
                <span className="text-yellow-400">{xpProgress.current} / {xpProgress.needed} XP</span>
              </div>
              <div className="h-4 bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full xp-bar transition-all duration-500"
                  style={{ width: `${xpProgress.percentage}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                До следующего уровня: {xpProgress.needed - xpProgress.current} XP
              </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-4 gap-4">
              {stats.map((stat) => (
                <div key={stat.name} className="bg-gray-800/50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                    <span className="text-sm text-gray-400">{stat.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${stat.bgColor}`}
                        style={{ width: `${stat.value}%` }}
                      />
                    </div>
                    <span className={`text-sm font-bold ${stat.color}`}>{stat.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stats & Progress */}
      <div className="grid grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div className="card-rpg">
          <h2 className="text-xl font-bold text-white mb-4">Характеристики персонажа</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#374151" />
                <PolarAngleAxis dataKey="stat" stroke="#9ca3af" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Radar
                  name="Статы"
                  dataKey="value"
                  stroke="#8b5cf6"
                  fill="#8b5cf6"
                  fillOpacity={0.4}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Progress Stats */}
        <div className="card-rpg">
          <h2 className="text-xl font-bold text-white mb-4">Статистика прогресса</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 bg-gray-800/50 rounded-xl">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Swords className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold text-white">{character.totalTasksCompleted}</div>
                <div className="text-gray-400">Квестов выполнено</div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-800/50 rounded-xl">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Target className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold text-white">{character.totalHabitsCompleted}</div>
                <div className="text-gray-400">Привычек выполнено</div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-800/50 rounded-xl">
              <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                <Star className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold text-white">{character.xp}</div>
                <div className="text-gray-400">Всего опыта получено</div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-gray-800/50 rounded-xl">
              <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                <Flame className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold text-white">{maxStreak}</div>
                <div className="text-gray-400">Лучшая серия (дней)</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="card-rpg">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-400" />
            <h2 className="text-xl font-bold text-white">Достижения</h2>
          </div>
          <span className="text-gray-400">
            {unlockedAchievements.length} / {achievements.length} открыто
          </span>
        </div>

        {/* Unlocked */}
        {unlockedAchievements.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-green-400 mb-3 flex items-center gap-2">
              <Medal className="w-4 h-4" />
              Разблокированные
            </h3>
            <div className="grid grid-cols-4 gap-4">
              {unlockedAchievements.map((achievement) => (
                <div 
                  key={achievement.id}
                  className="achievement unlocked p-4"
                >
                  <div className="text-3xl mb-2">{achievement.icon}</div>
                  <h4 className="font-bold text-white text-sm">{achievement.title}</h4>
                  <p className="text-xs text-gray-400 mt-1">{achievement.description}</p>
                  <div className="mt-2 text-xs text-yellow-400">+{achievement.xpReward} XP</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Locked */}
        {lockedAchievements.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-500 mb-3 flex items-center gap-2">
              🔒 Заблокированные
            </h3>
            <div className="grid grid-cols-4 gap-4">
              {lockedAchievements.map((achievement) => (
                <div 
                  key={achievement.id}
                  className="achievement locked p-4"
                >
                  <div className="text-3xl mb-2 grayscale">{achievement.icon}</div>
                  <h4 className="font-bold text-gray-500 text-sm">{achievement.title}</h4>
                  <p className="text-xs text-gray-600 mt-1">{achievement.description}</p>
                  <div className="mt-2 text-xs text-gray-600">+{achievement.xpReward} XP</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Level Progression */}
      <div className="card-rpg">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Crown className="w-5 h-5 text-yellow-400" />
          Путь героя
        </h2>
        <div className="flex items-center gap-2 overflow-x-auto pb-4">
          {Object.entries(LEVEL_TITLES).map(([level, title], index) => {
            const isUnlocked = character.level >= parseInt(level)
            const isCurrent = character.level >= parseInt(level) && 
              (index === Object.keys(LEVEL_TITLES).length - 1 || 
               character.level < parseInt(Object.keys(LEVEL_TITLES)[index + 1]))
            
            return (
              <div 
                key={level}
                className={`flex-shrink-0 w-28 p-3 rounded-xl text-center transition-all ${
                  isCurrent 
                    ? 'bg-gradient-to-br from-purple-600 to-blue-600 scale-110 shadow-rpg'
                    : isUnlocked
                    ? 'bg-gray-800 border border-purple-500/30'
                    : 'bg-gray-900 opacity-50'
                }`}
              >
                <div className={`text-2xl mb-1 ${!isUnlocked && 'grayscale'}`}>
                  {level === '1' && '🌱'}
                  {level === '5' && '⭐'}
                  {level === '10' && '⚔️'}
                  {level === '15' && '🛡️'}
                  {level === '20' && '🏅'}
                  {level === '25' && '🦸'}
                  {level === '30' && '🏆'}
                  {level === '40' && '🌟'}
                  {level === '50' && '👑'}
                </div>
                <div className={`font-bold text-sm ${isUnlocked ? 'text-white' : 'text-gray-600'}`}>
                  {title}
                </div>
                <div className={`text-xs ${isUnlocked ? 'text-gray-400' : 'text-gray-700'}`}>
                  Ур. {level}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Avatar Picker Modal */}
      {showAvatarPicker && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="card-rpg w-full max-w-md">
            <h2 className="text-2xl font-bold text-white mb-6">Выбери аватар</h2>
            <div className="grid grid-cols-4 gap-4">
              {AVATARS.map((avatar) => (
                <button
                  key={avatar}
                  onClick={() => handleSelectAvatar(avatar)}
                  className={`w-16 h-16 text-4xl rounded-xl flex items-center justify-center transition-all hover:scale-110 ${
                    character.avatar === avatar 
                      ? 'bg-gradient-to-br from-purple-600 to-blue-600 shadow-rpg'
                      : 'bg-gray-800 hover:bg-gray-700'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>
            <button 
              onClick={() => setShowAvatarPicker(false)}
              className="w-full mt-6 px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Character
