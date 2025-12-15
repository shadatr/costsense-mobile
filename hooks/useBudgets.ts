import { useState, useEffect, useCallback } from 'react'
import { api } from '@/lib/api'

export interface CategoryBudget {
  id: string
  categoryId: string
  amount: number
  category?: {
    id: string
    name: string
    icon?: string
    color?: string
  }
}

export interface Budget {
  id: string
  userId: string
  name: string
  totalAmount: number
  period: string
  startDate: string
  endDate: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  categoryBudgets?: CategoryBudget[]
  spent?: number
  remaining?: number
  percentage?: number
  isOverBudget?: boolean
}

export function useBudgets() {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchBudgets = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.budgets.getAll()
      setBudgets(response.data.data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch budgets')
      console.error('Fetch budgets error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBudgets()
  }, [fetchBudgets])

  const createBudget = async (data: {
    name: string
    totalAmount: number
    period: string
    startDate: string
    endDate: string
    categoryBudgets?: Array<{
      categoryId: string
      amount: number
    }>
  }) => {
    try {
      const response = await api.budgets.create(data)
      await fetchBudgets() // Refresh list
      return response.data.data
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to create budget')
    }
  }

  const updateBudget = async (id: string, data: Partial<Budget>) => {
    try {
      const response = await api.budgets.update(id, data)
      await fetchBudgets() // Refresh list
      return response.data.data
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to update budget')
    }
  }

  const deleteBudget = async (id: string) => {
    try {
      await api.budgets.delete(id)
      await fetchBudgets() // Refresh list
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to delete budget')
    }
  }

  return {
    budgets,
    loading,
    error,
    refetch: fetchBudgets,
    createBudget,
    updateBudget,
    deleteBudget,
  }
}
