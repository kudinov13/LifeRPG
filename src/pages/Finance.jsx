import { useState } from 'react'
import { 
  Plus, 
  Wallet, 
  TrendingUp, 
  TrendingDown,
  PiggyBank,
  Trash2,
  Settings,
  DollarSign,
  ShoppingCart,
  Check,
  AlertCircle,
  X
} from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts'
import useStore from '../store/useStore'

const EXPENSE_CATEGORIES = {
  transport: { label: 'Транспорт', icon: '🚌', color: '#8b5cf6' },
  food: { label: 'Еда', icon: '🍔', color: '#10b981' },
  entertainment: { label: 'Развлечения', icon: '🎮', color: '#f59e0b' },
  savings: { label: 'Сбережения', icon: '💰', color: '#3b82f6' },
  other: { label: 'Другое', icon: '📦', color: '#ec4899' },
  housing: { label: 'Жильё', icon: '🏠', color: '#ef4444' },
  health: { label: 'Здоровье', icon: '💊', color: '#14b8a6' },
  clothing: { label: 'Одежда', icon: '👕', color: '#a855f7' },
}

const PRIORITY_OPTIONS = {
  high: { label: 'Высокий', color: 'text-red-400', bg: 'bg-red-500/20', order: 1 },
  medium: { label: 'Средний', color: 'text-yellow-400', bg: 'bg-yellow-500/20', order: 2 },
  low: { label: 'Низкий', color: 'text-blue-400', bg: 'bg-blue-500/20', order: 3 },
}

