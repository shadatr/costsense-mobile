import { Redirect } from 'expo-router'
import { useAuth } from '@/context/AuthContext'
import { View, ActivityIndicator } from 'react-native'

export default function Index() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    )
  }

  return <Redirect href={isAuthenticated ? '/(tabs)' : '/(auth)/signin'} />
}
