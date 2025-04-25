// app/onboarding.tsx
import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform
} from "react-native";
import { useRouter } from "expo-router";
import CountryFlag from "react-native-country-flag";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService";
import { AntDesign } from "@expo/vector-icons";


interface Country {
  name: string;
  code: string;
}
const countries: Country[] = [
  { name: "Australia", code: "AU" },
  { name: "Brazil", code: "BR" },
  { name: "Canada", code: "CA" },
  { name: "Egypt", code: "EG" },
  { name: "France", code: "FR" },
  { name: "Indonesia", code: "ID" },
  { name: "Netherlands", code: "NL" },
  { name: "Panama", code: "PA" },
  { name: "South Korea", code: "KR" },
  { name: "Sweden", code: "SE" },
  { name: "United Kingdom", code: "GB" },
  { name: "United States", code: "US" },
];

export default function OnboardingPage() {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [isEditing, setIsEditing] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const { setPassportCountry } = useUser();

  // Step 1
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");

  useEffect(() => {
    setName('${firstname} ${lastname}'.trim());
  }, [firstname, lastname])

  // Step 2
  const [currentLocation, setCurrentLocation] = useState("");
  const [passportCountry, setPassportCountry] = useState("");
  const [isCurrentLocationDropdownOpen, setIsCurrentLocationDropdownOpen] =
    useState(false);
  const [isPassportDropdownOpen, setIsPassportDropdownOpen] = useState(false);

  // Step 3
  const [passportNumber, setPassportNumber] = useState("");

  // Dropdown toggles
  const toggleCurrentLocationDropdown = () => {
    setIsCurrentLocationDropdownOpen((v) => !v);
    setIsPassportDropdownOpen(false);
  };
  const togglePassportDropdown = () => {
    setIsPassportDropdownOpen((v) => !v);
    setIsCurrentLocationDropdownOpen(false);
  };

  const selectCurrentLocation = (country: string) => {
    setCurrentLocation(country);
    setIsCurrentLocationDropdownOpen(false);
  };
  const selectPassportCountry = (country: string) => {
    setPassportCountry(country);
    setIsPassportDropdownOpen(false);
  };

  const canProceedToNextStep = () => {
    if (step === 1) return name.trim() !== "" && dob.trim() !== "";
    if (step === 2) return currentLocation !== "" && passportCountry !== "";
    if (step === 3) return passportNumber.trim() !== "";
    return false;
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => s - 1);
      setIsEditing(false);
      setIsCurrentLocationDropdownOpen(false);
      setIsPassportDropdownOpen(false);
    }
  };

  const handleYes = async () => {
    if (!canProceedToNextStep()) {
      Alert.alert("Error", "Please fill out all fields before continuing.");
      return;
    }
    if (isEditing) {
      setIsEditing(false);
    } else {
      if (step < 3) {
        setStep((s) => s + 1);
        setIsEditing(true);
      } else {
        await saveUserData();
      }
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const saveUserData = async () => {
    setIsLoading(true);
    const currentUser = getCurrentUser();
    if (!currentUser) {
      Alert.alert("Error", "You must be logged in to continue");
      setIsLoading(false);
      return;
    }
    try {
      const userDocRef = doc(db, "users", currentUser.uid);
      const userDocSnap = await getDoc(userDocRef);

      const userData = {
        firstname: firstname,
        lastname: lastname, 
        name: (firstname + " " + lastname).trim(),
        dob: dob.trim(),
        currentLocation,
        passportCountry,
        passportNumber: passportNumber.trim(),
        updatedAt: new Date(),
      };

      if (userDocSnap.exists()) {
        await updateDoc(userDocRef, userData);
      } else {
        await setDoc(userDocRef, {
          ...userData,
          createdAt: new Date(),
        });
      }

      router.replace("/(tabs)/explore");
    } catch (error) {
      console.error("🔥 Error saving onboarding data:", error);
      Alert.alert("Error", "Failed to save your information. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          {step > 1 ? (
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <AntDesign name="left" size={24} color="#fff" />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 32 }} />
          )}
          <Text style={styles.headerTitle}>Is this information correct?</Text>
          <View style={{ width: 32 }} />
        </View>

        <Text style={{ color: "#fff", fontSize: 18, marginBottom: 20 }}>
          Step: {step}
        </Text>

        <View style={styles.main}>
          {step === 1 && (
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              keyboardShouldPersistTaps="handled"
            >
              <View>
                <Text style={styles.label}>First Name:</Text>
                <TextInput
                  style={[styles.input, !isEditing && styles.disabledInput]}
                  editable={isEditing}
                  placeholder="Enter your first name"
                  placeholderTextColor="#aaa"
                  value={firstname}
                  onChangeText={setFirstname}
                  returnKeyType="done"
                  autoCapitalize="words"
                  testID="nameInput"
                />
                <Text style={styles.label}>Last Name:</Text>
                <TextInput
                  style={[styles.input, !isEditing && styles.disabledInput]}
                  editable={isEditing}
                  placeholder="Enter your last name"
                  placeholderTextColor="#aaa"
                  value={lastname}
                  onChangeText={setLastname}
                  returnKeyType="done"
                  autoCapitalize="words"
                  testID="nameInput"
                />
                <Text style={styles.label}>Date of Birth:</Text>
                <TextInput
                  style={[styles.input, !isEditing && styles.disabledInput]}
                  editable={isEditing}
                  placeholder="YYYYMMDD"
                  placeholderTextColor="#aaa"
                  value={dob}
                  onChangeText={setDob}
                  returnKeyType="done"
                  keyboardType="numeric"
                  testID="dobInput"
                />
              </View>
            </ScrollView>
          )}

          {step === 2 && (
            <View>
              <Text style={styles.label}>Current Location:</Text>
              <TouchableOpacity
                style={[styles.dropdownButton, !isEditing && styles.disabledDropdown]}
                onPress={isEditing ? toggleCurrentLocationDropdown : undefined}
                activeOpacity={isEditing ? 0.7 : 1}
                testID="currentLocationDropdown"
              >
                <View style={styles.dropdownButtonContent}>
                  <Text style={styles.dropdownButtonText}>
                    {currentLocation || "Select Country"}
                  </Text>
                  <AntDesign
                    name={isCurrentLocationDropdownOpen ? "up" : "down"}
                    size={16}
                    color="#333"
                  />
                </View>
              </TouchableOpacity>
              {isCurrentLocationDropdownOpen && (
                <View style={[styles.dropdownList, { top: 123 }]}>
                  <ScrollView style={styles.scrollView}>
                    {countries.map((country, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.dropdownItem}
                        onPress={() => selectCurrentLocation(country.name)}
                      >
                        <Text style={styles.dropdownItemText}>
                          <CountryFlag isoCode={country.code} size={13} />
                          {" " + country.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              <Text style={[styles.label, { marginTop: 20 }]}>
                Passport's Country of Origin:
              </Text>
              <TouchableOpacity
                style={[styles.dropdownButton, !isEditing && styles.disabledDropdown]}
                onPress={isEditing ? togglePassportDropdown : undefined}
                activeOpacity={isEditing ? 0.7 : 1}
                testID="passportCountryDropdown"
              >
                <View style={styles.dropdownButtonContent}>
                  <Text style={styles.dropdownButtonText}>
                    {passportCountry || "Select Country"}
                  </Text>
                  <AntDesign
                    name={isPassportDropdownOpen ? "up" : "down"}
                    size={16}
                    color="#333"
                  />
                </View>
              </TouchableOpacity>
              {isPassportDropdownOpen && (
                <View style={[styles.dropdownList, { top: 255 }]}>
                  <ScrollView style={styles.scrollView}>
                    {countries.map((country, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.dropdownItem}
                        onPress={() => selectPassportCountry(country.name)}
                      >
                        <Text style={styles.dropdownItemText}>
                          <CountryFlag isoCode={country.code} size={13} />
                          {" " + country.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>
          )}

          {step === 3 && (
            <View>
              <Text style={styles.label}>Passport Number:</Text>
              <TextInput
                style={[styles.input, !isEditing && styles.disabledInput]}
                editable={isEditing}
                placeholder="Enter your passport number"
                placeholderTextColor="#aaa"
                value={passportNumber}
                onChangeText={setPassportNumber}
                returnKeyType="done"
                autoCapitalize="characters"
                testID="passportNumberInput"
              />
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.button,
              !canProceedToNextStep() && styles.disabledButton,
              isLoading && styles.loadingButton,
            ]}
            disabled={!canProceedToNextStep() || isLoading}
            onPress={handleYes}
            testID="yesButton"
          >
            <Text style={styles.buttonText}>
              {isLoading
                ? "Saving..."
                : isEditing
                ? "Done Editing"
                : step === 3
                ? "Confirm & Finish"
                : "Yes"}
            </Text>
          </TouchableOpacity>

          {!isEditing && (
            <TouchableOpacity
              style={[styles.button, styles.editButton]}
              onPress={handleEdit}
              disabled={isLoading}
              testID="editButton"
            >
              <Text style={[styles.buttonText, styles.editButtonText]}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    padding: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  backButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    flex: 1,
    color: "#fff",
  },
  main: {
    flex: 1,
  },
  label: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    color: "#fff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#d3d3d3",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 25,
    color: "#fff",
  },
  disabledInput: {
    backgroundColor: "#F5F5F5",
    color: "#888",
  },
  dropdownButton: {
    backgroundColor: "#F0F0F0",
    width: "100%",
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    marginBottom: 10,
  },
  disabledDropdown: {
    backgroundColor: "#EDEDED",
  },
  dropdownButtonText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownButtonContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownList: {
    position: "absolute",
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    maxHeight: 200,
    zIndex: 1000,
  },
  scrollView: {
    maxHeight: 200,
  },
  dropdownItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  dropdownItemText: {
    fontSize: 17,
    color: "#333",
    flexDirection: "row",
    alignItems: "center",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 8,
    minWidth: 120,
  },
  editButton: {
    backgroundColor: "#00a86b",
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 16,
    color: "#000000",
    fontWeight: "bold",
    textAlign: "center",
  },
  editButtonText: {
    color: "#000",
  },
  disabledButton: {
    backgroundColor: "#808080",
  },
  loadingButton: {
    backgroundColor: "#A0A0A0",
  },
});