import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Platform, RefreshControl, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Searchbar, Text } from 'react-native-paper';
import HouseCard from '../../components/HouseCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getAllHouses } from '../../services/houses';

export default function HomeScreen() {
  const [houses, setHouses] = useState([]);
  const [filteredHouses, setFilteredHouses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    loadHouses();
  }, []);

  useEffect(() => {
    filterHouses();
  }, [searchQuery, houses]);

  const loadHouses = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getAllHouses();

      if (result.success) {
        setHouses(result.houses);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
    setRefreshing(false);
  };

  const filterHouses = () => {
    if (searchQuery === '') {
      setFilteredHouses(houses);
    } else {
      const filtered = houses.filter(house =>
        house.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        house.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        house.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredHouses(filtered);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadHouses();
  };

  const handleHousePress = (house) => {
    router.push(`/house/${house.id}`);
  };

  const FeaturedHouses = () => {
    const featured = houses.filter(house => house.featured).slice(0, 3);

    if (featured.length === 0) return null;

    return (
      <View style={styles.featuredSection}>
        <Text variant="titleLarge" style={styles.sectionTitle}>
          🔥 Locations populaires
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.featuredContainer}
        >
          {featured.map(house => (
            <TouchableOpacity
              key={house.id}
              style={styles.featuredCard}
              onPress={() => handleHousePress(house)}
            >
              <View style={styles.featuredImageContainer}>
                <HouseCard.Image
                  source={{ uri: house.images[0] }}
                  style={styles.featuredImage}
                />
                <View style={styles.featuredBadge}>
                  <Ionicons name="star" size={12} color="#fff" />
                  <Text style={styles.featuredBadgeText}>Populaire</Text>
                </View>
              </View>
              <View style={styles.featuredContent}>
                <Text style={styles.featuredTitle} numberOfLines={1}>
                  {house.title}
                </Text>
                <Text style={styles.featuredLocation} numberOfLines={1}>
                  <Ionicons name="location-outline" size={12} color="#666" />
                  {house.location}
                </Text>
                <Text style={styles.featuredPrice}>
                  {house.price}FCFA<Text style={styles.priceNight}>/nuit</Text>
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  const Categories = () => (
    <View style={styles.categoriesSection}>
      <Text variant="titleLarge" style={styles.sectionTitle}>
        📍 Explorer par type
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
      >
        <TouchableOpacity style={styles.categoryCard}>
          <View style={[styles.categoryIcon, { backgroundColor: 'rgba(78, 205, 196, 0.2)' }]}>
            <Ionicons name="home-outline" size={24} color="#4ECDC4" />
          </View>
          <Text style={styles.categoryText}>Maisons</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.categoryCard}>
          <View style={[styles.categoryIcon, { backgroundColor: 'rgba(255, 193, 7, 0.2)' }]}>
            <MaterialCommunityIcons name="office-building" size={24} color="#FFC107" />
          </View>
          <Text style={styles.categoryText}>Appartements</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.categoryCard}>
          <View style={[styles.categoryIcon, { backgroundColor: 'rgba(33, 150, 243, 0.2)' }]}>
            <Ionicons name="bed-outline" size={24} color="#2196F3" />
          </View>
          <Text style={styles.categoryText}>Studios</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.categoryCard}>
          <View style={[styles.categoryIcon, { backgroundColor: 'rgba(156, 39, 176, 0.2)' }]}>
            <Ionicons name="leaf-outline" size={24} color="#9C27B0" />
          </View>
          <Text style={styles.categoryText}>Nature</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* En-tête */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text variant="headlineSmall" style={styles.headerTitle}>
            Bonjour 👋
          </Text>
          <Text variant="bodyMedium" style={styles.headerSubtitle}>
            Trouvez votre hébergement idéal
          </Text>
        </View>
      </View>

      {/* Barre de recherche */}
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Rechercher une destination..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
          iconColor="#4ECDC4"
          inputStyle={styles.searchInput}
          placeholderTextColor="#999"
        />
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="warning-outline" size={48} color="#DC3545" />
          <Text style={styles.errorText}>Oups ! Une erreur est survenue</Text>
          <Text style={styles.errorSubtext}>{error}</Text>
          <Button
            mode="contained"
            onPress={loadHouses}
            style={styles.retryButton}
            icon="refresh"
          >
            Réessayer
          </Button>
        </View>
      ) : filteredHouses.length === 0 && houses.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.emptyContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.emptyIllustration}>
            <Ionicons name="home-outline" size={80} color="#e0e0e0" />
          </View>
          <Text variant="titleLarge" style={styles.emptyTitle}>
            Aucune maison disponible
          </Text>
          <Text variant="bodyMedium" style={styles.emptySubtext}>
            Revenez plus tard pour découvrir de nouvelles locations
          </Text>
        </ScrollView>
      ) : filteredHouses.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.emptyContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.emptyIllustration}>
            <Ionicons name="search-outline" size={80} color="#e0e0e0" />
          </View>
          <Text variant="titleLarge" style={styles.emptyTitle}>
            Aucun résultat
          </Text>
          <Text variant="bodyMedium" style={styles.emptySubtext}>
            Aucun résultat ne correspond à "{searchQuery}"
          </Text>
          <Button
            mode="outlined"
            onPress={() => setSearchQuery('')}
            style={styles.clearButton}
            icon="close"
          >
            Effacer la recherche
          </Button>
        </ScrollView>
      ) : (
        <FlatList
          data={filteredHouses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <HouseCard
              house={item}
              onPress={() => handleHousePress(item)}
              style={styles.houseCard}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#4ECDC4']}
              tintColor="#4ECDC4"
            />
          }
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View>
              {searchQuery === '' && (
                <>
                  <FeaturedHouses />
                  <Categories />
                  <Text variant="titleLarge" style={[styles.sectionTitle, styles.allHousesTitle]}>
                    🏠 Toutes les locations
                  </Text>
                </>
              )}
              {searchQuery !== '' && (
                <Text variant="titleMedium" style={styles.resultsCount}>
                  {filteredHouses.length} résultat{filteredHouses.length !== 1 ? 's' : ''} pour "{searchQuery}"
                </Text>
              )}
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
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
    paddingTop: Platform.OS === 'ios' ? 70 : 50,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContent: {
    marginBottom: 10,
  },
  headerTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 4,
  },
  headerSubtitle: {
    color: '#7f8c8d',
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  searchBar: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    elevation: 0,
    shadowOpacity: 0,
    height: 50,
  },
  searchInput: {
    color: '#2c3e50',
    minHeight: 0,
    paddingVertical: 0,
  },
  list: {
    padding: 16,
    paddingBottom: 20,
  },
  houseCard: {
    marginBottom: 16,
  },
  featuredSection: {
    marginBottom: 24,
  },
  categoriesSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 16,
    fontSize: 18,
  },
  allHousesTitle: {
    marginTop: 8,
  },
  featuredContainer: {
    paddingHorizontal: 16,
    gap: 16,
    marginHorizontal: -16,
  },
  featuredCard: {
    width: 280,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  featuredImageContainer: {
    position: 'relative',
    height: 160,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#FF6B6B',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  featuredBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  featuredContent: {
    padding: 12,
  },
  featuredTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 4,
    fontSize: 14,
  },
  featuredLocation: {
    color: '#666',
    fontSize: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featuredPrice: {
    fontWeight: 'bold',
    color: '#4ECDC4',
    fontSize: 16,
  },
  priceNight: {
    fontSize: 12,
    color: '#7f8c8d',
    fontWeight: 'normal',
  },
  categoriesContainer: {
    gap: 12,
    paddingHorizontal: 4,
  },
  categoryCard: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryText: {
    color: '#2c3e50',
    fontWeight: '500',
    fontSize: 12,
    textAlign: 'center',
  },
  resultsCount: {
    color: '#7f8c8d',
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIllustration: {
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  clearButton: {
    borderRadius: 10,
    borderColor: '#4ECDC4',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtext: {
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  retryButton: {
    borderRadius: 10,
    backgroundColor: '#4ECDC4',
    paddingHorizontal: 20,
  },
});