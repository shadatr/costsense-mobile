import React, { useState, useEffect, useCallback } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
} from 'react-native'
import { api } from '@/lib/api'
import { useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

interface Tip {
  id: string
  title: string
  description: string
  icon: string
  priority: 'HIGH' | 'MEDIUM' | 'LOW'
  category: string
  isActive: boolean
}

interface SavingsTracker {
  monthlySavings: number
  totalSavings: number
  tipsImplemented: number
  totalAvailableTips: number
  percentage: number
  savingsRate: number
}

type FilterType = 'ALL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'SAVED'

export default function TipsScreen() {
  const [tips, setTips] = useState<Tip[]>([])
  const [filteredTips, setFilteredTips] = useState<Tip[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('ALL')
  const [selectedTip, setSelectedTip] = useState<Tip | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)

  useFocusEffect(
    useCallback(() => {
      fetchTips()
    }, [])
  )

  const fetchTips = async () => {
    try {
      setLoading(true)
      const response = await api.tips.getPersonalized()
      const tipsData = response.data?.data || response.data
      console.log('💡 [Tips] Fetched tips:', tipsData?.length || 0)
      setTips(Array.isArray(tipsData) ? tipsData : [])
      setFilteredTips(Array.isArray(tipsData) ? tipsData : [])
    } catch (error: any) {
      console.error('❌ [Tips] Failed to fetch tips:', error)
      setTips([])
      setFilteredTips([])
    } finally {
      setLoading(false)
    }
  }

  const handleFilter = (filter: FilterType) => {
    setSelectedFilter(filter)
    if (filter === 'ALL') {
      setFilteredTips(tips)
    } else {
      setFilteredTips(tips.filter((tip) => tip.priority === filter))
    }
  }

  const handleTipPress = (tip: Tip) => {
    setSelectedTip(tip)
    setShowDetailModal(true)
  }

  const handleMarkComplete = async (tipId: string) => {
    try {
      await api.tips.submitFeedback(tipId, { helpful: true })
      setShowDetailModal(false)
      fetchTips() // Refresh
    } catch (error) {
      console.error('Failed to mark tip as complete:', error)
    }
  }

  const handleDismiss = async (tipId: string) => {
    try {
      await api.tips.submitFeedback(tipId, { helpful: false, dismiss: true })
      setShowDetailModal(false)
      fetchTips() // Refresh
    } catch (error) {
      console.error('Failed to dismiss tip:', error)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return '#5DD37E'
      case 'MEDIUM':
        return '#F59E0B'
      case 'LOW':
        return '#8B93B0'
      default:
        return '#8B93B0'
    }
  }

  const getPriorityBadgeStyle = (priority: string) => {
    return {
      backgroundColor: `${getPriorityColor(priority)}20`,
      borderColor: getPriorityColor(priority),
    }
  }

  const groupTipsByCategory = () => {
    const groups: { [key: string]: Tip[] } = {}
    filteredTips.forEach((tip) => {
      if (!groups[tip.category]) {
        groups[tip.category] = []
      }
      groups[tip.category].push(tip)
    })
    return groups
  }

  const getCategoryIcon = (category: string) => {
    switch (category.toUpperCase()) {
      case 'CRYPTO':
        return '🛡️'
      case 'RETAIL':
      case 'SHOPPING':
        return '🛒'
      case 'BANKING':
        return '💳'
      case 'TRANSPORT':
        return '🚌'
      case 'UTILITIES':
        return '💡'
      case 'FOOD':
        return '🍽️'
      default:
        return '💰'
    }
  }

  const getCategoryTitle = (category: string) => {
    switch (category.toUpperCase()) {
      case 'CRYPTO':
        return 'Inflation Protection'
      case 'RETAIL':
      case 'SHOPPING':
        return 'Shopping & Groceries'
      case 'BANKING':
        return 'Credit Cards & Banking'
      case 'TRANSPORT':
        return 'Transportation'
      case 'UTILITIES':
        return 'Utilities & Bills'
      case 'FOOD':
        return 'Food & Dining'
      default:
        return category
    }
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#4DD4D8" />
        <Text style={styles.loadingText}>Loading tips...</Text>
      </View>
    )
  }

  const groupedTips = groupTipsByCategory()
  const categories = Object.keys(groupedTips)

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Smart Savings Tips</Text>
        <Text style={styles.headerSubtitle}>Personalized recommendations for you</Text>
      </View>

      {/* Savings Tracker Card */}
      <View style={styles.trackerCard}>
        <View style={styles.trackerHeader}>
          <Ionicons name="trending-up" size={24} color="#5DD37E" />
          <Text style={styles.trackerTitle}>Your Savings</Text>
        </View>
        <View style={styles.trackerStats}>
          <View style={styles.trackerStat}>
            <Text style={styles.trackerValue}>₺0</Text>
            <Text style={styles.trackerLabel}>This Month</Text>
          </View>
          <View style={styles.trackerDivider} />
          <View style={styles.trackerStat}>
            <Text style={styles.trackerValue}>₺0</Text>
            <Text style={styles.trackerLabel}>Total Saved</Text>
          </View>
        </View>
        <Text style={styles.trackerHint}>Start implementing tips to track your savings!</Text>
      </View>

      {/* Filter Bar */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScrollContent}>
          {(['ALL', 'HIGH', 'MEDIUM'] as FilterType[]).map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterChip,
                selectedFilter === filter && styles.filterChipActive,
              ]}
              onPress={() => handleFilter(filter)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedFilter === filter && styles.filterChipTextActive,
                ]}
              >
                {filter === 'ALL' ? 'All Tips' : `${filter.charAt(0) + filter.slice(1).toLowerCase()} Priority`}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Tips List */}
      <ScrollView style={styles.tipsContainer} showsVerticalScrollIndicator={false}>
        {categories.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="bulb-outline" size={64} color="#8B93B0" />
            <Text style={styles.emptyText}>No tips available</Text>
            <Text style={styles.emptySubtext}>Check back later for personalized savings tips</Text>
          </View>
        ) : (
          categories.map((category) => (
            <View key={category} style={styles.categorySection}>
              <View style={styles.categoryHeader}>
                <Text style={styles.categoryIcon}>{getCategoryIcon(category)}</Text>
                <Text style={styles.categoryTitle}>{getCategoryTitle(category)}</Text>
              </View>
              {groupedTips[category].map((tip) => (
                <TouchableOpacity
                  key={tip.id}
                  style={styles.tipCard}
                  onPress={() => handleTipPress(tip)}
                >
                  <View style={styles.tipHeader}>
                    <Text style={styles.tipIcon}>{tip.icon}</Text>
                    <View style={styles.tipInfo}>
                      <Text style={styles.tipTitle}>{tip.title}</Text>
                      <View
                        style={[
                          styles.priorityBadge,
                          getPriorityBadgeStyle(tip.priority),
                        ]}
                      >
                        <Text
                          style={[
                            styles.priorityText,
                            { color: getPriorityColor(tip.priority) },
                          ]}
                        >
                          {tip.priority.toLowerCase()}
                        </Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#8B93B0" />
                  </View>
                  <Text style={styles.tipDescription} numberOfLines={2}>
                    {tip.description}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ))
        )}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Tip Detail Modal */}
      <Modal
        visible={showDetailModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetailModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedTip && (
              <>
                <View style={styles.modalHeader}>
                  <TouchableOpacity onPress={() => setShowDetailModal(false)}>
                    <Ionicons name="close" size={24} color="#FFFFFF" />
                  </TouchableOpacity>
                  <Text style={styles.modalTitle}>Tip Details</Text>
                  <View style={{ width: 24 }} />
                </View>

                <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                  <Text style={styles.modalIcon}>{selectedTip.icon}</Text>
                  <Text style={styles.modalTipTitle}>{selectedTip.title}</Text>
                  <View
                    style={[
                      styles.priorityBadge,
                      getPriorityBadgeStyle(selectedTip.priority),
                      { alignSelf: 'center', marginBottom: 16 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.priorityText,
                        { color: getPriorityColor(selectedTip.priority) },
                      ]}
                    >
                      {selectedTip.priority.toLowerCase()} priority
                    </Text>
                  </View>

                  <Text style={styles.modalDescription}>{selectedTip.description}</Text>

                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleMarkComplete(selectedTip.id)}
                    >
                      <Ionicons name="checkmark-circle" size={20} color="#5DD37E" />
                      <Text style={styles.actionButtonText}>Mark as Complete</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionButton, styles.dismissButton]}
                      onPress={() => handleDismiss(selectedTip.id)}
                    >
                      <Ionicons name="close-circle" size={20} color="#EF4444" />
                      <Text style={[styles.actionButtonText, { color: '#EF4444' }]}>
                        Dismiss
                      </Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#0A0E27',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#8B93B0',
    marginTop: 4,
  },
  trackerCard: {
    backgroundColor: '#1A2341',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  trackerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  trackerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 12,
  },
  trackerStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 12,
  },
  trackerStat: {
    flex: 1,
    alignItems: 'center',
  },
  trackerDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#ffffff20',
  },
  trackerValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#5DD37E',
  },
  trackerLabel: {
    fontSize: 14,
    color: '#8B93B0',
    marginTop: 4,
  },
  trackerHint: {
    fontSize: 12,
    color: '#8B93B0',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  filterContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  filterScrollContent: {
    paddingRight: 20,
  },
  filterChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#1A2341',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ffffff20',
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterChipActive: {
    backgroundColor: '#4DD4D8',
    borderColor: '#4DD4D8',
  },
  filterChipText: {
    fontSize: 13,
    color: '#8B93B0',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  tipsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  tipCard: {
    backgroundColor: '#1A2341',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tipIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  tipInfo: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  tipDescription: {
    fontSize: 14,
    color: '#8B93B0',
    lineHeight: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 60,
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
  bottomSpacing: {
    height: 40,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1A2341',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff10',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  modalBody: {
    padding: 20,
  },
  modalIcon: {
    fontSize: 64,
    textAlign: 'center',
    marginBottom: 16,
  },
  modalTipTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  modalDescription: {
    fontSize: 16,
    color: '#8B93B0',
    lineHeight: 24,
    marginBottom: 24,
  },
  modalActions: {
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0A0E27',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#5DD37E',
  },
  dismissButton: {
    borderColor: '#EF4444',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#5DD37E',
  },
})
