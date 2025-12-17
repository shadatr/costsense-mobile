import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { api } from '@/lib/api'
import { Ionicons } from '@expo/vector-icons'
import { Category } from '@/types'

const commonIcons = [
  '🍔', '🛒', '🏠', '🚗', '⚡', '💊', '🎓', '🎮',
  '👕', '✈️', '🎬', '📱', '💻', '🍕', '☕', '🎵',
]

const commonColors = [
  '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#6366F1', '#8B5CF6',
  '#EC4899', '#14B8A6', '#F97316', '#84CC16', '#06B6D4', '#A855F7',
]

export default function EditCategoryScreen() {
  const { id } = useLocalSearchParams()
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [category, setCategory] = useState<Category | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    icon: '📂',
    color: '#3B82F6',
  })

  useEffect(() => {
    fetchCategory()
  }, [id])

  const fetchCategory = async () => {
    try {
      setFetchLoading(true)
      const response = await api.categories.getAll()
      const categoriesData = response.data?.data?.categories || response.data?.data || response.data
      const foundCategory = categoriesData.find((c: Category) => c.id === id)

      if (foundCategory) {
        setCategory(foundCategory)
        setFormData({
          name: foundCategory.name,
          icon: foundCategory.icon || '📂',
          color: foundCategory.color || '#3B82F6',
        })
      } else {
        Alert.alert('Error', 'Category not found')
        router.back()
      }
    } catch (error: any) {
      console.error('❌ Failed to fetch category:', error)
      Alert.alert('Error', 'Failed to load category')
      router.back()
    } finally {
      setFetchLoading(false)
    }
  }

  const handleUpdate = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter a category name')
      return
    }

    if (formData.name.length > 50) {
      Alert.alert('Error', 'Category name is too long (max 50 characters)')
      return
    }

    try {
      setLoading(true)
      await api.categories.update(id as string, {
        name: formData.name.trim(),
        icon: formData.icon,
        color: formData.color,
      })

      Alert.alert('Success', 'Category updated successfully', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ])
    } catch (error: any) {
      console.error('❌ Failed to update category:', error)
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to update category. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (category?.isDefault) {
      Alert.alert('Error', 'Cannot delete default categories')
      return
    }

    Alert.alert(
      'Delete Category',
      'Are you sure you want to delete this category? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true)
              await api.categories.delete(id as string)
              Alert.alert('Success', 'Category deleted successfully', [
                {
                  text: 'OK',
                  onPress: () => router.back(),
                },
              ])
            } catch (error: any) {
              console.error('❌ Failed to delete category:', error)
              Alert.alert(
                'Error',
                error.response?.data?.message || 'Failed to delete category. Please try again.'
              )
              setLoading(false)
            }
          },
        },
      ]
    )
  }

  if (fetchLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Loading category...</Text>
      </View>
    )
  }

  if (!category) {
    return null
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Category</Text>
        {!category.isDefault && (
          <TouchableOpacity onPress={handleDelete} style={styles.deleteButton} disabled={loading}>
            <Ionicons name="trash-outline" size={24} color="#EF4444" />
          </TouchableOpacity>
        )}
        {category.isDefault && <View style={styles.placeholder} />}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {category.isDefault && (
          <View style={styles.warningBox}>
            <Ionicons name="information-circle" size={20} color="#F59E0B" />
            <Text style={styles.warningText}>
              This is a default category. You can edit the icon and color, but cannot delete it.
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.label}>Category Name *</Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            placeholder="e.g., Groceries, Transportation"
            maxLength={50}
            editable={!loading}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Icon</Text>
          <View style={styles.iconGrid}>
            {commonIcons.map((emoji) => (
              <TouchableOpacity
                key={emoji}
                style={[
                  styles.iconButton,
                  formData.icon === emoji && styles.iconButtonSelected,
                ]}
                onPress={() => setFormData({ ...formData, icon: emoji })}
                disabled={loading}
              >
                <Text style={styles.iconText}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={[styles.input, styles.marginTop]}
            value={formData.icon}
            onChangeText={(text) => setFormData({ ...formData, icon: text })}
            placeholder="Or type your own emoji"
            editable={!loading}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Color</Text>
          <View style={styles.colorGrid}>
            {commonColors.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorButton,
                  { backgroundColor: color },
                  formData.color === color && styles.colorButtonSelected,
                ]}
                onPress={() => setFormData({ ...formData, color })}
                disabled={loading}
              />
            ))}
          </View>
          <View style={styles.colorPreview}>
            <View style={[styles.colorPreviewBox, { backgroundColor: formData.color }]} />
            <Text style={styles.colorPreviewText}>{formData.color}</Text>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleUpdate}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Update Category</Text>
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
  deleteButton: {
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
  warningBox: {
    flexDirection: 'row',
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    gap: 8,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#92400E',
  },
  section: {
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
  marginTop: {
    marginTop: 12,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  iconButtonSelected: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  iconText: {
    fontSize: 24,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  colorButtonSelected: {
    borderColor: '#111827',
    borderWidth: 3,
  },
  colorPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  colorPreviewBox: {
    width: 32,
    height: 32,
    borderRadius: 6,
    marginRight: 12,
  },
  colorPreviewText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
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
