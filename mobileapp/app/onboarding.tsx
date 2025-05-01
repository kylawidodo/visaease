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
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker"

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
  const [isLoading, setIsLoading] = useState(false);

  // Step 1
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [name, setName] = useState("");
  const [dob, setDob] = useState<Date | null>(null);
  const [mode, setMode] = useState<'date' | 'time' | 'datetime'>('date');
  const [show, setShow] = useState(false);

  useEffect(() => {
    setName(`${firstname} ${lastname}`.trim());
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

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShow(false);
    if (selectedDate) {
      setDob(selectedDate);
    }
  }

  const showMode = (currentMode: 'date' | 'time' | 'datetime') => {
    setShow(true)
    setMode(currentMode)
  };

  const showDatepicker = () => {
    showMode('date');
  };

  const canProceedToNextStep = () => {
    if (step === 1) return firstname.trim() !== "" && lastname.trim() !== "" && dob !== null;
    if (step === 2) return currentLocation !== "" && passportCountry !== "";
    if (step === 3) return passportNumber.trim() !== "";
    return false;
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => s - 1);
      setIsCurrentLocationDropdownOpen(false);
      setIsPassportDropdownOpen(false);
    }
  };

  const handleYes = async () => {

      if (step < 3) {
        setStep((s) => s + 1);
      } else {
        await saveUserData();
      }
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
        dob,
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

          <TouchableOpacity onPress={handleYes} style={styles.skipButton}>
            <Text style={styles.skipText}>{step < 3 ? "Skip" : "Finish"}</Text>
          </TouchableOpacity>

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
                  style={[styles.input, styles.disabledInput]}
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
                  style={[styles.input, styles.disabledInput]}
                  placeholder="Enter your last name"
                  placeholderTextColor="#aaa"
                  value={lastname}
                  onChangeText={setLastname}
                  returnKeyType="done"
                  autoCapitalize="words"
                  testID="nameInput"
                />
                <Text style={styles.label}>Date of Birth:</Text>

                <TouchableOpacity  style={styles.button} onPress={showDatepicker} >
                  <Text>
                    {dob 
                      ? dob.toLocaleDateString(undefined, {
                          year: "numeric", 
                          month: "long", 
                          day: "numeric",
                      }) : "Select a date"}
                  </Text>
                </TouchableOpacity>
                {show && (
                  <DateTimePicker
                    testID="dateTimePicker"
                    value={dob ?? new Date()}
                    mode={mode}
                    onChange={onDateChange}
                    />
                )}

              </View>
            </ScrollView>
          )}

          {step === 2 && (
            <View>
              <Text style={styles.label}>Current Location:</Text>
              <TouchableOpacity
                style={[styles.dropdownButton, styles.disabledDropdown]}
                onPress={toggleCurrentLocationDropdown}
                activeOpacity={1}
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
                style={[styles.dropdownButton, styles.disabledDropdown]}
                onPress={togglePassportDropdown}
                activeOpacity={1}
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
                style={[styles.input, styles.disabledInput]}
                editable={true}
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
                : step === 3
                ? "Confirm & Finish"
                : "Yes"}
            </Text>
          </TouchableOpacity>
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
    left: -20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    flex: 1,
    color: "#fff",
    top: 10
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
    color: "#000",
  },
  disabledInput: {
    backgroundColor: "#F5F5F5",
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
  skipButton: {
    position: "absolute", 
    top: 10,
    right: -20, 
    flexDirection: "row", 
    alignItems: "center", 
    paddingHorizontal: 10, 
    paddingVertical: 5, 
    zIndex: 10,
  },
  skipText: {
    color:"#007AFF",
    fontSize: 16,
    marginRight: 5, 
    fontWeight: "600",
  }
});