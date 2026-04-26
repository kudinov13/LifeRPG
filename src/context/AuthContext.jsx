import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('liferpg_user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const register = (email, password, name) => {
    const users = JSON.parse(localStorage.getItem('liferpg_users') || '[]')
    
    // Check if user exists
    if (users.find(u => u.email === email)) {
      return { success: false, error: 'Пользователь с таким email уже существует' }
    }

    const newUser = {
      id: Date.now(),
      email,
      password, // In real app, hash this!
      name,
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)
    localStorage.setItem('liferpg_users', JSON.stringify(users))
    
    // Auto login after registration
    const sessionUser = { id: newUser.id, email: newUser.email, name: newUser.name }
    setUser(sessionUser)
    localStorage.setItem('liferpg_user', JSON.stringify(sessionUser))
    
    // Initialize user-specific store data
    initUserData(newUser.id)
    
    return { success: true }
  }

  const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem('liferpg_users') || '[]')
    const foundUser = users.find(u => u.email === email && u.password === password)
    
    if (!foundUser) {
      return { success: false, error: 'Неверный email или пароль' }
    }

    const sessionUser = { id: foundUser.id, email: foundUser.email, name: foundUser.name }
    setUser(sessionUser)
    localStorage.setItem('liferpg_user', JSON.stringify(sessionUser))
    
    // Load user-specific data
    loadUserData(foundUser.id)
    
    return { success: true }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('liferpg_user')
    // Clear store data
    localStorage.removeItem('liferpg-storage')
    window.location.reload()
  }

  const initUserData = (userId) => {
    // Create user-specific storage key
    const userStorageKey = `liferpg-storage-${userId}`
    // Copy current data to user-specific storage if exists
    const currentData = localStorage.getItem('liferpg-storage')
    if (currentData) {
      localStorage.setItem(userStorageKey, currentData)
    }
    localStorage.setItem('liferpg_current_user_id', userId.toString())
  }

  const loadUserData = (userId) => {
    const userStorageKey = `liferpg-storage-${userId}`
    const userData = localStorage.getItem(userStorageKey)
    if (userData) {
      localStorage.setItem('liferpg-storage', userData)
    }
    localStorage.setItem('liferpg_current_user_id', userId.toString())
  }

  const value = {
    user,
    loading,
    register,
    login,
    logout,
    isAuthenticated: !!user,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
