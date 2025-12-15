import React from 'react'
import { renderHook, act, waitFor } from '@testing-library/react-native'
import { AuthProvider, useAuth } from '../AuthContext'
import * as SecureStore from 'expo-secure-store'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '@/lib/api'

jest.mock('@/lib/api')
jest.mock('expo-secure-store')
jest.mock('@react-native-async-storage/async-storage')

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
)

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('useAuth hook', () => {
    it('should throw error when used outside AuthProvider', () => {
      // Suppress console error for this test
      const spy = jest.spyOn(console, 'error').mockImplementation()

      expect(() => {
        renderHook(() => useAuth())
      }).toThrow('useAuth must be used within AuthProvider')

      spy.mockRestore()
    })

    it('should provide auth context', () => {
      const { result } = renderHook(() => useAuth(), { wrapper })

      expect(result.current).toHaveProperty('user')
      expect(result.current).toHaveProperty('loading')
      expect(result.current).toHaveProperty('signIn')
      expect(result.current).toHaveProperty('signUp')
      expect(result.current).toHaveProperty('signOut')
    })
  })

  describe('signIn', () => {
    it('should sign in successfully', async () => {
      const mockUser = { id: '1', email: 'test@example.com', name: 'Test User' }
      const mockToken = 'test-token'

      ;(api.auth.signIn as jest.Mock).mockResolvedValue({
        data: { user: mockUser, token: mockToken },
      })
      ;(SecureStore.setItemAsync as jest.Mock).mockResolvedValue(undefined)
      ;(AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined)

      const { result } = renderHook(() => useAuth(), { wrapper })

      await act(async () => {
        await result.current.signIn('test@example.com', 'password')
      })

      expect(result.current.user).toEqual(mockUser)
      expect(result.current.isAuthenticated).toBe(true)
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('authToken', mockToken)
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockUser))
    })

    it('should handle sign in error', async () => {
      ;(api.auth.signIn as jest.Mock).mockRejectedValue({
        response: { data: { error: 'Invalid credentials' } },
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      await expect(
        result.current.signIn('test@example.com', 'wrong-password')
      ).rejects.toThrow('Invalid credentials')
    })
  })

  describe('signUp', () => {
    it('should sign up successfully', async () => {
      const mockUser = { id: '1', email: 'new@example.com', name: 'New User' }
      const mockToken = 'new-token'

      ;(api.auth.register as jest.Mock).mockResolvedValue({
        data: { user: mockUser, token: mockToken },
      })
      ;(SecureStore.setItemAsync as jest.Mock).mockResolvedValue(undefined)
      ;(AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined)

      const { result } = renderHook(() => useAuth(), { wrapper })

      await act(async () => {
        await result.current.signUp('New User', 'new@example.com', 'password')
      })

      expect(result.current.user).toEqual(mockUser)
      expect(result.current.isAuthenticated).toBe(true)
    })
  })

  describe('signOut', () => {
    it('should sign out successfully', async () => {
      const mockUser = { id: '1', email: 'test@example.com', name: 'Test User' }

      ;(api.auth.signIn as jest.Mock).mockResolvedValue({
        data: { user: mockUser, token: 'token' },
      })
      ;(SecureStore.setItemAsync as jest.Mock).mockResolvedValue(undefined)
      ;(SecureStore.deleteItemAsync as jest.Mock).mockResolvedValue(undefined)
      ;(AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined)
      ;(AsyncStorage.removeItem as jest.Mock).mockResolvedValue(undefined)

      const { result } = renderHook(() => useAuth(), { wrapper })

      // First sign in
      await act(async () => {
        await result.current.signIn('test@example.com', 'password')
      })

      expect(result.current.user).toEqual(mockUser)

      // Then sign out
      await act(async () => {
        await result.current.signOut()
      })

      expect(result.current.user).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('authToken')
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('user')
    })
  })

  describe('loadUser on mount', () => {
    it('should load user from storage on mount', async () => {
      const mockUser = { id: '1', email: 'test@example.com', name: 'Test User' }

      ;(SecureStore.getItemAsync as jest.Mock).mockResolvedValue('stored-token')
      ;(AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockUser))
      ;(api.user.getProfile as jest.Mock).mockResolvedValue({
        data: mockUser,
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.user).toEqual(mockUser)
      expect(result.current.isAuthenticated).toBe(true)
    })

    it('should not set user if no token stored', async () => {
      ;(SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null)

      const { result } = renderHook(() => useAuth(), { wrapper })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.user).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
    })
  })
})
