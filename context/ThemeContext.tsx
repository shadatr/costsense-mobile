import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useColorScheme } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'

type ThemeMode = 'light' | 'dark' | 'auto'

interface Theme {
  background: string
  surface: string
  card: string
  text: string
  textSecondary: string
  textTertiary: string
  primary: string
  primaryLight: string
  error: string
  errorLight: string
  success: string
  warning: string
  border: string
  borderLight: string
  shadow: string
}

interface ThemeContextType {
  theme: Theme
  themeMode: ThemeMode
  isDark: boolean
  setThemeMode: (mode: ThemeMode) => void
}

const lightTheme: Theme = {
  background: '#F3F4F6',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  text: '#111827',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  primary: '#2563EB',
  primaryLight: '#93C5FD',
  error: '#DC2626',
  errorLight: '#FEE2E2',
  success: '#10B981',
  warning: '#F59E0B',
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  shadow: '#000000',
}

const darkTheme: Theme = {
  background: '#111827',
  surface: '#1F2937',
  card: '#1F2937',
  text: '#F3F4F6',
  textSecondary: '#D1D5DB',
  textTertiary: '#9CA3AF',
  primary: '#3B82F6',
  primaryLight: '#1E3A8A',
  error: '#EF4444',
  errorLight: '#7F1D1D',
  success: '#10B981',
  warning: '#F59E0B',
  border: '#374151',
  borderLight: '#4B5563',
  shadow: '#000000',
}

const THEME_MODE_KEY = 'theme_mode'

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemColorScheme = useColorScheme()
  const [themeMode, setThemeModeState] = useState<ThemeMode>('auto')

  useEffect(() => {
    loadThemeMode()
  }, [])

  const loadThemeMode = async () => {
    try {
      const savedMode = await AsyncStorage.getItem(THEME_MODE_KEY)
      if (savedMode) {
        setThemeModeState(savedMode as ThemeMode)
      }
    } catch (error) {
      console.error('Error loading theme mode:', error)
    }
  }

  const setThemeMode = async (mode: ThemeMode) => {
    try {
      await AsyncStorage.setItem(THEME_MODE_KEY, mode)
      setThemeModeState(mode)
    } catch (error) {
      console.error('Error saving theme mode:', error)
    }
  }

  const isDark =
    themeMode === 'dark' ||
    (themeMode === 'auto' && systemColorScheme === 'dark')

  const theme = isDark ? darkTheme : lightTheme

  return (
    <ThemeContext.Provider value={{ theme, themeMode, isDark, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}

// Export theme colors for direct use
export { lightTheme, darkTheme }
