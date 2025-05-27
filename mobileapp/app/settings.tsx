import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Switch,
  Linking,
} from "react-native";
import { useRouter } from "expo-router";
import { auth } from "../services/firebaseConfig";
import { signOut, deleteUser, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { getCurrentUser } from "../services/authService";
import { MaterialIcons, Ionicons, Feather, AntDesign } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { useTheme } from "./context/ThemeContext";
import { lightTheme, darkTheme } from "./theme/theme";

export default function SettingsScreen() {
  const router = useRouter();
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const currentTheme = isDarkMode ? darkTheme : lightTheme;
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  
  // New state variables
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [appVersion] = useState("1.0.0"); // This should be dynamically set based on your app version

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const storedNotifications = await AsyncStorage.getItem("notificationsEnabled");
      const storedLanguage = await AsyncStorage.getItem("selectedLanguage");

      if (storedNotifications !== null) {
        setNotificationsEnabled(JSON.parse(storedNotifications));
      }
      if (storedLanguage !== null) {
        setSelectedLanguage(storedLanguage);
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    }
  };

  const toggleNotifications = async (value: boolean) => {
    try {
      if (value) {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permission Required", "Please enable notifications in your device settings.");
          return;
        }
      }
      setNotificationsEnabled(value);
      await AsyncStorage.setItem("notificationsEnabled", JSON.stringify(value));
    } catch (error) {
      console.error("Error toggling notifications:", error);
    }
  };

  const toggleDarkMode = async (value: boolean) => {
    toggleTheme();
  };

  const handleLanguageChange = async (language: string) => {
    try {
      setSelectedLanguage(language);
      await AsyncStorage.setItem("selectedLanguage", language);
      // Here you would typically update your app's language context
    } catch (error) {
      console.error("Error changing language:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace("/");
    } catch (error) {
      Alert.alert("Error", "Failed to log out. Please try again.");
    }
  };

  const handleDeleteAccount = async () => {
    if (!showDeleteConfirmation) {
      setShowDeleteConfirmation(true);
      return;
    }

    if (!deletePassword) {
      Alert.alert("Error", "Please enter your password to confirm deletion");
      return;
    }

    try {
      const user = getCurrentUser();
      if (!user || !user.email) {
        Alert.alert("Error", "User not found");
        return;
      }

      // Reauthenticate before deletion
      const credential = EmailAuthProvider.credential(
        user.email,
        deletePassword
      );
      await reauthenticateWithCredential(user, credential);
      await deleteUser(user);
      router.replace("/");
    } catch (error) {
      Alert.alert("Error", "Failed to delete account. Please check your password and try again.");
      setDeletePassword("");
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      Alert.alert("Error", "Please fill in all password fields");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Error", "New password must be at least 6 characters long");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      Alert.alert("Error", "New passwords do not match");
      return;
    }

    try {
      const user = getCurrentUser();
      if (!user || !user.email) {
        Alert.alert("Error", "User not found");
        return;
      }

      // Reauthenticate user before changing password
      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword
      );
      await reauthenticateWithCredential(user, credential);
      
      // Change password
      await updatePassword(user, newPassword);
      
      Alert.alert("Success", "Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setIsChangingPassword(false);
    } catch (error) {
      Alert.alert("Error", "Failed to change password. Please check your current password and try again.");
    }
  };

  const user = getCurrentUser();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: currentTheme.background,
    },
    scrollView: {
      flex: 1,
      padding: 20,
    },
    section: {
      marginBottom: 30,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 15,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: "bold",
      color: currentTheme.text,
      marginLeft: 10,
    },
    infoBox: {
      backgroundColor: currentTheme.card,
      padding: 15,
      borderRadius: 12,
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    label: {
      fontSize: 14,
      color: currentTheme.placeholder,
      marginBottom: 5,
    },
    value: {
      fontSize: 16,
      color: currentTheme.text,
      fontWeight: "500",
    },
    button: {
      backgroundColor: currentTheme.primary,
      padding: 15,
      borderRadius: 12,
      alignItems: "center",
      marginBottom: 10,
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    buttonText: {
      color: currentTheme.text,
      fontSize: 16,
      fontWeight: "600",
    },
    logoutButton: {
      backgroundColor: "#e74c3c",
    },
    deleteButton: {
      backgroundColor: "#c0392b",
    },
    passwordChangeContainer: {
      backgroundColor: "#fff",
      padding: 15,
      borderRadius: 12,
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    input: {
      backgroundColor: "#f5f5f5",
      padding: 12,
      borderRadius: 8,
      marginBottom: 10,
      fontSize: 16,
      borderWidth: 1,
      borderColor: "#ddd",
    },
    passwordButtons: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 10,
    },
    cancelButton: {
      flex: 1,
      marginRight: 5,
      backgroundColor: "#95a5a6",
    },
    saveButton: {
      flex: 1,
      marginLeft: 5,
      backgroundColor: "#2ecc71",
    },
    deleteConfirmationContainer: {
      backgroundColor: "#fff",
      padding: 15,
      borderRadius: 12,
      marginTop: 10,
    },
    deleteWarning: {
      color: "#e74c3c",
      marginBottom: 15,
      fontSize: 14,
      textAlign: "center",
    },
    deleteButtons: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 10,
    },
    preferencesContainer: {
      backgroundColor: "#fff",
      borderRadius: 12,
      overflow: "hidden",
    },
    preferenceItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: "#f0f0f0",
    },
    preferenceTextContainer: {
      flex: 1,
      marginRight: 10,
    },
    preferenceLabel: {
      fontSize: 16,
      fontWeight: "600",
      color: "#333",
    },
    preferenceDescription: {
      fontSize: 14,
      color: "#666",
      marginTop: 2,
    },
    languageButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#f5f5f5",
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
    },
    languageButtonText: {
      fontSize: 16,
      color: "#333",
      marginRight: 8,
    },
    supportContainer: {
      backgroundColor: "#fff",
      borderRadius: 12,
      overflow: "hidden",
    },
    supportItem: {
      flexDirection: "row",
      alignItems: "center",
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: "#f0f0f0",
    },
    supportText: {
      fontSize: 16,
      color: "#333",
      marginLeft: 12,
    },
    aboutContainer: {
      backgroundColor: "#fff",
      padding: 15,
      borderRadius: 12,
      alignItems: "center",
    },
    aboutText: {
      fontSize: 18,
      fontWeight: "600",
      color: "#333",
    },
    versionText: {
      fontSize: 14,
      color: "#666",
      marginTop: 4,
    },
    menuItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: "#f0f0f0",
    },
    menuItemText: {
      fontSize: 16,
      fontWeight: "600",
      color: "#333",
    },
  });

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="person-circle-outline" size={24} color="#fff" />
            <Text style={styles.sectionTitle}>Account Information</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.label}>Email</Text>
            <Text style={[styles.value, { color: '#000000' }]}>{user?.email}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="settings-outline" size={24} color="#fff" />
            <Text style={styles.sectionTitle}>Preferences</Text>
          </View>
          <View style={styles.preferencesContainer}>
            <View style={styles.preferenceItem}>
              <View style={styles.preferenceTextContainer}>
                <Text style={styles.preferenceLabel}>Notifications</Text>
                <Text style={styles.preferenceDescription}>Receive updates about your visa applications</Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={toggleNotifications}
                trackColor={{ false: "#767577", true: "#81b0ff" }}
                thumbColor={notificationsEnabled ? "#3498db" : "#f4f3f4"}
              />
            </View>

            <View style={styles.preferenceItem}>
              <View style={styles.preferenceTextContainer}>
                <Text style={styles.preferenceLabel}>Dark Mode</Text>
                <Text style={styles.preferenceDescription}>Toggle dark/light theme</Text>
              </View>
              <Switch
                value={isDarkMode}
                onValueChange={toggleDarkMode}
                trackColor={{ false: "#767577", true: "#81b0ff" }}
                thumbColor={isDarkMode ? "#3498db" : "#f4f3f4"}
              />
            </View>

            <View style={styles.preferenceItem}>
              <View style={styles.preferenceTextContainer}>
                <Text style={styles.preferenceLabel}>Language</Text>
                <Text style={styles.preferenceDescription}>Select your preferred language</Text>
              </View>
              <TouchableOpacity
                style={styles.languageButton}
                onPress={() => {
                  Alert.alert(
                    "Select Language",
                    "Choose your preferred language",
                    [
                      { text: "English", onPress: () => handleLanguageChange("English") },
                      { text: "Spanish", onPress: () => handleLanguageChange("Spanish") },
                      { text: "French", onPress: () => handleLanguageChange("French") },
                      { text: "Cancel", style: "cancel" },
                    ]
                  );
                }}
              >
                <Text style={styles.languageButtonText}>{selectedLanguage}</Text>
                <Feather name="chevron-right" size={20} color="#666" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="lock-closed-outline" size={24} color="#fff" />
            <Text style={styles.sectionTitle}>Security</Text>
          </View>
          {!isChangingPassword ? (
            <TouchableOpacity
              style={styles.button}
              onPress={() => setIsChangingPassword(true)}
            >
              <Text style={styles.buttonText}>Change Password</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.passwordChangeContainer}>
              <TextInput
                style={styles.input}
                placeholder="Current Password"
                placeholderTextColor="#666"
                secureTextEntry
                value={currentPassword}
                onChangeText={setCurrentPassword}
              />
              <TextInput
                style={styles.input}
                placeholder="New Password"
                placeholderTextColor="#666"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />
              <TextInput
                style={styles.input}
                placeholder="Confirm New Password"
                placeholderTextColor="#666"
                secureTextEntry
                value={confirmNewPassword}
                onChangeText={setConfirmNewPassword}
              />
              <View style={styles.passwordButtons}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={() => {
                    setIsChangingPassword(false);
                    setCurrentPassword("");
                    setNewPassword("");
                    setConfirmNewPassword("");
                  }}
                >
                  <Text style={styles.buttonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.saveButton]}
                  onPress={handleChangePassword}
                >
                  <Text style={styles.buttonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="help-circle-outline" size={24} color="#fff" />
            <Text style={styles.sectionTitle}>Support & Legal</Text>
          </View>
          <View style={styles.supportContainer}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => router.push("/legal/help-center")}
            >
              <Text style={styles.menuItemText}>Help & Support</Text>
              <AntDesign name="right" size={16} color={currentTheme.text} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => router.push("/legal/privacy-policy")}
            >
              <Text style={styles.menuItemText}>Privacy Policy</Text>
              <AntDesign name="right" size={16} color={currentTheme.text} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => router.push("/legal/terms-of-service")}
            >
              <Text style={styles.menuItemText}>Terms of Service</Text>
              <AntDesign name="right" size={16} color={currentTheme.text} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="information-circle-outline" size={24} color="#fff" />
            <Text style={styles.sectionTitle}>About</Text>
          </View>
          <View style={styles.aboutContainer}>
            <Text style={styles.aboutText}>VisaEase</Text>
            <Text style={styles.versionText}>Version {appVersion}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="log-out-outline" size={24} color="#fff" />
            <Text style={styles.sectionTitle}>Account Actions</Text>
          </View>
          <TouchableOpacity
            style={[styles.button, styles.logoutButton]}
            onPress={handleLogout}
          >
            <Text style={styles.buttonText}>Log Out</Text>
          </TouchableOpacity>
          
          {!showDeleteConfirmation ? (
            <TouchableOpacity
              style={[styles.button, styles.deleteButton]}
              onPress={handleDeleteAccount}
            >
              <Text style={styles.buttonText}>Delete Account</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.deleteConfirmationContainer}>
              <Text style={styles.deleteWarning}>
                This action cannot be undone. Please enter your password to confirm.
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#666"
                secureTextEntry
                value={deletePassword}
                onChangeText={setDeletePassword}
              />
              <View style={styles.deleteButtons}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={() => {
                    setShowDeleteConfirmation(false);
                    setDeletePassword("");
                  }}
                >
                  <Text style={styles.buttonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.deleteButton]}
                  onPress={handleDeleteAccount}
                >
                  <Text style={styles.buttonText}>Confirm Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}