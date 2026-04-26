import { useState } from 'react'
import { 
  Plus, 
  Brain, 
  Zap, 
  Target,
  ChevronRight,
  Trash2,
  Link,
  Star,
  TrendingUp
} from 'lucide-react'
import useStore from '../store/useStore'

const SKILL_ICONS = ['⚡', '💪', '🎯', '📚', '🎨', '💻', '🗣️', '🧘', '🏃', '🎵', '✍️', '🔬']
const META_SKILL_ICONS = ['🧠', '❤️', '🌟', '🔥', '💎', '🎭', '🌈', '⚔️']

function Skills() {
  const { 
    metaSkills, 
    skills, 
    habits,
    addMetaSkill, 
    addSkill, 
    deleteMetaSkill, 
    deleteSkill,
    updateHabit
  } = useStore()

  const [showMetaForm, setShowMetaForm] = useState(false)
  const [showSkillForm, setShowSkillForm] = useState(false)
  const [selectedMetaSkill, setSelectedMetaSkill] = useState(null)
  const [newMetaSkill, setNewMetaSkill] = useState({ title: '', description: '', icon: '🧠', targetLevel: 10 })
  const [newSkill, setNewSkill] = useState({ title: '', description: '', icon: '⚡', metaSkillId: null, targetLevel: 10 })

  const handleAddMetaSkill = (e) => {
    e.preventDefault()
    if (!newMetaSkill.title.trim()) return
    addMetaSkill(newMetaSkill)
    setNewMetaSkill({ title: '', description: '', icon: '🧠', targetLevel: 10 })
    setShowMetaForm(false)
  }

  const handleAddSkill = (e) => {
    e.preventDefault()
    if (!newSkill.title.trim()) return
    addSkill({ ...newSkill, metaSkillId: selectedMetaSkill })
    setNewSkill({ title: '', description: '', icon: '⚡', metaSkillId: null, targetLevel: 10 })
    setShowSkillForm(false)
  }

  const getSkillsByMetaSkill = (metaSkillId) => {
    return skills.filter(s => s.metaSkillId === metaSkillId)
  }

  const getHabitsBySkill = (skillId) => {
    return habits.filter(h => h.linkedSkillId === skillId)
  }

  const getUnlinkedSkills = () => {
    return skills.filter(s => !s.metaSkillId)
  }

  const getLevelProgress = (xp, isMetaSkill = false) => {
    const divisor = isMetaSkill ? 100 : 50
    const currentLevel = Math.floor(Math.sqrt(xp / divisor)) + 1
    const currentLevelXp = Math.pow(currentLevel - 1, 2) * divisor
    const nextLevelXp = Math.pow(currentLevel, 2) * divisor
    const progress = ((xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100
    return { level: currentLevel, progress: Math.min(100, Math.max(0, progress)) }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Навыки и Мета-навыки 🧠</h1>
          <p className="text-gray-400">
            Мета-навыки → Навыки → Привычки: построй свою систему развития!
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowMetaForm(true)}
            className="px-4 py-2 bg-purple-600 rounded-lg hover:bg-purple-500 transition-colors flex items-center gap-2"
          >
            <Brain className="w-4 h-4" />
            Мета-навык
          </button>
          <button 
            onClick={() => {
              setSelectedMetaSkill(null)
              setShowSkillForm(true)
            }}
            className="btn-rpg flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Навык
          </button>
        </div>
      </div>

      {/* Hierarchy Explanation */}
      <div className="card-rpg !p-4">
        <div className="flex items-center justify-center gap-4 text-sm">
          <div className="flex items-center gap-2 px-4 py-2 bg-purple-600/20 rounded-lg border border-purple-500/30">
            <Brain className="w-5 h-5 text-purple-400" />
            <span className="text-purple-300">Мета-навыки</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500" />
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
            <Zap className="w-5 h-5 text-blue-400" />
            <span className="text-blue-300">Навыки</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500" />
          <div className="flex items-center gap-2 px-4 py-2 bg-green-600/20 rounded-lg border border-green-500/30">
            <Target className="w-5 h-5 text-green-400" />
            <span className="text-green-300">Привычки</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl font-bold text-purple-400">{metaSkills.length}</div>
          <div className="text-gray-400 text-sm">Мета-навыков</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl font-bold text-blue-400">{skills.length}</div>
          <div className="text-gray-400 text-sm">Навыков</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl font-bold text-green-400">
            {habits.filter(h => h.linkedSkillId).length}
          </div>
          <div className="text-gray-400 text-sm">Связанных привычек</div>
        </div>
        <div className="card-rpg !p-4 text-center">
          <div className="text-3xl font-bold text-yellow-400">
            {Math.max(...[...metaSkills, ...skills].map(s => s.level || 1), 1)}
          </div>
          <div className="text-gray-400 text-sm">Макс. уровень</div>
        </div>
      </div>

      {/* Meta-Skills with nested Skills */}
      <div className="space-y-6">
        {metaSkills.map((metaSkill) => {
          const childSkills = getSkillsByMetaSkill(metaSkill.id)
          const progress = getLevelProgress(metaSkill.xp, true)
          
          return (
            <div key={metaSkill.id} className="card-rpg">
              {/* Meta-Skill Header */}
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center text-3xl shadow-rpg">
                  {metaSkill.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-white">{metaSkill.title}</h2>
                    <span className="px-2 py-0.5 bg-purple-600/30 rounded text-purple-300 text-sm">
                      Мета-навык
                    </span>
                  </div>
                  {metaSkill.description && (
                    <p className="text-gray-400 text-sm mt-1">{metaSkill.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-yellow-400" />
                      <span className="text-yellow-400 font-semibold">Ур. {metaSkill.level}</span>
                    </div>
                    <div className="flex-1 max-w-xs">
                      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-500 to-purple-400 rounded-full"
                          style={{ width: `${progress.progress}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">{metaSkill.xp} XP</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedMetaSkill(metaSkill.id)
                      setShowSkillForm(true)
                    }}
                    className="p-2 bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600/30"
                    title="Добавить навык"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => deleteMetaSkill(metaSkill.id)}
                    className="p-2 text-gray-500 hover:text-red-400"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Child Skills */}
              {childSkills.length > 0 ? (
                <div className="ml-8 pl-4 border-l-2 border-purple-500/30 space-y-3">
                  {childSkills.map((skill) => {
                    const skillProgress = getLevelProgress(skill.xp)
                    const linkedHabits = getHabitsBySkill(skill.id)
                    
                    return (
                      <div key={skill.id} className="bg-gray-800/50 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-xl">
                            {skill.icon}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-white">{skill.title}</h3>
                              <span className="text-xs text-blue-400">Ур. {skill.level}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden max-w-32">
                                <div 
                                  className="h-full bg-blue-500 rounded-full"
                                  style={{ width: `${skillProgress.progress}%` }}
                                />
                              </div>
                              <span className="text-xs text-gray-500">{skill.xp} XP</span>
                            </div>
                          </div>
                          
                          {/* Linked habits count */}
                          {linkedHabits.length > 0 && (
                            <div className="flex items-center gap-1 px-2 py-1 bg-green-600/20 rounded text-green-400 text-xs">
                              <Link className="w-3 h-3" />
                              {linkedHabits.length} привычек
                            </div>
                          )}
                          
                          <button
                            onClick={() => deleteSkill(skill.id)}
                            className="p-1 text-gray-500 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        
                        {/* Linked Habits */}
                        {linkedHabits.length > 0 && (
                          <div className="mt-3 ml-12 flex flex-wrap gap-2">
                            {linkedHabits.map((habit) => (
                              <span 
                                key={habit.id}
                                className="px-2 py-1 bg-green-600/20 border border-green-500/30 rounded text-green-300 text-xs flex items-center gap-1"
                              >
                                {habit.icon} {habit.title}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="ml-8 pl-4 border-l-2 border-purple-500/30">
                  <p className="text-gray-500 text-sm py-4">
                    Нет навыков. Добавьте первый навык для этого мета-навыка.
                  </p>
                </div>
              )}
            </div>
          )
        })}

        {/* Unlinked Skills */}
        {getUnlinkedSkills().length > 0 && (
          <div className="card-rpg">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-400" />
              Независимые навыки
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {getUnlinkedSkills().map((skill) => {
                const skillProgress = getLevelProgress(skill.xp)
                const linkedHabits = getHabitsBySkill(skill.id)
                
                return (
                  <div key={skill.id} className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-2xl">
                        {skill.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-white">{skill.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-blue-400">Ур. {skill.level}</span>
                          <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-blue-500 rounded-full"
                              style={{ width: `${skillProgress.progress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteSkill(skill.id)}
                        className="p-1 text-gray-500 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {linkedHabits.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {linkedHabits.map((habit) => (
                          <span 
                            key={habit.id}
                            className="px-2 py-0.5 bg-green-600/20 rounded text-green-300 text-xs"
                          >
                            {habit.icon} {habit.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {metaSkills.length === 0 && skills.length === 0 && (
          <div className="card-rpg text-center py-12">
            <div className="text-6xl mb-4">🎯</div>
            <h3 className="text-xl font-bold text-white mb-2">Начни строить систему навыков!</h3>
            <p className="text-gray-400 mb-4">
              Создай мета-навыки (например, "Физическое здоровье"), затем навыки ("Сила"), 
              и привяжи к ним привычки ("Отжимания каждый день").
            </p>
            <button 
              onClick={() => setShowMetaForm(true)}
              className="btn-rpg"
            >
              Создать первый мета-навык
            </button>
          </div>
        )}
      </div>

      {/* Add Meta-Skill Modal */}
      {showMetaForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="card-rpg w-full max-w-lg">
            <h2 className="text-2xl font-bold text-white mb-6">Новый мета-навык 🧠</h2>
            <form onSubmit={handleAddMetaSkill} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Иконка</label>
                <div className="flex flex-wrap gap-2">
                  {META_SKILL_ICONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setNewMetaSkill({ ...newMetaSkill, icon })}
                      className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all ${
                        newMetaSkill.icon === icon 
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
                <label className="block text-gray-400 text-sm mb-2">Название</label>
                <input
                  type="text"
                  value={newMetaSkill.title}
                  onChange={(e) => setNewMetaSkill({ ...newMetaSkill, title: e.target.value })}
                  className="input-rpg"
                  placeholder="Например: Физическое здоровье"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Описание</label>
                <textarea
                  value={newMetaSkill.description}
                  onChange={(e) => setNewMetaSkill({ ...newMetaSkill, description: e.target.value })}
                  className="input-rpg h-20 resize-none"
                  placeholder="Зачем развивать этот мета-навык?"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Целевой уровень</label>
                <input
                  type="number"
                  value={newMetaSkill.targetLevel}
                  onChange={(e) => setNewMetaSkill({ ...newMetaSkill, targetLevel: parseInt(e.target.value) || 10 })}
                  className="input-rpg w-24"
                  min="1"
                  max="100"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn-rpg flex-1">
                  Создать
                </button>
                <button 
                  type="button"
                  onClick={() => setShowMetaForm(false)}
                  className="px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Skill Modal */}
      {showSkillForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="card-rpg w-full max-w-lg">
            <h2 className="text-2xl font-bold text-white mb-6">Новый навык ⚡</h2>
            <form onSubmit={handleAddSkill} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Иконка</label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_ICONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setNewSkill({ ...newSkill, icon })}
                      className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all ${
                        newSkill.icon === icon 
                          ? 'bg-blue-600 scale-110'
                          : 'bg-gray-800 hover:bg-gray-700'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Название</label>
                <input
                  type="text"
                  value={newSkill.title}
                  onChange={(e) => setNewSkill({ ...newSkill, title: e.target.value })}
                  className="input-rpg"
                  placeholder="Например: Выносливость"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Мета-навык (опционально)</label>
                <select
                  value={selectedMetaSkill || ''}
                  onChange={(e) => setSelectedMetaSkill(e.target.value ? parseInt(e.target.value) : null)}
                  className="input-rpg"
                >
                  <option value="">Без мета-навыка</option>
                  {metaSkills.map((m) => (
                    <option key={m.id} value={m.id}>{m.icon} {m.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Описание</label>
                <textarea
                  value={newSkill.description}
                  onChange={(e) => setNewSkill({ ...newSkill, description: e.target.value })}
                  className="input-rpg h-20 resize-none"
                  placeholder="Что этот навык даёт?"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn-rpg flex-1">
                  Создать
                </button>
                <button 
                  type="button"
                  onClick={() => setShowSkillForm(false)}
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

export default Skills
