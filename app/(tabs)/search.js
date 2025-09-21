import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Platform, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Chip, Modal, Portal, Searchbar, Text, TextInput } from 'react-native-paper';
import HouseCard from '../../components/HouseCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { searchHouses } from '../../services/houses';

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [filters, setFilters] = useState({
    location: '',
    minPrice: '',
    maxPrice: '',
    availableOnly: true
  });
  const router = useRouter();

  useEffect(() => {
    if (searchQuery) {
      performSearch();
    }
  }, [searchQuery]);

  const performSearch = async () => {
    setLoading(true);
    const searchFilters = {
      ...filters,
      location: searchQuery || filters.location
    };
    
    const result = await searchHouses(searchFilters);
    if (result.success) {
      setHouses(result.houses);
    }
    setLoading(false);
  };

  const handleHousePress = (house) => {
    router.push(`/house/${house.id}`);
  };

  const applyFilters = () => {
    setFiltersVisible(false);
    performSearch();
  };

  const resetFilters = () => {
    setFilters({
      location: '',
      minPrice: '',
      maxPrice: '',
      availableOnly: true
    });
    setSearchQuery('');
    setHouses([]);
  };

  const PopularSearches = () => (
    <View style={styles.popularSearches}>
      <Text variant="titleMedium" style={styles.popularTitle}>
        Recherches populaires
      </Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        contentContainerStyle={styles.chipsContainer}
      >
        <Chip
          mode="outlined"
          style={styles.popularChip}
          textStyle={styles.popularChipText}
          onPress={() => setSearchQuery('Abidjan')}
          avatar={<Ionicons name="location" size={16} color="#4ECDC4" />}
        >
          Abidjan
        </Chip>
        <Chip
          mode="outlined"
          style={styles.popularChip}
          textStyle={styles.popularChipText}
          onPress={() => setSearchQuery('Man')}
          avatar={<Ionicons name="location" size={16} color="#4ECDC4" />}
        >
          Man
        </Chip>
        <Chip
          mode="outlined"
          style={styles.popularChip}
          textStyle={styles.popularChipText}
          onPress={() => setSearchQuery('Bouaké')}
          avatar={<Ionicons name="location" size={16} color="#4ECDC4" />}
        >
          Bouaké
        </Chip>
        <Chip
          mode="outlined"
          style={styles.popularChip}
          textStyle={styles.popularChipText}
          onPress={() => setSearchQuery('Yamoussoukro')}
          avatar={<Ionicons name="location" size={16} color="#4ECDC4" />}
        >
          Yamoussoukro
        </Chip>
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* En-tête de recherche */}
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.headerTitle}>
          Rechercher
        </Text>
        <View style={styles.searchContainer}>
          <Searchbar
            placeholder="Rechercher par ville, région..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchBar}
            iconColor="#4ECDC4"
            inputStyle={styles.searchInput}
            placeholderTextColor="#999"
          />
          <TouchableOpacity 
            onPress={() => setFiltersVisible(true)}
            style={styles.filterButton}
          >
            <Ionicons name="options-outline" size={24} color="#4ECDC4" />
            {filters.minPrice || filters.maxPrice || filters.location ? (
              <View style={styles.filterBadge} />
            ) : null}
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <LoadingSpinner />
      ) : houses.length === 0 ? (
        <ScrollView 
          contentContainerStyle={styles.emptyContainer} 
          showsVerticalScrollIndicator={false}
        >
          {!searchQuery ? (
            <>
              <View style={styles.emptyIllustration}>
                <Ionicons name="search-outline" size={80} color="#e0e0e0" />
              </View>
              <Text variant="titleLarge" style={styles.emptyTitle}>
                Trouvez votre hébergement
              </Text>
              <Text variant="bodyMedium" style={styles.emptyText}>
                Recherchez par ville, région ou utilisez les filtres pour affiner votre recherche
              </Text>
              
              <PopularSearches />
              
              <View style={styles.featuredContainer}>
                <Text variant="titleMedium" style={styles.featuredTitle}>
                  Suggestions
                </Text>
                <View style={styles.suggestionCards}>
                  <TouchableOpacity 
                    style={styles.suggestionCard}
                    onPress={() => setSearchQuery('Plage')}
                  >
                    <MaterialCommunityIcons name="beach" size={32} color="#4ECDC4" />
                    <Text>Bord de mer</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.suggestionCard}
                    onPress={() => setSearchQuery('Montagne')}
                  >
                    <FontAwesome5 name="mountain" size={32} color="#4ECDC4" />
                    <Text style={styles.suggestionText}>Montagne</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.suggestionCard}
                    onPress={() => setSearchQuery('Campagne')}
                  >
                    <Ionicons name="leaf-outline" size={32} color="#4ECDC4" />
                    <Text style={styles.suggestionText}>Campagne</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.noResultsContainer}>
              <Ionicons name="alert-circle-outline" size={64} color="#ccc" />
              <Text variant="titleMedium" style={styles.noResultsText}>
                Aucun résultat trouvé
              </Text>
              <Text variant="bodyMedium" style={styles.noResultsSubtext}>
                Essayez de modifier vos critères de recherche
              </Text>
              <Button 
                mode="outlined" 
                onPress={resetFilters}
                style={styles.retryButton}
                icon="refresh"
              >
                Réinitialiser
              </Button>
            </View>
          )}
        </ScrollView>
      ) : (
        <FlatList
          data={houses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <HouseCard 
              house={item} 
              onPress={() => handleHousePress(item)}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text variant="titleMedium" style={styles.resultsCount}>
              {houses.length} résultat{houses.length !== 1 ? 's' : ''} trouvé{houses.length !== 1 ? 's' : ''}
            </Text>
          }
        />
      )}

      <Portal>
        <Modal
          visible={filtersVisible}
          onDismiss={() => setFiltersVisible(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <ScrollView 
            contentContainerStyle={styles.modalContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.modalHeader}>
              <Text variant="headlineSmall" style={styles.modalTitle}>
                Filtres
              </Text>
              <TouchableOpacity onPress={() => setFiltersVisible(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <Text variant="bodyLarge" style={styles.filterSectionTitle}>
              Localisation
            </Text>
            <TextInput
              label="Ville, région ou code postal"
              value={filters.location}
              onChangeText={(text) => setFilters({...filters, location: text})}
              mode="outlined"
              style={styles.input}
              outlineColor="#e0e0e0"
              activeOutlineColor="#4ECDC4"
              left={<TextInput.Icon icon="map-marker" color="#666" />}
            />
            
            <Text variant="bodyLarge" style={styles.filterSectionTitle}>
              Prix par nuit
            </Text>
            <View style={styles.priceContainer}>
              <TextInput
                label="Min (FCFA)"
                value={filters.minPrice}
                onChangeText={(text) => setFilters({...filters, minPrice: text})}
                mode="outlined"
                style={[styles.input, styles.priceInput]}
                keyboardType="numeric"
                outlineColor="#e0e0e0"
                activeOutlineColor="#4ECDC4"
                left={<TextInput.Icon icon="currency-eur" color="#666" />}
              />
              <Text style={styles.priceSeparator}>-</Text>
              <TextInput
                label="Max (FCFA)"
                value={filters.maxPrice}
                onChangeText={(text) => setFilters({...filters, maxPrice: text})}
                mode="outlined"
                style={[styles.input, styles.priceInput]}
                keyboardType="numeric"
                outlineColor="#e0e0e0"
                activeOutlineColor="#4ECDC4"
                left={<TextInput.Icon icon="currency-eur" color="#666" />}
              />
            </View>
            
            <Text variant="bodyLarge" style={styles.filterSectionTitle}>
              Disponibilité
            </Text>
            <TouchableOpacity 
              style={styles.availabilityOption}
              onPress={() => setFilters({...filters, availableOnly: !filters.availableOnly})}
            >
              <View style={styles.availabilityLeft}>
                <Ionicons 
                  name={filters.availableOnly ? 'checkmark-circle' : 'ellipse-outline'} 
                  size={24} 
                  color={filters.availableOnly ? '#4ECDC4' : '#666'} 
                />
                <Text variant="bodyLarge" style={styles.availabilityText}>
                  Disponible uniquement
                </Text>
              </View>
              <Text variant="bodyMedium" style={styles.availabilitySubtext}>
                Afficher seulement les propriétés disponibles
              </Text>
            </TouchableOpacity>
            
            <View style={styles.modalActions}>
              <Button 
                mode="outlined" 
                onPress={resetFilters}
                style={[styles.modalButton, styles.resetButton]}
                labelStyle={styles.resetButtonLabel}
                icon="close"
              >
                Réinitialiser
              </Button>
              <Button 
                mode="contained" 
                onPress={applyFilters}
                style={[styles.modalButton, styles.applyButton]}
                labelStyle={styles.applyButtonLabel}
                icon="check"
              >
                Appliquer
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>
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
    marginBottom: 15,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchBar: {
    flex: 1,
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
  filterButton: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4ECDC4',
  },
  list: {
    padding: 16,
    paddingBottom: 20,
  },
  resultsCount: {
    color: '#7f8c8d',
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyContainer: {
    flexGrow: 1,
    padding: 20,
  },
  emptyIllustration: {
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 24,
    marginTop: 20,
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
  popularSearches: {
    marginBottom: 30,
  },
  popularTitle: {
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 12,
  },
  chipsContainer: {
    paddingVertical: 8,
  },
  popularChip: {
    backgroundColor: '#fff',
    borderColor: '#e0e0e0',
    marginRight: 8,
    height: 36,
  },
  popularChipText: {
    color: '#2c3e50',
    fontSize: 14,
  },
  featuredContainer: {
    marginBottom: 20,
  },
  featuredTitle: {
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 16,
  },
  suggestionCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  suggestionCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  suggestionText: {
    marginTop: 8,
    color: '#2c3e50',
    fontWeight: '500',
    textAlign: 'center',
    fontSize: 12,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  noResultsText: {
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 16,
    marginBottom: 8,
  },
  noResultsSubtext: {
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    borderRadius: 10,
    borderColor: '#4ECDC4',
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 20,
    padding: 0,
    maxHeight: '80%',
  },
  modalContent: {
    flexGrow: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  filterSectionTitle: {
    fontWeight: '600',
    color: '#2c3e50',
    marginTop: 20,
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  input: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    gap: 12,
  },
  priceInput: {
    flex: 1,
  },
  priceSeparator: {
    color: '#666',
    fontWeight: 'bold',
    marginHorizontal: 4,
  },
  availabilityOption: {
    padding: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f0f0f0',
    marginBottom: 20,
  },
  availabilityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  availabilityText: {
    marginLeft: 12,
    color: '#2c3e50',
  },
  availabilitySubtext: {
    color: '#7f8c8d',
    marginLeft: 36,
    fontSize: 12,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  modalButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 6,
  },
  resetButton: {
    borderColor: '#95a5a6',
  },
  resetButtonLabel: {
    color: '#2c3e50',
  },
  applyButton: {
    backgroundColor: '#4ECDC4',
  },
  applyButtonLabel: {
    fontWeight: '600',
  },
});