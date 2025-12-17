import React, { useState, useEffect, useCallback } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { api } from '@/lib/api'
import { Expense } from '@/types'
import { Ionicons } from '@expo/vector-icons'

interface MonthlySummary {
  month: string
  totalSpent: number
  transactionCount: number
  averagePerDay: number
  daysInMonth: number
  daysRemaining: number
  topCategory: string
  comparisonLastMonth: {
    percentageChange: number
    amountChange: number
  }
}

export default function ExpensesScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchExpenses = async () => {
    try {
      console.log('📱 [Expenses] Fetching expenses for month:', formatMonthParam(currentMonth))
      const monthStr = formatMonthParam(currentMonth)

      // Calculate start and end of month
      const startDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1)
      const endDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0)

      const response = await api.expenses.getAll({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        limit: 100,
      })

      const expensesData = response.data?.data?.expenses || response.data?.data || response.data
      console.log('📱 [Expenses] Fetched expenses:', expensesData?.length || 0, 'items')
      setExpenses(expensesData || [])
    } catch (error: any) {
      console.error('❌ [Expenses] Failed to fetch expenses:', error)
      Alert.alert('Error', error.response?.data?.error || 'Failed to load expenses')
      setExpenses([])
    }
  }

  const fetchMonthlySummary = async () => {
    try {
      const monthStr = formatMonthParam(currentMonth)
      console.log('📊 [Expenses] Fetching summary for:', monthStr)

      const response = await api.expenses.getMonthlySummary({ month: monthStr })
      const summary = response.data?.data || response.data
      console.log('📊 [Expenses] Summary:', summary)
      setMonthlySummary(summary)
    } catch (error: any) {
      console.error('❌ [Expenses] Failed to fetch summary:', error)
      setMonthlySummary(null)
    }
  }

  const loadData = async () => {
    setLoading(true)
    await Promise.all([fetchExpenses(), fetchMonthlySummary()])
    setLoading(false)
  }

  useFocusEffect(
    useCallback(() => {
      loadData()
    }, [currentMonth])
  )

  const formatMonthParam = (date: Date): string => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    return `${year}-${month}`
  }

  const formatMonthDisplay = (date: Date): string => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    const now = new Date()
    const nextMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    // Don't go beyond current month
    if (nextMonth <= now) {
      setCurrentMonth(nextMonth)
    }
  }

  const handleDelete = async (id: string) => {
    Alert.alert('Delete Expense', 'Are you sure you want to delete this expense?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.expenses.delete(id)
            setExpenses(expenses.filter((e) => e.id !== id))
            fetchMonthlySummary() // Refresh summary
          } catch (error: any) {
            console.error('Failed to delete expense:', error)
            Alert.alert('Error', 'Failed to delete expense')
          }
        },
      },
    ])
  }

  const groupExpensesByDate = (expenses: Expense[]) => {
    const grouped: { [key: string]: Expense[] } = {}

    expenses.forEach((expense) => {
      const date = new Date(expense.date)
      const today = new Date()
      const yesterday = new Date(today)
      yesterday.setDate(yesterday.getDate() - 1)

      let dateKey: string

      if (date.toDateString() === today.toDateString()) {
        dateKey = 'Today'
      } else if (date.toDateString() === yesterday.toDateString()) {
        dateKey = 'Yesterday'
      } else {
        dateKey = date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      }

      if (!grouped[dateKey]) {
        grouped[dateKey] = []
      }
      grouped[dateKey].push(expense)
    })

    return grouped
  }

  const renderExpenseItem = (item: Expense) => (
    <TouchableOpacity
      style={styles.expenseCard}
      onPress={() => router.push(`/expenses/${item.id}/edit`)}
      onLongPress={() => handleDelete(item.id)}
    >
      <View style={styles.expenseHeader}>
        <Text style={styles.expenseIcon}>{item.category?.icon || '💰'}</Text>
        <View style={styles.expenseInfo}>
          <Text style={styles.expenseDescription}>{item.description || 'No description'}</Text>
          <Text style={styles.expenseCategory}>{item.category?.name || 'Uncategorized'}</Text>
          <Text style={styles.expenseTime}>
            {new Date(item.date).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
        <View style={styles.expenseRight}>
          <Text style={styles.expenseAmount}>₺{item.amount.toFixed(2)}</Text>
          <Ionicons name="chevron-forward" size={20} color="#8B93B0" />
        </View>
      </View>
    </TouchableOpacity>
  )

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#4DD4D8" />
        <Text style={styles.loadingText}>Loading expenses...</Text>
      </View>
    )
  }

  const groupedExpenses = groupExpensesByDate(expenses)
  const dateKeys = Object.keys(groupedExpenses)

  const filteredExpenses = searchQuery
    ? expenses.filter(
        (exp) =>
          exp.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          exp.category?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          exp.amount.toString().includes(searchQuery)
      )
    : expenses

  return (
    <View style={styles.container}>
      {/* Month Selector Header */}
      <View style={styles.monthSelector}>
        <TouchableOpacity onPress={goToPreviousMonth} style={styles.monthArrow}>
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.monthInfo}>
          <Text style={styles.monthText}>{formatMonthDisplay(currentMonth)}</Text>
          {monthlySummary && (
            <>
              <Text style={styles.totalSpent}>₺{monthlySummary.totalSpent.toFixed(2)} spent</Text>
              <View style={styles.statsRow}>
                <Text style={styles.statText}>{monthlySummary.transactionCount} transactions</Text>
                <Text style={styles.statDivider}>•</Text>
                <Text style={styles.statText}>₺{monthlySummary.averagePerDay.toFixed(0)}/day avg</Text>
              </View>
              {monthlySummary.comparisonLastMonth.percentageChange !== 0 && (
                <View style={styles.comparisonRow}>
                  <Ionicons
                    name={
                      monthlySummary.comparisonLastMonth.percentageChange > 0
                        ? 'trending-up'
                        : 'trending-down'
                    }
                    size={16}
                    color={monthlySummary.comparisonLastMonth.percentageChange > 0 ? '#EF4444' : '#5DD37E'}
                  />
                  <Text
                    style={[
                      styles.comparisonText,
                      {
                        color:
                          monthlySummary.comparisonLastMonth.percentageChange > 0 ? '#EF4444' : '#5DD37E',
                      },
                    ]}
                  >
                    {monthlySummary.comparisonLastMonth.percentageChange > 0 ? '+' : ''}
                    {monthlySummary.comparisonLastMonth.percentageChange.toFixed(1)}% vs last month
                  </Text>
                </View>
              )}
            </>
          )}
        </View>

        <TouchableOpacity
          onPress={goToNextMonth}
          style={[styles.monthArrow, currentMonth >= new Date() && styles.monthArrowDisabled]}
          disabled={currentMonth >= new Date()}
        >
          <Ionicons name="chevron-forward" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#8B93B0" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search expenses..."
          placeholderTextColor="#8B93B0"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery !== '' && (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
            <Ionicons name="close-circle" size={20} color="#8B93B0" />
          </TouchableOpacity>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.headerActions}>
        <TouchableOpacity
          style={styles.analyticsButton}
          onPress={() => router.push(`/expenses/analytics?month=${formatMonthParam(currentMonth)}`)}
        >
          <Ionicons name="bar-chart" size={20} color="#4DD4D8" />
          <Text style={styles.analyticsButtonText}>Analytics</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.addButton} onPress={() => router.push('/expenses/new')}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add Expense</Text>
        </TouchableOpacity>
      </View>

      {/* Expenses List */}
      {filteredExpenses.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="receipt-outline" size={64} color="#8B93B0" />
          <Text style={styles.emptyText}>
            {searchQuery ? 'No expenses found' : 'No expenses this month'}
          </Text>
          <Text style={styles.emptySubtext}>
            {searchQuery
              ? 'Try a different search term'
              : 'Tap the + button to add your first expense'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={dateKeys}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.listContent}
          renderItem={({ item: dateKey }) => (
            <View key={dateKey}>
              <View style={styles.dateSeparator}>
                <View style={styles.dateLine} />
                <Text style={styles.dateText}>{dateKey}</Text>
                <View style={styles.dateLine} />
              </View>
              {groupedExpenses[dateKey].map((expense) => (
                <View key={expense.id}>{renderExpenseItem(expense)}</View>
              ))}
            </View>
          )}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E27',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#8B93B0',
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#0A0E27',
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff10',
  },
  monthArrow: {
    padding: 8,
  },
  monthArrowDisabled: {
    opacity: 0.3,
  },
  monthInfo: {
    flex: 1,
    alignItems: 'center',
  },
  monthText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  totalSpent: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4DD4D8',
    marginBottom: 4,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statText: {
    fontSize: 14,
    color: '#8B93B0',
  },
  statDivider: {
    fontSize: 14,
    color: '#8B93B0',
  },
  comparisonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  comparisonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2341',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
  },
  clearButton: {
    padding: 4,
  },
  headerActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  analyticsButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A2341',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#4DD4D8',
  },
  analyticsButtonText: {
    color: '#4DD4D8',
    fontWeight: '600',
    fontSize: 16,
  },
  addButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4DD4D8',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  listContent: {
    padding: 20,
    paddingTop: 8,
  },
  dateSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dateLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#ffffff10',
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8B93B0',
    marginHorizontal: 12,
    textTransform: 'uppercase',
  },
  expenseCard: {
    backgroundColor: '#1A2341',
    marginBottom: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  expenseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  expenseIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  expenseInfo: {
    flex: 1,
  },
  expenseDescription: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  expenseCategory: {
    fontSize: 14,
    color: '#8B93B0',
    marginTop: 2,
  },
  expenseTime: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  expenseRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  expenseAmount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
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
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8B93B0',
    textAlign: 'center',
  },
})
