import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";
import { Text } from "react-native-paper";

const { width: viewportWidth } = Dimensions.get("window");

export default function ImageCarousel({ images }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const renderItem = ({ item, index }) => (
    <View style={styles.slide}>
      <Image 
        source={{ uri: item }} 
        style={styles.image}
        onError={() => console.log("Erreur de chargement d'image")}
      />
      {index === 0 && (
        <View style={styles.imageOverlay} />
      )}
    </View>
  );

  const renderPagination = () => {
    if (!images || images.length <= 1) return null;
    
    return (
      <View style={styles.paginationContainer}>
        <View style={styles.pagination}>
          {images.map((_, index) => {
            const inputRange = [
              (index - 1) * viewportWidth,
              index * viewportWidth,
              (index + 1) * viewportWidth,
            ];
            
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [8, 16, 8],
              extrapolate: 'clamp',
            });
            
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.5, 1, 0.5],
              extrapolate: 'clamp',
            });
            
            return (
              <Animated.View
                key={index}
                style={[
                  styles.paginationDot,
                  { width: dotWidth, opacity }
                ]}
              />
            );
          })}
        </View>
        
        <View style={styles.paginationCounter}>
          <Text style={styles.paginationText}>
            {activeIndex + 1} / {images.length}
          </Text>
        </View>
      </View>
    );
  };

  const goToNext = () => {
    if (images && images.length > 0) {
      const newIndex = activeIndex === images.length - 1 ? 0 : activeIndex + 1;
      setActiveIndex(newIndex);
      flatListRef.current?.scrollToIndex({
        index: newIndex,
        animated: true,
      });
    }
  };

  const goToPrev = () => {
    if (images && images.length > 0) {
      const newIndex = activeIndex === 0 ? images.length - 1 : activeIndex - 1;
      setActiveIndex(newIndex);
      flatListRef.current?.scrollToIndex({
        index: newIndex,
        animated: true,
      });
    }
  };

  const goToIndex = (index) => {
    setActiveIndex(index);
    flatListRef.current?.scrollToIndex({
      index,
      animated: true,
    });
  };

  if (!images || images.length === 0) {
    return (
      <View style={styles.slide}>
        <Image
          source={{
            uri: "https://via.placeholder.com/400x300?text=Image+Indisponible",
          }}
          style={styles.image}
        />
        <View style={styles.imageOverlay} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.FlatList
        ref={flatListRef}
        data={images}
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={(event) => {
          const contentOffset = event.nativeEvent.contentOffset;
          const viewSize = event.nativeEvent.layoutMeasurement;
          const pageNum = Math.floor(contentOffset.x / viewSize.width);
          setActiveIndex(pageNum);
        }}
        scrollEventThrottle={16}
        style={styles.carousel}
        initialScrollIndex={0}
        getItemLayout={(data, index) => ({
          length: viewportWidth,
          offset: viewportWidth * index,
          index,
        })}
      />

      {images.length > 1 && (
        <>
          <TouchableOpacity
            style={[styles.arrow, styles.leftArrow]}
            onPress={goToPrev}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={24} color="white" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.arrow, styles.rightArrow]}
            onPress={goToNext}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-forward" size={24} color="white" />
          </TouchableOpacity>
        </>
      )}

      {renderPagination()}

      {/* Indicateurs de navigation rapide */}
      {images.length > 1 && images.length <= 5 && (
        <View style={styles.thumbnailContainer}>
          {images.slice(0, 5).map((image, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => goToIndex(index)}
              style={[
                styles.thumbnail,
                activeIndex === index && styles.thumbnailActive
              ]}
            >
              <Image
                source={{ uri: image }}
                style={styles.thumbnailImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    position: "relative", 
    height: 300,
    backgroundColor: '#f0f0f0',
  },
  carousel: { 
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
  },
  slide: { 
    width: viewportWidth, 
    height: 300,
    position: 'relative',
  },
  image: { 
    width: "100%", 
    height: "100%", 
    resizeMode: "cover",
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: 'linear-gradient(transparent, rgba(0,0,0,0.1))',
  },
  paginationContainer: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  paginationCounter: {
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  paginationText: { 
    color: "white", 
    fontSize: 14, 
    fontWeight: "600",
  },
  arrow: {
    position: "absolute",
    top: "50%",
    marginTop: -20,
    backgroundColor: "rgba(0,0,0,0.7)",
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  leftArrow: { 
    left: 16,
  },
  rightArrow: { 
    right: 16,
  },
  thumbnailContainer: {
    position: 'absolute',
    bottom: 70,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  thumbnail: {
    width: 40,
    height: 40,
    borderRadius: 6,
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 2,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  thumbnailActive: {
    borderColor: '#4ECDC4',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
});