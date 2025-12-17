import React, { createContext, useContext, useState, useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as SecureStore from 'expo-secure-store'
import { api } from '@/lib/api'
import { User } from '@/types'

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (name: string, email: string, password: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUser()
  }, [])

  const loadUser = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('accessToken')
      const storedUser = await AsyncStorage.getItem('user')

      if (accessToken && storedUser) {
        const parsedUser = JSON.parse(storedUser)
        setUser(parsedUser)

        // Optionally refresh user data from API
        try {
          const response = await api.auth.getMe()
          const freshUser = response.data.data.user
          setUser(freshUser)
          await AsyncStorage.setItem('user', JSON.stringify(freshUser))
        } catch (error: any) {
          console.error('Failed to refresh user data:', error)
          // Only clear tokens if it's a real auth error (401), not network issues
          if (error.response?.status === 401) {
            console.log('Token expired or invalid, clearing auth state')
            await SecureStore.deleteItemAsync('accessToken')
            await SecureStore.deleteItemAsync('refreshToken')
            await AsyncStorage.removeItem('user')
            setUser(null)
          } else {
            // For other errors (network, server issues), keep the cached user
            console.log('Using cached user data due to refresh error')
          }
        }
      }
    } catch (error) {
      console.error('Load user error:', error)
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      const response = await api.auth.signIn({ email, password })

      console.log('Sign in response:', JSON.stringify(response.data, null, 2))

      const { user: userData, accessToken, refreshToken } = response.data.data

      if (!accessToken || typeof accessToken !== 'string') {
        console.error('Invalid token. Response data:', response.data)
        throw new Error('Invalid token received from server')
      }

      await SecureStore.setItemAsync('accessToken', accessToken)
      await SecureStore.setItemAsync('refreshToken', refreshToken)
      await AsyncStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)
    } catch (error: any) {
      console.error('Sign in error:', error)
      throw new Error(error.response?.data?.message || 'Invalid email or password')
    }
  }

  const signUp = async (name: string, email: string, password: string) => {
    try {
      const response = await api.auth.register({ name, email, password })
      const { user: userData, accessToken, refreshToken } = response.data.data

      if (!accessToken || typeof accessToken !== 'string') {
        throw new Error('Invalid token received from server')
      }

      await SecureStore.setItemAsync('accessToken', accessToken)
      await SecureStore.setItemAsync('refreshToken', refreshToken)
      await AsyncStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)
    } catch (error: any) {
      console.error('Sign up error:', error)
      throw new Error(error.response?.data?.message || 'Registration failed')
    }
  }

  const signInWithGoogle = async () => {
    try {
      // TODO: Implement Google OAuth using expo-auth-session
      // This will be implemented later with proper Google OAuth configuration
      throw new Error('Google Sign In not implemented yet')
    } catch (error: any) {
      console.error('Google sign in error:', error)
      throw error
    }
  }

  const signOut = async () => {
    try {
      // Call logout API endpoint
      try {
        await api.auth.logout()
      } catch (error) {
        // Ignore logout API errors, still clear local data
        console.error('Logout API error:', error)
      }

      // Clear local storage
      await SecureStore.deleteItemAsync('accessToken')
      await SecureStore.deleteItemAsync('refreshToken')
      await AsyncStorage.removeItem('user')
      setUser(null)
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
