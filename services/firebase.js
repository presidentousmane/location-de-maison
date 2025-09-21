import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApps, initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';

// Configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCEsZ4YnDrKLuYNOVevcX387Sx9vuEFXxg",
  authDomain: "locationmaison-8238c.firebaseapp.com",
  databaseURL: "https://locationmaison-8238c-default-rtdb.firebaseio.com",
  projectId: "locationmaison-8238c",
  storageBucket: "locationmaison-8238c.appspot.com",
  messagingSenderId: "836116249211",
  appId: "1:836116249211:web:68e320429b7d9333dd80de",
  measurementId: "G-YYKHC4F7E1"
};

// Initialiser Firebase
let app;
let auth;
let database;
let storage;

try {
  const existingApps = getApps();
  
  if (existingApps.length === 0) {
    app = initializeApp(firebaseConfig);
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage)
    });
    console.log('✅ Nouvelle instance Firebase créée');
  } else {
    app = existingApps[0];
    auth = getAuth(app);
    console.log('✅ Instance Firebase existante réutilisée');
  }
  
  // Initialiser les services
  database = getDatabase(app);
  storage = getStorage(app);
  
  console.log('✅ Services Firebase initialisés avec succès');
  
} catch (error) {
  console.error('❌ Erreur initialisation Firebase:', error);
  // Créer des objets vides pour éviter les crashs
  database = {};
  storage = {};
}

export { auth, database, storage };
export default app;