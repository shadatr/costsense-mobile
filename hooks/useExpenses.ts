import { useState, useEffect, useCallback } from 'react'
import { api } from '@/lib/api'

export interface Expense {
  id: string
  amount: number
  description?: string
  date: string
  categoryId: string
  userId: string
  bankAccountId?: string
  isRecurring: boolean
  recurrencePattern?: string
  createdAt: string
  updatedAt: string
  category?: {
    id: string
    name: string
    icon?: string
    color?: string
  }
  bankAccount?: {
    id: string
    bankName: string
  }
}

export interface ExpenseFilters {
  categoryId?: string
  startDate?: string
  endDate?: string
  page?: number
  limit?: number
}

export function useExpenses(filters?: ExpenseFilters) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [totalCount, setTotalCount] = useState(0)

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.expenses.getAll(filters)
      setExpenses(response.data.data.expenses)
      setTotalCount(response.data.data.pagination?.total || 0)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch expenses')
      console.error('Fetch expenses error:', err)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchExpenses()
  }, [fetchExpenses])

  const createExpense = async (data: {
    amount: number
    description?: string
    date: string
    categoryId: string
    bankAccountId?: string
    isRecurring?: boolean
    recurrencePattern?: string
  }) => {
    try {
      const response = await api.expenses.create(data)
      await fetchExpenses() // Refresh list
      return response.data.data
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to create expense')
    }
  }

  const updateExpense = async (id: string, data: Partial<Expense>) => {
    try {
      const response = await api.expenses.update(id, data)
      await fetchExpenses() // Refresh list
      return response.data.data
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to update expense')
    }
  }

  const deleteExpense = async (id: string) => {
    try {
      await api.expenses.delete(id)
      await fetchExpenses() // Refresh list
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to delete expense')
    }
  }

  return {
    expenses,
    loading,
    error,
    totalCount,
    refetch: fetchExpenses,
    createExpense,
    updateExpense,
    deleteExpense,
  }
}
