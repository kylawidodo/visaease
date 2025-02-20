import React, { useState, useEffect } from "react";
import {
  View, Text, Image, TouchableOpacity, TextInput,
  StyleSheet, Alert
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

export default function ProfileScreen() {
  const router = useRouter();

  // Editable User Data (State)
  const [user, setUser] = useState({
    name: "John Doe",
    passportNumber: "X428712",
    passportCountry: "Indonesia",
    currentLocation: "United States",
  });

  const [isEditing, setIsEditing] = useState(false); // Toggle edit mode
  const [profileImage, setProfileImage] = useState("https://via.placeholder.com/100");

  // Load profile image from storage
  useEffect(() => {
    const loadProfileImage = async () => {
      const savedImage = await AsyncStorage.getItem("profileImage");
      if (savedImage) setProfileImage(savedImage);
    };
    loadProfileImage();
  }, []);

  // Function to handle text input change
  const handleChange = (field: keyof typeof user, value: string) => {
    setUser((prevUser) => ({ ...prevUser, [field]: value }));
  };

  // Handle image selection and save to storage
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
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      const imageUri = result.assets[0].uri;
      setProfileImage(imageUri);
      await AsyncStorage.setItem("profileImage", imageUri); // Save image URI
    }
  };

  return (
    <View style={styles.container}>
      {/* Profile Picture */}
      <View style={styles.imageContainer}>
        <TouchableOpacity onPress={handleImageSelection}>
          <Image source={{ uri: profileImage }} style={styles.profileImage} />
          <View style={styles.cameraIcon}>
            <MaterialIcons name="photo-camera" size={24} color="#fff" />
          </View>
        </TouchableOpacity>
      </View>

      {/* User Info Box */}
      <View style={styles.infoBox}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>My Information</Text>
          <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
            <Text style={styles.editButton}>{isEditing ? "Save" : "Edit"}</Text>
          </TouchableOpacity>
        </View>

        {/* Editable Fields */}
        <View style={styles.infoField}>
          <Text style={styles.boldText}>Full Name:</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={user.name}
              onChangeText={(text) => handleChange("name", text)}
            />
          ) : (
            <Text style={styles.infoText}>{user.name}</Text>
          )}
        </View>

        <View style={styles.infoField}>
          <Text style={styles.boldText}>Passport Number:</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={user.passportNumber}
              onChangeText={(text) => handleChange("passportNumber", text)}
            />
          ) : (
            <Text style={styles.infoText}>{user.passportNumber}</Text>
          )}
        </View>

        <View style={styles.infoField}>
          <Text style={styles.boldText}>Passport Country:</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={user.passportCountry}
              onChangeText={(text) => handleChange("passportCountry", text)}
            />
          ) : (
            <Text style={styles.infoText}>{user.passportCountry}</Text>
          )}
        </View>


        <View style={styles.infoField}>
          <Text style={styles.boldText}>Current Location:</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={user.currentLocation}
              onChangeText={(text) => handleChange("currentLocation", text)}
            />
          ) : (
            <Text style={styles.infoText}>{user.currentLocation}</Text>
          )}
        </View>
      </View>

      {/* Navigation Buttons */}
      <TouchableOpacity style={styles.button} onPress={() => router.replace("/documents")}>
        <Text style={styles.buttonText}>My Documents ▶</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={() => router.replace("/visa-applications")}>
        <Text style={styles.buttonText}>Past Visa Applications ▶</Text>
      </TouchableOpacity>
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
