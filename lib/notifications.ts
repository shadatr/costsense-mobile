import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import { api } from './api'

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
})

// Request notification permissions
export async function registerForPushNotifications() {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync()
    let finalStatus = existingStatus

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync()
      finalStatus = status
    }

    if (finalStatus !== 'granted') {
      console.log('Failed to get push notification permission')
      return null
    }

    // Get the Expo push token
    const token = await Notifications.getExpoPushTokenAsync({
      projectId: 'your-project-id', // TODO: Replace with actual project ID from app.json
    })

    console.log('Push token:', token.data)

    // Send token to backend
    try {
      await api.user.updateProfile({ pushToken: token.data } as any)
    } catch (error) {
      console.error('Failed to send push token to server:', error)
    }

    // Configure for Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2563EB',
      })
    }

    return token.data
  } catch (error) {
    console.error('Error registering for push notifications:', error)
    return null
  }
}

// Schedule a local notification
export async function scheduleLocalNotification(
  title: string,
  body: string,
  data?: any,
  triggerSeconds: number = 1
) {
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
      },
      trigger: {
        seconds: triggerSeconds,
      },
    })
    return id
  } catch (error) {
    console.error('Error scheduling notification:', error)
    return null
  }
}

// Budget alert notification
export async function scheduleBudgetAlert(budget: {
  name: string
  percentage: number
  totalAmount: number
  spent: number
}) {
  const { name, percentage, totalAmount, spent } = budget

  let title = ''
  let body = ''

  if (percentage >= 100) {
    title = '🚨 Budget Exceeded!'
    body = `You've exceeded your "${name}" budget. Spent ₺${spent.toFixed(2)} of ₺${totalAmount.toFixed(2)}`
  } else if (percentage >= 90) {
    title = '⚠️ Budget Alert!'
    body = `You've used ${percentage}% of your "${name}" budget. ₺${(totalAmount - spent).toFixed(2)} remaining`
  } else if (percentage >= 75) {
    title = '💡 Budget Notice'
    body = `You've used ${percentage}% of your "${name}" budget. ₺${(totalAmount - spent).toFixed(2)} remaining`
  } else {
    // Don't send notification for < 75%
    return null
  }

  return await scheduleLocalNotification(title, body, { budgetId: budget.name })
}

// Daily spending summary
export async function scheduleDailySummary(summary: {
  totalExpenses: number
  expenseCount: number
  topCategory: string
}) {
  const title = '📊 Daily Spending Summary'
  const body = `You spent ₺${summary.totalExpenses.toFixed(2)} today across ${summary.expenseCount} expenses. Top category: ${summary.topCategory}`

  return await scheduleLocalNotification(title, body)
}

// Cancel a scheduled notification
export async function cancelNotification(notificationId: string) {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId)
  } catch (error) {
    console.error('Error canceling notification:', error)
  }
}

// Cancel all notifications
export async function cancelAllNotifications() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync()
  } catch (error) {
    console.error('Error canceling all notifications:', error)
  }
}

// Get scheduled notifications
export async function getScheduledNotifications() {
  try {
    return await Notifications.getAllScheduledNotificationsAsync()
  } catch (error) {
    console.error('Error getting scheduled notifications:', error)
    return []
  }
}

// Notification listeners
export function addNotificationReceivedListener(
  callback: (notification: Notifications.Notification) => void
) {
  return Notifications.addNotificationReceivedListener(callback)
}

export function addNotificationResponseReceivedListener(
  callback: (response: Notifications.NotificationResponse) => void
) {
  return Notifications.addNotificationResponseReceivedListener(callback)
}

// Remove notification listener
export function removeNotificationSubscription(
  subscription: Notifications.Subscription
) {
  Notifications.removeNotificationSubscription(subscription)
}
