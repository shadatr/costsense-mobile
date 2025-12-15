import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as SecureStore from 'expo-secure-store'

import { Platform } from 'react-native'

// API Configuration
// Automatically detect platform and use appropriate URL
const getApiUrl = () => {
  if (!__DEV__) {
    return 'https://your-production-url.com/api/v1'
  }

  // FOR PHYSICAL DEVICE: Uncomment and update with your computer's IP
  // return 'http://192.168.0.11:8000/api/v1'

  // Development URLs based on platform
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000/api/v1'  // Android emulator
  } else if (Platform.OS === 'ios') {
    return 'http://localhost:8000/api/v1'  // iOS simulator
  } else {
    // For web or other platforms
    return 'http://localhost:8000/api/v1'
  }
}

const API_URL = getApiUrl()

// Log the API URL being used
if (__DEV__) {
  console.log(`🌐 API URL: ${API_URL}`)
}

// Create axios instance
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('accessToken')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (error) {
      console.error('Error getting auth token:', error)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Handle 401 Unauthorized - try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = await SecureStore.getItemAsync('refreshToken')
        if (refreshToken) {
          // Try to refresh the access token
          const response = await axios.post(
            `${API_URL}/auth/refresh`,
            { refreshToken }
          )

          const { accessToken, refreshToken: newRefreshToken } = response.data.data

          // Save new tokens
          await SecureStore.setItemAsync('accessToken', accessToken)
          if (newRefreshToken) {
            await SecureStore.setItemAsync('refreshToken', newRefreshToken)
          }

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          return apiClient(originalRequest)
        }
      } catch (refreshError) {
        // Refresh failed - clear tokens and redirect to login
        await SecureStore.deleteItemAsync('accessToken')
        await SecureStore.deleteItemAsync('refreshToken')
        await AsyncStorage.removeItem('user')
        // Navigation will be handled by AuthContext
      }
    }

    // Log error for debugging
    if (__DEV__) {
      console.error('API Error:', {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        data: error.response?.data,
      })
    }

    return Promise.reject(error)
  }
)

export default apiClient

// API Helper Functions

export const api = {
  // Auth
  auth: {
    register: (data: { name: string; email: string; password: string }) =>
      apiClient.post('/auth/register', data),

    signIn: (data: { email: string; password: string }) =>
      apiClient.post('/auth/login', data),

    refreshToken: (refreshToken: string) =>
      apiClient.post('/auth/refresh', { refreshToken }),

    logout: () => apiClient.post('/auth/logout'),

    getMe: () => apiClient.get('/auth/me'),
  },

  // User
  user: {
    getProfile: () => apiClient.get('/users/profile'),

    updateProfile: (data: { name?: string; image?: string }) =>
      apiClient.patch('/users/profile', data),

    getPreferences: () => apiClient.get('/users/preferences'),

    updatePreferences: (data: any) =>
      apiClient.patch('/users/preferences', data),

    changePassword: (data: { currentPassword: string; newPassword: string }) =>
      apiClient.post('/users/change-password', data),

    deleteAccount: () => apiClient.delete('/users/account'),
  },

  // Expenses
  expenses: {
    getAll: (params?: {
      page?: number
      limit?: number
      categoryId?: string
      startDate?: string
      endDate?: string
    }) => apiClient.get('/expenses', { params }),
    
    getById: (id: string) => apiClient.get(`/expenses/${id}`),
    
    create: (data: {
      amount: number
      description?: string
      date: string
      categoryId: string
      bankAccountId?: string
      isRecurring?: boolean
      recurrencePattern?: string
    }) => apiClient.post('/expenses', data),
    
    update: (id: string, data: any) =>
      apiClient.patch(`/expenses/${id}`, data),
    
    delete: (id: string) => apiClient.delete(`/expenses/${id}`),
  },

  // Categories
  categories: {
    getAll: () => apiClient.get('/categories'),
    
    create: (data: {
      name: string
      icon?: string
      color?: string
    }) => apiClient.post('/categories', data),
    
    update: (id: string, data: any) =>
      apiClient.patch(`/categories/${id}`, data),
    
    delete: (id: string) => apiClient.delete(`/categories/${id}`),
  },

  // Budgets
  budgets: {
    getAll: () => apiClient.get('/budgets'),
    
    create: (data: {
      name: string
      totalAmount: number
      period: string
      startDate: string
      endDate: string
      categoryBudgets?: Array<{
        categoryId: string
        amount: number
      }>
    }) => apiClient.post('/budgets', data),
    
    update: (id: string, data: any) =>
      apiClient.patch(`/budgets/${id}`, data),
    
    delete: (id: string) => apiClient.delete(`/budgets/${id}`),
  },

  // Bank Accounts
  bankAccounts: {
    getAll: () => apiClient.get('/bank-accounts'),
    
    create: (data: {
      bankName: string
      accountNumber: string
      accountType: string
      balance: number
      currency: string
    }) => apiClient.post('/bank-accounts', data),
    
    update: (id: string, data: any) =>
      apiClient.patch(`/bank-accounts/${id}`, data),
    
    delete: (id: string) => apiClient.delete(`/bank-accounts/${id}`),
  },

  // Analytics
  analytics: {
    getSummary: (params?: { period?: string }) =>
      apiClient.get('/analytics/summary', { params }),
    
    getSpendingByCategory: (params?: {
      startDate?: string
      endDate?: string
    }) => apiClient.get('/analytics/spending-by-category', { params }),
    
    getMonthlyTrends: (params?: { months?: number }) =>
      apiClient.get('/analytics/monthly-trends', { params }),
  },
}
