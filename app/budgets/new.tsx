import React, { useState, useCallback } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { api } from '@/lib/api'
import { Ionicons } from '@expo/vector-icons'
import { Category } from '@/types'
import DateTimePicker from '@react-native-community/datetimepicker'

interface CategoryBudgetInput {
  categoryId: string
  amount: string
}

export default function NewBudgetScreen() {
  const [loading, setLoading] = useState(false)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [categories, setCategories] = useState<Category[]>([])
  const [showStartDatePicker, setShowStartDatePicker] = useState(false)
  const [showEndDatePicker, setShowEndDatePicker] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    totalAmount: '',
    period: 'monthly' as 'weekly' | 'monthly' | 'yearly',
    startDate: new Date(),
    endDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
  })

  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudgetInput[]>([])

  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true)
      const response = await api.categories.getAll()
      const categoriesData = response.data?.data?.categories || response.data?.data || response.data
      setCategories(categoriesData)
    } catch (error: any) {
      console.error('❌ Failed to fetch categories:', error)
      Alert.alert('Error', 'Failed to load categories')
    } finally {
      setCategoriesLoading(false)
    }
  }

  useFocusEffect(
    useCallback(() => {
      fetchCategories()
    }, [])
  )

  const handleAddCategoryBudget = () => {
    setCategoryBudgets([...categoryBudgets, { categoryId: '', amount: '' }])
  }

  const handleRemoveCategoryBudget = (index: number) => {
    setCategoryBudgets(categoryBudgets.filter((_, i) => i !== index))
  }

  const handleCategoryBudgetChange = (
    index: number,
    field: 'categoryId' | 'amount',
    value: string
  ) => {
    const updated = [...categoryBudgets]
    updated[index][field] = value
    setCategoryBudgets(updated)
  }

  const handleSubmit = async () => {
    // Validation
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter a budget name')
      return
    }

    const totalAmount = parseFloat(formData.totalAmount)
    if (!formData.totalAmount || isNaN(totalAmount) || totalAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid total amount')
      return
    }

    if (formData.endDate <= formData.startDate) {
      Alert.alert('Error', 'End date must be after start date')
      return
    }

    try {
      setLoading(true)

      const categoryBudgetsData = categoryBudgets
        .filter((cb) => cb.categoryId && cb.amount)
        .map((cb) => ({
          categoryId: cb.categoryId,
          amount: parseFloat(cb.amount),
        }))

      await api.budgets.create({
        name: formData.name.trim(),
        totalAmount,
        period: formData.period,
        startDate: formData.startDate.toISOString(),
        endDate: formData.endDate.toISOString(),
        categoryBudgets: categoryBudgetsData.length > 0 ? categoryBudgetsData : undefined,
      })

      Alert.alert('Success', 'Budget created successfully', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ])
    } catch (error: any) {
      console.error('❌ Failed to create budget:', error)
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to create budget. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString()
  }

  if (categoriesLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Loading categories...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.title}>New Budget</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.label}>Budget Name *</Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            placeholder="e.g., Monthly Budget December 2024"
            editable={!loading}
          />
        </View>

        <View style={styles.row}>
          <View style={styles.halfSection}>
            <Text style={styles.label}>Total Amount (₺) *</Text>
            <TextInput
              style={styles.input}
              value={formData.totalAmount}
              onChangeText={(text) => setFormData({ ...formData, totalAmount: text })}
              placeholder="10000.00"
              keyboardType="decimal-pad"
              editable={!loading}
            />
          </View>

          <View style={styles.halfSection}>
            <Text style={styles.label}>Period *</Text>
            <View style={styles.periodContainer}>
              {(['weekly', 'monthly', 'yearly'] as const).map((period) => (
                <TouchableOpacity
                  key={period}
                  style={[
                    styles.periodButton,
                    formData.period === period && styles.periodButtonActive,
                  ]}
                  onPress={() => setFormData({ ...formData, period })}
                  disabled={loading}
                >
                  <Text
                    style={[
                      styles.periodButtonText,
                      formData.period === period && styles.periodButtonTextActive,
                    ]}
                  >
                    {period.charAt(0).toUpperCase() + period.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.halfSection}>
            <Text style={styles.label}>Start Date *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowStartDatePicker(true)}
              disabled={loading}
            >
              <Text style={styles.dateButtonText}>{formatDate(formData.startDate)}</Text>
              <Ionicons name="calendar-outline" size={20} color="#6B7280" />
            </TouchableOpacity>
            {showStartDatePicker && (
              <DateTimePicker
                value={formData.startDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, selectedDate) => {
                  setShowStartDatePicker(Platform.OS === 'ios')
                  if (selectedDate) {
                    setFormData({ ...formData, startDate: selectedDate })
                  }
                }}
              />
            )}
          </View>

          <View style={styles.halfSection}>
            <Text style={styles.label}>End Date *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowEndDatePicker(true)}
              disabled={loading}
            >
              <Text style={styles.dateButtonText}>{formatDate(formData.endDate)}</Text>
              <Ionicons name="calendar-outline" size={20} color="#6B7280" />
            </TouchableOpacity>
            {showEndDatePicker && (
              <DateTimePicker
                value={formData.endDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, selectedDate) => {
                  setShowEndDatePicker(Platform.OS === 'ios')
                  if (selectedDate) {
                    setFormData({ ...formData, endDate: selectedDate })
                  }
                }}
              />
            )}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.label}>Category Budgets (Optional)</Text>
            <TouchableOpacity
              onPress={handleAddCategoryBudget}
              disabled={loading || categories.length === 0}
            >
              <Text style={styles.addCategoryText}>+ Add Category</Text>
            </TouchableOpacity>
          </View>

          {categoryBudgets.length > 0 && (
            <View style={styles.categoryBudgetsList}>
              {categoryBudgets.map((cb, index) => (
                <View key={index} style={styles.categoryBudgetItem}>
                  <View style={styles.categoryBudgetInputs}>
                    <View style={styles.categorySelectContainer}>
                      <View style={styles.categorySelectWrapper}>
                        <Text style={styles.categorySelectLabel}>Category</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                          {categories.map((category) => (
                            <TouchableOpacity
                              key={category.id}
                              style={[
                                styles.categoryOption,
                                cb.categoryId === category.id && styles.categoryOptionSelected,
                              ]}
                              onPress={() => handleCategoryBudgetChange(index, 'categoryId', category.id)}
                              disabled={loading}
                            >
                              <Text style={styles.categoryOptionIcon}>{category.icon || '💰'}</Text>
                              <Text style={[
                                styles.categoryOptionText,
                                cb.categoryId === category.id && styles.categoryOptionTextSelected,
                              ]}>
                                {category.name}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      </View>
                    </View>
                    <View style={styles.amountInputContainer}>
                      <TextInput
                        style={styles.amountInput}
                        value={cb.amount}
                        onChangeText={(text) => handleCategoryBudgetChange(index, 'amount', text)}
                        placeholder="Amount"
                        keyboardType="decimal-pad"
                        editable={!loading}
                      />
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleRemoveCategoryBudget(index)}
                    disabled={loading}
                    style={styles.removeButton}
                  >
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Create Budget</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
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
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  halfSection: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
  },
  periodContainer: {
    flexDirection: 'column',
    gap: 6,
  },
  periodButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#3B82F6',
  },
  periodButtonText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  periodButtonTextActive: {
    color: '#2563EB',
    fontWeight: '600',
  },
  dateButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateButtonText: {
    fontSize: 16,
    color: '#111827',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addCategoryText: {
    fontSize: 14,
    color: '#2563EB',
    fontWeight: '600',
  },
  categoryBudgetsList: {
    gap: 12,
  },
  categoryBudgetItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryBudgetInputs: {
    gap: 12,
  },
  categorySelectContainer: {
    gap: 8,
  },
  categorySelectWrapper: {
    gap: 8,
  },
  categorySelectLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  categoryOptionSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: '#3B82F6',
  },
  categoryOptionIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryOptionText: {
    fontSize: 14,
    color: '#374151',
  },
  categoryOptionTextSelected: {
    color: '#2563EB',
    fontWeight: '600',
  },
  amountInputContainer: {
    flexDirection: 'row',
  },
  amountInput: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    color: '#111827',
  },
  removeButton: {
    alignSelf: 'flex-end',
    padding: 8,
    marginTop: 4,
  },
  buttonContainer: {
    marginTop: 8,
    marginBottom: 40,
  },
  submitButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  submitButtonDisabled: {
    backgroundColor: '#93C5FD',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#E5E7EB',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
})
