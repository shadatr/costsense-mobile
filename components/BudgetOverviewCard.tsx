import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'

interface CategoryBudget {
  id: string
  name: string
  icon: string
  budget: number
  spent: number
  percentage: number
}

interface BudgetOverviewProps {
  totalBudget: number
  totalSpent: number
  percentage: number
  categories: CategoryBudget[]
}

export default function BudgetOverviewCard({
  totalBudget,
  totalSpent,
  percentage,
  categories
}: BudgetOverviewProps) {
  const getProgressBarColor = (percent: number) => {
    if (percent >= 90) return '#EF4444' // Red
    if (percent >= 70) return '#F59E0B' // Yellow/Orange
    return '#5DD37E' // Green
  }

  const formatCurrency = (amount: number) => {
    return `₺${amount.toLocaleString('tr-TR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })}`
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Budget Overview</Text>
        <TouchableOpacity
          onPress={() => router.push('/budgets/new')}
          style={styles.editButton}
        >
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      {/* Total Budget Section */}
      <View style={styles.totalSection}>
        <View style={styles.totalHeader}>
          <Text style={styles.label}>Total Budget</Text>
          <Text style={styles.totalAmount}>{formatCurrency(totalBudget)}</Text>
        </View>
        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${Math.min(percentage, 100)}%`,
                backgroundColor: getProgressBarColor(percentage)
              }
            ]}
          />
        </View>
      </View>

      {/* Spent Summary */}
      <View style={styles.spentSection}>
        <View style={styles.spentRow}>
          <Text style={styles.spentLabel}>Spent</Text>
          <View style={styles.spentValueContainer}>
            <Text style={[styles.spentAmount, { color: getProgressBarColor(percentage) }]}>
              {formatCurrency(totalSpent)}
            </Text>
            <Text style={[styles.spentPercentage, { color: getProgressBarColor(percentage) }]}>
              ({percentage.toFixed(1)}%)
            </Text>
          </View>
        </View>
      </View>

      {/* Category Breakdown */}
      <View style={styles.categoriesSection}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={styles.categoryItem}
            onPress={() => {
              // TODO: Navigate to category details
              console.log('Navigate to category:', category.name)
            }}
            activeOpacity={0.7}
          >
            <View style={styles.categoryHeader}>
              <View style={styles.categoryNameContainer}>
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text style={styles.categoryName}>{category.name}</Text>
              </View>
              <View style={styles.categoryAmounts}>
                <Text style={styles.categorySpent}>{formatCurrency(category.spent)}</Text>
                <Text style={styles.categoryBudget}>/ {formatCurrency(category.budget)}</Text>
              </View>
            </View>

            <View style={styles.categoryProgressContainer}>
              <View
                style={[
                  styles.categoryProgressFill,
                  {
                    width: `${Math.min(category.percentage, 100)}%`,
                    backgroundColor: getProgressBarColor(category.percentage)
                  }
                ]}
              />
            </View>

            <Text style={[
              styles.categoryPercentage,
              { color: getProgressBarColor(category.percentage) }
            ]}>
              {category.percentage.toFixed(1)}%
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1A2341',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#4DD4D820',
  },
  editText: {
    color: '#4DD4D8',
    fontSize: 14,
    fontWeight: '600',
  },
  totalSection: {
    marginBottom: 16,
  },
  totalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    color: '#8B93B0',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  progressBarContainer: {
    height: 12,
    backgroundColor: '#ffffff10',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  spentSection: {
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#ffffff10',
    marginBottom: 20,
  },
  spentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  spentLabel: {
    fontSize: 16,
    color: '#8B93B0',
  },
  spentValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  spentAmount: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  spentPercentage: {
    fontSize: 16,
    fontWeight: '600',
  },
  categoriesSection: {
    gap: 16,
  },
  categoryItem: {
    backgroundColor: '#141B34',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffffff08',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryIcon: {
    fontSize: 20,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  categoryAmounts: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  categorySpent: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4DD4D8',
  },
  categoryBudget: {
    fontSize: 14,
    color: '#8B93B0',
  },
  categoryProgressContainer: {
    height: 8,
    backgroundColor: '#ffffff10',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  categoryProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  categoryPercentage: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },
})
