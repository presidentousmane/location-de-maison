import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Card, Text } from 'react-native-paper';

export default function HouseCard({ house, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <Card style={styles.card}>
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: house.images && house.images[0] ? house.images[0] : 'https://via.placeholder.com/300x200' }} 
            style={styles.image}
            resizeMode="cover"
          />
          <View style={styles.favoriteIcon}>
            <Ionicons name="heart-outline" size={22} color="#fff" />
          </View>
          {house.isSuperHost && (
            <View style={styles.superHostBadge}>
              <Text style={styles.superHostText}>Superhost</Text>
            </View>
          )}
        </View>
        
        <Card.Content style={styles.cardContent}>
          <View style={styles.header}>
            <Text variant="titleMedium" style={styles.title} numberOfLines={1}>
              {house.title}
            </Text>
            <View style={styles.rating}>
              <Ionicons name="star" size={14} color="#FFD700" />
              <Text variant="bodySmall" style={styles.ratingText}>
                {house.rating ? house.rating.toFixed(1) : '0.0'}
              </Text>
            </View>
          </View>
          
          <View style={styles.location}>
            <Ionicons name="location" size={14} color="#666" />
            <Text variant="bodySmall" style={styles.locationText} numberOfLines={1}>
              {house.location}
            </Text>
          </View>
          
          <View style={styles.details}>
            <Text variant="bodySmall" style={styles.detailText}>
              {house.guests || 2} voyageurs • {house.bedrooms || 1} chambres • {house.beds || 1} lits
            </Text>
          </View>
          
          <View style={styles.footer}>
            <Text variant="bodyMedium" style={styles.price}>
              <Text style={styles.priceValue}>{house.price}FCFA</Text>
              <Text style={styles.priceUnit}>/nuit</Text>
            </Text>
            <Text variant="bodySmall" style={styles.reviews}>
              ({house.reviewsCount || 0} avis)
            </Text>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 20,
    borderRadius: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 220,
  },
  favoriteIcon: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 20,
    padding: 6,
  },
  superHostBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#4ECDC4',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  superHostText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardContent: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
    color: '#333',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  ratingText: {
    marginLeft: 4,
    fontWeight: '600',
    color: '#333',
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    marginLeft: 4,
    color: '#666',
  },
  details: {
    marginBottom: 12,
  },
  detailText: {
    color: '#666',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  price: {
    fontWeight: '600',
  },
  priceValue: {
    color: '#4ECDC4',
    fontSize: 16,
    fontWeight: 'bold',
  },
  priceUnit: {
    color: '#666',
    fontSize: 14,
    fontWeight: 'normal',
  },
  reviews: {
    color: '#666',
  },
});