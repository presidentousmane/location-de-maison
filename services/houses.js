import {
  endAt,
  equalTo,
  get,
  orderByChild,
  push,
  query,
  ref,
  remove,
  set,
  startAt,
  update
} from 'firebase/database';
import { auth, database } from './firebase'; // ✅ ajout auth

// Récupérer toutes les maisons
export const getAllHouses = async () => {
  try {
    const snapshot = await get(ref(database, 'houses'));
    if (snapshot.exists()) {
      const houses = [];
      snapshot.forEach((childSnapshot) => {
        houses.push({ id: childSnapshot.key, ...childSnapshot.val() });
      });
      return { success: true, houses };
    }
    return { success: true, houses: [] };
  } catch (error) {
    console.error('❌ Erreur Firebase:', error.message);
    return { success: false, error: error.message };
  }
};

// Récupérer les maisons d'un propriétaire
export const getHousesByOwner = async (ownerId) => {
  try {
    const q = query(
      ref(database, 'houses'),
      orderByChild('ownerId'),
      equalTo(ownerId)
    );
    const snapshot = await get(q);
    if (snapshot.exists()) {
      const houses = [];
      snapshot.forEach((childSnapshot) => {
        houses.push({ id: childSnapshot.key, ...childSnapshot.val() });
      });
      return { success: true, houses };
    }
    return { success: true, houses: [] };
  } catch (error) {
    console.error('Erreur getHousesByOwner:', error);
    return { success: false, error: error.message };
  }
};

// Récupérer une maison par son ID
export const getHouseById = async (houseId) => {
  try {
    const snapshot = await get(ref(database, `houses/${houseId}`));
    if (snapshot.exists()) {
      return { success: true, house: { id: houseId, ...snapshot.val() } };
    }
    return { success: false, error: 'Maison non trouvée' };
  } catch (error) {
    console.error('Erreur getHouseById:', error);
    return { success: false, error: error.message };
  }
};

// Rechercher des maisons
export const searchHouses = async (filters) => {
  try {
    let q = ref(database, 'houses');
    if (filters.location) {
      q = query(q,
        orderByChild('location'),
        startAt(filters.location),
        endAt(filters.location + '\uf8ff')
      );
    }
    const snapshot = await get(q);
    if (snapshot.exists()) {
      let houses = [];
      snapshot.forEach((childSnapshot) => {
        houses.push({ id: childSnapshot.key, ...childSnapshot.val() });
      });
      // Filtres supplémentaires en JS
      if (filters.minPrice) {
        houses = houses.filter(h => h.price >= filters.minPrice);
      }
      if (filters.maxPrice) {
        houses = houses.filter(h => h.price <= filters.maxPrice);
      }
      if (filters.availableOnly) {
        houses = houses.filter(h => h.available);
      }
      return { success: true, houses };
    }
    return { success: true, houses: [] };
  } catch (error) {
    console.error('Erreur searchHouses:', error);
    return { success: false, error: error.message };
  }
};

// Mettre à jour une maison
export const updateHouse = async (houseId, updates) => {
  try {
    await update(ref(database, `houses/${houseId}`), updates);
    return { success: true };
  } catch (error) {
    console.error('Erreur updateHouse:', error);
    return { success: false, error: error.message };
  }
};

// Supprimer une maison
export const deleteHouse = async (houseId) => {
  try {
    await remove(ref(database, `houses/${houseId}`));
    return { success: true };
  } catch (error) {
    console.error('Erreur deleteHouse:', error);
    return { success: false, error: error.message };
  }
};

// Ajouter un avis
export const addReview = async (houseId, review) => {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('Utilisateur non connecté');

    const reviewRef = push(ref(database, `houses/${houseId}/reviews`));
    const reviewData = {
      id: reviewRef.key,
      userId: user.uid,
      userName: user.displayName || "Utilisateur",
      rating: review.rating,
      comment: review.comment,
      createdAt: new Date().toISOString()
    };

    await set(reviewRef, reviewData);

    // recalculer la moyenne
    const reviewsSnapshot = await get(ref(database, `houses/${houseId}/reviews`));
    if (reviewsSnapshot.exists()) {
      let totalRating = 0, count = 0;
      reviewsSnapshot.forEach((childSnapshot) => {
        totalRating += childSnapshot.val().rating;
        count++;
      });
      if (count > 0) {
        const averageRating = totalRating / count;
        await update(ref(database, `houses/${houseId}`), {
          rating: averageRating,
          reviewsCount: count
        });
      }
    }

    return { success: true };
  } catch (error) {
    console.error('Erreur addReview:', error);
    return { success: false, error: error.message };
  }
};

// Récupérer les avis
export const getHouseReviews = async (houseId) => {
  try {
    const snapshot = await get(ref(database, `houses/${houseId}/reviews`));
    if (snapshot.exists()) {
      const reviews = [];
      snapshot.forEach((childSnapshot) => {
        reviews.push({ id: childSnapshot.key, ...childSnapshot.val() });
      });
      return { success: true, reviews };
    }
    return { success: true, reviews: [] };
  } catch (error) {
    console.error('Erreur getHouseReviews:', error);
    return { success: false, error: error.message };
  }
};
