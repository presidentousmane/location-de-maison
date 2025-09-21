import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Searchbar } from 'react-native-paper';

export default function CustomSearchBar({ 
  value, 
  onChangeText, 
  placeholder, 
  style,
  onFocus,
  onBlur,
  autoFocus = false,
  showCancelButton = false,
  onCancel,
  loading = false
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (loading) {
      // Animation de pulsation pendant le chargement
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.02,
            duration: 500,
            easing: Easing.ease,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 500,
            easing: Easing.ease,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      scaleAnim.setValue(1);
    }
  }, [loading, scaleAnim]);

  useEffect(() => {
    // Animation d'apparition du bouton annuler
    Animated.timing(opacityAnim, {
      toValue: showCancelButton ? 1 : 0,
      duration: 200,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start();
  }, [showCancelButton, opacityAnim]);

  const handleClear = () => {
    onChangeText('');
  };

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.searchContainer, { transform: [{ scale: scaleAnim }] }]}>
        <Searchbar
          placeholder={placeholder || "Rechercher..."}
          onChangeText={onChangeText}
          value={value}
          style={styles.searchBar}
          inputStyle={styles.searchInput}
          placeholderTextColor="#999"
          onFocus={onFocus}
          onBlur={onBlur}
          autoFocus={autoFocus}
          icon={loading ? () => (
            <Ionicons name="search" size={20} color="#4ECDC4" />
          ) : undefined}
          right={value ? () => (
            <Searchbar.Icon 
              icon="close" 
              onPress={handleClear}
              color="#666"
            />
          ) : undefined}
          elevation={0}
          theme={{
            colors: {
              primary: '#4ECDC4',
              background: '#f8f9fa',
              text: '#2c3e50',
              placeholder: '#999',
            },
            roundness: 12,
          }}
        />
        
        <Animated.View style={[styles.cancelButtonContainer, { opacity: opacityAnim }]}>
          {showCancelButton && (
            <Ionicons 
              name="close-circle" 
              size={24} 
              color="#4ECDC4" 
              onPress={onCancel}
              style={styles.cancelButton}
            />
          )}
        </Animated.View>
      </Animated.View>

      {/* Suggestions (optionnel) */}
      {value.length > 0 && !loading && (
        <View style={styles.suggestionsContainer}>
          <View style={styles.suggestionItem}>
            <Ionicons name="location" size={16} color="#4ECDC4" />
            <View style={styles.suggestionText}>
              <Text style={styles.suggestionTitle}>Rechercher "{value}"</Text>
              <Text style={styles.suggestionSubtitle}>Toutes les locations</Text>
            </View>
          </View>
          
          <View style={styles.suggestionItem}>
            <Ionicons name="home" size={16} color="#4ECDC4" />
            <View style={styles.suggestionText}>
              <Text style={styles.suggestionTitle}>Maisons à {value}</Text>
              <Text style={styles.suggestionSubtitle}>Propriétés disponibles</Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
  },
  searchBar: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    height: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    color: '#2c3e50',
    fontSize: 16,
    minHeight: 0,
    paddingVertical: 0,
    includeFontPadding: false,
  },
  cancelButtonContainer: {
    marginLeft: 12,
  },
  cancelButton: {
    padding: 4,
  },
  suggestionsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 8,
  },
  suggestionText: {
    marginLeft: 12,
    flex: 1,
  },
  suggestionTitle: {
    color: '#2c3e50',
    fontWeight: '500',
    fontSize: 14,
    marginBottom: 2,
  },
  suggestionSubtitle: {
    color: '#7f8c8d',
    fontSize: 12,
  },
});

// Composant Text manquant (à ajouter en import si nécessaire)
const Text = ({ style, children }) => (
  <span style={style}>{children}</span>
);