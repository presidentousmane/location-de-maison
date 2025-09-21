import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Dimensions, Platform, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import MapView, { Callout, Marker } from 'react-native-maps';
import { Text } from 'react-native-paper';
import LoadingSpinner from '../components/LoadingSpinner';
import { getAllHouses } from '../services/houses';

const { width, height } = Dimensions.get('window');

export default function MapScreen() {
  const { house } = useLocalSearchParams();
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState({
    latitude: 48.8566, // Paris par défaut
    longitude: 2.3522,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  });
  const [selectedHouse, setSelectedHouse] = useState(null);
  const router = useRouter();

  useEffect(() => {
    loadHouses();
  }, []);

  const loadHouses = async () => {
    const result = await getAllHouses();
    if (result.success && result.houses.length > 0) {
      setHouses(result.houses);
      
      // Si une maison spécifique est passée en paramètre, centrer la carte sur cette maison
      if (house) {
        const parsedHouse = JSON.parse(house);
        if (parsedHouse.latitude && parsedHouse.longitude) {
          setRegion({
            latitude: parsedHouse.latitude,
            longitude: parsedHouse.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          });
          setSelectedHouse(parsedHouse);
        }
      } else if (result.houses[0].latitude && result.houses[0].longitude) {
        // Sinon, centrer sur la première maison
        setRegion({
          latitude: result.houses[0].latitude,
          longitude: result.houses[0].longitude,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        });
      }
    }
    setLoading(false);
  };

  const handleMarkerPress = (house) => {
    setSelectedHouse(house);
  };

  const handleCalloutPress = (house) => {
    router.push(`/house/${house.id}`);
  };

  const focusOnUserLocation = () => {
    // Simuler la localisation de l'utilisateur (dans une app réelle, utiliser Geolocation)
    setRegion({
      latitude: region.latitude + 0.01, // Petit déplacement pour simuler
      longitude: region.longitude + 0.01,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    });
  };

  const focusOnAllHouses = () => {
    if (houses.length > 0) {
      const housesWithCoords = houses.filter(h => h.latitude && h.longitude);
      if (housesWithCoords.length > 0) {
        const minLat = Math.min(...housesWithCoords.map(h => h.latitude));
        const maxLat = Math.max(...housesWithCoords.map(h => h.latitude));
        const minLng = Math.min(...housesWithCoords.map(h => h.longitude));
        const maxLng = Math.max(...housesWithCoords.map(h => h.longitude));
        
        setRegion({
          latitude: (minLat + maxLat) / 2,
          longitude: (minLng + maxLng) / 2,
          latitudeDelta: (maxLat - minLat) * 1.1,
          longitudeDelta: (maxLng - minLng) * 1.1,
        });
      }
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* En-tête */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#4ECDC4" />
        </TouchableOpacity>
        <Text variant="titleLarge" style={styles.headerTitle}>
          Carte des locations
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <MapView
        style={styles.map}
        region={region}
        onRegionChangeComplete={setRegion}
        showsUserLocation={true}
        showsMyLocationButton={false}
        customMapStyle={mapStyle}
      >
        {houses.map((house) => (
          house.latitude && house.longitude && (
            <Marker
              key={house.id}
              coordinate={{
                latitude: house.latitude,
                longitude: house.longitude,
              }}
              onPress={() => handleMarkerPress(house)}
            >
              <View style={[
                styles.markerContainer,
                selectedHouse?.id === house.id && styles.markerContainerSelected
              ]}>
                <Ionicons 
                  name="home" 
                  size={20} 
                  color={selectedHouse?.id === house.id ? "#fff" : "#4ECDC4"} 
                />
                <Text style={[
                  styles.markerPrice,
                  selectedHouse?.id === house.id && styles.markerPriceSelected
                ]}>
                  {house.price}FCFA
                </Text>
              </View>
              
              <Callout tooltip onPress={() => handleCalloutPress(house)}>
                <View style={styles.calloutContainer}>
                  <View style={styles.calloutContent}>
                    <Text style={styles.calloutTitle} numberOfLines={1}>
                      {house.title}
                    </Text>
                    <Text style={styles.calloutPrice}>
                      {house.price}FCFA/nuit
                    </Text>
                    <Text style={styles.calloutLocation} numberOfLines={1}>
                      {house.location}
                    </Text>
                    <View style={styles.calloutButton}>
                      <Text style={styles.calloutButtonText}>
                        Voir les détails
                      </Text>
                    </View>
                  </View>
                </View>
              </Callout>
            </Marker>
          )
        ))}
      </MapView>

      {/* Contrôles de carte */}
      <View style={styles.controls}>
        <TouchableOpacity 
          style={styles.controlButton}
          onPress={focusOnUserLocation}
        >
          <Ionicons name="navigate" size={24} color="#4ECDC4" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.controlButton}
          onPress={focusOnAllHouses}
        >
          <Ionicons name="search" size={24} color="#4ECDC4" />
        </TouchableOpacity>
      </View>

      {/* Indicateur de chargement des maisons */}
      {houses.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="map-outline" size={48} color="#ccc" />
          <Text style={styles.emptyText}>Aucune location disponible</Text>
        </View>
      )}
    </View>
  );
}

