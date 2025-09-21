import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { auth } from '../services/firebase';

const { width } = Dimensions.get('window');

const slides = [
  {
    key: '1',
    title: 'Bienvenue sur Location Maison',
    subtitle: 'Trouvez la maison parfaite pour votre séjour',
    animation: require('../assets/Home.json'),
  },
  {
    key: '2',
    title: 'Explorez les meilleures maisons',
    subtitle: 'Découvrez des logements adaptés à vos besoins',
    animation: require('../assets/Home.json'),
  },
  {
    key: '3',
    title: 'Commencez dès maintenant !',
    subtitle: 'Créez un compte ou connectez-vous pour continuer',
    animation: require('../assets/Home.json'),
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Vérifier l'utilisateur connecté
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  // Auto-slide rapide
  useEffect(() => {
    let currentSlide = 0;
    const interval = setInterval(() => {
      currentSlide += 1;
      if (currentSlide < slides.length) {
        flatListRef.current.scrollToIndex({ index: currentSlide, animated: true });
      } else {
        clearInterval(interval);
      }
    }, 2500); // 1.5 secondes entre chaque slide

    return () => clearInterval(interval);
  }, []);

  const handleGetStarted = () => {
    if (user) {
      router.replace('/(tabs)');
    } else {
      router.push('/(auth)/login');
    }
  };

  const handleRegister = () => {
    router.push('/(auth)/register');
  };

  const renderSlide = ({ item }) => (
    <View style={[styles.slide, { width }]}>
      <LottieView source={item.animation} autoPlay loop style={styles.animation} />
      <Text variant="headlineMedium" style={styles.title}>{item.title}</Text>
      <Text variant="bodyLarge" style={styles.subtitle}>{item.subtitle}</Text>

      {item.key === '3' && (
        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={handleGetStarted}
            style={styles.button}
            labelStyle={styles.buttonText}
          >
            Commencer
          </Button>
          <TouchableOpacity onPress={handleRegister}>
            <Text style={styles.registerText}>
              Pas encore de compte ? <Text style={styles.registerLink}>S'inscrire</Text>
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        renderItem={renderSlide}
        keyExtractor={(item) => item.key}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
      />

      <View style={styles.pagination}>
        {slides.map((_, i) => {
          const opacity = scrollX.interpolate({
            inputRange: [(i - 1) * width, i * width, (i + 1) * width],
            outputRange: [0.3, 1, 0.3],
            extrapolate: 'clamp',
          });
          return <Animated.View key={i.toString()} style={[styles.dot, { opacity }]} />;
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  slide: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  animation: { width: 300, height: 300 },
  title: { fontWeight: 'bold', textAlign: 'center', marginVertical: 10, color: '#333' },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: 30 },
  buttonContainer: { width: '100%', alignItems: 'center' },
  button: { width: '80%', paddingVertical: 8, borderRadius: 25, backgroundColor: '#4ECDC4', marginBottom: 20 },
  buttonText: { fontSize: 16, fontWeight: 'bold' },
  registerText: { color: '#666', textAlign: 'center' },
  registerLink: { color: '#4ECDC4', fontWeight: 'bold' },
  pagination: { flexDirection: 'row', position: 'absolute', bottom: 20, alignSelf: 'center' },
  dot: { height: 10, width: 10, borderRadius: 5, backgroundColor: '#4ECDC4', marginHorizontal: 5 },
});
