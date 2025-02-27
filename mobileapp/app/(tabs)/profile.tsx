import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, Image, TouchableOpacity, TextInput,
  StyleSheet, Alert, ActivityIndicator
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../../services/firebaseConfig";
import { getCurrentUser } from "../../services/authService";

export default function ProfileScreen() {
  const router = useRouter();

  // Editable User Data (State)
  const [user, setUser] = useState({
    name: "",
    passportNumber: "",
    passportCountry: "",
    currentLocation: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState("https://via.placeholder.com/100");
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Load profile data and profile image from Firebase
  useFocusEffect(
    useCallback(() => {
      const loadProfileData = async () => {
        setIsLoading(true);
        const currentUser = getCurrentUser();

        if (!currentUser) {
          console.log("❌ No user logged in");
          setIsLoading(false);
          return;
        }

        try {
          console.log("📄 Fetching profile data from Firestore...");
          const userDocRef = doc(db, "users", currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);

          if (userDocSnap.exists()) {
            const userData = userDocSnap.data();
            console.log("✅ User profile data found:", userData);

            setUser({
              name: userData.name || "",
              passportNumber: userData.passportNumber || "",
              passportCountry: userData.passportCountry || "",
              currentLocation: userData.currentLocation || "",
            });

            // Load the profile image from Firestore
            if (userData.profileImageUrl) {
              setProfileImage(userData.profileImageUrl);
            }
          } else {
            console.log("❌ No profile data found, creating new document");
            await setDoc(userDocRef, {
              name: "John Doe",
              passportNumber: "",
              passportCountry: "",
              currentLocation: "",
              profileImageUrl: "",
              createdAt: new Date(),
            });

            setUser({
              name: "John Doe",
              passportNumber: "",
              passportCountry: "",
              currentLocation: "",
            });
          }
        } catch (error) {
          console.error("🔥 Error fetching profile data:", error);
          Alert.alert("Error", "Failed to load profile data");
        } finally {
          setIsLoading(false);
        }
      };

      loadProfileData();
    }, [])
  );

  // Function to handle text input change
  const handleChange = (field: keyof typeof user, value: string) => {
    setUser((prevUser) => ({ ...prevUser, [field]: value }));
  };

  // Save profile data to Firebase
  const saveProfileData = async () => {
    const currentUser = getCurrentUser();

    if (!currentUser) {
      Alert.alert("Error", "You must be logged in to save profile data");
      return;
    }

    try {
      console.log("💾 Saving profile data to Firestore...");
      const userDocRef = doc(db, "users", currentUser.uid);

      await updateDoc(userDocRef, {
        name: user.name,
        passportNumber: user.passportNumber,
        passportCountry: user.passportCountry,
        currentLocation: user.currentLocation,
        updatedAt: new Date(),
      });

      console.log("✅ Profile data saved successfully");
      Alert.alert("Success", "Profile information updated");
      setIsEditing(false);
    } catch (error) {
      console.error("🔥 Error saving profile data:", error);
      Alert.alert("Error", "Failed to save profile data");
    }
  };

  // Handle image selection and upload to Firebase Storage
  const handleImageSelection = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "Please allow access to your photos.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5, // Compress image
    });

    if (!result.canceled && result.assets.length > 0) {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        Alert.alert("Error", "You must be logged in to upload a profile image");
        return;
      }

      try {
        setIsUploadingImage(true);
        const imageUri = result.assets[0].uri;

        // Convert local file to blob for Firebase Storage
        const response = await fetch(imageUri);
        const blob = await response.blob();

        // Upload to Firebase Storage
        const storageRef = ref(storage, `users/${currentUser.uid}/profile.jpg`);
        await uploadBytes(storageRef, blob);

        // Get download URL
        const downloadURL = await getDownloadURL(storageRef);

        // Update profile image in Firestore
        const userDocRef = doc(db, "users", currentUser.uid);
        await updateDoc(userDocRef, {
          profileImageUrl: downloadURL,
          profileImageUpdatedAt: new Date()
        });

        setProfileImage(downloadURL);
        console.log("✅ Profile image uploaded successfully");
      } catch (error) {
        console.error("🔥 Error uploading profile image:", error);
        Alert.alert("Error", "Failed to upload profile image");
      } finally {
        setIsUploadingImage(false);
      }
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <Text style={{ color: 'white' }}>Loading profile data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.imageContainer}>
        <TouchableOpacity onPress={handleImageSelection} disabled={isUploadingImage}>
          <Image source={{ uri: profileImage }} style={styles.profileImage} />
          <View style={styles.cameraIcon}>
            {isUploadingImage ? (
              <MaterialIcons name="hourglass-empty" size={24} color="#fff" />
            ) : (
              <MaterialIcons name="photo-camera" size={24} color="#fff" />
            )}
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    padding: 20,
    backgroundColor: "#25292e",
  },
  imageContainer: {
    position: "relative",
    alignItems: "center",
    marginBottom: 30,  // Increased spacing below profile picture
    marginTop: 50,  // 🟢 Moves the profile picture further down
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "#fff",
  },
  cameraIcon: {
    position: "absolute",
    bottom: 0,
    right: 5,
    backgroundColor: "#000",
    padding: 5,
    borderRadius: 15,
  },
  infoBox: {
    backgroundColor: "#E0E0E0",
    padding: 15,
    borderRadius: 8,
    width: "90%",
    marginBottom: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  editButton: {
    fontSize: 16,
    color: "blue",
  },
  infoField: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 5,
  },
  boldText: {
    fontWeight: "bold",
  },
  infoText: {
    fontSize: 16,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 5,
    padding: 5,
    width: "50%",
  },
  button: {
    backgroundColor: "#D3D3D3",
    padding: 15,
    borderRadius: 8,
    width: "90%",
    alignItems: "center",
    marginTop: 20, // 🟢 Moves the buttons slightly down
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
