import React from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native'
import { useAuth } from '@/context/AuthContext'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function SettingsScreen() {
  const { user, signOut } = useAuth()

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut()
            router.replace('/(auth)/signin')
          },
        },
      ]
    )
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person" size={32} color="#4DD4D8" />
          </View>
          <Text style={styles.headerTitle}>{user?.name || 'User'}</Text>
          <Text style={styles.headerSubtitle}>{user?.email || 'No email'}</Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Information</Text>

          <View style={styles.card}>
            <View style={styles.infoRow}>
              <View style={styles.infoLeft}>
                <Ionicons name="person-outline" size={20} color="#8B93B0" />
                <Text style={styles.label}>Full Name</Text>
              </View>
              <Text style={styles.value}>{user?.name || 'N/A'}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.infoRow}>
              <View style={styles.infoLeft}>
                <Ionicons name="mail-outline" size={20} color="#8B93B0" />
                <Text style={styles.label}>Email Address</Text>
              </View>
              <Text style={styles.value}>{user?.email || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <TouchableOpacity style={styles.card}>
            <View style={styles.menuRow}>
              <View style={styles.menuLeft}>
                <Ionicons name="notifications-outline" size={20} color="#8B93B0" />
                <Text style={styles.menuLabel}>Notifications</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#8B93B0" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card}>
            <View style={styles.menuRow}>
              <View style={styles.menuLeft}>
                <Ionicons name="language-outline" size={20} color="#8B93B0" />
                <Text style={styles.menuLabel}>Language</Text>
              </View>
              <View style={styles.menuRight}>
                <Text style={styles.menuValue}>English</Text>
                <Ionicons name="chevron-forward" size={20} color="#8B93B0" />
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card}>
            <View style={styles.menuRow}>
              <View style={styles.menuLeft}>
                <Ionicons name="cash-outline" size={20} color="#8B93B0" />
                <Text style={styles.menuLabel}>Currency</Text>
              </View>
              <View style={styles.menuRight}>
                <Text style={styles.menuValue}>TRY (₺)</Text>
                <Ionicons name="chevron-forward" size={20} color="#8B93B0" />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>

          <TouchableOpacity style={styles.card}>
            <View style={styles.menuRow}>
              <View style={styles.menuLeft}>
                <Ionicons name="help-circle-outline" size={20} color="#8B93B0" />
                <Text style={styles.menuLabel}>Help & Support</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#8B93B0" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card}>
            <View style={styles.menuRow}>
              <View style={styles.menuLeft}>
                <Ionicons name="document-text-outline" size={20} color="#8B93B0" />
                <Text style={styles.menuLabel}>Privacy Policy</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#8B93B0" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card}>
            <View style={styles.menuRow}>
              <View style={styles.menuLeft}>
                <Ionicons name="information-circle-outline" size={20} color="#8B93B0" />
                <Text style={styles.menuLabel}>App Version</Text>
              </View>
              <Text style={styles.menuValue}>1.0.0</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        {/* Footer */}
        <Text style={styles.footer}>CostSense © 2024</Text>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E27',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff10',
  },
  headerContent: {
    alignItems: 'center',
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1A2341',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#4DD4D8',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#8B93B0',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#1A2341',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  label: {
    fontSize: 14,
    color: '#8B93B0',
  },
  value: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuValue: {
    fontSize: 14,
    color: '#8B93B0',
  },
  signOutButton: {
    flexDirection: 'row',
    backgroundColor: '#EF4444',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    gap: 8,
  },
  signOutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#8B93B0',
    marginTop: 32,
    marginBottom: 16,
  },
})
