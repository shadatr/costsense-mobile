import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from './api'

const OFFLINE_EXPENSES_KEY = 'offline_expenses'
const OFFLINE_CATEGORIES_KEY = 'offline_categories'
const OFFLINE_BUDGETS_KEY = 'offline_budgets'

// Offline Expense Management
export const saveOfflineExpense = async (expense: any) => {
  try {
    const offline = await AsyncStorage.getItem(OFFLINE_EXPENSES_KEY)
    const expenses = offline ? JSON.parse(offline) : []

    // Add timestamp for tracking
    const expenseWithTimestamp = {
      ...expense,
      _offlineTimestamp: new Date().toISOString(),
    }

    expenses.push(expenseWithTimestamp)
    await AsyncStorage.setItem(OFFLINE_EXPENSES_KEY, JSON.stringify(expenses))

    console.log('Expense saved offline:', expenseWithTimestamp)
    return expenseWithTimestamp
  } catch (error) {
    console.error('Failed to save offline expense:', error)
    throw error
  }
}

export const getOfflineExpenses = async () => {
  try {
    const offline = await AsyncStorage.getItem(OFFLINE_EXPENSES_KEY)
    return offline ? JSON.parse(offline) : []
  } catch (error) {
    console.error('Failed to get offline expenses:', error)
    return []
  }
}

export const syncOfflineExpenses = async () => {
  try {
    const offlineExpenses = await getOfflineExpenses()

    if (offlineExpenses.length === 0) {
      console.log('No offline expenses to sync')
      return { success: 0, failed: 0 }
    }

    let successCount = 0
    let failedCount = 0
    const failedExpenses = []

    for (const expense of offlineExpenses) {
      try {
        // Remove offline metadata before syncing
        const { _offlineTimestamp, ...expenseData } = expense
        await api.expenses.create(expenseData)
        successCount++
      } catch (error) {
        console.error('Failed to sync expense:', error)
        failedExpenses.push(expense)
        failedCount++
      }
    }

    // Keep only failed expenses
    if (failedExpenses.length > 0) {
      await AsyncStorage.setItem(OFFLINE_EXPENSES_KEY, JSON.stringify(failedExpenses))
    } else {
      await AsyncStorage.removeItem(OFFLINE_EXPENSES_KEY)
    }

    console.log(`Sync complete: ${successCount} success, ${failedCount} failed`)
    return { success: successCount, failed: failedCount }
  } catch (error) {
    console.error('Sync failed:', error)
    throw error
  }
}

// Cache Management
export const cacheData = async (key: string, data: any, expiryMinutes: number = 30) => {
  try {
    const cacheItem = {
      data,
      timestamp: new Date().getTime(),
      expiryMinutes,
    }
    await AsyncStorage.setItem(key, JSON.stringify(cacheItem))
  } catch (error) {
    console.error('Failed to cache data:', error)
  }
}

export const getCachedData = async (key: string) => {
  try {
    const cached = await AsyncStorage.getItem(key)
    if (!cached) return null

    const cacheItem = JSON.parse(cached)
    const now = new Date().getTime()
    const expiryTime = cacheItem.timestamp + cacheItem.expiryMinutes * 60 * 1000

    if (now > expiryTime) {
      // Cache expired
      await AsyncStorage.removeItem(key)
      return null
    }

    return cacheItem.data
  } catch (error) {
    console.error('Failed to get cached data:', error)
    return null
  }
}

export const clearCache = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys()
    const cacheKeys = keys.filter((key) =>
      key.startsWith('cache_') ||
      key.startsWith('offline_')
    )
    await AsyncStorage.multiRemove(cacheKeys)
    console.log('Cache cleared')
  } catch (error) {
    console.error('Failed to clear cache:', error)
  }
}

// Network Status Check
export const isOnline = async () => {
  try {
    // Simple ping to check connectivity
    const response = await fetch('https://www.google.com', {
      method: 'HEAD',
      mode: 'no-cors',
    })
    return true
  } catch (error) {
    return false
  }
}

// Auto-sync on network restore
export const setupAutoSync = async (callback?: (result: any) => void) => {
  try {
    const online = await isOnline()
    if (online) {
      const result = await syncOfflineExpenses()
      if (callback) callback(result)
      return result
    }
    return null
  } catch (error) {
    console.error('Auto-sync failed:', error)
    return null
  }
}