// Style personnalisé pour la carte
const mapStyle = [
  {
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#f5f5f5"
      }
    ]
  },
  {
    "elementType": "labels.icon",
    "stylers": [
      {
        "visibility": "off"
      }
    ]
  },
  {
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#616161"
      }
    ]
  },
  {
    "elementType": "labels.text.stroke",
    "stylers": [
      {
        "color": "#f5f5f5"
      }
    ]
  },
  {
    "featureType": "administrative.land_parcel",
    "stylers": [
      {
        "visibility": "off"
      }
    ]
  },
  {
    "featureType": "administrative.land_parcel",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#bdbdbd"
      }
    ]
  },
  {
    "featureType": "administrative.neighborhood",
    "stylers": [
      {
        "visibility": "off"
      }
    ]
  },
  {
    "featureType": "poi",
    "stylers": [
      {
        "visibility": "off"
      }
    ]
  },
  {
    "featureType": "road",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#ffffff"
      }
    ]
  },
  {
    "featureType": "road",
    "elementType": "labels.icon",
    "stylers": [
      {
        "visibility": "off"
      }
    ]
  },
  {
    "featureType": "transit",
    "stylers": [
      {
        "visibility": "off"
      }
    ]
  },
  {
    "featureType": "water",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#c9e9ff"
      }
    ]
  },
  {
    "featureType": "water",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#9e9e9e"
      }
    ]
  }
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  map: {
    width,
    height: height - (Platform.OS === 'ios' ? 120 : 90),
    marginTop: -20,
  },
  markerContainer: {
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#4ECDC4',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  markerContainerSelected: {
    backgroundColor: '#4ECDC4',
    transform: [{ scale: 1.1 }],
  },
  markerPrice: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4ECDC4',
    marginTop: 2,
  },
  markerPriceSelected: {
    color: '#fff',
  },
  calloutContainer: {
    width: 200,
    padding: 8,
  },
  calloutContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  calloutTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
    fontSize: 14,
    marginBottom: 4,
  },
  calloutPrice: {
    color: '#4ECDC4',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  },
  calloutLocation: {
    color: '#666',
    fontSize: 12,
    marginBottom: 8,
  },
  calloutButton: {
    backgroundColor: '#4ECDC4',
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  calloutButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  controls: {
    position: 'absolute',
    right: 16,
    bottom: 100,
    gap: 12,
  },
  controlButton: {
    backgroundColor: '#fff',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyState: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  emptyText: {
    marginTop: 16,
    color: '#666',
    fontSize: 16,
  },
});