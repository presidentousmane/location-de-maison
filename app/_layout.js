import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

export default function RootLayout() {
  return (
    <PaperProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Écran d'accueil - géré par app/index.js */}
        <Stack.Screen 
          name="index" 
          options={{ headerShown: false }} 
        />
        {/* Écran de bienvenue */}
        <Stack.Screen 
          name="welcome" 
          options={{ headerShown: false }} 
        />
        {/* Authentification */}
        <Stack.Screen 
          name="(auth)" 
          options={{ headerShown: false }} 
        />
        {/* Onglets principaux */}
        <Stack.Screen 
          name="(tabs)" 
          options={{ headerShown: false }} 
        />
        {/* Autres écrans */}
        <Stack.Screen 
          name="house/[id]" 
          options={{ 
            headerShown: true, 
            title: 'Détails de la maison'
          }} 
        />
        <Stack.Screen 
          name="house/booking" 
          options={{ 
            headerShown: true, 
            title: 'Réserver'
          }} 
        />
        <Stack.Screen 
          name="add-house" 
          options={{ 
            headerShown: true, 
            title: 'Ajouter une annonce'
          }} 
        />
        <Stack.Screen 
          name="map" 
          options={{ 
            headerShown: true, 
            title: 'Carte'
          }} 
        />
      </Stack>
    </PaperProvider>
  );
}