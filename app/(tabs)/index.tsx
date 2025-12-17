import React, { useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator } from 'react-native'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { useFocusEffect } from 'expo-router'
import * as Location from 'expo-location'

// Import new components
import InflationRateCard from '@/components/InflationRateCard'
import BudgetOverviewCard from '@/components/BudgetOverviewCard'
import SavingsTipsCard from '@/components/SavingsTipsCard'
import LocalDealsCard from '@/components/LocalDealsCard'

interface BudgetSummary {
  totalBudget: number
  totalSpent: number
  percentage: number
  categories: Array<{
    id: string
    name: string
    icon: string
    budget: number
    spent: number
    percentage: number
  }>
}

interface SavingsTip {
  id: string
  title: string
  description: string
  icon: string
  priority: 'HIGH' | 'MEDIUM' | 'LOW'
  category: string
}

interface Deal {
  id: string
  product: string
  store: string
  oldPrice: number
  newPrice: number
  discount: number
  location: {
    lat: number
    lng: number
    address?: string
  }
  validUntil: string
  category?: string
  distance?: number
}

export default function DashboardScreen() {
  const { user } = useAuth()
  const [budgetSummary, setBudgetSummary] = useState<BudgetSummary | null>(null)
  const [personalizedTips, setPersonalizedTips] = useState<SavingsTip[]>([])
  const [nearbyDeals, setNearbyDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)

  useEffect(() => {
    fetchDashboardData()
    requestLocationPermission()
  }, [])

  useFocusEffect(
    React.useCallback(() => {
      // Refresh data when screen comes into focus
      fetchDashboardData()
    }, [])
  )

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({})
        setUserLocation({
          lat: location.coords.latitude,
          lng: location.coords.longitude
        })
        // Fetch deals with location
        fetchNearbyDeals(location.coords.latitude, location.coords.longitude)
      } else {
        console.log('📍 Location permission denied')
        // Fetch deals without location (will show all deals)
        fetchNearbyDeals()
      }
    } catch (error) {
      console.error('❌ Location permission error:', error)
      fetchNearbyDeals()
    }
  }

  const fetchDashboardData = async () => {
    try {
      console.log('📱 [Dashboard] Fetching all dashboard data...')

      // Fetch budget summary
      fetchBudgetSummary()

      // Fetch personalized tips
      fetchPersonalizedTips()

      // Fetch nearby deals (if location available)
      if (userLocation) {
        fetchNearbyDeals(userLocation.lat, userLocation.lng)
      }
    } catch (error: any) {
      console.error('❌ [Dashboard] Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const fetchBudgetSummary = async () => {
    try {
      console.log('💰 [Dashboard] Fetching budget summary...')
      const response = await api.budgets.getSummary()
      console.log('💰 [Dashboard] Budget summary response:', JSON.stringify(response.data, null, 2))

      const summary = response.data?.data || response.data
      setBudgetSummary(summary)
    } catch (error: any) {
      console.error('❌ [Dashboard] Failed to fetch budget summary:', error)
      console.error('❌ [Dashboard] Error details:', error.response?.data)
      // Set empty state if no budget exists
      setBudgetSummary({
        totalBudget: 0,
        totalSpent: 0,
        percentage: 0,
        categories: []
      })
    }
  }

  const fetchPersonalizedTips = async () => {
    try {
      console.log('💡 [Dashboard] Fetching personalized tips...')
      const response = await api.tips.getPersonalized()
      console.log('💡 [Dashboard] Tips response:', response.data)

      const tips = response.data?.data || response.data
      setPersonalizedTips(Array.isArray(tips) ? tips : [])
    } catch (error: any) {
      console.error('❌ [Dashboard] Failed to fetch tips:', error)
      setPersonalizedTips([])
    }
  }

  const fetchNearbyDeals = async (lat?: number, lng?: number) => {
    try {
      console.log('🏷️ [Dashboard] Fetching nearby deals...', { lat, lng })

      if (lat && lng) {
        const response = await api.deals.getNearby({ lat, lng, radius: 2 })
        console.log('🏷️ [Dashboard] Deals response:', response.data)

        const deals = response.data?.data || response.data
        setNearbyDeals(Array.isArray(deals) ? deals : [])
      } else {
        // TODO: Fetch all deals or skip if no location
        console.log('🏷️ [Dashboard] No location, skipping deals')
        setNearbyDeals([])
      }
    } catch (error: any) {
      console.error('❌ [Dashboard] Failed to fetch deals:', error)
      setNearbyDeals([])
    }
  }

  const onRefresh = () => {
    setRefreshing(true)
    fetchDashboardData()
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#4DD4D8" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    )
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#4DD4D8"
        />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome, {user?.name || 'User'}!</Text>
        <Text style={styles.subtitle}>Here's your financial overview</Text>
      </View>

      {/* 1. Inflation Rate Card (TOP PRIORITY) */}
      <InflationRateCard />

      {/* 2. Budget Overview Card (6 categories) */}
      {budgetSummary && budgetSummary.categories.length > 0 ? (
        <BudgetOverviewCard
          totalBudget={budgetSummary.totalBudget}
          totalSpent={budgetSummary.totalSpent}
          percentage={budgetSummary.percentage}
          categories={budgetSummary.categories}
        />
      ) : (
        <View style={styles.emptyBudgetCard}>
          <Text style={styles.emptyTitle}>No Budget Set</Text>
          <Text style={styles.emptyText}>
            Create a budget to start tracking your spending
          </Text>
        </View>
      )}

      {/* 3. Smart Savings Tips Card (First 3 tips) */}
      <SavingsTipsCard tips={personalizedTips.slice(0, 3)} />

      {/* 4. Local Deals Card (First 4 deals) */}
      {userLocation && <LocalDealsCard deals={nearbyDeals.slice(0, 4)} />}

      {/* Bottom spacing */}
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
  header: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 12,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#8B93B0',
    marginTop: 4,
  },
  emptyBudgetCard: {
    backgroundColor: '#1A2341',
    borderRadius: 16,
    padding: 40,
    marginHorizontal: 20,
    marginVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#8B93B0',
    textAlign: 'center',
  },
  bottomSpacing: {
    height: 40,
  },
})
