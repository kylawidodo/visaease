// mobileapp/app/(tabs)/profile.tsx
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { useRouter, useNavigation } from "expo-router";
import { signOut } from "firebase/auth";
import { auth } from "../../services/firebaseConfig";
import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../../services/firebaseConfig";
import { getCurrentUser } from "../../services/authService";
import CountryFlag from "react-native-country-flag";
import { AntDesign } from "@expo/vector-icons";
import { useUser } from "../../context/UserContext";
import { allCountries } from "../../data/allCountries";

interface Country {
  name: string;
  code: string;
}

export default function ProfileScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { setPassportCountry: setContextPassportCountry } = useUser();

  // Editable User Data (State)
  interface CurrentLocation {
    latitude: number | null;
    longitude: number | null;
    country: string | null;
    city: string | null;
    formattedAddress: string | null;
  }

  interface User {
    name: string;
    passportNumber: string;
    passportCountry: string;
    currentLocation: CurrentLocation | null;
  }

  const [user, setUser] = useState<User>({
    name: "",
    passportNumber: "",
    passportCountry: "",
    currentLocation: null,
  });
  const [isPassportDropdownOpen, setIsPassportDropdownOpen] = useState(false);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);

  const [isEditing, setIsEditing] = useState(false); // Toggle edit mode
  const [profileImage, setProfileImage] = useState(
    "https://via.placeholder.com/100"
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const togglePassportDropdown = () => {
    setIsPassportDropdownOpen(!isPassportDropdownOpen);
    setIsLocationDropdownOpen(false);
  };

  const toggleLocationDropdown = () => {
    setIsLocationDropdownOpen(!isLocationDropdownOpen);
    console.log("Location dropdown toggled: ", isLocationDropdownOpen);
    setIsPassportDropdownOpen(false);
  };

  const selectPassport = (country: string) => {
    handleChange("passportCountry", country);
    setIsPassportDropdownOpen(false);
    // Update the context with the new passport country
    setContextPassportCountry(country);
  };

  const selectLocation = (country: string) => {
    handleChange("currentLocation", {
      ...user.currentLocation,
      country: country,
      formattedAddress: country,
      latitude: user.currentLocation?.latitude ?? null,
      longitude: user.currentLocation?.longitude ?? null,
      city: user.currentLocation?.city ?? null,
    });
    setIsLocationDropdownOpen(false);
  };

  // Load profile data from Firebase when component mounts or comes into focus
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
          console.log("📄 Fetching profile data from Firebase...");
          const userDocRef = doc(db, "users", currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);

          if (userDocSnap.exists()) {
            const userData = userDocSnap.data();
            console.log("✅ User profile data found:", userData);

            // Update state with Firebase data
            setUser({
              name: userData.name || "",
              passportNumber: userData.passportNumber || "",
              passportCountry: userData.passportCountry || "",
              currentLocation: userData.location || null,
            });

            // Check if user has a profile image
            if (userData.hasProfileImage) {
              try {
                // Try to load the profile image from the separate document
                const profileImageRef = doc(
                  db,
                  `users/${currentUser.uid}/profileImages`,
                  "current"
                );
                const profileImageSnap = await getDoc(profileImageRef);

                if (profileImageSnap.exists()) {
                  const imageData = profileImageSnap.data();
                  if (imageData.data) {
                    // We have base64 image data
                    setProfileImage(imageData.data);
                    console.log("✅ Profile image loaded from Firebase");
                  } else if (imageData.localUri) {
                    // We have a local URI reference
                    const savedImage = await AsyncStorage.getItem(
                      "profileImage"
                    );
                    if (savedImage) {
                      setProfileImage(savedImage);
                      console.log("✅ Profile image loaded from AsyncStorage");
                    }
                  }
                }
              } catch (imageError) {
                console.error("🔥 Error loading profile image:", imageError);
              }
            }
          } else {
            console.log("❌ No profile data found, creating new document");
            // Create a new document for the user
            await setDoc(userDocRef, {
              name: "John Doe",
              passportNumber: "",
              passportCountry: "",
              location: null,
              createdAt: new Date(),
            });

            setUser({
              name: "John Doe",
              passportNumber: "",
              passportCountry: "",
              currentLocation: null,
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

  // Load profile image from local storage as backup
  useEffect(() => {
    const loadLocalProfileImage = async () => {
      try {
        const savedImage = await AsyncStorage.getItem("profileImage");
        if (savedImage && profileImage === "https://via.placeholder.com/100") {
          setProfileImage(savedImage);
          console.log("✅ Profile image loaded from local storage");
        }
      } catch (error) {
        console.error("🔥 Error loading profile image from storage:", error);
      }
    };
    loadLocalProfileImage();
  }, []);

  // Function to handle text input change
  const handleChange = (
    field: keyof typeof user,
    value: string | CurrentLocation
  ) => {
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
      console.log("💾 Saving profile data to Firebase...");
      const userDocRef = doc(db, "users", currentUser.uid);

      await updateDoc(userDocRef, {
        name: user.name,
        passportNumber: user.passportNumber,
        passportCountry: user.passportCountry,
        location: user.currentLocation,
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

  // Handle image selection and store base64 in Firestore
  const handleImageSelection = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "Please allow access to your photos.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.2, // Very low quality to reduce size
      base64: true, // Request base64 data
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
        const base64Image = result.assets[0].base64;

        if (!base64Image) {
          throw new Error("Failed to get base64 image data");
        }

        // Set the image URI immediately for better UX
        setProfileImage(imageUri);

        // Store the image locally
        await AsyncStorage.setItem("profileImage", imageUri);

        // Create a separate document for the profile image
        // Split the base64 data if needed to avoid document size limits
        const currentUser = getCurrentUser();
        if (!currentUser) {
          Alert.alert("Error", "You must be logged in to save profile data");
          return;
        }
        const userProfileImageRef = doc(
          db,
          `users/${currentUser.uid}/profileImages`,
          "current"
        );

        // Check the size of the base64 string
        const base64Size = base64Image.length;
        console.log(`Base64 image size: ${base64Size} bytes`);

        if (base64Size > 900000) {
          // Leave some margin below the 1MB limit
          console.log("Image too large, storing URI reference instead");
          // Store only the local URI and update timestamp
          await setDoc(userProfileImageRef, {
            localUri: imageUri,
            updatedAt: new Date(),
          });
        } else {
          // Store the base64 data
          await setDoc(userProfileImageRef, {
            data: `data:image/jpeg;base64,${base64Image}`,
            updatedAt: new Date(),
          });
        }

        // Update the main user document to reference the image
        const userDocRef = doc(db, "users", currentUser.uid);
        await updateDoc(userDocRef, {
          hasProfileImage: true,
          profileImageUpdatedAt: new Date(),
        });

        console.log("✅ Profile image reference saved to Firestore");
      } catch (error) {
        console.error("🔥 Error uploading profile image:", error);
        Alert.alert("Error", "Failed to upload profile image");
      } finally {
        setIsUploadingImage(false);
      }
    }
  };

  // Toggle edit mode or save changes
  const handleEditToggle = () => {
    if (isEditing) {
      // Save changes
      saveProfileData();
    } else {
      // Enter edit mode
      setIsEditing(true);
    }
  };

  // Configure header right button
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => router.push("/settings")}
          style={{ marginRight: 15 }} // Add some right margin
        >
          <MaterialIcons name="settings" size={24} color="#fff" />
        </TouchableOpacity>
      ),
      headerTintColor: "#fff", // Set icon color to white if header background is dark
      headerStyle: { backgroundColor: "#25292e" }, // Match header background to screen background
    });
  }, [navigation, router]); // Depend on navigation and router

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: "center" }]}>
        <Text style={{ color: "white" }}>Loading profile data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Profile Picture */}
      <View style={styles.imageContainer}>
        <TouchableOpacity
          onPress={handleImageSelection}
          disabled={isUploadingImage}
        >
          <Image source={{ uri: profileImage }} style={styles.profileImage} />
          <View style={styles.cameraIcon}>
            {isUploadingImage ? (
              <MaterialIcons name="hourglass-empty" size={24} color="#fff" />
            ) : (
              <MaterialIcons name="photo-camera" size={24} color="#fff" />
            )}
          </View>
        </TouchableOpacity>
        {isUploadingImage && (
          <Text style={{ color: "white", marginTop: 10 }}>
            Uploading image...
          </Text>
        )}
      </View>

      {/* User Info Box */}
      <View style={styles.infoBox}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>My Information</Text>
          {/* Edit/Save button remains here */}
          <TouchableOpacity onPress={handleEditToggle}>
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
            // <TextInput
            //   style={styles.input}
            //   value={user.passportCountry}
            //   onChangeText={(text) => handleChange("passportCountry", text)}
            // />
            <View style={styles.dropdownContainer}>
              <TouchableOpacity
                style={[styles.dropdownSelection]}
                onPress={togglePassportDropdown}
              >
                <View style={styles.dropdownButtonContent}>
                  <Text>{user.passportCountry}</Text>
                  <AntDesign
                    name={isPassportDropdownOpen ? "up" : "down"}
                    size={16}
                    color="#333"
                  />
                </View>
              </TouchableOpacity>

              {isPassportDropdownOpen && (
                <View style={[styles.dropdownList]}>
                  <ScrollView style={styles.scrollView}>
                    {allCountries.map((country, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.dropdownItem}
                        onPress={() => selectPassport(country.name)}
                      >
                        <Text style={styles.dropdownItemText}>
                          <CountryFlag isoCode={country.isoCode2} size={13} />
                          {" " + country.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>
          ) : (
            <Text style={styles.infoText}>{user.passportCountry}</Text>
          )}
        </View>

        <View style={styles.infoField}>
          <Text style={styles.boldText}>Current Location:</Text>
          {isEditing ? (
            <View style={styles.locationInputContainer}>
              <TouchableOpacity
                style={styles.locationInputEdited}
                onPress={() => router.push("/location")}
                activeOpacity={0.7}
              >
                <MaterialIcons
                  name="location-on"
                  size={20}
                  color="#888"
                  style={{ marginRight: 6 }}
                />
                <Text style={styles.locationInputTextEdited} numberOfLines={1}>
                  {user.currentLocation?.formattedAddress || "Set Location"}
                </Text>
                <MaterialIcons
                  name="chevron-right"
                  size={22}
                  color="#888"
                  style={{ marginLeft: "auto" }}
                />
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.infoText}>
              {user.currentLocation?.formattedAddress || "Not set"}
            </Text>
          )}
        </View>
      </View>

      {/* Navigation Buttons */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/documents")}
      >
        <Text style={styles.buttonText}>My Documents ▶</Text>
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
    marginBottom: 30,
    marginTop: 50,
  },
  profileImage: {
    width: 150,
    height: 150,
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
    backgroundColor: "#fff",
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
    alignItems: "flex-start",
    marginVertical: 5,
  },
  locationInputContainer: {
    flexDirection: "column",
    alignItems: "flex-end",
    flex: 1,
    marginLeft: 10,
  },
  boldText: {
    fontWeight: "bold",
  },
  infoText: {
    fontSize: 16,
    flexShrink: 1,
    textAlign: 'right',
  },
  input: {
    backgroundColor: "#ddd",
    borderRadius: 5,
    padding: 5,
    width: "50%",
  },
  button: {
    backgroundColor: "#3498db",
    padding: 15,
    borderRadius: 8,
    width: "90%",
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  dropdownButton: {
    backgroundColor: "#F0F0F0",
    width: "100%",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    marginBottom: 10,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownList: {
    position: "relative",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    maxHeight: 200,
    zIndex: 1000,
  },
  scrollView: {
    maxHeight: 200, // Limit the height of the dropdown list to ensure scrolling
  },
  dropdownItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  dropdownItemText: {
    color: "#333",
    flexDirection: "row",
    alignItems: "center",
  },
  dropdownContainer: {
    width: "50%",
  },
  dropdownSelection: {
    width: "100%",
    backgroundColor: "#ddd",
    borderRadius: 5,
    padding: 5,
  },
  dropdownButtonContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  locationInputEdited: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#ddd",
    paddingVertical: 10,
    paddingHorizontal: 10,
    minHeight: 40,
    justifyContent: "space-between",
  },
  locationInputTextEdited: {
    color: "#333",
    fontSize: 16,
    flexShrink: 1,
  },
});
