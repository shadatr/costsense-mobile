import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

interface Deal {
  id: string
  product: string
  store: string
  oldPrice: number
  newPrice: number
  discount: number
  location: {
    lat: number
    lng: number
    address?: string
  }
  validUntil: string
  category?: string
  distance?: number
}

interface LocalDealsCardProps {
  deals: Deal[]
  onViewAll?: () => void
}

export default function LocalDealsCard({ deals, onViewAll }: LocalDealsCardProps) {
  const formatCurrency = (amount: number) => {
    return `₺${amount.toLocaleString('tr-TR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })}`
  }

  const formatDistance = (distance?: number) => {
    if (!distance) return 'N/A'
    if (distance < 1) {
      return `${(distance * 1000).toFixed(0)}m`
    }
    return `${distance.toFixed(1)} km`
  }

  const handleViewAll = () => {
    if (onViewAll) {
      onViewAll()
    } else {
      // TODO: Navigate to deals screen (will be created in later phase)
      console.log('Navigate to deals screen')
    }
  }

  const handleDealPress = (dealId: string) => {
    // TODO: Navigate to deal details or open maps
    console.log('Deal pressed:', dealId)
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.icon}>🏷️</Text>
          <Text style={styles.title}>Local Deals Near You</Text>
        </View>
        <TouchableOpacity onPress={handleViewAll} style={styles.viewAllButton}>
          <Text style={styles.viewAllText}>View All</Text>
          <Ionicons name="chevron-forward" size={16} color="#4DD4D8" />
        </TouchableOpacity>
      </View>

      <View style={styles.dealsContainer}>
        {deals.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No deals available nearby</Text>
            <Text style={styles.emptySubtext}>
              Enable location to find deals near you
            </Text>
          </View>
        ) : (
          deals.map((deal) => (
            <TouchableOpacity
              key={deal.id}
              style={styles.dealItem}
              onPress={() => handleDealPress(deal.id)}
              activeOpacity={0.7}
            >
              <View style={styles.dealHeader}>
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={1}>
                    {deal.product}
                  </Text>
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>-{deal.discount}%</Text>
                  </View>
                </View>
              </View>

              <View style={styles.dealBody}>
                <View style={styles.storeInfo}>
                  <Text style={styles.storeName}>{deal.store}</Text>
                  {deal.distance !== undefined && (
                    <View style={styles.locationContainer}>
                      <Ionicons name="location" size={14} color="#8B93B0" />
                      <Text style={styles.distance}>{formatDistance(deal.distance)}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.priceInfo}>
                  <Text style={styles.oldPrice}>{formatCurrency(deal.oldPrice)}</Text>
                  <Text style={styles.newPrice}>{formatCurrency(deal.newPrice)}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      {deals.length > 0 && (
        <TouchableOpacity onPress={handleViewAll} style={styles.viewAllDealsButton}>
          <Text style={styles.viewAllDealsText}>
            See all {deals.length}+ deals nearby
          </Text>
          <Ionicons name="arrow-forward" size={16} color="#4DD4D8" />
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1A2341',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    fontSize: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  viewAllText: {
    color: '#4DD4D8',
    fontSize: 14,
    fontWeight: '600',
  },
  dealsContainer: {
    gap: 12,
  },
  dealItem: {
    backgroundColor: '#141B34',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffffff08',
  },
  dealHeader: {
    marginBottom: 10,
  },
  productInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
  },
  discountBadge: {
    backgroundColor: '#5DD37E20',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#5DD37E40',
  },
  discountText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#5DD37E',
  },
  dealBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  storeInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 14,
    color: '#8B93B0',
    marginBottom: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distance: {
    fontSize: 12,
    color: '#8B93B0',
  },
  priceInfo: {
    alignItems: 'flex-end',
  },
  oldPrice: {
    fontSize: 14,
    color: '#6B7280',
    textDecorationLine: 'line-through',
    marginBottom: 2,
  },
  newPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5DD37E',
  },
  viewAllDealsButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 12,
    backgroundColor: '#4DD4D810',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#4DD4D820',
  },
  viewAllDealsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4DD4D8',
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B93B0',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
})
