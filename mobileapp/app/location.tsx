// mobileapp/app/location.tsx
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService";
import { MaterialIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import MapView, { Marker } from "react-native-maps";

export default function LocationPage() {
  const router = useRouter();
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    country?: string;
    city?: string;
  } | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [geocodedAddress, setGeocodedAddress] = useState<string | null>(null);

  // Location functions
  const requestLocationPermission = async () => {
    setIsLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status === 'granted') {
        await getCurrentLocation();
      } else {
        Alert.alert(
          "Permission Denied",
          "Please grant location permission to use this feature."
        );
      }
    } catch (error) {
      console.error("Error requesting location permission:", error);
      Alert.alert("Error", "Failed to request location permission.");
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const getCurrentLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = position.coords;
      setLocation({ latitude, longitude });

      // Reverse geocode to get address information
      const addresses = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (addresses && addresses.length > 0) {
        const address = addresses[0];
        setGeocodedAddress(`${address.city || ''}, ${address.region || ''}, ${address.country || ''}`);
        
        // Update location with country and city
        setLocation(prevLocation => ({
          ...prevLocation!,
          country: address.country || undefined,
          city: address.city || undefined
        }));
      }
    } catch (error) {
      console.error("Error getting current location:", error);
      Alert.alert("Error", "Failed to get your current location.");
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Update map region when user moves marker
  const onMarkerDrag = async (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setLocation({ latitude, longitude });
    
    try {
      // Reverse geocode the new position
      const addresses = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (addresses && addresses.length > 0) {
        const address = addresses[0];
        setGeocodedAddress(`${address.city || ''}, ${address.region || ''}, ${address.country || ''}`);
        
        // Update location with country and city
        setLocation(prevLocation => ({
          ...prevLocation!,
          country: address.country || undefined,
          city: address.city || undefined
        }));
      }
    } catch (error) {
      console.error("Error reverse geocoding:", error);
    }
  };

  const saveLocation = async () => {
    if (!location) {
      Alert.alert("Error", "Please select a location first");
      return;
    }

    const currentUser = getCurrentUser();
    if (!currentUser) {
      Alert.alert("Error", "You must be logged in to save location");
      return;
    }

    try {
      const userDocRef = doc(db, "users", currentUser.uid);
      await updateDoc(userDocRef, {
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          country: location.country || null,
          city: location.city || null,
          formattedAddress: geocodedAddress || `${location.city || ''}, ${location.country || ''}`
        },
        updatedAt: new Date(),
      });

      router.back();
    } catch (error) {
      console.error("Error saving location:", error);
      Alert.alert("Error", "Failed to save location");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.locationContainer}>
        {!location ? (
          <View style={styles.locationPromptContainer}>
            <Text style={styles.locationPromptText}>
              Allow access to your device's location to continue
            </Text>
            <TouchableOpacity
              style={styles.locationButton}
              onPress={requestLocationPermission}
              disabled={isLoadingLocation}
            >
              {isLoadingLocation ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <MaterialIcons name="my-location" size={22} color="#fff" />
                  <Text style={styles.locationButtonText}>Get My Location</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.0922,
                longitudeDelta: 0.0421,
              }}
            >
              <Marker
                coordinate={{
                  latitude: location.latitude,
                  longitude: location.longitude,
                }}
                draggable
                onDragEnd={onMarkerDrag}
              />
            </MapView>
            
            {geocodedAddress && (
              <View style={styles.addressBox}>
                <Text style={styles.addressLabel}>Detected Location:</Text>
                <Text style={styles.addressText}>{geocodedAddress}</Text>
              </View>
            )}
            
            <TouchableOpacity
              style={styles.refreshLocationButton}
              onPress={getCurrentLocation}
              disabled={isLoadingLocation}
            >
              {isLoadingLocation ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <MaterialIcons name="refresh" size={24} color="#fff" />
              )}
            </TouchableOpacity>
            
            <Text style={styles.dragInfoText}>
              Drag the marker to adjust your location if needed
            </Text>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={saveLocation}
              disabled={isLoadingLocation}
            >
              <Text style={styles.confirmButtonText}>
                {isLoadingLocation ? 'Saving...' : 'Confirm Location'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1A1A1A",
  },
  locationContainer: {
    flex: 1,
  },
  locationPromptContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  locationPromptText: {
    fontSize: 16,
    color: "#fff",
    textAlign: "center",
    marginBottom: 20,
  },
  locationButton: {
    backgroundColor: "#007AFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  locationButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  mapContainer: {
    flex: 1,
    position: "relative",
    alignItems: "center",
  },
  map: {
    width: "80%",
    height: "60%",
    alignSelf: "center",
    borderRadius: 8,
    marginBottom: 10,
    marginTop: 20,
  },
  addressBox: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    width: "80%",
    alignSelf: "center",
  },
  addressLabel: {
    fontWeight: "bold",
    fontSize: 14,
    marginBottom: 4,
  },
  addressText: {
    fontSize: 16,
  },
  refreshLocationButton: {
    position: "absolute",
    top: 10,
    right: 50,
    backgroundColor: "rgba(0, 122, 255, 0.9)",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  dragInfoText: {
    color: "#fff",
    textAlign: "center",
    marginTop: 10,
    fontStyle: "italic",
  },
  confirmButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
    marginBottom: 10,
    alignSelf: 'center',
    minWidth: 180,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
}); 
