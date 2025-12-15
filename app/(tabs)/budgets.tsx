import React, { useState, useCallback } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { api } from '@/lib/api'
import { Budget } from '@/types'
import { Ionicons } from '@expo/vector-icons'

export default function BudgetsScreen() {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [loading, setLoading] = useState(true)

  const fetchBudgets = async () => {
    try {
      console.log('📱 [Mobile] Fetching budgets...')
      const response = await api.budgets.getAll()
      console.log('📱 [Mobile] Budgets response.data:', JSON.stringify(response.data, null, 2))

      // Backend returns { status: 'success', data: { budgets: [...] } }
      const budgetsData = response.data?.data?.budgets || response.data?.data || response.data
      console.log('📱 [Mobile] Setting budgets:', budgetsData?.length || 0, 'items')
      setBudgets(budgetsData)
    } catch (error: any) {
      console.error('❌ [Mobile] Failed to fetch budgets:', error)
      console.error('❌ [Mobile] Error details:', error.response?.data)
    } finally {
      setLoading(false)
    }
  }

  useFocusEffect(
    useCallback(() => {
      fetchBudgets()
    }, [])
  )

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    )
  }

  const renderBudgetCard = ({ item }: { item: Budget }) => {
    const startDate = new Date(item.startDate).toLocaleDateString()
    const endDate = new Date(item.endDate).toLocaleDateString()

    return (
      <View style={styles.budgetCard}>
        <View style={styles.budgetHeader}>
          <View style={styles.budgetInfo}>
            <Text style={styles.budgetName}>{item.name}</Text>
            <Text style={styles.budgetPeriod}>
              {startDate} - {endDate}
            </Text>
            <Text style={styles.budgetPeriod}>
              Period: {item.period} • {item.isActive ? 'Active' : 'Inactive'}
            </Text>
          </View>
          <View style={styles.budgetAmount}>
            <Text style={styles.budgetAmountText}>₺{item.totalAmount.toFixed(2)}</Text>
          </View>
        </View>

        {item.categoryBudgets && item.categoryBudgets.length > 0 && (
          <View style={styles.categoriesSection}>
            <Text style={styles.categoriesTitle}>Category Budgets:</Text>
            {item.categoryBudgets.map((cb) => (
              <View key={cb.id} style={styles.categoryBudgetItem}>
                <Text style={styles.categoryName}>
                  {cb.category?.icon || '💰'} {cb.category?.name || 'Category'}
                </Text>
                <Text style={styles.categoryAmount}>₺{cb.amount.toFixed(2)}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Budgets</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            // TODO: Implement budget creation
            console.log('Add budget - coming soon')
          }}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {budgets.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No budgets yet</Text>
          <Text style={styles.emptySubtext}>Create a budget to track your spending</Text>
        </View>
      ) : (
        <FlatList
          data={budgets}
          keyExtractor={(item) => item.id}
          renderItem={renderBudgetCard}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 4,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  listContent: {
    padding: 20,
    paddingTop: 0,
  },
  budgetCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  budgetInfo: {
    flex: 1,
  },
  budgetName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  budgetPeriod: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  budgetAmount: {
    alignItems: 'flex-end',
  },
  budgetAmountText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  categoriesSection: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 12,
    marginTop: 12,
  },
  categoriesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  categoryBudgetItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  categoryName: {
    fontSize: 14,
    color: '#374151',
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
})
