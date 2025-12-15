import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  saveOfflineExpense,
  getOfflineExpenses,
  syncOfflineExpenses,
  cacheData,
  getCachedData,
  clearCache,
} from '../storage'
import { api } from '../api'

jest.mock('../api')

describe('Storage utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('saveOfflineExpense', () => {
    it('should save an expense offline', async () => {
      const expense = {
        amount: 100,
        description: 'Test expense',
        categoryId: '123',
      }

      ;(AsyncStorage.getItem as jest.Mock).mockResolvedValue(null)
      ;(AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined)

      const result = await saveOfflineExpense(expense)

      expect(result).toHaveProperty('_offlineTimestamp')
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'offline_expenses',
        expect.any(String)
      )
    })

    it('should append to existing offline expenses', async () => {
      const existingExpenses = [{ amount: 50, _offlineTimestamp: '2024-01-01' }]
      const newExpense = { amount: 100, description: 'New expense' }

      ;(AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(existingExpenses)
      )
      ;(AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined)

      await saveOfflineExpense(newExpense)

      const savedData = JSON.parse(
        (AsyncStorage.setItem as jest.Mock).mock.calls[0][1]
      )
      expect(savedData).toHaveLength(2)
    })
  })

  describe('getOfflineExpenses', () => {
    it('should return offline expenses', async () => {
      const expenses = [{ amount: 100 }]
      ;(AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(expenses)
      )

      const result = await getOfflineExpenses()

      expect(result).toEqual(expenses)
    })

    it('should return empty array when no offline expenses', async () => {
      ;(AsyncStorage.getItem as jest.Mock).mockResolvedValue(null)

      const result = await getOfflineExpenses()

      expect(result).toEqual([])
    })
  })

  describe('syncOfflineExpenses', () => {
    it('should sync offline expenses successfully', async () => {
      const expenses = [
        { amount: 100, _offlineTimestamp: '2024-01-01' },
        { amount: 200, _offlineTimestamp: '2024-01-02' },
      ]

      ;(AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(expenses)
      )
      ;(AsyncStorage.removeItem as jest.Mock).mockResolvedValue(undefined)
      ;(api.expenses.create as jest.Mock).mockResolvedValue({ data: {} })

      const result = await syncOfflineExpenses()

      expect(result.success).toBe(2)
      expect(result.failed).toBe(0)
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('offline_expenses')
    })

    it('should handle sync failures', async () => {
      const expenses = [{ amount: 100, _offlineTimestamp: '2024-01-01' }]

      ;(AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(expenses)
      )
      ;(api.expenses.create as jest.Mock).mockRejectedValue(new Error('Network error'))

      const result = await syncOfflineExpenses()

      expect(result.success).toBe(0)
      expect(result.failed).toBe(1)
    })
  })

  describe('cacheData', () => {
    it('should cache data with expiry', async () => {
      const data = { test: 'data' }
      ;(AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined)

      await cacheData('test_key', data, 30)

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'test_key',
        expect.stringContaining('test')
      )
    })
  })

  describe('getCachedData', () => {
    it('should return cached data if not expired', async () => {
      const cachedItem = {
        data: { test: 'data' },
        timestamp: new Date().getTime(),
        expiryMinutes: 30,
      }

      ;(AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(cachedItem)
      )

      const result = await getCachedData('test_key')

      expect(result).toEqual({ test: 'data' })
    })

    it('should return null if cache expired', async () => {
      const cachedItem = {
        data: { test: 'data' },
        timestamp: new Date().getTime() - 60 * 60 * 1000, // 1 hour ago
        expiryMinutes: 30,
      }

      ;(AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify(cachedItem)
      )
      ;(AsyncStorage.removeItem as jest.Mock).mockResolvedValue(undefined)

      const result = await getCachedData('test_key')

      expect(result).toBeNull()
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('test_key')
    })
  })

  describe('clearCache', () => {
    it('should clear all cache and offline data', async () => {
      ;(AsyncStorage.getAllKeys as jest.Mock).mockResolvedValue([
        'cache_test',
        'offline_expenses',
        'other_key',
      ])
      ;(AsyncStorage.multiRemove as jest.Mock).mockResolvedValue(undefined)

      await clearCache()

      expect(AsyncStorage.multiRemove).toHaveBeenCalledWith([
        'cache_test',
        'offline_expenses',
      ])
    })
  })
})
