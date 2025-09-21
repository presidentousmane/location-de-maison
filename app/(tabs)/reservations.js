import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View
} from 'react-native';
import { Button, Card, Chip, Divider, Text } from 'react-native-paper';
import { auth } from '../../services/firebase';
import { getUserReservations, updateReservation } from '../../services/reservations';
import { RESERVATION_STATUS } from '../../utils/constants';

const { width } = Dimensions.get('window');

export default function ReservationsScreen() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const user = auth.currentUser;

  useEffect(() => {
    if (user) {
      loadReservations();
    } else {
      setLoading(false);
      Alert.alert('Erreur', 'Vous devez être connecté pour voir vos réservations');
    }
  }, [user]);

  const loadReservations = async () => {
    setLoading(true);
    try {
      const result = await getUserReservations(user.uid);
      
      if (result.success) {
        setReservations(result.reservations);
      } else {
        Alert.alert('Erreur', result.error || 'Impossible de charger les réservations');
      }
    } catch (error) {
      console.error('Erreur:', error);
      Alert.alert('Erreur', 'Une erreur s\'est produite lors du chargement');
    }
    setLoading(false);
    setRefreshing(false);
  };

  const cancelReservation = async (reservationId) => {
    Alert.alert(
      'Annuler la réservation',
      'Êtes-vous sûr de vouloir annuler cette réservation ?',
      [
        { text: 'Non', style: 'cancel' },
        { 
          text: 'Oui', 
          style: 'destructive',
          onPress: async () => {
            const result = await updateReservation(reservationId, { 
              status: RESERVATION_STATUS.CANCELLED 
            });
            if (result.success) {
              loadReservations();
              Alert.alert('Succès', 'Réservation annulée');
            } else {
              Alert.alert('Erreur', result.error || 'Impossible d\'annuler la réservation');
            }
          }
        }
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case RESERVATION_STATUS.CONFIRMED:
        return '#28A745';
      case RESERVATION_STATUS.PENDING:
        return '#FFC107';
      case RESERVATION_STATUS.CANCELLED:
        return '#DC3545';
      case RESERVATION_STATUS.COMPLETED:
        return '#6C757D';
      default:
        return '#6C757D';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case RESERVATION_STATUS.CONFIRMED:
        return 'Confirmée';
      case RESERVATION_STATUS.PENDING:
        return 'En attente';
      case RESERVATION_STATUS.CANCELLED:
        return 'Annulée';
      case RESERVATION_STATUS.COMPLETED:
        return 'Terminée';
      default:
        return status;
    }
  };

  const filteredReservations = reservations.filter(reservation => {
    if (activeTab === 'all') return true;
    return reservation.status === activeTab;
  });

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadReservations();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ECDC4" />
        <Text style={styles.loadingText}>Chargement des réservations...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* En-tête avec titre */}
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.headerTitle}>
          Mes Réservations
        </Text>
      </View>

      {/* Onglets de filtrage */}
      <View style={styles.tabsContainer}>
        <FlatList
          horizontal
          data={[
            { key: 'all', label: 'Toutes' },
            { key: RESERVATION_STATUS.PENDING, label: 'En attente' },
            { key: RESERVATION_STATUS.CONFIRMED, label: 'Confirmées' },
            { key: RESERVATION_STATUS.CANCELLED, label: 'Annulées' }
          ]}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === item.key && styles.activeTab
              ]}
              onPress={() => setActiveTab(item.key)}
            >
              <Text style={[
                styles.tabText,
                activeTab === item.key && styles.activeTabText
              ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={item => item.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContent}
        />
      </View>

      {/* Contenu des réservations */}
      {filteredReservations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={80} color="#e0e0e0" />
          <Text style={styles.emptyTitle}>
            {activeTab === 'all' 
              ? 'Aucune réservation' 
              : `Aucune réservation ${getStatusText(activeTab).toLowerCase()}`
            }
          </Text>
          <Text style={styles.emptySubtitle}>
            {activeTab === 'all' 
              ? 'Commencez par réserver une maison' 
              : 'Vos réservations apparaîtront ici'
            }
          </Text>
          
          {activeTab === 'all' && (
            <Button 
              mode="contained" 
              onPress={() => router.push('/(tabs)')}
              style={styles.exploreButton}
              labelStyle={styles.exploreButtonText}
            >
              Découvrir les maisons
            </Button>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredReservations}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Card style={styles.card} elevation={2}>
              <Card.Content>
                {/* En-tête de la carte */}
                <View style={styles.cardHeader}>
                  <View style={styles.houseInfo}>
                    <Text variant="titleMedium" style={styles.houseTitle} numberOfLines={1}>
                      {item.houseTitle}
                    </Text>
                    <View style={styles.statusContainer}>
                      <Chip 
                        compact
                        style={[
                          styles.statusChip, 
                          { backgroundColor: getStatusColor(item.status) }
                        ]}
                        textStyle={styles.statusText}
                      >
                        {getStatusText(item.status)}
                      </Chip>
                    </View>
                  </View>
                </View>

                <Divider style={styles.divider} />

                {/* Dates */}
                <View style={styles.datesContainer}>
                  <View style={styles.dateRow}>
                    <Ionicons name="calendar-outline" size={16} color="#666" />
                    <Text style={styles.dateLabel}>Arrivée:</Text>
                    <Text style={styles.dateValue}>{formatDate(item.checkInDate)}</Text>
                  </View>
                  
                  <View style={styles.dateRow}>
                    <Ionicons name="calendar-outline" size={16} color="#666" />
                    <Text style={styles.dateLabel}>Départ:</Text>
                    <Text style={styles.dateValue}>{formatDate(item.checkOutDate)}</Text>
                  </View>
                </View>

                {/* Prix et actions */}
                <View style={styles.footer}>
                  <Text variant="titleMedium" style={styles.price}>
                    {item.totalPrice}FCFA
                  </Text>
                  
                  {item.status === RESERVATION_STATUS.PENDING && (
                    <Button 
                      mode="outlined" 
                      onPress={() => cancelReservation(item.id)}
                      style={styles.cancelButton}
                      labelStyle={styles.cancelButtonText}
                      icon="close-circle"
                    >
                      Annuler
                    </Button>
                  )}
                </View>
              </Card.Content>
            </Card>
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#4ECDC4']}
              tintColor="#4ECDC4"
            />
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
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  headerTitle: {
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
  },
  tabsContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  tabsContent: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginHorizontal: 5,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
  },
  activeTab: {
    backgroundColor: '#4ECDC4',
  },
  tabText: {
    color: '#6c757d',
    fontWeight: '500',
    fontSize: 14,
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 16,
    color: '#6c757d',
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#f8f9fa',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 20,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  exploreButton: {
    borderRadius: 25,
    backgroundColor: '#4ECDC4',
    paddingHorizontal: 30,
  },
  exploreButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    paddingBottom: 30,
  },
  card: {
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  cardHeader: {
    marginBottom: 12,
  },
  houseInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  houseTitle: {
    flex: 1,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginRight: 10,
  },
  statusContainer: {
    flexShrink: 0,
  },
  statusChip: {
    height: 28,
  },
  statusText: {
    color: 'white',
    fontSize: 11,
    fontWeight: 'bold',
    includeFontPadding: false,
  },
  divider: {
    marginVertical: 12,
    backgroundColor: '#e9ecef',
  },
  datesContainer: {
    marginBottom: 16,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateLabel: {
    marginLeft: 8,
    marginRight: 6,
    color: '#6c757d',
    fontSize: 14,
    fontWeight: '500',
  },
  dateValue: {
    color: '#2c3e50',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    color: '#4ECDC4',
    fontWeight: 'bold',
    fontSize: 20,
  },
  cancelButton: {
    borderColor: '#dc3545',
    borderRadius: 20,
  },
  cancelButtonText: {
    color: '#dc3545',
    fontSize: 14,
    fontWeight: '600',
  },
});