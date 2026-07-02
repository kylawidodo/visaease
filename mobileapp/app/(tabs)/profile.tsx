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
  Platform,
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
import { useAppTheme } from "../hooks/useAppTheme";
import { collection, getDocs } from "firebase/firestore";
import { onSnapshot } from "firebase/firestore";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

interface Country {
  name: string;
  code: string;
}

export default function ProfileScreen() {
  const { colors } = useAppTheme();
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
    dateOfBirth: string;
    email: string;
    nationality: string;
  }

  const [user, setUser] = useState<User>({
    name: "",
    passportNumber: "",
    passportCountry: "",
    currentLocation: null,
    dateOfBirth: "",
    email: "",
    nationality: "",
  });
  const [isPassportDropdownOpen, setIsPassportDropdownOpen] = useState(false);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState(
    "https://via.placeholder.com/100"
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showCompletion, setShowCompletion] = useState(true);
  const [profileStats, setProfileStats] = useState({
    lastUpdated: null as Date | null,
    memberSince: null as Date | null,
    completionPercentage: 0,
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Helper function to format date from ISO string to DD/MM/YYYY
  const formatDate = (dateStr: string): string => {
    if (!dateStr) return "N/A";
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return "Invalid Date";
      return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch (error) {
      return "Invalid Date";
    }
  };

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
              dateOfBirth: userData.dob || "",
              email: userData.email || "",
              nationality: userData.nationality || "",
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
              dateOfBirth: "",
              email: "",
              nationality: "",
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

  // Update the loadProfileStats function
  useEffect(() => {
    const loadProfileStats = async () => {
      const currentUser = getCurrentUser();
      if (!currentUser) return;

      try {
        const userDocRef = doc(db, "users", currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          const completion = calculateProfileCompletion({
            ...user,
            name: userData.name || "",
            passportNumber: userData.passportNumber || "",
            passportCountry: userData.passportCountry || "",
            currentLocation: userData.location || null,
            dateOfBirth: userData.dob || "",
            email: userData.email || "",
            nationality: userData.nationality || "",
          });

          // Check if the completion bar was previously dismissed
          const dismissed = await AsyncStorage.getItem(
            "profileCompletionDismissed"
          );

          setProfileStats({
            lastUpdated: userData.updatedAt?.toDate() || null,
            memberSince: userData.createdAt?.toDate() || null,
            completionPercentage: completion,
          });

          // Show completion bar if not at 100% OR if it was not dismissed
          if (completion < 100 || dismissed !== "true") {
            setShowCompletion(true);
          } else {
            setShowCompletion(false);
          }
        }
      } catch (error) {
        console.error("Error loading profile stats:", error);
      }
    };

    // Call loadProfileStats when the component mounts or user changes
    loadProfileStats();

    // Listen for changes in user data
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    const userDocRef = doc(db, "users", currentUser.uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const userData = docSnap.data();
        const completion = calculateProfileCompletion({
          name: userData.name || "",
          passportNumber: userData.passportNumber || "",
          passportCountry: userData.passportCountry || "",
          currentLocation: userData.location || null,
          dateOfBirth: userData.dob || "",
          email: userData.email || "",
          nationality: userData.nationality || "",
        });

        setProfileStats((prev) => ({
          ...prev,
          completionPercentage: completion,
          lastUpdated: userData.updatedAt?.toDate() || null,
        }));

        // If completion drops below 100%, re-show the bar and remove dismissed flag
        if (completion < 100) {
          setShowCompletion(true);
          AsyncStorage.removeItem("profileCompletionDismissed");
        } else {
          // If still 100%, check dismissed state
          AsyncStorage.getItem("profileCompletionDismissed").then(
            (dismissed) => {
              setShowCompletion(dismissed !== "true");
            }
          );
        }
      }
    });

    return () => unsubscribe();
  }, [user]);

  // Function to handle text input change
  const handleChange = (
    field: keyof typeof user,
    value: string | CurrentLocation
  ) => {
    setUser((prevUser) => ({ ...prevUser, [field]: value }));
  };

  // Update the saveProfileData function to remove automatic dismissal
  const saveProfileData = async () => {
    const currentUser = getCurrentUser();

    if (!currentUser) {
      Alert.alert("Error", "You must be logged in to save profile data");
      return;
    }

    try {
      console.log("💾 Saving profile data to Firebase...");
      const userDocRef = doc(db, "users", currentUser.uid);

      console.log("Date of Birth value before saving:", user.dateOfBirth);

      await updateDoc(userDocRef, {
        name: user.name,
        passportNumber: user.passportNumber,
        passportCountry: user.passportCountry,
        location: user.currentLocation,
        dob: user.dateOfBirth,
        updatedAt: new Date(),
      });

      const completion = calculateProfileCompletion(user);

      // Update completion percentage after saving
      setProfileStats((prev) => ({
        ...prev,
        completionPercentage: completion,
        lastUpdated: new Date(),
      }));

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
          style={{ marginRight: 15 }}
        >
          <MaterialIcons name="settings" size={24} color={colors.text} />
        </TouchableOpacity>
      ),
      headerTintColor: colors.text,
      headerStyle: { backgroundColor: colors.navigationBar },
    });
  }, [navigation, router, colors]);

  const clearProfile = async () => {
    Alert.alert(
      "Clear Profile",
      "Are you sure you want to clear your profile information? This cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            const currentUser = getCurrentUser();
            if (!currentUser) return;

            try {
              const userDocRef = doc(db, "users", currentUser.uid);
              await updateDoc(userDocRef, {
                name: "",
                passportNumber: "",
                passportCountry: "",
                location: null,
                updatedAt: new Date(),
              });

              setUser({
                name: "",
                passportNumber: "",
                passportCountry: "",
                currentLocation: null,
                dateOfBirth: "",
                email: "",
                nationality: "",
              });

              setProfileStats((prev) => ({
                ...prev,
                completionPercentage: 0,
                lastUpdated: new Date(),
              }));

              Alert.alert("Success", "Profile information has been cleared");
            } catch (error) {
              console.error("Error clearing profile:", error);
              Alert.alert("Error", "Failed to clear profile information");
            }
          },
        },
      ]
    );
  };

  const calculateProfileCompletion = (userData: User) => {
    let completedFields = 0;
    const totalFields = 5;

    // Check name (must be non-empty)
    if (userData.name && userData.name.trim().length > 0) completedFields++;

    // Check passport number (must be non-empty)
    if (userData.passportNumber && userData.passportNumber.trim().length > 0)
      completedFields++;

    // Check passport country (must be non-empty)
    if (userData.passportCountry && userData.passportCountry.trim().length > 0)
      completedFields++;

    // Check location (must have at least country)
    if (
      userData.currentLocation?.country &&
      userData.currentLocation.country.trim().length > 0
    )
      completedFields++;

    // Check date of birth (must be non-empty)
    if (userData.dateOfBirth && userData.dateOfBirth.trim().length > 0)
      completedFields++;

    return (completedFields / totalFields) * 100;
  };

  const handleDateChange = () => {
    setShowDatePicker(false);
    handleChange("dateOfBirth", selectedDate.toISOString());
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      position: "relative",
    },
    scrollContent: {
      alignItems: "center",
      paddingTop: 40,
      paddingBottom: 30,
    },
    imageContainer: {
      position: "relative",
      alignItems: "center",
      marginBottom: 15,
    },
    profileImage: {
      width: 120,
      height: 120,
      borderRadius: 60,
      borderWidth: 2,
      borderColor: "#FFFFFF",
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    avatarPlaceholder: {
      alignItems: "center",
      justifyContent: "center",
    },
    cameraIcon: {
      position: "absolute",
      bottom: 0,
      right: 0,
      padding: 6,
      borderRadius: 15,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    statsContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      width: "90%",
      marginBottom: 15,
    },
    statItem: {
      flex: 1,
      alignItems: "center",
      padding: 6,
    },
    statDivider: {
      width: 1,
      height: "70%",
      backgroundColor: "rgba(255, 255, 255, 0.3)",
    },
    statNumber: {
      fontSize: 18,
      fontWeight: "bold",
      color: "#FFFFFF",
      marginTop: 4,
    },
    statLabel: {
      fontSize: 11,
      color: "rgba(255, 255, 255, 0.8)",
      marginTop: 2,
      textAlign: "center",
    },
    infoBox: {
      padding: 16,
      borderRadius: 16,
      width: "90%",
      borderWidth: StyleSheet.hairlineWidth,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 3,
      },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 6,
    },
    headerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 15,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "bold",
    },
    editButton: {
      paddingVertical: 7,
      paddingHorizontal: 16,
      borderRadius: 999,
    },
    editButtonText: {
      fontSize: 14,
      fontWeight: "600",
    },
    infoField: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginVertical: 8,
      paddingVertical: 6,
      borderBottomWidth: 1,
      borderBottomColor: "#E5E5E5",
    },
    boldText: {
      fontWeight: "600",
      fontSize: 14,
    },
    infoText: {
      fontSize: 14,
      flexShrink: 1,
      textAlign: "right",
    },
    input: {
      borderRadius: 6,
      padding: 8,
      width: "50%",
      borderWidth: 1,
      fontSize: 14,
    },
    button: {
      padding: 12,
      borderRadius: 10,
      width: "90%",
      alignItems: "center",
      marginTop: 15,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    buttonText: {
      fontSize: 14,
      fontWeight: "bold",
    },
    dropdownContainer: {
      backgroundColor: "",
      width: "50%",
    },
    dropdownSelection: {
      width: "100%",
      borderRadius: 6,
      padding: 8,
      borderWidth: 1,
    },
    dropdownButtonContent: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    dropdownList: {
      position: "absolute",
      borderRadius: 6,
      borderWidth: 1,
      maxHeight: 180,
      zIndex: 1000,
      width: "100%",
      top: 40,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    scrollView: {
      maxHeight: 180,
    },
    dropdownItem: {
      padding: 10,
      borderBottomWidth: 1,
    },
    dropdownItemText: {
      flexDirection: "row",
      alignItems: "center",
      fontSize: 14,
    },
    locationInputContainer: {
      width: "50%",
    },
    locationInputEdited: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 6,
      borderWidth: 1,
      paddingVertical: 8,
      paddingHorizontal: 10,
      minHeight: 36,
      justifyContent: "space-between",
    },
    locationInputTextEdited: {
      fontSize: 14,
      flexShrink: 1,
    },
    completionContainer: {
      width: "90%",
      padding: 16,
      borderRadius: 16,
      borderWidth: StyleSheet.hairlineWidth,
      marginBottom: 14,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 3,
      },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 6,
    },
    completionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
    },
    completionTitle: {
      fontSize: 14,
      fontWeight: "600",
    },
    completionPercentage: {
      fontSize: 14,
      fontWeight: "bold",
    },
    progressBar: {
      height: 6,
      borderRadius: 3,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      borderRadius: 3,
    },
    quickActionsContainer: {
      width: "90%",
      padding: 16,
      borderRadius: 16,
      borderWidth: StyleSheet.hairlineWidth,
      marginBottom: 14,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 3,
      },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 6,
    },
    quickActionsGrid: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 10,
      gap: 10,
    },
    quickActionButton: {
      flex: 1,
      padding: 12,
      borderRadius: 10,
      alignItems: "center",
      marginBottom: 10,
    },
    quickActionText: {
      color: "#FFFFFF",
      fontSize: 12,
      marginTop: 4,
      fontWeight: "600",
    },
    profileFooter: {
      width: "90%",
      padding: 10,
      alignItems: "center",
    },
    footerText: {
      fontSize: 12,
      marginBottom: 4,
      zIndex: -1,
    },
    dismissButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      padding: 8,
      marginTop: 10,
      gap: 6,
    },
    dismissButtonText: {
      fontSize: 12,
      fontWeight: "600",
    },
    datePickerContainer: {
      width: "50%",
      position: "relative",
    },
    datePickerText: {
      fontSize: 14,
      textAlign: "left",
    },
    datePickerWrapper: {
      position: "absolute",
      top: "100%",
      right: 0,
      backgroundColor: "#FFFFFF",
      borderRadius: 8,
      padding: 8,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
      zIndex: 1000,
    },
    datePickerButton: {
      width: "100%",
      borderRadius: 6,
      padding: 8,
      borderWidth: 1,
      backgroundColor: "#FFFFFF",
    },
    datePickerButtons: {
      flexDirection: "row",
      justifyContent: "flex-end",
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      marginTop: 10,
    },
    datePickerBottomButton: {
      paddingHorizontal: 20,
      paddingVertical: 8,
      marginLeft: 10,
      borderRadius: 5,
    },
    datePickerBottomButtonPrimary: {
      backgroundColor: colors.primary,
    },
    datePickerBottomButtonText: {
      fontSize: 16,
      color: colors.textSecondary,
    },
    datePickerBottomButtonTextPrimary: {
      color: colors.textInverted,
      fontWeight: "600",
    },
  });

  if (isLoading) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.background,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <Text style={{ color: colors.text }}>Loading profile data...</Text>
      </View>
    );
  }
  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Picture */}
      <View style={styles.imageContainer}>
        <TouchableOpacity
          onPress={handleImageSelection}
          disabled={isUploadingImage}
        >
          {!profileImage || profileImage === "https://via.placeholder.com/100" ? (
            <View
              style={[
                styles.profileImage,
                styles.avatarPlaceholder,
                { backgroundColor: colors.surfaceHover, borderColor: colors.card },
              ]}
            >
              <MaterialIcons name="person" size={64} color={colors.textTertiary} />
            </View>
          ) : (
            <Image
              source={{ uri: profileImage }}
              style={[styles.profileImage, { borderColor: colors.card }]}
            />
          )}
          <View style={[styles.cameraIcon, { backgroundColor: colors.primary }]}>
            {isUploadingImage ? (
              <MaterialIcons name="hourglass-empty" size={20} color="#FFFFFF" />
            ) : (
              <MaterialIcons name="photo-camera" size={20} color="#FFFFFF" />
            )}
          </View>
        </TouchableOpacity>
        {isUploadingImage && (
          <Text style={{ color: colors.text, marginTop: 8, fontSize: 12 }}>
            Uploading image...
          </Text>
        )}
      </View>

      {/* Profile Completion */}
      {showCompletion && (
        <View
          style={[styles.completionContainer, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <View style={styles.completionHeader}>
            <Text style={[styles.completionTitle, { color: colors.text }]}>
              Profile Completion
            </Text>
            <Text
              style={[styles.completionPercentage, { color: colors.primary }]}
            >
              {Math.round(profileStats.completionPercentage)}%
            </Text>
          </View>
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${profileStats.completionPercentage}%`,
                  backgroundColor: colors.primary,
                },
              ]}
            />
          </View>
          {profileStats.completionPercentage === 100 && (
            <TouchableOpacity
              style={styles.dismissButton}
              onPress={async () => {
                // Dismiss button pressed when 100% complete
                await AsyncStorage.setItem(
                  "profileCompletionDismissed",
                  "true"
                );
                setShowCompletion(false);
              }}
            >
              <MaterialIcons
                name="check-circle"
                size={16}
                color={colors.primary}
              />
              <Text
                style={[styles.dismissButtonText, { color: colors.primary }]}
              >
                Dismiss
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Quick Actions */}
      <View
        style={[styles.quickActionsContainer, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Quick Actions
        </Text>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity
            style={[
              styles.quickActionButton,
              { backgroundColor: colors.primary },
            ]}
            onPress={() => router.push("/documents")}
          >
            <MaterialIcons name="description" size={24} color="#FFFFFF" />
            <Text style={styles.quickActionText}>My Documents</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.quickActionButton,
              { backgroundColor: colors.primary },
            ]}
            onPress={() => router.push("/location")}
          >
            <MaterialIcons name="location-on" size={24} color="#FFFFFF" />
            <Text style={styles.quickActionText}>Update Location</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* User Info Box */}
      <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            My Information
          </Text>
          <TouchableOpacity
            style={[styles.editButton, { backgroundColor: colors.primary }]}
            onPress={handleEditToggle}
          >
            <Text style={[styles.editButtonText, { color: "#FFFFFF" }]}>
              {isEditing ? "Save" : "Edit"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Editable Fields */}
        <View style={[styles.infoField, { borderBottomColor: colors.border }]}>
          <Text style={[styles.boldText, { color: colors.text }]}>
            Full Name:
          </Text>
          {isEditing ? (
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBackground,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              value={user.name}
              onChangeText={(text) => handleChange("name", text)}
            />
          ) : (
            <Text style={[styles.infoText, { color: colors.text }]}>
              {user.name}
            </Text>
          )}
        </View>

        <View style={[styles.infoField, { borderBottomColor: colors.border }]}>
          <Text style={[styles.boldText, { color: colors.text }]}>
            Date of Birth:
          </Text>
          {isEditing ? (
            <View style={styles.datePickerContainer}>
              <TouchableOpacity
                style={[
                  styles.datePickerButton,
                  {
                    backgroundColor: colors.inputBackground,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => {
                  setShowDatePicker(true);
                  setIsPassportDropdownOpen(false);
                }}
              >
                <Text style={[styles.datePickerText, { color: colors.text }]}>
                  {formatDate(user.dateOfBirth) || "Select Date"}
                </Text>
              </TouchableOpacity>
              {showDatePicker && (
                <View style={styles.datePickerWrapper}>
                  <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    onChange={(event, date) => {
                      if (date) {
                        setSelectedDate(date);
                      }
                    }}
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    maximumDate={new Date()}
                    minimumDate={new Date(1900, 0, 1)}
                  />
                  {Platform.OS === "ios" && (
                    <View style={styles.datePickerButtons}>
                      <TouchableOpacity
                        style={styles.datePickerBottomButton}
                        onPress={() => setShowDatePicker(false)}
                      >
                        <Text style={styles.datePickerBottomButtonText}>
                          Cancel
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.datePickerBottomButton,
                          styles.datePickerBottomButtonPrimary,
                        ]}
                        onPress={handleDateChange}
                      >
                        <Text
                          style={[
                            styles.datePickerBottomButtonText,
                            styles.datePickerBottomButtonTextPrimary,
                          ]}
                        >
                          Done
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}
            </View>
          ) : (
            <Text style={[styles.infoText, { color: colors.text }]}>
              {formatDate(user.dateOfBirth)}
            </Text>
          )}
        </View>

        <View style={[styles.infoField, { borderBottomColor: colors.border }]}>
          <Text style={[styles.boldText, { color: colors.text }]}>
            Passport Number:
          </Text>
          {isEditing ? (
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBackground,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              value={user.passportNumber}
              onChangeText={(text) => handleChange("passportNumber", text)}
            />
          ) : (
            <Text style={[styles.infoText, { color: colors.text }]}>
              {user.passportNumber}
            </Text>
          )}
        </View>

        <View style={[styles.infoField, { borderBottomColor: colors.border }]}>
          <Text style={[styles.boldText, { color: colors.text }]}>
            Passport Country:
          </Text>
          {isEditing ? (
            <View style={styles.dropdownContainer}>
              <TouchableOpacity
                style={[
                  styles.dropdownSelection,
                  {
                    backgroundColor: colors.inputBackground,
                    borderColor: colors.border,
                  },
                ]}
                onPress={togglePassportDropdown}
              >
                <View style={styles.dropdownButtonContent}>
                  <Text style={{ color: colors.text }}>
                    {user.passportCountry}
                  </Text>
                  <AntDesign
                    name={isPassportDropdownOpen ? "up" : "down"}
                    size={16}
                    color={colors.text}
                  />
                </View>
              </TouchableOpacity>

              {isPassportDropdownOpen && (
                <View
                  style={[
                    styles.dropdownList,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <ScrollView style={styles.scrollView}>
                    {allCountries.map((country, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.dropdownItem,
                          { borderBottomColor: colors.border },
                        ]}
                        onPress={() => selectPassport(country.name)}
                      >
                        <Text
                          style={[
                            styles.dropdownItemText,
                            { color: colors.text },
                          ]}
                        >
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
            <Text style={[styles.infoText, { color: colors.text }]}>
              {user.passportCountry}
            </Text>
          )}
        </View>

        <View style={[styles.infoField, { borderBottomColor: colors.border }]}>
          <Text style={[styles.boldText, { color: colors.text }]}>
            Current Location:
          </Text>
          {isEditing ? (
            <View style={styles.locationInputContainer}>
              <TouchableOpacity
                style={[
                  styles.locationInputEdited,
                  {
                    backgroundColor: colors.inputBackground,
                    borderColor: colors.border,
                    width: "100%",
                  },
                ]}
                onPress={() => router.push("/location")}
                activeOpacity={0.7}
              >
                <MaterialIcons
                  name="location-on"
                  size={20}
                  color={colors.text}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={[styles.locationInputTextEdited, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {user.currentLocation?.formattedAddress || "Set Location"}
                </Text>
                <MaterialIcons
                  name="chevron-right"
                  size={22}
                  color={colors.text}
                  style={{ marginLeft: "auto" }}
                />
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={[styles.infoText, { color: colors.text }]}>
              {user.currentLocation?.formattedAddress || "Not set"}
            </Text>
          )}
        </View>
      </View>

      {/* Profile Info Footer */}
      <View style={styles.profileFooter}>
        {profileStats.lastUpdated && (
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Last updated: {profileStats.lastUpdated.toLocaleDateString()}
          </Text>
        )}
        {profileStats.memberSince && (
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Member since: {profileStats.memberSince.toLocaleDateString()}
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
