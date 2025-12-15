import { useState, useEffect } from 'react'
import * as LocalAuthentication from 'expo-local-authentication'
import AsyncStorage from '@react-native-async-storage/async-storage'

const BIOMETRIC_ENABLED_KEY = 'biometric_auth_enabled'

export function useBiometrics() {
  const [isAvailable, setIsAvailable] = useState(false)
  const [isEnrolled, setIsEnrolled] = useState(false)
  const [isEnabled, setIsEnabled] = useState(false)
  const [biometricType, setBiometricType] = useState<string>('')

  useEffect(() => {
    checkBiometricAvailability()
    loadBiometricPreference()
  }, [])

  const checkBiometricAvailability = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync()
      setIsAvailable(hasHardware)

      if (hasHardware) {
        const enrolled = await LocalAuthentication.isEnrolledAsync()
        setIsEnrolled(enrolled)

        const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync()
        if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          setBiometricType('Face ID')
        } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          setBiometricType('Touch ID')
        } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
          setBiometricType('Iris')
        }
      }
    } catch (error) {
      console.error('Error checking biometric availability:', error)
    }
  }

  const loadBiometricPreference = async () => {
    try {
      const enabled = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY)
      setIsEnabled(enabled === 'true')
    } catch (error) {
      console.error('Error loading biometric preference:', error)
    }
  }

  const authenticateWithBiometrics = async (promptMessage?: string) => {
    try {
      if (!isAvailable) {
        return { success: false, error: 'Biometric authentication not available' }
      }

      if (!isEnrolled) {
        return { success: false, error: 'No biometric data enrolled' }
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: promptMessage || 'Authenticate to access your budget',
        fallbackLabel: 'Use passcode',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      })

      return {
        success: result.success,
        error: result.success ? null : 'Authentication failed',
      }
    } catch (error: any) {
      console.error('Biometric authentication error:', error)
      return { success: false, error: error.message || 'Authentication error' }
    }
  }

  const enableBiometricAuth = async () => {
    try {
      // First, authenticate to confirm
      const authResult = await authenticateWithBiometrics('Enable biometric authentication')

      if (authResult.success) {
        await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, 'true')
        setIsEnabled(true)
        return { success: true }
      }

      return { success: false, error: authResult.error }
    } catch (error: any) {
      console.error('Error enabling biometric auth:', error)
      return { success: false, error: error.message }
    }
  }

  const disableBiometricAuth = async () => {
    try {
      await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, 'false')
      setIsEnabled(false)
      return { success: true }
    } catch (error: any) {
      console.error('Error disabling biometric auth:', error)
      return { success: false, error: error.message }
    }
  }

  return {
    isAvailable,
    isEnrolled,
    isEnabled,
    biometricType,
    authenticateWithBiometrics,
    enableBiometricAuth,
    disableBiometricAuth,
  }
}
