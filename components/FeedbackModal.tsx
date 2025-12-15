import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { api } from '@/lib/api'

interface FeedbackModalProps {
  visible: boolean
  onClose: () => void
}

export default function FeedbackModal({ visible, onClose }: FeedbackModalProps) {
  const [feedbackType, setFeedbackType] = useState<'bug' | 'feature' | 'general'>('general')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [rating, setRating] = useState(0)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!message.trim()) {
      Alert.alert('Validation Error', 'Please enter your feedback message')
      return
    }

    setLoading(true)

    try {
      // TODO: Send feedback to your backend or service like UserVoice, Zendesk
      // await api.feedback.create({
      //   type: feedbackType,
      //   subject,
      //   message,
      //   rating,
      // })

      // For now, just log it
      console.log('Feedback submitted:', {
        type: feedbackType,
        subject,
        message,
        rating,
      })

      Alert.alert(
        'Thank You!',
        'Your feedback has been submitted. We appreciate your input!',
        [
          {
            text: 'OK',
            onPress: () => {
              resetForm()
              onClose()
            },
          },
        ]
      )
    } catch (error: any) {
      console.error('Failed to submit feedback:', error)
      Alert.alert('Error', 'Failed to submit feedback. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFeedbackType('general')
    setSubject('')
    setMessage('')
    setRating(0)
  }

  const renderStars = () => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity key={star} onPress={() => setRating(star)}>
            <Ionicons
              name={star <= rating ? 'star' : 'star-outline'}
              size={32}
              color="#F59E0B"
              style={styles.star}
            />
          </TouchableOpacity>
        ))}
      </View>
    )
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Send Feedback</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            {/* Feedback Type */}
            <Text style={styles.label}>Feedback Type</Text>
            <View style={styles.typeContainer}>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  feedbackType === 'bug' && styles.typeButtonActive,
                ]}
                onPress={() => setFeedbackType('bug')}
              >
                <Ionicons
                  name="bug"
                  size={20}
                  color={feedbackType === 'bug' ? '#fff' : '#6B7280'}
                />
                <Text
                  style={[
                    styles.typeText,
                    feedbackType === 'bug' && styles.typeTextActive,
                  ]}
                >
                  Bug Report
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.typeButton,
                  feedbackType === 'feature' && styles.typeButtonActive,
                ]}
                onPress={() => setFeedbackType('feature')}
              >
                <Ionicons
                  name="bulb"
                  size={20}
                  color={feedbackType === 'feature' ? '#fff' : '#6B7280'}
                />
                <Text
                  style={[
                    styles.typeText,
                    feedbackType === 'feature' && styles.typeTextActive,
                  ]}
                >
                  Feature Request
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.typeButton,
                  feedbackType === 'general' && styles.typeButtonActive,
                ]}
                onPress={() => setFeedbackType('general')}
              >
                <Ionicons
                  name="chatbubble"
                  size={20}
                  color={feedbackType === 'general' ? '#fff' : '#6B7280'}
                />
                <Text
                  style={[
                    styles.typeText,
                    feedbackType === 'general' && styles.typeTextActive,
                  ]}
                >
                  General
                </Text>
              </TouchableOpacity>
            </View>

            {/* Rating */}
            <Text style={styles.label}>Rate Your Experience</Text>
            {renderStars()}

            {/* Subject */}
            <Text style={styles.label}>Subject (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Brief summary"
              value={subject}
              onChangeText={setSubject}
              editable={!loading}
            />

            {/* Message */}
            <Text style={styles.label}>Message *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Tell us what you think..."
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              editable={!loading}
            />

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              <Text style={styles.submitButtonText}>
                {loading ? 'Submitting...' : 'Submit Feedback'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  content: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 16,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#fff',
  },
  typeButtonActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  typeText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  typeTextActive: {
    color: '#fff',
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  star: {
    marginHorizontal: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 120,
    paddingTop: 12,
  },
  submitButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 20,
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
