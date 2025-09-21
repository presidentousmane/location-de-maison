import { Alert, Platform } from 'react-native';

// Service de notifications simplifié (sans expo-notifications)
export const showLocalNotification = (title, message) => {
  if (Platform.OS === 'web') {
    // Sur le web, utiliser alert() ou console.log()
    console.log(`Notification: ${title} - ${message}`);
    if (typeof window !== 'undefined' && window.alert) {
      window.alert(`${title}\n${message}`);
    }
  } else {
    // Sur mobile, utiliser Alert de React Native
    Alert.alert(title, message);
  }
};

// Vérifier si les notifications sont supportées
export const areNotificationsSupported = () => {
  return true; // Toujours supportées avec cette approche simple
};

// Planifier une notification (simulée)
export const scheduleNotification = (title, message, delayMs = 0) => {
  setTimeout(() => {
    showLocalNotification(title, message);
  }, delayMs);
};

// Notification pour nouvelle annonce
export const notifyNewHouse = (houseTitle) => {
  showLocalNotification(
    'Nouvelle annonce', 
    `Une nouvelle maison "${houseTitle}" a été ajoutée à proximité!`
  );
};

// Notification pour réservation confirmée (version corrigée)
export const notifyBookingConfirmed = (houseTitle, checkInDate) => {
  const formattedDate = new Date(checkInDate).toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  showLocalNotification(
    'Réservation confirmée', 
    `Votre réservation pour "${houseTitle}" à partir du ${formattedDate} est confirmée!`
  );
};

// Notification pour nouveau message
export const notifyNewMessage = (senderName) => {
  showLocalNotification(
    'Nouveau message', 
    `Vous avez reçu un message de ${senderName}`
  );
};

// Notification pour erreur
export const notifyError = (message) => {
  showLocalNotification(
    'Erreur',
    message
  );
};

// Notification pour succès
export const notifySuccess = (message) => {
  showLocalNotification(
    'Succès',
    message
  );
};

// Notification d'information
export const notifyInfo = (message) => {
  showLocalNotification(
    'Information',
    message
  );
};

// Notification pour avertissement
export const notifyWarning = (message) => {
  showLocalNotification(
    'Avertissement',
    message
  );
};