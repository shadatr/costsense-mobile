import { useState, useCallback } from 'react'
import { api } from '@/lib/api'

export interface DashboardSummary {
  totalExpenses: number
  expenseCount: number
  budgetCount: number
  budgetUsage: number
  recentExpenses: Array<{
    id: string
    amount: number
    description?: string
    date: string
    category: {
      name: string
      icon?: string
      color?: string
    }
  }>
  categoryBreakdown: Array<{
    category: string
    amount: number
    percentage: number
    color?: string
  }>
}

export interface SpendingByCategory {
  categoryId: string
  categoryName: string
  totalAmount: number
  count: number
  icon?: string
  color?: string
}

export interface MonthlyTrend {
  month: string
  totalAmount: number
  count: number
}

export interface BudgetAlert {
  budgetId: string
  budgetName: string
  totalAmount: number
  spent: number
  percentage: number
  severity: 'info' | 'warning' | 'critical'
}

export function useAnalytics() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getSummary = useCallback(async (params?: { period?: string }) => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.analytics.getSummary(params)
      return response.data.data as DashboardSummary
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch summary')
      console.error('Fetch summary error:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const getSpendingByCategory = useCallback(
    async (params?: { startDate?: string; endDate?: string }) => {
      try {
        setLoading(true)
        setError(null)
        const response = await api.analytics.getSpendingByCategory(params)
        return response.data.data as SpendingByCategory[]
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch spending by category')
        console.error('Fetch spending by category error:', err)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const getMonthlyTrends = useCallback(async (params?: { months?: number }) => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.analytics.getMonthlyTrends(params)
      return response.data.data as MonthlyTrend[]
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch monthly trends')
      console.error('Fetch monthly trends error:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    getSummary,
    getSpendingByCategory,
    getMonthlyTrends,
  }
}
