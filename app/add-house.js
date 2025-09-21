import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Platform, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Switch, Text, TextInput } from 'react-native-paper';
import LoadingSpinner from '../components/LoadingSpinner';
import { addHouse, updateHouse } from '../services/houses';

const AMENITIES = [
  'Wi-Fi', 'Cuisine équipée', 'Climatisation', 'Chauffage', 
  'Lave-linge', 'Télévision', 'Parking', 'Jardin', 'Piscine'
];

const AMENITY_ICONS = {
  'Wi-Fi': 'wifi',
  'Cuisine équipée': 'restaurant',
  'Climatisation': 'snow',
  'Chauffage': 'flame',
  'Lave-linge': 'shirt',
  'Télévision': 'tv',
  'Parking': 'car',
  'Jardin': 'leaf',
  'Piscine': 'water'
};

export default function AddHouseScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [images, setImages] = useState([]);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [available, setAvailable] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const params = useLocalSearchParams();
  const isEditing = !!params.house;

  useEffect(() => {
    if (params.house) {
      const house = JSON.parse(params.house);
      setTitle(house.title);
      setDescription(house.description);
      setPrice(house.price.toString());
      setLocation(house.location);
      setLatitude(house.latitude?.toString() || '');
      setLongitude(house.longitude?.toString() || '');
      setImages(house.images || []);
      setSelectedAmenities(house.amenities || []);
      setAvailable(house.available);
    }
  }, [params.house]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImages([...images, result.assets[0].uri]);
    }
  };

  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
  };

  const toggleAmenity = (amenity) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter(a => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  const handleSubmit = async () => {
    if (!title || !description || !price || !location || images.length === 0) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setLoading(true);
    setError('');

    const houseData = {
      title,
      description,
      price: parseFloat(price),
      location,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      amenities: selectedAmenities,
      available
    };

    let result;
    if (isEditing) {
      result = await updateHouse(JSON.parse(params.house).id, houseData);
    } else {
      result = await addHouse(houseData, images);
    }

    if (result.success) {
      router.back();
    } else {
      setError(result.error);
    }
    
    setLoading(false);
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
        <Text variant="headlineSmall" style={styles.headerTitle}>
          {isEditing ? 'Modifier l\'annonce' : 'Nouvelle annonce'}
        </Text>
        <View style={{ width: 24 }} /> {/* Pour l'équilibrage */}
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={20} color="#DC3545" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Informations principales
        </Text>

        <TextInput
          label="Titre de l'annonce *"
          value={title}
          onChangeText={setTitle}
          mode="outlined"
          style={styles.input}
          outlineColor="#e0e0e0"
          activeOutlineColor="#4ECDC4"
          left={<TextInput.Icon icon="text" color="#666" />}
        />

        <TextInput
          label="Description détaillée *"
          value={description}
          onChangeText={setDescription}
          mode="outlined"
          multiline
          numberOfLines={4}
          style={[styles.input, styles.textArea]}
          outlineColor="#e0e0e0"
          activeOutlineColor="#4ECDC4"
          left={<TextInput.Icon icon="format-align-left" color="#666" />}
        />

        <View style={styles.row}>
          <TextInput
            label="Prix par nuit (FCFA) *"
            value={price}
            onChangeText={setPrice}
            mode="outlined"
            keyboardType="numeric"
            style={[styles.input, styles.flex1]}
            outlineColor="#e0e0e0"
            activeOutlineColor="#4ECDC4"
            left={<TextInput.Icon icon="cash" color="#666" />}
          />
          
          <View style={[styles.availabilityContainer, styles.flex1]}>
            <Text style={styles.availabilityLabel}>Disponible</Text>
            <Switch
              value={available}
              onValueChange={setAvailable}
              color="#4ECDC4"
              thumbColor={available ? '#fff' : '#f5f5f5'}
            />
          </View>
        </View>

        <TextInput
          label="Adresse complète *"
          value={location}
          onChangeText={setLocation}
          mode="outlined"
          style={styles.input}
          outlineColor="#e0e0e0"
          activeOutlineColor="#4ECDC4"
          left={<TextInput.Icon icon="map-marker" color="#666" />}
        />

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Localisation (optionnel)
        </Text>

        <View style={styles.row}>
          <TextInput
            label="Latitude"
            value={latitude}
            onChangeText={setLatitude}
            mode="outlined"
            keyboardType="numeric"
            style={[styles.input, styles.flex1]}
            outlineColor="#e0e0e0"
            activeOutlineColor="#4ECDC4"
          />
          <TextInput
            label="Longitude"
            value={longitude}
            onChangeText={setLongitude}
            mode="outlined"
            keyboardType="numeric"
            style={[styles.input, styles.flex1]}
            outlineColor="#e0e0e0"
            activeOutlineColor="#4ECDC4"
          />
        </View>

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Photos {images.length}/10 *
        </Text>

        <View style={styles.imagesContainer}>
          {images.map((image, index) => (
            <View key={index} style={styles.imageWrapper}>
              <Image source={{ uri: image }} style={styles.image} />
              <TouchableOpacity 
                style={styles.removeImage} 
                onPress={() => removeImage(index)}
              >
                <Ionicons name="close-circle" size={24} color="#DC3545" />
              </TouchableOpacity>
            </View>
          ))}
          {images.length < 10 && (
            <TouchableOpacity style={styles.addImage} onPress={pickImage}>
              <Ionicons name="camera" size={32} color="#4ECDC4" />
              <Text style={styles.addImageText}>Ajouter</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Équipements et services
        </Text>

        <View style={styles.amenitiesContainer}>
          {AMENITIES.map((amenity) => (
            <TouchableOpacity
              key={amenity}
              style={[
                styles.amenityChip,
                selectedAmenities.includes(amenity) && styles.amenityChipSelected
              ]}
              onPress={() => toggleAmenity(amenity)}
            >
              <Ionicons 
                name={AMENITY_ICONS[amenity]} 
                size={16} 
                color={selectedAmenities.includes(amenity) ? '#fff' : '#4ECDC4'} 
              />
              <Text style={[
                styles.amenityText,
                selectedAmenities.includes(amenity) && styles.amenityTextSelected
              ]}>
                {amenity}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button 
          mode="contained" 
          onPress={handleSubmit}
          style={styles.submitButton}
          labelStyle={styles.submitButtonLabel}
          icon={isEditing ? "check" : "plus"}
          disabled={loading}
        >
          {isEditing ? 'Modifier l\'annonce' : 'Publier l\'annonce'}
        </Button>

        <View style={styles.requiredNote}>
          <Text style={styles.requiredText}>* Champs obligatoires</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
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
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(220, 53, 69, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    gap: 8,
  },
  errorText: {
    color: '#DC3545',
    flex: 1,
  },
  sectionTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 16,
    marginTop: 8,
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    minHeight: 100,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  flex1: {
    flex: 1,
  },
  availabilityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  availabilityLabel: {
    color: '#2c3e50',
  },
  imagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  imageWrapper: {
    position: 'relative',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  removeImage: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  addImage: {
    width: 80,
    height: 80,
    borderWidth: 2,
    borderColor: '#4ECDC4',
    borderStyle: 'dashed',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(78, 205, 196, 0.05)',
  },
  addImageText: {
    fontSize: 12,
    color: '#4ECDC4',
    marginTop: 4,
    fontWeight: '500',
  },
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#4ECDC4',
    gap: 6,
  },
  amenityChipSelected: {
    backgroundColor: '#4ECDC4',
    borderColor: '#4ECDC4',
  },
  amenityText: {
    color: '#4ECDC4',
    fontSize: 12,
    fontWeight: '500',
  },
  amenityTextSelected: {
    color: '#fff',
  },
  submitButton: {
    borderRadius: 12,
    backgroundColor: '#4ECDC4',
    paddingVertical: 6,
    marginBottom: 16,
  },
  submitButtonLabel: {
    fontWeight: '600',
    fontSize: 16,
  },
  requiredNote: {
    alignItems: 'center',
  },
  requiredText: {
    color: '#7f8c8d',
    fontSize: 12,
  },
});