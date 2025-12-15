import { useState, useEffect, useCallback } from 'react'
import { api } from '@/lib/api'

export interface Category {
  id: string
  name: string
  icon?: string
  color?: string
  userId: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
  _count?: {
    expenses: number
  }
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.categories.getAll()
      setCategories(response.data.data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch categories')
      console.error('Fetch categories error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const createCategory = async (data: {
    name: string
    icon?: string
    color?: string
  }) => {
    try {
      const response = await api.categories.create(data)
      await fetchCategories() // Refresh list
      return response.data.data
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to create category')
    }
  }

  const updateCategory = async (id: string, data: Partial<Category>) => {
    try {
      const response = await api.categories.update(id, data)
      await fetchCategories() // Refresh list
      return response.data.data
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to update category')
    }
  }

  const deleteCategory = async (id: string) => {
    try {
      await api.categories.delete(id)
      await fetchCategories() // Refresh list
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to delete category')
    }
  }

  return {
    categories,
    loading,
    error,
    refetch: fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  }
}
