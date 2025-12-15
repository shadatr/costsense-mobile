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

      // Backend returns { status: 'success', data: { categories: [...] } }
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
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    )
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Edit Expense</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Amount (TRY) *</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0.00"
            editable={!loading}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.input}
            value={description}
            onChangeText={setDescription}
            placeholder="e.g., Grocery shopping"
            editable={!loading}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
            disabled={loading}
          >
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
            />
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Category *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={categoryId}
              onValueChange={setCategoryId}
              enabled={!loading}
            >
              <Picker.Item label="Select a category" value="" />
              {categories.map((cat) => (
                <Picker.Item
                  key={cat.id}
                  label={`${cat.icon || ''} ${cat.name}`}
                  value={cat.id}
                />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Bank Account</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={bankAccountId}
              onValueChange={setBankAccountId}
              enabled={!loading}
            >
              <Picker.Item label="None" value="" />
              {bankAccounts.map((account) => (
                <Picker.Item
                  key={account.id}
                  label={account.bankName}
                  value={account.id}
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
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Update Expense</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  cancelButton: {
    fontSize: 16,
    color: '#2563EB',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  dateButton: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
  },
  dateText: {
    fontSize: 16,
    color: '#111827',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  submitButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 8,
    marginTop: 32,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#93C5FD',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
})
