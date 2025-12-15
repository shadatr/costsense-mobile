/**
 * Analytics Service
 *
 * This file provides a wrapper around analytics providers (Firebase, Amplitude, etc.)
 * to track user events, screen views, and user properties.
 *
 * Setup Instructions:
 * 1. Install Firebase: npx expo install @react-native-firebase/app @react-native-firebase/analytics
 * 2. Or install Amplitude: npm install @amplitude/analytics-react-native
 * 3. Configure credentials in app.json
 */

interface AnalyticsEvent {
  name: string
  properties?: Record<string, any>
}

interface UserProperties {
  userId?: string
  email?: string
  name?: string
  plan?: string
  [key: string]: any
}

class AnalyticsService {
  private isEnabled: boolean = true
  private userId: string | null = null

  /**
   * Initialize analytics service
   */
  async initialize() {
    try {
      // TODO: Initialize Firebase Analytics
      // await analytics().setAnalyticsCollectionEnabled(true)

      // TODO: Initialize Amplitude
      // await amplitude.init('YOUR_API_KEY')

      console.log('Analytics initialized')
    } catch (error) {
      console.error('Failed to initialize analytics:', error)
    }
  }

  /**
   * Set user ID for tracking
   */
  setUserId(userId: string | null) {
    this.userId = userId

    try {
      // TODO: Set user ID in Firebase
      // if (userId) {
      //   await analytics().setUserId(userId)
      // }

      // TODO: Set user ID in Amplitude
      // if (userId) {
      //   amplitude.setUserId(userId)
      // }

      console.log('User ID set:', userId)
    } catch (error) {
      console.error('Failed to set user ID:', error)
    }
  }

  /**
   * Set user properties
   */
  setUserProperties(properties: UserProperties) {
    try {
      // TODO: Set user properties in Firebase
      // await analytics().setUserProperties(properties)

      // TODO: Set user properties in Amplitude
      // amplitude.setUserProperties(properties)

      console.log('User properties set:', properties)
    } catch (error) {
      console.error('Failed to set user properties:', error)
    }
  }

  /**
   * Track a screen view
   */
  trackScreenView(screenName: string, screenClass?: string) {
    if (!this.isEnabled) return

    try {
      // TODO: Track screen in Firebase
      // await analytics().logScreenView({
      //   screen_name: screenName,
      //   screen_class: screenClass || screenName,
      // })

      // TODO: Track screen in Amplitude
      // amplitude.track('Screen View', { screen_name: screenName })

      console.log('Screen view:', screenName)
    } catch (error) {
      console.error('Failed to track screen view:', error)
    }
  }

  /**
   * Track a custom event
   */
  trackEvent(event: AnalyticsEvent) {
    if (!this.isEnabled) return

    try {
      // TODO: Track event in Firebase
      // await analytics().logEvent(event.name, event.properties)

      // TODO: Track event in Amplitude
      // amplitude.track(event.name, event.properties)

      console.log('Event tracked:', event.name, event.properties)
    } catch (error) {
      console.error('Failed to track event:', error)
    }
  }

  /**
   * Track user signup
   */
  trackSignUp(method: 'email' | 'google') {
    this.trackEvent({
      name: 'sign_up',
      properties: { method },
    })
  }

  /**
   * Track user login
   */
  trackLogin(method: 'email' | 'google' | 'biometric') {
    this.trackEvent({
      name: 'login',
      properties: { method },
    })
  }

  /**
   * Track expense creation
   */
  trackExpenseCreated(amount: number, categoryId: string) {
    this.trackEvent({
      name: 'expense_created',
      properties: {
        amount,
        category_id: categoryId,
        currency: 'TRY',
      },
    })
  }

  /**
   * Track budget creation
   */
  trackBudgetCreated(totalAmount: number, period: string) {
    this.trackEvent({
      name: 'budget_created',
      properties: {
        total_amount: totalAmount,
        period,
      },
    })
  }

  /**
   * Track data export
   */
  trackDataExport(format: 'csv' | 'json' | 'txt') {
    this.trackEvent({
      name: 'data_exported',
      properties: { format },
    })
  }

  /**
   * Track notification sent
   */
  trackNotificationSent(type: 'budget_alert' | 'daily_summary') {
    this.trackEvent({
      name: 'notification_sent',
      properties: { type },
    })
  }

  /**
   * Track error
   */
  trackError(error: Error, context?: string) {
    this.trackEvent({
      name: 'error',
      properties: {
        error_message: error.message,
        error_stack: error.stack,
        context,
      },
    })
  }

  /**
   * Enable/disable analytics
   */
  setEnabled(enabled: boolean) {
    this.isEnabled = enabled

    try {
      // TODO: Enable/disable Firebase
      // await analytics().setAnalyticsCollectionEnabled(enabled)

      console.log('Analytics enabled:', enabled)
    } catch (error) {
      console.error('Failed to set analytics enabled:', error)
    }
  }
}

// Export singleton instance
export const analytics = new AnalyticsService()
