/**
 * Error Tracking Service
 *
 * This file provides error tracking and crash reporting using Sentry
 *
 * Setup Instructions:
 * 1. Install Sentry: npx expo install @sentry/react-native
 * 2. Get DSN from sentry.io
 * 3. Configure in app.json
 */

interface ErrorContext {
  userId?: string
  screen?: string
  action?: string
  [key: string]: any
}

class ErrorTrackingService {
  private isInitialized: boolean = false

  /**
   * Initialize Sentry
   */
  initialize(dsn?: string) {
    try {
      // TODO: Initialize Sentry
      // Sentry.init({
      //   dsn: dsn || 'YOUR_SENTRY_DSN',
      //   enableInExpoDevelopment: false,
      //   debug: __DEV__,
      //   tracesSampleRate: 1.0,
      //   environment: __DEV__ ? 'development' : 'production',
      // })

      this.isInitialized = true
      console.log('Error tracking initialized')
    } catch (error) {
      console.error('Failed to initialize error tracking:', error)
    }
  }

  /**
   * Set user context
   */
  setUser(userId: string | null, email?: string, username?: string) {
    if (!this.isInitialized) return

    try {
      // TODO: Set user in Sentry
      // Sentry.setUser(
      //   userId
      //     ? {
      //         id: userId,
      //         email,
      //         username,
      //       }
      //     : null
      // )

      console.log('User context set:', userId)
    } catch (error) {
      console.error('Failed to set user context:', error)
    }
  }

  /**
   * Capture an exception
   */
  captureException(error: Error, context?: ErrorContext) {
    if (!this.isInitialized) {
      console.error('Error (not tracked):', error)
      return
    }

    try {
      // TODO: Capture exception in Sentry
      // Sentry.captureException(error, {
      //   contexts: {
      //     app: context,
      //   },
      // })

      console.error('Exception captured:', error.message, context)
    } catch (err) {
      console.error('Failed to capture exception:', err)
    }
  }

  /**
   * Capture a message
   */
  captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
    if (!this.isInitialized) return

    try {
      // TODO: Capture message in Sentry
      // Sentry.captureMessage(message, level)

      console.log(`Message captured [${level}]:`, message)
    } catch (error) {
      console.error('Failed to capture message:', error)
    }
  }

  /**
   * Add breadcrumb for debugging
   */
  addBreadcrumb(message: string, category?: string, data?: any) {
    if (!this.isInitialized) return

    try {
      // TODO: Add breadcrumb in Sentry
      // Sentry.addBreadcrumb({
      //   message,
      //   category: category || 'app',
      //   data,
      //   level: 'info',
      // })

      console.log('Breadcrumb:', category, message, data)
    } catch (error) {
      console.error('Failed to add breadcrumb:', error)
    }
  }

  /**
   * Set custom context
   */
  setContext(key: string, context: any) {
    if (!this.isInitialized) return

    try {
      // TODO: Set context in Sentry
      // Sentry.setContext(key, context)

      console.log('Context set:', key, context)
    } catch (error) {
      console.error('Failed to set context:', error)
    }
  }

  /**
   * Set tags for filtering
   */
  setTag(key: string, value: string) {
    if (!this.isInitialized) return

    try {
      // TODO: Set tag in Sentry
      // Sentry.setTag(key, value)

      console.log('Tag set:', key, value)
    } catch (error) {
      console.error('Failed to set tag:', error)
    }
  }

  /**
   * Track API error
   */
  trackApiError(
    endpoint: string,
    statusCode: number,
    errorMessage: string,
    requestData?: any
  ) {
    this.captureException(new Error(`API Error: ${endpoint}`), {
      endpoint,
      statusCode,
      errorMessage,
      requestData,
    })

    this.addBreadcrumb(`API Error: ${endpoint}`, 'api', {
      statusCode,
      errorMessage,
    })
  }

  /**
   * Track navigation error
   */
  trackNavigationError(screen: string, error: Error) {
    this.captureException(error, {
      screen,
      action: 'navigation',
    })
  }

  /**
   * Track form validation error
   */
  trackValidationError(form: string, errors: any) {
    this.captureMessage(`Validation error in ${form}`, 'warning')
    this.addBreadcrumb('Form validation failed', 'validation', {
      form,
      errors,
    })
  }
}

// Export singleton instance
export const errorTracking = new ErrorTrackingService()

/**
 * Global error handler
 */
export function setupGlobalErrorHandler() {
  // Handle unhandled promise rejections
  const originalHandler = ErrorUtils.getGlobalHandler()

  ErrorUtils.setGlobalHandler((error, isFatal) => {
    errorTracking.captureException(error, {
      isFatal,
      source: 'globalHandler',
    })

    // Call original handler
    originalHandler(error, isFatal)
  })

  // Handle console errors
  const originalConsoleError = console.error
  console.error = (...args) => {
    const error = args[0]
    if (error instanceof Error) {
      errorTracking.captureException(error)
    }
    originalConsoleError(...args)
  }
}
