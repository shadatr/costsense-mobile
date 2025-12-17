import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { api } from '@/lib/api'
import { Category, BankAccount } from '@/types'
import { Picker } from '@react-native-picker/picker'
import DateTimePicker from '@react-native-community/datetimepicker'
import { Ionicons } from '@expo/vector-icons'

export default function EditExpenseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()

  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date())
  const [categoryId, setCategoryId] = useState('')
  const [bankAccountId, setBankAccountId] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([])
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      console.log('📱 [Mobile] Fetching edit expense data...')
      const [categoriesRes, accountsRes, expenseRes] = await Promise.all([
        api.categories.getAll(),
        api.bankAccounts.getAll(),
        api.expenses.getById(id),
      ])

      console.log('📱 [Mobile] Categories response:', categoriesRes.data)
      console.log('📱 [Mobile] Bank accounts response:', accountsRes.data)
      console.log('📱 [Mobile] Expense response:', expenseRes.data)

      const categoriesData = categoriesRes.data?.data?.categories || categoriesRes.data?.data || categoriesRes.data
      const accountsData = accountsRes.data?.data?.bankAccounts || accountsRes.data?.data || accountsRes.data
      const expenseData = expenseRes.data?.data?.expense || expenseRes.data?.data || expenseRes.data

      console.log('📱 [Mobile] Setting categories:', categoriesData?.length || 0)
      console.log('📱 [Mobile] Setting bank accounts:', accountsData?.length || 0)
      console.log('📱 [Mobile] Setting expense:', expenseData)

      setCategories(categoriesData || [])
      setBankAccounts(accountsData || [])

      if (expenseData) {
        setAmount(expenseData.amount?.toString() || '')
        setDescription(expenseData.description || '')
        setDate(new Date(expenseData.date))
        setCategoryId(expenseData.categoryId || '')
        setBankAccountId(expenseData.bankAccountId || '')
      }
    } catch (error: any) {
      console.error('❌ [Mobile] Failed to fetch data:', error)
      console.error('❌ [Mobile] Error details:', error.response?.data)
      Alert.alert('Error', 'Failed to load expense data')
      router.back()
    } finally {
      setLoadingData(false)
    }
  }

  const handleSubmit = async () => {
    if (!amount || !categoryId) {
      Alert.alert('Validation Error', 'Amount and category are required')
      return
    }

    setLoading(true)
    try {
      const data = {
        amount: parseFloat(amount),
        description,
        date: date.toISOString(),
        categoryId,
        bankAccountId: bankAccountId || undefined,
      }

      await api.expenses.update(id, data)
      Alert.alert('Success', 'Expense updated successfully', [
        { text: 'OK', onPress: () => router.back() },
      ])
    } catch (error: any) {
      console.error('Failed to update expense:', error)
      Alert.alert('Error', error.response?.data?.error || 'Failed to update expense')
    } finally {
      setLoading(false)
    }
  }

  if (loadingData) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#4DD4D8" />
        <Text style={styles.loadingText}>Loading expense...</Text>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#4DD4D8" />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Expense</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Amount (₺) *</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="cash-outline" size={20} color="#8B93B0" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor="#8B93B0"
              editable={!loading}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="text-outline" size={20} color="#8B93B0" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={description}
              onChangeText={setDescription}
              placeholder="e.g., Grocery shopping"
              placeholderTextColor="#8B93B0"
              editable={!loading}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
            disabled={loading}
          >
            <Ionicons name="calendar-outline" size={20} color="#8B93B0" style={styles.inputIcon} />
            <Text style={styles.dateText}>{date.toLocaleDateString()}</Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowDatePicker(Platform.OS === 'ios')
                if (selectedDate) setDate(selectedDate)
              }}
              themeVariant="dark"
            />
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Category *</Text>
          <View style={styles.pickerContainer}>
            <Ionicons name="pricetag-outline" size={20} color="#8B93B0" style={styles.pickerIcon} />
            <Picker
              selectedValue={categoryId}
              onValueChange={setCategoryId}
              enabled={!loading}
              style={styles.picker}
              dropdownIconColor="#8B93B0"
            >
              <Picker.Item label="Select a category" value="" color="#8B93B0" />
              {categories.map((cat) => (
                <Picker.Item
                  key={cat.id}
                  label={`${cat.icon || ''} ${cat.name}`}
                  value={cat.id}
                  color="#FFFFFF"
                />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Bank Account</Text>
          <View style={styles.pickerContainer}>
            <Ionicons name="card-outline" size={20} color="#8B93B0" style={styles.pickerIcon} />
            <Picker
              selectedValue={bankAccountId}
              onValueChange={setBankAccountId}
              enabled={!loading}
              style={styles.picker}
              dropdownIconColor="#8B93B0"
            >
              <Picker.Item label="None" value="" color="#8B93B0" />
              {bankAccounts.map((account) => (
                <Picker.Item
                  key={account.id}
                  label={account.bankName}
                  value={account.id}
                  color="#FFFFFF"
                />
              ))}
            </Picker>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.submitButtonText}>Update Expense</Text>
              <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
            </>
          )}
        </TouchableOpacity>
      </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff10',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2341',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffffff20',
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#FFFFFF',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2341',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffffff20',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  dateText: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2341',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffffff20',
    paddingLeft: 16,
  },
  pickerIcon: {
    marginRight: 12,
  },
  picker: {
    flex: 1,
    color: '#FFFFFF',
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: '#4DD4D8',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
    gap: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#4DD4D850',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
})
