import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

interface SavingsTip {
  id: string
  title: string
  description: string
  icon: string
  priority: 'HIGH' | 'MEDIUM' | 'LOW'
  category: string
}

interface SavingsTipsCardProps {
  tips: SavingsTip[]
  onViewAll?: () => void
}

export default function SavingsTipsCard({ tips, onViewAll }: SavingsTipsCardProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return '#5DD37E'
      case 'MEDIUM': return '#F59E0B'
      case 'LOW': return '#8B93B0'
      default: return '#8B93B0'
    }
  }

  const getPriorityBadgeStyle = (priority: string) => {
    return {
      backgroundColor: getPriorityColor(priority) + '20',
      borderColor: getPriorityColor(priority) + '40',
    }
  }

  const handleViewAll = () => {
    if (onViewAll) {
      onViewAll()
    } else {
      router.push('/(tabs)/tips')
    }
  }

  const handleTipPress = (tipId: string) => {
    // TODO: Navigate to tip details or mark as viewed
    console.log('Tip pressed:', tipId)
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.icon}>💡</Text>
          <Text style={styles.title}>Smart Savings Tips</Text>
        </View>
        <TouchableOpacity onPress={handleViewAll} style={styles.viewAllButton}>
          <Text style={styles.viewAllText}>More Tips</Text>
          <Ionicons name="chevron-forward" size={16} color="#4DD4D8" />
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>Personalized for you based on your spending</Text>

      <View style={styles.tipsContainer}>
        {tips.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No tips available</Text>
            <Text style={styles.emptySubtext}>
              Complete your budget setup for personalized tips
            </Text>
          </View>
        ) : (
          tips.map((tip) => (
            <TouchableOpacity
              key={tip.id}
              style={styles.tipItem}
              onPress={() => handleTipPress(tip.id)}
              activeOpacity={0.7}
            >
              <View style={styles.tipHeader}>
                <View style={styles.tipTitleContainer}>
                  <Text style={styles.tipIcon}>{tip.icon}</Text>
                  <Text style={styles.tipTitle}>{tip.title}</Text>
                </View>
                <View style={[
                  styles.priorityBadge,
                  getPriorityBadgeStyle(tip.priority)
                ]}>
                  <Text style={[
                    styles.priorityText,
                    { color: getPriorityColor(tip.priority) }
                  ]}>
                    {tip.priority.toLowerCase()}
                  </Text>
                </View>
              </View>

              <Text style={styles.tipDescription} numberOfLines={2}>
                {tip.description}
              </Text>

              <View style={styles.tipFooter}>
                <Text style={styles.categoryText}>{tip.category}</Text>
                <Ionicons name="chevron-forward" size={16} color="#8B93B0" />
              </View>
            </TouchableOpacity>
          ))
        )}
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
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    fontSize: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  viewAllText: {
    color: '#4DD4D8',
    fontSize: 14,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
    color: '#8B93B0',
    marginBottom: 16,
  },
  tipsContainer: {
    gap: 12,
  },
  tipItem: {
    backgroundColor: '#141B34',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffffff08',
  },
  tipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  tipTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  tipIcon: {
    fontSize: 20,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'lowercase',
  },
  tipDescription: {
    fontSize: 14,
    color: '#8B93B0',
    lineHeight: 20,
    marginBottom: 12,
  },
  tipFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 12,
    color: '#4DD4D8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B93B0',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
})
