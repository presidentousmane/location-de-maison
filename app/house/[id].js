import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Divider, Rating, Text } from 'react-native-paper';
import ImageCarousel from '../../components/ImageCarousel';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getHouseById, getHouseReviews } from '../../services/houses';

export default function HouseDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [house, setHouse] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHouseData();
  }, [id]);

  const loadHouseData = async () => {
    const houseResult = await getHouseById(id);
    if (houseResult.success) {
      setHouse(houseResult.house);
      
      const reviewsResult = await getHouseReviews(id);
      if (reviewsResult.success) {
        setReviews(reviewsResult.reviews);
      }
    }
    setLoading(false);
  };

  const handleBook = () => {
    router.push({
      pathname: '/house/booking',
      params: { houseId: id }
    });
  };

  const handleViewOnMap = () => {
    router.push({
      pathname: '/map',
      params: { 
        house: JSON.stringify(house) 
      }
    });
  };

  if (loading || !house) {
    return <LoadingSpinner />;
  }

  return (
    <ScrollView 
      contentContainerStyle={styles.scrollContent}
      style={styles.scrollView}
    >
      <ImageCarousel images={house.images} />
      
      <View style={styles.content}>
        <Text variant="headlineSmall" style={styles.title}>
          {house.title}
        </Text>
        
        <View style={styles.location}>
          <Ionicons name="location" size={20} color="#4ECDC4" />
          <Text variant="bodyLarge" style={styles.locationText}>
            {house.location}
          </Text>
        </View>
        
        <View style={styles.priceContainer}>
          <Text variant="headlineMedium" style={styles.price}>
            {house.price}FCFA
          </Text>
          <Text variant="bodyMedium" style={styles.night}>
            /nuit
          </Text>
        </View>
        
        <Divider style={styles.divider} />
        
        <Text variant="bodyLarge" style={styles.description}>
          {house.description}
        </Text>
        
        <Divider style={styles.divider} />
        
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Équipements
          </Text>
          <View style={styles.amenities}>
            {house.amenities && house.amenities.map((amenity, index) => (
              <View key={index} style={styles.amenity}>
                <Ionicons name="checkmark" size={16} color="#4ECDC4" />
                <Text variant="bodyMedium" style={styles.amenityText}>
                  {amenity}
                </Text>
              </View>
            ))}
          </View>
        </View>
        
        <Divider style={styles.divider} />
        
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Avis ({reviews.length})
          </Text>
          {reviews.length > 0 ? (
            reviews.slice(0, 3).map((review) => (
              <View key={review.id} style={styles.review}>
                <View style={styles.reviewHeader}>
                  <Text variant="bodyMedium" style={styles.reviewer}>
                    {review.userName}
                  </Text>
                  <Rating 
                    size={16} 
                    value={review.rating} 
                    readonly 
                    style={styles.rating}
                  />
                </View>
                <Text variant="bodyMedium" style={styles.comment}>
                  {review.comment}
                </Text>
              </View>
            ))
          ) : (
            <Text variant="bodyMedium" style={styles.noReviews}>
              Aucun avis pour le moment
            </Text>
          )}
        </View>
        
        <View style={styles.actions}>
          <Button 
            mode="outlined" 
            onPress={handleViewOnMap}
            style={styles.mapButton}
            icon="map"
          >
            Voir sur la carte
          </Button>
          <Button 
            mode="contained" 
            onPress={handleBook}
            style={styles.bookButton}
          >
            Réserver
          </Button>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 10,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  locationText: {
    marginLeft: 5,
    color: '#666',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 15,
  },
  price: {
    color: '#4ECDC4',
    fontWeight: 'bold',
  },
  night: {
    color: '#666',
    marginLeft: 5,
  },
  divider: {
    marginVertical: 15,
  },
  description: {
    lineHeight: 22,
    marginBottom: 15,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  amenity: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
    marginBottom: 8,
  },
  amenityText: {
    marginLeft: 5,
  },
  review: {
    marginBottom: 15,
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  reviewer: {
    fontWeight: 'bold',
  },
  comment: {
    color: '#666',
  },
  noReviews: {
    color: '#666',
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  mapButton: {
    flex: 1,
    marginRight: 10,
  },
  bookButton: {
    flex: 2,
  },
});