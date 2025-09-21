import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Card,
  Divider,
  Modal,
  Portal,
  Snackbar,
  Text
} from 'react-native-paper';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getHouseById } from '../../services/houses';
import { notifyBookingConfirmed } from '../../services/notifications';
import { checkAvailability, createReservation } from '../../services/reservations';

export default function BookingScreen() {
  const { houseId } = useLocalSearchParams();
  const router = useRouter();
  const [house, setHouse] = useState(null);
  const [checkInDate, setCheckInDate] = useState(new Date());
  const [checkOutDate, setCheckOutDate] = useState(new Date(Date.now() + 86400000));
  const [showCheckInPicker, setShowCheckInPicker] = useState(false);
  const [showCheckOutPicker, setShowCheckOutPicker] = useState(false);
  const [nights, setNights] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [available, setAvailable] = useState(true);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarType, setSnackbarType] = useState('info'); // 'info', 'success', 'error'

  useEffect(() => {
    loadHouseData();
  }, [houseId]);

  useEffect(() => {
    calculateTotal();
    checkHouseAvailability();
  }, [checkInDate, checkOutDate, house]);

  const showSnackbar = (message, type = 'info') => {
    setSnackbarMessage(message);
    setSnackbarType(type);
    setSnackbarVisible(true);
  };

  const loadHouseData = async () => {
    const result = await getHouseById(houseId);
    if (result.success) {
      setHouse(result.house);
    } else {
      showSnackbar('Maison non trouvée', 'error');
    }
    setLoading(false);
  };

  const calculateTotal = () => {
    const timeDiff = checkOutDate.getTime() - checkInDate.getTime();
    const nightsDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    setNights(nightsDiff);
    
    if (house && nightsDiff > 0) {
      setTotalPrice(nightsDiff * house.price);
    }
  };

  const checkHouseAvailability = async () => {
    if (house) {
      const result = await checkAvailability(
        house.id, 
        checkInDate.toISOString(), 
        checkOutDate.toISOString()
      );
      if (result.success) {
        setAvailable(result.available);
        if (!result.available) {
          showSnackbar('Ces dates ne sont pas disponibles', 'error');
        }
      }
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleBook = async () => {
    if (!available) {
      showSnackbar('Ces dates ne sont pas disponibles', 'error');
      return;
    }

    if (nights <= 0) {
      showSnackbar('La durée du séjour doit être d\'au moins une nuit', 'error');
      return;
    }

    setBooking(true);

    const reservationData = {
      houseId: house.id,
      houseTitle: house.title,
      checkInDate: checkInDate.toISOString(),
      checkOutDate: checkOutDate.toISOString(),
      totalPrice: totalPrice
    };

    const result = await createReservation(reservationData);
    
    if (result.success) {
      notifyBookingConfirmed(house.title, checkInDate);
      showSnackbar('Réservation effectuée avec succès!', 'success');
      
      // Rediriger après un court délai pour voir le toast
      setTimeout(() => {
        router.back();
      }, 2000);
    } else {
      showSnackbar('Erreur lors de la réservation', 'error');
    }
    
    setBooking(false);
  };

  const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!house) {
    return (
      <View style={styles.container}>
        <Text>Maison non trouvée</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        <Card style={styles.card}>
          <Card.Cover source={{ uri: house.images[0] }} />
          <Card.Content style={styles.cardContent}>
            <Text variant="titleLarge" style={styles.houseTitle}>
              {house.title}
            </Text>
            <Text variant="bodyMedium" style={styles.houseLocation}>
              {house.location}
            </Text>
            <Text variant="bodyLarge" style={styles.housePrice}>
              {house.price}FCFA/nuit
            </Text>
          </Card.Content>
        </Card>

        <View style={styles.bookingForm}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Dates de séjour
          </Text>

          <View style={styles.dateSection}>
            <Text variant="bodyMedium" style={styles.dateLabel}>
              Date d'arrivée
            </Text>
            <Button 
              mode="outlined" 
              onPress={() => setShowCheckInPicker(true)}
              style={styles.dateButton}
              icon="calendar"
            >
              {formatDate(checkInDate)}
            </Button>
          </View>

          <View style={styles.dateSection}>
            <Text variant="bodyMedium" style={styles.dateLabel}>
              Date de départ
            </Text>
            <Button 
              mode="outlined" 
              onPress={() => setShowCheckOutPicker(true)}
              style={styles.dateButton}
              icon="calendar"
            >
              {formatDate(checkOutDate)}
            </Button>
          </View>

          {!available && (
            <View style={styles.availabilityWarning}>
              <Ionicons name="warning" size={20} color="#DC3545" />
              <Text style={styles.availabilityText}>
                Ces dates ne sont pas disponibles
              </Text>
            </View>
          )}

          <Divider style={styles.divider} />

          <View style={styles.priceSummary}>
            <View style={styles.priceRow}>
              <Text variant="bodyMedium">{house.price}FCFA x {nights} nuit(s)</Text>
              <Text variant="bodyMedium">{house.price * nights}FCFA</Text>
            </View>
            
            <View style={styles.priceRow}>
              <Text variant="bodyMedium">Frais de service</Text>
              <Text variant="bodyMedium">0FCFA</Text>
            </View>
            
            <Divider style={styles.divider} />
            
            <View style={[styles.priceRow, styles.totalRow]}>
              <Text variant="titleMedium">Total</Text>
              <Text variant="titleMedium" style={styles.totalPrice}>
                {totalPrice}FCFA
              </Text>
            </View>
          </View>

          <Button 
            mode="contained" 
            onPress={handleBook}
            loading={booking}
            disabled={!available || nights <= 0}
            style={styles.bookButton}
            icon="check"
          >
            Réserver maintenant
          </Button>
        </View>
      </ScrollView>

      {/* Modal pour la sélection de la date d'arrivée */}
      <Portal>
        <Modal
          visible={showCheckInPicker}
          onDismiss={() => setShowCheckInPicker(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Text variant="titleMedium" style={styles.modalTitle}>
            Choisir la date d'arrivée
          </Text>
          <View style={styles.dateOptions}>
            {[0, 1, 2, 3, 4, 5, 6].map(days => {
              const date = addDays(new Date(), days);
              return (
                <Button
                  key={days}
                  mode={checkInDate.toDateString() === date.toDateString() ? "contained" : "outlined"}
                  onPress={() => {
                    setCheckInDate(date);
                    setShowCheckInPicker(false);
                    // Ajuster automatiquement la date de départ si nécessaire
                    if (checkOutDate <= date) {
                      setCheckOutDate(addDays(date, 1));
                    }
                  }}
                  style={styles.dateOption}
                >
                  {formatDate(date)}
                </Button>
              );
            })}
          </View>
          <Button 
            mode="outlined" 
            onPress={() => setShowCheckInPicker(false)}
            style={styles.modalButton}
          >
            Annuler
          </Button>
        </Modal>
      </Portal>

      {/* Modal pour la sélection de la date de départ */}
      <Portal>
        <Modal
          visible={showCheckOutPicker}
          onDismiss={() => setShowCheckOutPicker(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Text variant="titleMedium" style={styles.modalTitle}>
            Choisir la date de départ
          </Text>
          <View style={styles.dateOptions}>
            {[1, 2, 3, 4, 5, 6, 7].map(days => {
              const date = addDays(checkInDate, days);
              return (
                <Button
                  key={days}
                  mode={checkOutDate.toDateString() === date.toDateString() ? "contained" : "outlined"}
                  onPress={() => {
                    setCheckOutDate(date);
                    setShowCheckOutPicker(false);
                  }}
                  style={styles.dateOption}
                >
                  {formatDate(date)}
                </Button>
              );
            })}
          </View>
          <Button 
            mode="outlined" 
            onPress={() => setShowCheckOutPicker(false)}
            style={styles.modalButton}
          >
            Annuler
          </Button>
        </Modal>
      </Portal>

      {/* Snackbar pour les notifications */}
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={[
          styles.snackbar,
          snackbarType === 'error' && styles.snackbarError,
          snackbarType === 'success' && styles.snackbarSuccess
        ]}
        action={{
          label: 'OK',
          onPress: () => setSnackbarVisible(false),
        }}
      >
        {snackbarMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: 16,
  },
  cardContent: {
    padding: 16,
  },
  houseTitle: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  houseLocation: {
    color: '#666',
    marginBottom: 8,
  },
  housePrice: {
    color: '#4ECDC4',
    fontWeight: 'bold',
  },
  bookingForm: {
    backgroundColor: '#fff',
    padding: 16,
    margin: 16,
    borderRadius: 8,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  dateSection: {
    marginBottom: 16,
  },
  dateLabel: {
    marginBottom: 8,
    fontWeight: '500',
  },
  dateButton: {
    justifyContent: 'space-between',
  },
  availabilityWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEEEE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  availabilityText: {
    color: '#DC3545',
    marginLeft: 8,
  },
  divider: {
    marginVertical: 16,
  },
  priceSummary: {
    marginBottom: 24,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  totalRow: {
    marginTop: 8,
  },
  totalPrice: {
    color: '#4ECDC4',
    fontWeight: 'bold',
  },
  bookButton: {
    paddingVertical: 6,
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  modalTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  dateOptions: {
    marginBottom: 16,
  },
  dateOption: {
    marginBottom: 8,
  },
  modalButton: {
    marginTop: 8,
  },
  snackbar: {
    backgroundColor: '#333',
  },
  snackbarError: {
    backgroundColor: '#DC3545',
  },
  snackbarSuccess: {
    backgroundColor: '#28A745',
  },
});