function Finance() {
  const { 
    income, 
    setIncome, 
    expenses, 
    addExpense, 
    deleteExpense,
    budgetSettings,
    updateBudgetSettings,
    checkAchievements,
    shoppingList = [],
    availableMoney = 0,
    setAvailableMoney,
    addShoppingItem,
    toggleShoppingItemPaid,
    deleteShoppingItem,
  } = useStore()

  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [showIncomeForm, setShowIncomeForm] = useState(false)
  const [showBudgetSettings, setShowBudgetSettings] = useState(false)
  const [showShoppingForm, setShowShoppingForm] = useState(false)
  const [showMoneyForm, setShowMoneyForm] = useState(false)
  const [newExpense, setNewExpense] = useState({
    amount: '',
    category: 'food',
    description: '',
  })
  const [newIncome, setNewIncome] = useState('')
  const [tempBudget, setTempBudget] = useState(budgetSettings)
  const [newShoppingItem, setNewShoppingItem] = useState({
    name: '',
    amount: '',
    priority: 'medium',
    category: 'other',
  })
  const [tempMoney, setTempMoney] = useState('')

  // Sort shopping list by priority and paid status
  const sortedShoppingList = [...shoppingList].sort((a, b) => {
    if (a.paid !== b.paid) return a.paid ? 1 : -1
    return PRIORITY_OPTIONS[a.priority].order - PRIORITY_OPTIONS[b.priority].order
  })
  
  // Calculate auto-distribution
  const unpaidItems = sortedShoppingList.filter(i => !i.paid)
  let remainingMoney = availableMoney
  const distribution = unpaidItems.map(item => {
    const canAfford = remainingMoney >= item.amount
    const result = { ...item, canAfford, allocated: canAfford ? item.amount : 0 }
    if (canAfford) remainingMoney -= item.amount
    return result
  })
  
  const totalNeeded = unpaidItems.reduce((sum, i) => sum + i.amount, 0)
  const totalAffordable = distribution.filter(d => d.canAfford).reduce((s, d) => s + d.amount, 0)
  const shortfall = Math.max(0, totalNeeded - availableMoney)

  // Calculations
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0)
  const balance = income - totalExpenses
  const thisMonthExpenses = expenses.filter(e => {
    const expenseDate = new Date(e.date)
    const now = new Date()
    return expenseDate.getMonth() === now.getMonth() && expenseDate.getFullYear() === now.getFullYear()
  })
  const thisMonthTotal = thisMonthExpenses.reduce((sum, e) => sum + e.amount, 0)

  // Budget distribution
  const budgetDistribution = Object.entries(budgetSettings).map(([key, percentage]) => ({
    name: EXPENSE_CATEGORIES[key]?.label || key,
    value: Math.round((income * percentage) / 100),
    percentage,
    color: EXPENSE_CATEGORIES[key]?.color || '#666',
    icon: EXPENSE_CATEGORIES[key]?.icon || '📦',
    category: key,
  }))

  // Actual expenses by category
  const expensesByCategory = Object.keys(EXPENSE_CATEGORIES).map(cat => {
    const total = thisMonthExpenses
      .filter(e => e.category === cat)
      .reduce((sum, e) => sum + e.amount, 0)
    const budget = Math.round((income * (budgetSettings[cat] || 0)) / 100)
    return {
      name: EXPENSE_CATEGORIES[cat].label,
      spent: total,
      budget,
      remaining: budget - total,
      icon: EXPENSE_CATEGORIES[cat].icon,
      color: EXPENSE_CATEGORIES[cat].color,
      category: cat,
      percentage: budget > 0 ? Math.round((total / budget) * 100) : 0,
    }
  }).filter(c => c.budget > 0 || c.spent > 0)

  // Pie chart data for expenses
  const pieData = Object.keys(EXPENSE_CATEGORIES).map(cat => {
    const total = thisMonthExpenses
      .filter(e => e.category === cat)
      .reduce((sum, e) => sum + e.amount, 0)
    return {
      name: EXPENSE_CATEGORIES[cat].label,
      value: total,
      color: EXPENSE_CATEGORIES[cat].color,
    }
  }).filter(c => c.value > 0)

  const handleAddExpense = (e) => {
    e.preventDefault()
    if (!newExpense.amount) return
    
    addExpense({
      amount: parseFloat(newExpense.amount),
      category: newExpense.category,
      description: newExpense.description,
    })
    
    setNewExpense({ amount: '', category: 'food', description: '' })
    setShowExpenseForm(false)
  }

  const handleSetIncome = (e) => {
    e.preventDefault()
    if (!newIncome) return
    
    setIncome(parseFloat(newIncome))
    setShowIncomeForm(false)
    checkAchievements()
  }

  const handleSaveBudget = () => {
    const total = Object.values(tempBudget).reduce((sum, val) => sum + val, 0)
    if (total !== 100) {
      alert('Сумма процентов должна быть равна 100%')
      return
    }
    updateBudgetSettings(tempBudget)
    setShowBudgetSettings(false)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Финансовый трекер 💰</h1>
          <p className="text-gray-400">
            Контролируй свои деньги и достигай финансовых целей!
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowBudgetSettings(true)}
            className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2"
          >
            <Settings className="w-4 h-4" />
            Настройки
          </button>
          <button 
            onClick={() => setShowIncomeForm(true)}
            className="px-4 py-2 bg-green-600 rounded-lg hover:bg-green-500 transition-colors flex items-center gap-2"
          >
            <TrendingUp className="w-4 h-4" />
            Доход
          </button>
          <button 
            onClick={() => setShowExpenseForm(true)}
            className="btn-rpg flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Добавить расход
          </button>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-rpg !p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Доход</p>
              <p className="text-2xl font-bold text-green-400">{income.toLocaleString()}₽</p>
            </div>
          </div>
        </div>

        <div className="card-rpg !p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Расходы (месяц)</p>
              <p className="text-2xl font-bold text-red-400">{thisMonthTotal.toLocaleString()}₽</p>
            </div>
          </div>
        </div>

        <div className="card-rpg !p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Баланс</p>
              <p className={`text-2xl font-bold ${balance >= 0 ? 'text-blue-400' : 'text-red-400'}`}>
                {balance.toLocaleString()}₽
              </p>
            </div>
          </div>
        </div>

        <div className="card-rpg !p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
              <PiggyBank className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">На сбережения</p>
              <p className="text-2xl font-bold text-yellow-400">
                {Math.round((income * budgetSettings.savings) / 100).toLocaleString()}₽
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-6">
        {/* Expense Pie Chart */}
        <div className="card-rpg">
          <h2 className="text-xl font-bold text-white mb-4">Структура расходов</h2>
          {pieData.length > 0 ? (
            <div className="flex items-center">
              <div className="w-1/2 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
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
              </div>
              <div className="w-1/2 space-y-2">
                {pieData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-gray-300 text-sm">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-white font-semibold">{item.value.toLocaleString()}₽</span>
                      <span className="text-gray-500 text-xs ml-2">
                        ({thisMonthTotal > 0 ? Math.round((item.value / thisMonthTotal) * 100) : 0}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <DollarSign className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Нет расходов за этот месяц</p>
              </div>
            </div>
          )}
        </div>

        {/* Budget vs Actual */}
        <div className="card-rpg">
          <h2 className="text-xl font-bold text-white mb-4">Бюджет vs Факт</h2>
          {expensesByCategory.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expensesByCategory} layout="vertical">
                  <XAxis type="number" stroke="#6b7280" tickFormatter={(v) => `${v}₽`} />
                  <YAxis 
                    type="category" 
                    dataKey="icon" 
                    stroke="#6b7280" 
                    width={30}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: '1px solid #8b5cf6',
                      borderRadius: '8px',
                    }}
                    formatter={(value) => `${value.toLocaleString()}₽`}
                  />
                  <Bar dataKey="budget" fill="#4b5563" name="Бюджет" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="spent" fill="#8b5cf6" name="Потрачено" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <Settings className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Настройте бюджет для отображения</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Budget Distribution */}
      {income > 0 && (
        <div className="card-rpg">
          <h2 className="text-xl font-bold text-white mb-4">Рекомендуемое распределение бюджета</h2>
          <div className="grid grid-cols-5 gap-4">
            {budgetDistribution.map((item) => {
              const spent = thisMonthExpenses
                .filter(e => e.category === item.category)
                .reduce((sum, e) => sum + e.amount, 0)
              const remaining = item.value - spent
              const percentSpent = item.value > 0 ? Math.round((spent / item.value) * 100) : 0
              
              return (
                <div key={item.category} className="bg-gray-800/50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">{item.icon}</span>
                    <span className="font-semibold text-white">{item.name}</span>
                  </div>
                  <div className="text-2xl font-bold" style={{ color: item.color }}>
                    {item.value.toLocaleString()}₽
                  </div>
                  <div className="text-sm text-gray-400">{item.percentage}% от дохода</div>
                  
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Потрачено</span>
                      <span>{percentSpent}%</span>
                    </div>
                    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all"
                        style={{ 
                          width: `${Math.min(100, percentSpent)}%`,
                          backgroundColor: percentSpent > 100 ? '#ef4444' : item.color
                        }}
                      />
                    </div>
                    <div className={`text-xs mt-1 ${remaining >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {remaining >= 0 ? `Осталось: ${remaining.toLocaleString()}₽` : `Превышено: ${Math.abs(remaining).toLocaleString()}₽`}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Shopping List & Auto-Distribution */}
      <div className="card-rpg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-purple-400" />
            Список покупок и счетов
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setTempMoney(availableMoney.toString())
                setShowMoneyForm(true)
              }}
              className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors flex items-center gap-2 text-sm"
            >
              <Wallet className="w-4 h-4" />
              Указать деньги
            </button>
            <button
              onClick={() => setShowShoppingForm(true)}
              className="px-4 py-2 bg-purple-600 rounded-lg hover:bg-purple-500 transition-colors flex items-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" />
              Добавить
            </button>
          </div>
        </div>

        {/* Money Distribution Summary */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
            <div className="text-gray-400 text-xs mb-1">Доступно</div>
            <div className="text-2xl font-bold text-blue-400">{availableMoney.toLocaleString()}₽</div>
          </div>
          <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
            <div className="text-gray-400 text-xs mb-1">Нужно всего</div>
            <div className="text-2xl font-bold text-purple-400">{totalNeeded.toLocaleString()}₽</div>
          </div>
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
            <div className="text-gray-400 text-xs mb-1">Хватит на</div>
            <div className="text-2xl font-bold text-green-400">{totalAffordable.toLocaleString()}₽</div>
          </div>
          <div className={`${shortfall > 0 ? 'bg-red-500/10 border-red-500/30' : 'bg-gray-700/30 border-gray-600/30'} border rounded-lg p-4`}>
            <div className="text-gray-400 text-xs mb-1">Не хватает</div>
            <div className={`text-2xl font-bold ${shortfall > 0 ? 'text-red-400' : 'text-gray-500'}`}>
              {shortfall.toLocaleString()}₽
            </div>
          </div>
        </div>

        {/* Shopping List */}
        {sortedShoppingList.length > 0 ? (
          <div className="space-y-2">
            {sortedShoppingList.map((item) => {
              const dist = distribution.find(d => d.id === item.id)
              const canAfford = item.paid || (dist?.canAfford ?? false)
              const priority = PRIORITY_OPTIONS[item.priority]
              const cat = EXPENSE_CATEGORIES[item.category]
              
              return (
                <div 
                  key={item.id}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                    item.paid 
                      ? 'bg-gray-800/30 opacity-60' 
                      : canAfford 
                        ? 'bg-green-900/10 border border-green-500/20' 
                        : 'bg-red-900/10 border border-red-500/20'
                  }`}
                >
                  <button
                    onClick={() => toggleShoppingItemPaid(item.id)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                      item.paid 
                        ? 'bg-green-600 text-white' 
                        : 'bg-gray-700 text-gray-500 hover:bg-gray-600 hover:text-white'
                    }`}
                    title={item.paid ? 'Отменить оплату' : 'Отметить как оплачено'}
                  >
                    <Check className="w-5 h-5" />
                  </button>
                  
                  <span className="text-2xl">{cat?.icon || '📦'}</span>
                  
                  <div className="flex-1">
                    <div className={`font-medium ${item.paid ? 'line-through text-gray-500' : 'text-white'}`}>
                      {item.name}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded ${priority.bg} ${priority.color}`}>
                        {priority.label}
                      </span>
                      <span className="text-xs text-gray-500">{cat?.label}</span>
                      {!item.paid && !canAfford && (
                        <span className="text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          Не хватает {(item.amount - (availableMoney - totalAffordable)).toLocaleString()}₽
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className={`text-right ${item.paid ? 'text-gray-500' : canAfford ? 'text-green-400' : 'text-red-400'} font-bold`}>
                    {item.amount.toLocaleString()}₽
                  </div>
                  
                  <button
                    onClick={() => deleteShoppingItem(item.id)}
                    className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Список пуст. Добавьте что нужно купить или оплатить!</p>
          </div>
        )}
      </div>

      {/* Recent Expenses */}
      <div className="card-rpg">
        <h2 className="text-xl font-bold text-white mb-4">Последние расходы</h2>
        {expenses.length > 0 ? (
          <div className="space-y-3">
            {expenses.slice(-10).reverse().map((expense) => (
              <div key={expense.id} className="flex items-center gap-4 p-3 bg-gray-800/50 rounded-lg">
                <span className="text-2xl">{EXPENSE_CATEGORIES[expense.category]?.icon || '📦'}</span>
                <div className="flex-1">
                  <div className="font-semibold text-white">
                    {EXPENSE_CATEGORIES[expense.category]?.label || expense.category}
                  </div>
                  {expense.description && (
                    <div className="text-sm text-gray-400">{expense.description}</div>
                  )}
                  <div className="text-xs text-gray-500">
                    {new Date(expense.date).toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'long',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
                <span className="text-red-400 font-bold">-{expense.amount.toLocaleString()}₽</span>
                <button
                  onClick={() => deleteExpense(expense.id)}
                  className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Wallet className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Нет записей о расходах</p>
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      {showExpenseForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="card-rpg w-full max-w-lg">
            <h2 className="text-2xl font-bold text-white mb-6">Новый расход 💸</h2>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Сумма</label>
                <input
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                  className="input-rpg"
                  placeholder="0"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Категория</label>
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(EXPENSE_CATEGORIES).map(([key, { label, icon }]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setNewExpense({ ...newExpense, category: key })}
                      className={`p-3 rounded-lg flex flex-col items-center gap-1 transition-all ${
                        newExpense.category === key 
                          ? 'bg-purple-600 scale-105'
                          : 'bg-gray-800 hover:bg-gray-700'
                      }`}
                    >
                      <span className="text-xl">{icon}</span>
                      <span className="text-xs">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Описание (опционально)</label>
                <input
                  type="text"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                  className="input-rpg"
                  placeholder="На что потратил?"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn-rpg flex-1">
                  Добавить расход
                </button>
                <button 
                  type="button"
                  onClick={() => setShowExpenseForm(false)}
                  className="px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Set Income Modal */}
      {showIncomeForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="card-rpg w-full max-w-md">
            <h2 className="text-2xl font-bold text-white mb-6">Указать доход 💵</h2>
            <form onSubmit={handleSetIncome} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Ваш месячный доход</label>
                <input
                  type="number"
                  value={newIncome}
                  onChange={(e) => setNewIncome(e.target.value)}
                  className="input-rpg text-2xl text-center"
                  placeholder={income.toString() || '0'}
                  autoFocus
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn-rpg flex-1 bg-green-600 hover:bg-green-500">
                  Сохранить
                </button>
                <button 
                  type="button"
                  onClick={() => setShowIncomeForm(false)}
                  className="px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Budget Settings Modal */}
      {showBudgetSettings && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="card-rpg w-full max-w-lg">
            <h2 className="text-2xl font-bold text-white mb-6">Настройка бюджета ⚙️</h2>
            <p className="text-gray-400 mb-4">Укажите процент дохода для каждой категории (сумма = 100%)</p>
            
            <div className="space-y-4">
              {Object.entries(EXPENSE_CATEGORIES).slice(0, 5).map(([key, { label, icon }]) => (
                <div key={key} className="flex items-center gap-4">
                  <span className="text-2xl w-8">{icon}</span>
                  <span className="flex-1 text-gray-300">{label}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={tempBudget[key] || 0}
                      onChange={(e) => setTempBudget({ ...tempBudget, [key]: parseInt(e.target.value) || 0 })}
                      className="input-rpg w-20 text-center"
                      min="0"
                      max="100"
                    />
                    <span className="text-gray-400">%</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Итого:</span>
                <span className={`font-bold ${
                  Object.values(tempBudget).reduce((a, b) => a + b, 0) === 100 
                    ? 'text-green-400' 
                    : 'text-red-400'
                }`}>
                  {Object.values(tempBudget).reduce((a, b) => a + b, 0)}%
                </span>
              </div>
            </div>

            <div className="flex gap-3 pt-6">
              <button onClick={handleSaveBudget} className="btn-rpg flex-1">
                Сохранить
              </button>
              <button 
                onClick={() => {
                  setTempBudget(budgetSettings)
                  setShowBudgetSettings(false)
                }}
                className="px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shopping Item Modal */}
      {showShoppingForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="card-rpg w-full max-w-lg mx-4">
            <h2 className="text-2xl font-bold text-white mb-6">Добавить покупку или счёт 🛒</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Что нужно купить/оплатить</label>
                <input
                  type="text"
                  value={newShoppingItem.name}
                  onChange={(e) => setNewShoppingItem({ ...newShoppingItem, name: e.target.value })}
                  className="input-rpg"
                  placeholder="Например: Молоко, Интернет, Подарок маме..."
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-gray-400 text-sm mb-2">Сумма (₽)</label>
                <input
                  type="number"
                  value={newShoppingItem.amount}
                  onChange={(e) => setNewShoppingItem({ ...newShoppingItem, amount: e.target.value })}
                  className="input-rpg"
                  placeholder="0"
                  min="0"
                />
              </div>
              
              <div>
                <label className="block text-gray-400 text-sm mb-2">Приоритет</label>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(PRIORITY_OPTIONS).map(([key, opt]) => (
                    <button
                      key={key}
                      onClick={() => setNewShoppingItem({ ...newShoppingItem, priority: key })}
                      className={`px-4 py-2 rounded-lg transition-all ${
                        newShoppingItem.priority === key
                          ? `${opt.bg} ${opt.color} ring-2 ring-current`
                          : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-gray-400 text-sm mb-2">Категория</label>
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(EXPENSE_CATEGORIES).map(([key, cat]) => (
                    <button
                      key={key}
                      onClick={() => setNewShoppingItem({ ...newShoppingItem, category: key })}
                      className={`p-2 rounded-lg flex flex-col items-center gap-1 transition-all ${
                        newShoppingItem.category === key
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                      }`}
                    >
                      <span className="text-xl">{cat.icon}</span>
                      <span className="text-xs">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-6">
              <button 
                onClick={() => {
                  if (!newShoppingItem.name.trim() || !newShoppingItem.amount) return
                  addShoppingItem({
                    name: newShoppingItem.name,
                    amount: parseFloat(newShoppingItem.amount),
                    priority: newShoppingItem.priority,
                    category: newShoppingItem.category,
                  })
                  setNewShoppingItem({ name: '', amount: '', priority: 'medium', category: 'other' })
                  setShowShoppingForm(false)
                }}
                className="btn-rpg flex-1"
              >
                Добавить
              </button>
              <button 
                onClick={() => {
                  setNewShoppingItem({ name: '', amount: '', priority: 'medium', category: 'other' })
                  setShowShoppingForm(false)
                }}
                className="px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Available Money Modal */}
      {showMoneyForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="card-rpg w-full max-w-md mx-4">
            <h2 className="text-2xl font-bold text-white mb-2">Доступные деньги 💰</h2>
            <p className="text-gray-400 text-sm mb-6">Сколько денег у тебя сейчас доступно для трат?</p>
            
            <input
              type="number"
              value={tempMoney}
              onChange={(e) => setTempMoney(e.target.value)}
              className="input-rpg text-2xl text-center"
              placeholder="0"
              min="0"
              autoFocus
            />

            <div className="flex gap-3 pt-6">
              <button 
                onClick={() => {
                  setAvailableMoney(parseFloat(tempMoney) || 0)
                  setShowMoneyForm(false)
                }}
                className="btn-rpg flex-1"
              >
                Сохранить
              </button>
              <button 
                onClick={() => setShowMoneyForm(false)}
                className="px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Finance
