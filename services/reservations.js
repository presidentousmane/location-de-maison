import {
    equalTo,
    get,
    orderByChild,
    push,
    query,
    ref,
    remove,
    set,
    update
} from 'firebase/database';
import { auth, database } from './firebase';

// Créer une réservation
export const createReservation = async (reservationData) => {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('Utilisateur non connecté');
    
    const reservationRef = push(ref(database, 'reservations'));
    const reservationId = reservationRef.key;
    
    const reservation = {
      id: reservationId,
      userId: user.uid,
      userName: user.displayName,
      houseId: reservationData.houseId,
      houseTitle: reservationData.houseTitle,
      checkInDate: reservationData.checkInDate,
      checkOutDate: reservationData.checkOutDate,
      totalPrice: reservationData.totalPrice,
      status: 'pending', // pending, confirmed, cancelled, completed
      createdAt: new Date().toISOString()
    };
    
    await set(reservationRef, reservation);
    return { success: true, reservationId };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Récupérer les réservations d'un utilisateur
export const getUserReservations = async (userId) => {
  try {
    const q = query(
      ref(database, 'reservations'),
      orderByChild('userId'),
      equalTo(userId)
    );
    
    const snapshot = await get(q);
    if (snapshot.exists()) {
      const reservations = [];
      snapshot.forEach((childSnapshot) => {
        reservations.push({ id: childSnapshot.key, ...childSnapshot.val() });
      });
      return { success: true, reservations };
    }
    return { success: true, reservations: [] };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Récupérer les réservations d'une maison
export const getReservationsByHouse = async (houseId) => {
  try {
    const q = query(
      ref(database, 'reservations'),
      orderByChild('houseId'),
      equalTo(houseId)
    );
    
    const snapshot = await get(q);
    if (snapshot.exists()) {
      const reservations = [];
      snapshot.forEach((childSnapshot) => {
        reservations.push({ id: childSnapshot.key, ...childSnapshot.val() });
      });
      return { success: true, reservations };
    }
    return { success: true, reservations: [] };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Récupérer une réservation par son ID
export const getReservationById = async (reservationId) => {
  try {
    const snapshot = await get(ref(database, `reservations/${reservationId}`));
    if (snapshot.exists()) {
      return { success: true, reservation: snapshot.val() };
    }
    return { success: false, error: 'Réservation non trouvée' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Mettre à jour une réservation
export const updateReservation = async (reservationId, updates) => {
  try {
    await update(ref(database, `reservations/${reservationId}`), updates);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Supprimer une réservation
export const deleteReservation = async (reservationId) => {
  try {
    await remove(ref(database, `reservations/${reservationId}`));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Vérifier la disponibilité d'une maison
export const checkAvailability = async (houseId, checkInDate, checkOutDate) => {
  try {
    const reservationsResult = await getReservationsByHouse(houseId);
    if (!reservationsResult.success) {
      return { success: false, error: reservationsResult.error };
    }
    
    const reservations = reservationsResult.reservations.filter(
      r => r.status === 'confirmed' || r.status === 'pending'
    );
    
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    
    for (const reservation of reservations) {
      const resCheckIn = new Date(reservation.checkInDate);
      const resCheckOut = new Date(reservation.checkOutDate);
      
      if (
        (checkIn >= resCheckIn && checkIn < resCheckOut) ||
        (checkOut > resCheckIn && checkOut <= resCheckOut) ||
        (checkIn <= resCheckIn && checkOut >= resCheckOut)
      ) {
        return { success: true, available: false };
      }
    }
    
    return { success: true, available: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};