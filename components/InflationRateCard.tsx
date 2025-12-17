import React, { useState, useEffect } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native'
import { api } from '@/lib/api'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'

interface InflationData {
  currentRate: number
  predictedRate: number
  trend: 'up' | 'down' | 'stable'
  lastUpdated: string
  categoryRates?: {
    food?: number
    housing?: number
    transport?: number
    healthcare?: number
  }
}

export default function InflationRateCard() {
  const [data, setData] = useState<InflationData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInflationData()
  }, [])

  const fetchInflationData = async () => {
    try {
      console.log('📊 [InflationCard] Fetching inflation data...')
      const response = await api.inflation.getCurrent()
      console.log('📊 [InflationCard] Response:', response.data)

      // Backend returns { status: 'success', data: {...} }
      const inflationData = response.data?.data || response.data
      setData(inflationData)
    } catch (error: any) {
      console.error('❌ [InflationCard] Failed to fetch inflation:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTrendIcon = () => {
    if (!data) return '→'
    switch (data.trend) {
      case 'up': return '↗'
      case 'down': return '↘'
      default: return '→'
    }
  }

  const getTrendColor = () => {
    if (!data) return '#8B93B0'
    switch (data.trend) {
      case 'up': return '#EF4444'
      case 'down': return '#5DD37E'
      default: return '#8B93B0'
    }
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    } catch {
      return 'N/A'
    }
  }

  if (loading) {
    return (
      <View style={[styles.card, styles.loadingCard]}>
        <ActivityIndicator size="large" color="#FFFFFF" />
      </View>
    )
  }

  if (!data) {
    return (
      <View style={[styles.card, styles.errorCard]}>
        <Text style={styles.errorText}>Unable to load inflation data</Text>
      </View>
    )
  }

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        // TODO: Navigate to detailed inflation screen
        console.log('Navigate to inflation details')
      }}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <View style={styles.flagContainer}>
          <Text style={styles.flag}>🇹🇷</Text>
          <Text style={styles.title}>Turkey Inflation Rate</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
      </View>

      <View style={styles.rateContainer}>
        <View style={styles.currentRateSection}>
          <Text style={styles.currentRate}>{data.currentRate.toFixed(1)}%</Text>
          <View style={[styles.trendBadge, { backgroundColor: getTrendColor() + '20' }]}>
            <Text style={[styles.trendText, { color: getTrendColor() }]}>
              {getTrendIcon()} {data.trend.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.predictionSection}>
          <Text style={styles.label}>Predicted Rate</Text>
          <Text style={styles.predictedRate}>{data.predictedRate.toFixed(1)}%</Text>
        </View>
      </View>

      <Text style={styles.lastUpdated}>
        Last updated: {formatDate(data.lastUpdated)}
      </Text>

      <Text style={styles.hint}>
        Tap to see detailed breakdown by category
      </Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#E8A547',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  loadingCard: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 200,
  },
  errorCard: {
    backgroundColor: '#1A2341',
    justifyContent: 'center',
    alignItems: 'center',
    height: 150,
  },
  errorText: {
    color: '#8B93B0',
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  flagContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  flag: {
    fontSize: 24,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  rateContainer: {
    marginVertical: 12,
  },
  currentRateSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  currentRate: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  trendBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  trendText: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#FFFFFF40',
    marginVertical: 12,
  },
  predictionSection: {
    marginTop: 8,
  },
  label: {
    fontSize: 14,
    color: '#FFFFFFCC',
    marginBottom: 4,
  },
  predictedRate: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#EF4444',
  },
  lastUpdated: {
    fontSize: 12,
    color: '#FFFFFFAA',
    marginTop: 8,
  },
  hint: {
    fontSize: 12,
    color: '#FFFFFF99',
    marginTop: 8,
    fontStyle: 'italic',
  },
})
