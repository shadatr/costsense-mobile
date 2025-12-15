import React, { useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator } from 'react-native'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { DashboardSummary } from '@/types'
// import { VictoryPie } from 'victory-native'

export default function DashboardScreen() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchDashboard = async () => {
    try {
      console.log('📱 [Mobile] Fetching dashboard data...')
      const response = await api.analytics.getSummary()
      console.log('📱 [Mobile] Full response:', JSON.stringify(response, null, 2))
      console.log('📱 [Mobile] response.data:', JSON.stringify(response.data, null, 2))
      console.log('📱 [Mobile] response.data.data:', JSON.stringify(response.data?.data, null, 2))

      // Backend returns { status: 'success', data: {...} }
      const dashboardData = response.data?.data || response.data
      console.log('📱 [Mobile] Setting dashboard data:', JSON.stringify(dashboardData, null, 2))
      setData(dashboardData)
    } catch (error: any) {
      console.error('❌ [Mobile] Failed to fetch dashboard:', error)
      console.error('❌ [Mobile] Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const onRefresh = () => {
    setRefreshing(true)
    fetchDashboard()
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    )
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome, {user?.name || 'User'}!</Text>
        <Text style={styles.subtitle}>Here's your financial overview</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Expenses</Text>
          <Text style={styles.statValue}>₺{data?.totalExpenses?.toFixed(2) || '0.00'}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Budget Usage</Text>
          <Text style={styles.statValue}>{data?.budgetUsage?.toFixed(0) || '0'}%</Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Income</Text>
          <Text style={styles.statValue}>₺{data?.totalIncome?.toFixed(2) || '0.00'}</Text>
        </View>
      </View>

      {/* Category Pie Chart */}
      {/* {data?.categoryBreakdown && data.categoryBreakdown.length > 0 && (
        <View style={styles.chartContainer}>
          <Text style={styles.sectionTitle}>Spending by Category</Text>
          <VictoryPie
            data={data.categoryBreakdown.map((item) => ({
              x: item.category,
              y: item.amount,
            }))}
            colorScale={data.categoryBreakdown.map((c) => c.color)}
            height={250}
            padding={{ top: 20, bottom: 40, left: 40, right: 40 }}
            style={{
              labels: { fontSize: 12, fill: '#374151' },
            }}
          />
        </View>
      )} */}

      {/* Recent Expenses */}
      {data?.recentExpenses && data.recentExpenses.length > 0 && (
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Recent Expenses</Text>
          {data.recentExpenses.map((expense) => (
            <View key={expense.id} style={styles.expenseItem}>
              <Text style={styles.expenseIcon}>{expense.category?.icon || '💰'}</Text>
              <View style={styles.expenseDetails}>
                <Text style={styles.expenseDescription}>
                  {expense.description || 'No description'}
                </Text>
                <Text style={styles.expenseCategory}>
                  {expense.category?.name || 'Uncategorized'}
                </Text>
                <Text style={styles.expenseDate}>
                  {new Date(expense.date).toLocaleDateString()}
                </Text>
              </View>
              <Text style={styles.expenseAmount}>₺{expense.amount.toFixed(2)}</Text>
            </View>
          ))}
        </View>
      )}

      {!data?.recentExpenses?.length && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No expenses yet</Text>
          <Text style={styles.emptySubtext}>Start tracking your expenses to see insights</Text>
        </View>
      )}
    </ScrollView>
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
    padding: 20,
    paddingTop: 60,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 16,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statLabel: {
    color: '#6B7280',
    fontSize: 14,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  chartContainer: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  recentSection: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  expenseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  expenseIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  expenseDetails: {
    flex: 1,
  },
  expenseDescription: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  expenseCategory: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  expenseDate: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  expenseAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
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
