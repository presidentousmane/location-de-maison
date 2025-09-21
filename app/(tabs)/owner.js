import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Platform, StatusBar, StyleSheet, View } from 'react-native';
import { Button, Card, FAB, Text } from 'react-native-paper';
import LoadingSpinner from '../../components/LoadingSpinner';
import { auth } from '../../services/firebase';
import { getHousesByOwner } from '../../services/houses';

export default function OwnerScreen() {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const user = auth.currentUser;

  useEffect(() => {
    loadHouses();
  }, []);

  const loadHouses = async () => {
    if (user) {
      const result = await getHousesByOwner(user.uid);
      if (result.success) {
        setHouses(result.houses);
      }
    }
    setLoading(false);
    setRefreshing(false);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadHouses();
  };

  const handleAddHouse = () => {
    router.push('/add-house');
  };

  const handleEditHouse = (house) => {
    router.push({
      pathname: '/add-house',
      params: { house: JSON.stringify(house) }
    });
  };

  const handleViewHouse = (house) => {
    router.push({
      pathname: '/house-details',
      params: { houseId: house.id }
    });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* En-tête */}
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.headerTitle}>
          Mes annonces
        </Text>
        <Text variant="bodyMedium" style={styles.headerSubtitle}>
          {houses.length} propriété{houses.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {houses.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIllustration}>
            <Ionicons name="home-outline" size={80} color="#e0e0e0" />
          </View>
          <Text variant="titleLarge" style={styles.emptyTitle}>
            Aucune annonce
          </Text>
          <Text variant="bodyMedium" style={styles.emptyText}>
            Commencez par ajouter votre première propriété à louer
          </Text>
          <Button 
            mode="contained" 
            onPress={handleAddHouse}
            style={styles.addButton}
            labelStyle={styles.addButtonLabel}
            icon="plus"
          >
            Ajouter une annonce
          </Button>
        </View>
      ) : (
        <>
          <FlatList
            data={houses}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card style={styles.card} onPress={() => handleViewHouse(item)}>
                <Card.Cover 
                  source={{ uri: item.images[0] }} 
                  style={styles.cardImage}
                  resizeMode="cover"
                />
                <View style={styles.cardOverlay}>
                  <Text style={styles.cardStatus}>
                    {item.status === 'available' ? 'Disponible' : 'Indisponible'}
                  </Text>
                </View>
                <Card.Content style={styles.cardContent}>
                  <Text variant="titleMedium" style={styles.cardTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <View style={styles.cardLocation}>
                    <Ionicons name="location-outline" size={16} color="#666" />
                    <Text variant="bodyMedium" style={styles.cardLocationText} numberOfLines={1}>
                      {item.location}
                    </Text>
                  </View>
                  <View style={styles.cardDetails}>
                    <View style={styles.cardDetailItem}>
                      <Ionicons name="people-outline" size={16} color="#666" />
                      <Text variant="bodySmall" style={styles.cardDetailText}>
                        {item.capacity} pers.
                      </Text>
                    </View>
                    <View style={styles.cardDetailItem}>
                      <Ionicons name="bed-outline" size={16} color="#666" />
                      <Text variant="bodySmall" style={styles.cardDetailText}>
                        {item.bedrooms} ch.
                      </Text>
                    </View>
                  </View>
                  <View style={styles.cardFooter}>
                    <Text variant="titleMedium" style={styles.cardPrice}>
                      {item.price}FCFA<Text style={styles.cardPricePeriod}>/nuit</Text>
                    </Text>
                    <Button 
                      mode="outlined" 
                      onPress={(e) => {
                        e.stopPropagation();
                        handleEditHouse(item);
                      }}
                      style={styles.editButton}
                      labelStyle={styles.editButtonLabel}
                      compact
                    >
                      Modifier
                    </Button>
                  </View>
                </Card.Content>
              </Card>
            )}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
          <FAB
            style={styles.fab}
            icon="plus"
            onPress={handleAddHouse}
            color="#fff"
            size="medium"
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 10,
  },
  headerTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  headerSubtitle: {
    color: '#7f8c8d',
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 100,
  },
  emptyIllustration: {
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    width: 150,
    height: 150,
    borderRadius: 75,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    color: '#7f8c8d',
    marginBottom: 30,
    textAlign: 'center',
    lineHeight: 20,
  },
  addButton: {
    borderRadius: 12,
    backgroundColor: '#4ECDC4',
    paddingHorizontal: 20,
    paddingVertical: 5,
  },
  addButtonLabel: {
    fontWeight: '600',
    fontSize: 14,
  },
  list: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  cardImage: {
    height: 200,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  cardOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  cardStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4ECDC4',
  },
  cardContent: {
    padding: 16,
  },
  cardTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
  },
  cardLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardLocationText: {
    color: '#666',
    marginLeft: 6,
    flex: 1,
  },
  cardDetails: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 16,
  },
  cardDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardDetailText: {
    color: '#666',
    marginLeft: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardPrice: {
    fontWeight: 'bold',
    color: '#4ECDC4',
  },
  cardPricePeriod: {
    fontSize: 14,
    color: '#7f8c8d',
    fontWeight: 'normal',
  },
  editButton: {
    borderRadius: 8,
    borderColor: '#4ECDC4',
  },
  editButtonLabel: {
    color: '#4ECDC4',
    fontSize: 12,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    margin: 20,
    right: 0,
    bottom: 0,
    backgroundColor: '#4ECDC4',
    borderRadius: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
});