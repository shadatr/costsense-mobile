import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { api } from '@/lib/api'
import { Ionicons } from '@expo/vector-icons'
import { VictoryPie, VictoryBar, VictoryChart, VictoryAxis, VictoryTheme } from 'victory-native'

const { width } = Dimensions.get('window')

interface AnalyticsSummary {
  spendingByCategory: Array<{
    category: string
    amount: number
    percentage: number
  }>
  dailySpending: Array<{
    date: string
    amount: number
  }>
  categoryComparison: Array<{
    category: string
    budget: number
    spent: number
    percentage: number
    status: 'on_track' | 'warning' | 'over'
  }>
  stats: {
    busiestDay: {
      date: string
      amount: number
    }
    topCategory: {
      name: string
      amount: number
    }
    mostFrequentMerchant: {
      name: string
      count: number
    }
    averageTransaction: number
  }
}

export default function ExpenseAnalyticsScreen() {
  const { month } = useLocalSearchParams()
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [month])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const monthParam = month || new Date().toISOString().slice(0, 7)
      console.log('📊 [Analytics] Fetching for month:', monthParam)

      const response = await api.analytics.getAnalyticsSummary({ month: monthParam as string })
      const data = response.data?.data || response.data
      console.log('📊 [Analytics] Data:', data)
      setAnalytics(data)
    } catch (error: any) {
      console.error('❌ [Analytics] Failed to fetch:', error)
      setAnalytics(null)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#4DD4D8" />
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    )
  }

  if (!analytics) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Ionicons name="bar-chart-outline" size={64} color="#8B93B0" />
        <Text style={styles.emptyText}>No analytics available</Text>
        <Text style={styles.emptySubtext}>Add some expenses to see insights</Text>
      </View>
    )
  }

  // Prepare data for Victory charts
  const categoryColors = ['#4DD4D8', '#E8A547', '#5DD37E', '#EF4444', '#8B5CF6', '#F59E0B']

  const pieData = analytics.spendingByCategory.slice(0, 6).map((item, index) => ({
    x: item.category,
    y: item.amount,
    label: `${item.percentage}%`,
  }))

  const barData = analytics.dailySpending
    .filter((item) => item.amount > 0)
    .slice(0, 15) // Show only first 15 days for readability
    .map((item) => ({
      x: new Date(item.date).getDate().toString(),
      y: item.amount,
    }))

  const comparisonData = analytics.categoryComparison.map((item) => ({
    category: item.category,
    budget: item.budget,
    spent: item.spent,
  }))

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Expense Analytics</Text>
        <View style={styles.backButton} />
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="calendar" size={24} color="#4DD4D8" />
          <Text style={styles.statLabel}>Busiest Day</Text>
          <Text style={styles.statValue}>
            {new Date(analytics.stats.busiestDay.date).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })}
          </Text>
          <Text style={styles.statAmount}>₺{analytics.stats.busiestDay.amount.toFixed(0)}</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="trending-up" size={24} color="#5DD37E" />
          <Text style={styles.statLabel}>Top Category</Text>
          <Text style={styles.statValue}>{analytics.stats.topCategory.name}</Text>
          <Text style={styles.statAmount}>₺{analytics.stats.topCategory.amount.toFixed(0)}</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="storefront" size={24} color="#E8A547" />
          <Text style={styles.statLabel}>Most Frequent</Text>
          <Text style={styles.statValue} numberOfLines={1}>
            {analytics.stats.mostFrequentMerchant.name}
          </Text>
          <Text style={styles.statAmount}>{analytics.stats.mostFrequentMerchant.count}x</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="calculator" size={24} color="#8B5CF6" />
          <Text style={styles.statLabel}>Avg Transaction</Text>
          <Text style={styles.statValue}>Per expense</Text>
          <Text style={styles.statAmount}>₺{analytics.stats.averageTransaction.toFixed(0)}</Text>
        </View>
      </View>

      {/* Chart 1: Spending by Category (Pie Chart) */}
      {analytics.spendingByCategory.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Spending by Category</Text>
          <View style={styles.chartContainer}>
            <VictoryPie
              data={pieData}
              colorScale={categoryColors}
              width={width - 40}
              height={280}
              padding={{ top: 20, bottom: 60, left: 60, right: 60 }}
              innerRadius={60}
              labelRadius={90}
              style={{
                labels: {
                  fill: '#FFFFFF',
                  fontSize: 14,
                  fontWeight: 'bold',
                },
                data: {
                  stroke: '#0A0E27',
                  strokeWidth: 2,
                },
              }}
            />
          </View>
          {/* Legend */}
          <View style={styles.legend}>
            {analytics.spendingByCategory.slice(0, 6).map((item, index) => (
              <View key={item.category} style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: categoryColors[index] }]} />
                <Text style={styles.legendText}>{item.category}</Text>
                <Text style={styles.legendAmount}>₺{item.amount.toFixed(0)}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Chart 2: Daily Spending (Bar Chart) */}
      {analytics.dailySpending.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Daily Spending (First 15 Days)</Text>
          <View style={styles.chartContainer}>
            <VictoryChart
              width={width - 40}
              height={280}
              padding={{ top: 20, bottom: 40, left: 60, right: 20 }}
              domainPadding={{ x: 10 }}
            >
              <VictoryAxis
                style={{
                  axis: { stroke: '#ffffff20' },
                  tickLabels: { fill: '#8B93B0', fontSize: 12 },
                  grid: { stroke: 'none' },
                }}
              />
              <VictoryAxis
                dependentAxis
                style={{
                  axis: { stroke: '#ffffff20' },
                  tickLabels: { fill: '#8B93B0', fontSize: 12 },
                  grid: { stroke: '#ffffff10', strokeDasharray: '5,5' },
                }}
              />
              <VictoryBar
                data={barData}
                style={{
                  data: {
                    fill: '#4DD4D8',
                    stroke: '#4DD4D8',
                    strokeWidth: 1,
                  },
                }}
                cornerRadius={{ top: 4 }}
                barWidth={15}
              />
            </VictoryChart>
          </View>
        </View>
      )}

      {/* Chart 3: Budget vs Spent (Horizontal Bars) */}
      {analytics.categoryComparison.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Budget vs Spent by Category</Text>
          <View style={styles.comparisonContainer}>
            {analytics.categoryComparison.map((item) => {
              const percentage = item.budget > 0 ? (item.spent / item.budget) * 100 : 0
              const statusColor =
                item.status === 'over' ? '#EF4444' : item.status === 'warning' ? '#F59E0B' : '#5DD37E'

              return (
                <View key={item.category} style={styles.comparisonItem}>
                  <View style={styles.comparisonHeader}>
                    <Text style={styles.comparisonCategory}>{item.category}</Text>
                    <Text style={styles.comparisonPercentage} style={{ color: statusColor }}>
                      {percentage.toFixed(0)}%
                    </Text>
                  </View>
                  <View style={styles.comparisonBarContainer}>
                    <View style={styles.comparisonBarBackground}>
                      <View
                        style={[
                          styles.comparisonBarFill,
                          {
                            width: `${Math.min(percentage, 100)}%`,
                            backgroundColor: statusColor,
                          },
                        ]}
                      />
                    </View>
                  </View>
                  <View style={styles.comparisonAmounts}>
                    <Text style={styles.comparisonAmount}>
                      Spent: ₺{item.spent.toFixed(0)}
                    </Text>
                    <Text style={styles.comparisonAmount}>
                      Budget: ₺{item.budget.toFixed(0)}
                    </Text>
                  </View>
                </View>
              )
            })}
          </View>
        </View>
      )}

      <View style={styles.bottomSpacing} />
    </ScrollView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#0A0E27',
  },
  backButton: {
    padding: 8,
    width: 40,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: (width - 52) / 2,
    backgroundColor: '#1A2341',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ffffff10',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#8B93B0',
    marginTop: 8,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 4,
    textAlign: 'center',
  },
  statAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4DD4D8',
    marginTop: 4,
  },
  chartCard: {
    backgroundColor: '#1A2341',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: 'center',
  },
  legend: {
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 12,
  },
  legendText: {
    flex: 1,
    fontSize: 14,
    color: '#FFFFFF',
  },
  legendAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8B93B0',
  },
  comparisonContainer: {
    gap: 16,
  },
  comparisonItem: {
    gap: 8,
  },
  comparisonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  comparisonCategory: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  comparisonPercentage: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  comparisonBarContainer: {
    width: '100%',
  },
  comparisonBarBackground: {
    width: '100%',
    height: 12,
    backgroundColor: '#0A0E27',
    borderRadius: 6,
    overflow: 'hidden',
  },
  comparisonBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  comparisonAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  comparisonAmount: {
    fontSize: 12,
    color: '#8B93B0',
  },
  bottomSpacing: {
    height: 40,
  },
})
