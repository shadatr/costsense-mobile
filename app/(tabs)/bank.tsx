import React, { useState, useEffect, useCallback } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native'
import { api } from '@/lib/api'
import { useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

interface BankAccount {
  id: string
  bankName: string
  accountNumber: string
  accountType: 'checking' | 'savings' | 'credit'
  balance: number
  currency: string
  isActive: boolean
}

interface FinancialSummary {
  totalBalance: number
  accountBreakdown: {
    checking: number
    savings: number
    creditDebt: number
  }
  netWorth: number
  monthlyChange: {
    amount: number
    percentage: number
  }
}

export default function BankScreen() {
  const [accounts, setAccounts] = useState<BankAccount[]>([])
  const [summary, setSummary] = useState<FinancialSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useFocusEffect(
    useCallback(() => {
      loadBankData()
    }, [])
  )

  const loadBankData = async () => {
    try {
      setLoading(true)
      await Promise.all([fetchAccounts(), fetchSummary()])
    } catch (error) {
      console.error('Failed to load bank data:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const fetchAccounts = async () => {
    try {
      const response = await api.bankAccounts.getAll()
      const accountsData = response.data?.data?.bankAccounts || response.data?.data || response.data
      console.log('🏦 [Bank] Fetched accounts:', accountsData?.length || 0)
      setAccounts(Array.isArray(accountsData) ? accountsData : [])
    } catch (error: any) {
      console.error('❌ [Bank] Failed to fetch accounts:', error)
      setAccounts([])
    }
  }

  const fetchSummary = async () => {
    try {
      const response = await api.bankAccounts.getSummary()
      const summaryData = response.data?.data || response.data
      console.log('💰 [Bank] Fetched summary:', summaryData)
      setSummary(summaryData)
    } catch (error: any) {
      console.error('❌ [Bank] Failed to fetch summary:', error)
      setSummary(null)
    }
  }

  const handleAddAccount = () => {
    Alert.alert(
      'Add Bank Account',
      'Bank integration coming soon! This feature will allow you to connect your Turkish bank accounts.',
      [{ text: 'OK' }]
    )
  }

  const handleAccountPress = (account: BankAccount) => {
    Alert.alert(
      account.bankName,
      `Account: ${account.accountNumber}\nBalance: ₺${account.balance.toFixed(2)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sync Now', onPress: () => handleSyncAccount(account.id) },
      ]
    )
  }

  const handleSyncAccount = async (accountId: string) => {
    try {
      const response = await api.bankAccounts.sync(accountId)
      Alert.alert('Success', 'Account synced successfully!')
      loadBankData()
    } catch (error: any) {
      console.error('❌ [Bank] Failed to sync account:', error)
      Alert.alert('Error', 'Failed to sync account. Please try again.')
    }
  }

  const handleSync = () => {
    Alert.alert('Sync Accounts', 'Manual sync feature coming soon!', [{ text: 'OK' }])
  }

  const onRefresh = () => {
    setRefreshing(true)
    loadBankData()
  }

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'checking':
        return 'card-outline'
      case 'savings':
        return 'wallet-outline'
      case 'credit':
        return 'card'
      default:
        return 'card-outline'
    }
  }

  const getAccountTypeLabel = (type: string) => {
    switch (type) {
      case 'checking':
        return 'Checking'
      case 'savings':
        return 'Savings'
      case 'credit':
        return 'Credit Card'
      default:
        return type
    }
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#4DD4D8" />
        <Text style={styles.loadingText}>Loading bank accounts...</Text>
      </View>
    )
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4DD4D8" />}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Bank Accounts</Text>
        <Text style={styles.headerSubtitle}>Manage your connected accounts</Text>
      </View>

      {/* Financial Summary Card */}
      {summary && (
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Ionicons name="analytics" size={24} color="#4DD4D8" />
            <Text style={styles.summaryTitle}>Financial Summary</Text>
          </View>

          <View style={styles.summaryMain}>
            <Text style={styles.summaryLabel}>Net Worth</Text>
            <Text style={styles.summaryValue}>₺{summary.netWorth.toFixed(2)}</Text>
            {summary.monthlyChange.percentage !== 0 && (
              <View style={styles.changeRow}>
                <Ionicons
                  name={summary.monthlyChange.percentage > 0 ? 'trending-up' : 'trending-down'}
                  size={16}
                  color={summary.monthlyChange.percentage > 0 ? '#5DD37E' : '#EF4444'}
                />
                <Text
                  style={[
                    styles.changeText,
                    { color: summary.monthlyChange.percentage > 0 ? '#5DD37E' : '#EF4444' },
                  ]}
                >
                  {summary.monthlyChange.percentage > 0 ? '+' : ''}
                  {summary.monthlyChange.percentage.toFixed(1)}% this month
                </Text>
              </View>
            )}
          </View>

          <View style={styles.breakdownRow}>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabel}>Checking</Text>
              <Text style={styles.breakdownValue}>₺{summary.accountBreakdown.checking.toFixed(0)}</Text>
            </View>
            <View style={styles.breakdownDivider} />
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabel}>Savings</Text>
              <Text style={styles.breakdownValue}>₺{summary.accountBreakdown.savings.toFixed(0)}</Text>
            </View>
            <View style={styles.breakdownDivider} />
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabel}>Credit Debt</Text>
              <Text style={[styles.breakdownValue, { color: '#EF4444' }]}>
                ₺{Math.abs(summary.accountBreakdown.creditDebt).toFixed(0)}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Connected Accounts Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Connected Accounts</Text>
          <TouchableOpacity onPress={handleSync} style={styles.syncButton}>
            <Ionicons name="sync" size={20} color="#4DD4D8" />
          </TouchableOpacity>
        </View>

        {accounts.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="wallet-outline" size={64} color="#8B93B0" />
            <Text style={styles.emptyText}>No bank accounts connected</Text>
            <Text style={styles.emptySubtext}>
              Connect your bank account to automatically track transactions
            </Text>
          </View>
        ) : (
          accounts.map((account) => (
            <TouchableOpacity
              key={account.id}
              style={styles.accountCard}
              onPress={() => handleAccountPress(account)}
            >
              <View style={styles.accountHeader}>
                <View style={styles.accountIconContainer}>
                  <Ionicons name={getAccountIcon(account.accountType)} size={24} color="#4DD4D8" />
                </View>
                <View style={styles.accountInfo}>
                  <Text style={styles.accountBank}>{account.bankName}</Text>
                  <Text style={styles.accountType}>{getAccountTypeLabel(account.accountType)}</Text>
                  <Text style={styles.accountNumber}>****{account.accountNumber.slice(-4)}</Text>
                </View>
                <View style={styles.accountBalance}>
                  <Text
                    style={[
                      styles.balanceAmount,
                      account.accountType === 'credit' && { color: '#EF4444' },
                    ]}
                  >
                    ₺{Math.abs(account.balance).toFixed(2)}
                  </Text>
                  {account.isActive && (
                    <View style={styles.activeIndicator}>
                      <View style={styles.activeDot} />
                      <Text style={styles.activeText}>Active</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Add Account Button */}
      <TouchableOpacity style={styles.addButton} onPress={handleAddAccount}>
        <Ionicons name="add-circle" size={24} color="#FFFFFF" />
        <Text style={styles.addButtonText}>Add Bank Account</Text>
      </TouchableOpacity>

      {/* Features Info */}
      <View style={styles.featuresCard}>
        <Text style={styles.featuresTitle}>Bank Integration Features</Text>
        <View style={styles.featureItem}>
          <Ionicons name="shield-checkmark" size={20} color="#5DD37E" />
          <Text style={styles.featureText}>Secure connection with bank-level encryption</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="sync" size={20} color="#5DD37E" />
          <Text style={styles.featureText}>Automatic transaction sync</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="analytics" size={20} color="#5DD37E" />
          <Text style={styles.featureText}>Real-time balance updates</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="card" size={20} color="#5DD37E" />
          <Text style={styles.featureText}>Credit card management</Text>
        </View>
      </View>

      {/* Supported Banks Info */}
      <View style={styles.banksCard}>
        <Text style={styles.banksTitle}>Supported Turkish Banks</Text>
        <Text style={styles.banksSubtitle}>Connect accounts from these banks:</Text>
        <View style={styles.banksList}>
          {[
            'Türkiye İş Bankası',
            'Ziraat Bankası',
            'Garanti BBVA',
            'Yapı Kredi',
            'Akbank',
            'DenizBank',
          ].map((bank, index) => (
            <View key={index} style={styles.bankItem}>
              <Ionicons name="business" size={16} color="#4DD4D8" />
              <Text style={styles.bankName}>{bank}</Text>
            </View>
          ))}
        </View>
      </View>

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
  summaryCard: {
    backgroundColor: '#1A2341',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 12,
  },
  summaryMain: {
    alignItems: 'center',
    marginBottom: 20,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#8B93B0',
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#4DD4D8',
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  changeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#ffffff10',
  },
  breakdownItem: {
    flex: 1,
    alignItems: 'center',
  },
  breakdownDivider: {
    width: 1,
    backgroundColor: '#ffffff20',
  },
  breakdownLabel: {
    fontSize: 12,
    color: '#8B93B0',
    marginBottom: 4,
  },
  breakdownValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  syncButton: {
    padding: 8,
  },
  accountCard: {
    backgroundColor: '#1A2341',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  accountHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0A0E27',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  accountInfo: {
    flex: 1,
  },
  accountBank: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  accountType: {
    fontSize: 14,
    color: '#8B93B0',
    marginBottom: 2,
  },
  accountNumber: {
    fontSize: 12,
    color: '#6B7280',
  },
  accountBalance: {
    alignItems: 'flex-end',
  },
  balanceAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  activeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#5DD37E',
  },
  activeText: {
    fontSize: 12,
    color: '#5DD37E',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    marginHorizontal: 20,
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4DD4D8',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    gap: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  featuresCard: {
    backgroundColor: '#1A2341',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  featureText: {
    fontSize: 14,
    color: '#8B93B0',
    flex: 1,
  },
  banksCard: {
    backgroundColor: '#1A2341',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  banksTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  banksSubtitle: {
    fontSize: 14,
    color: '#8B93B0',
    marginBottom: 16,
  },
  banksList: {
    gap: 12,
  },
  bankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bankName: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  bottomSpacing: {
    height: 40,
  },
})
