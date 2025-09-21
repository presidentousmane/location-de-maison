import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  View
} from 'react-native';
import { Text } from 'react-native-paper';

const { width, height } = Dimensions.get('window');

const LoadingSpinner = ({ 
  message, 
  size = 'large', 
  type = 'spinner', 
  color = '#4ECDC4',
  backgroundColor = '#fff',
  fullScreen = true 
}) => {
  const spinValue = new Animated.Value(0);
  
  React.useEffect(() => {
    if (type === 'pulse') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(spinValue, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(spinValue, {
            toValue: 0,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, []);

  const pulseOpacity = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });

  const renderLoader = () => {
    switch (type) {
      case 'dots':
        return (
          <View style={styles.dotsContainer}>
            {[0, 1, 2].map((i) => (
              <Animated.View
                key={i}
                style={[
                  styles.dot,
                  { 
                    backgroundColor: color,
                    opacity: pulseOpacity,
                    transform: [{
                      scale: spinValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.2],
                      })
                    }]
                  },
                ]}
              />
            ))}
          </View>
        );
      
      case 'pulse':
        return (
          <Animated.View style={[styles.pulseContainer, { opacity: pulseOpacity }]}>
            <Ionicons name="home" size={40} color={color} />
          </Animated.View>
        );
      
      default:
        return <ActivityIndicator size={size} color={color} />;
    }
  };

  const containerStyle = [
    styles.container,
    fullScreen && styles.fullScreen,
    { backgroundColor }
  ];

  return (
    <View style={containerStyle}>
      <View style={styles.loaderContainer}>
        {renderLoader()}
        {message && (
          <Text style={[styles.message, { color: '#666' }]} variant="bodyMedium">
            {message}
          </Text>
        )}
      </View>
      
      {fullScreen && (
        <View style={styles.footer}>
          <Text style={styles.footerText} variant="bodySmall">
            Chargement...
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreen: {
    flex: 1,
    width: width,
    height: height,
  },
  loaderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    marginTop: 20,
    textAlign: 'center',
    maxWidth: 250,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginHorizontal: 4,
  },
  pulseContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    alignItems: 'center',
  },
  footerText: {
    color: '#999',
  },
});

export default LoadingSpinner;