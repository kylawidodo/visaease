// mobileapp/app/onboarding.tsx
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
  Platform,
  ActivityIndicator,
  Dimensions,
  Button,
} from "react-native";
import { useRouter } from "expo-router";
import CountryFlag from "react-native-country-flag";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService";
import { AntDesign, MaterialIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import MapView, { Marker } from "react-native-maps";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import { allCountries, getCountryNameFromISO } from "../data/allCountries";
import MRZScanner, {
  MRZErrorModal,
  MRZSuccessModal,
} from "../components/MRZScanner";
import { MRZData, parseMRZ } from "@/components/MRZParser";

interface Country {
  name: string;
  code: string;
}
type MRZScannerResult = string | null;

export default function OnboardingPage() {
  const router = useRouter();

  const [step, setStep] = useState(Platform.OS === "ios" ? 0 : 1);
  const [firstStep, setFirstStep] = useState(Platform.OS === "ios" ? 0 : 1);

  const [isLoading, setIsLoading] = useState(false);

  // header width calculation
  const [rightWidth, setRightWidth] = useState(0);

  // Step 0
  const [scanning, setScanning] = useState<boolean>(true); // Type state as boolean
  const [parsedData, setParsedData] = useState<MRZData | null>(null); // Type state as MRZData or null
  const [MRZErrorModalVisible, setMRZErrorModalVisible] = useState(false);
  const [MRZSuccessModalVisible, setMRZSuccessModalVisible] = useState(false);
  const [scannerKey, setScannerKey] = useState(Date.now());

  const startScanning = () => {
    setScannerKey(Date.now()); // 👈 generate a fresh key
    setScanning(true);
  };

  // Function to handle the results of the scan
  // const showResults = (result: MRZScannerResult) => {
  //   console.log("result");
  //   console.log(result);
  //   if (result) {
  //     Alert.alert("MRZ Scanner", result); // Display the scanned result in an alert
  //     setScanning(false); // Stop scanning after result
  //   }
  // };

  // Step 1
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [name, setName] = useState("");
  const [dob, setDob] = useState<Date | null>(null);
  const [mode, setMode] = useState<"date" | "time" | "datetime">("date");
  const [show, setShow] = useState(false);
  const [skippedMRZ, setSkippedMRZ] = useState(Platform.OS === "ios" ? false : true)

  useEffect(() => {
    setName(`${firstname} ${lastname}`.trim());
  }, [firstname, lastname]);

  // Step 2
  const [passportCountry, setPassportCountry] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [isPassportDropdownOpen, setIsPassportDropdownOpen] = useState(false);

  // Step 3
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    country?: string;
    city?: string;
  } | null>(null);
  const [locationPermission, setLocationPermission] = useState<string | null>(
    null
  );
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [geocodedAddress, setGeocodedAddress] = useState<string | null>(null);

  // Dropdown toggle
  const togglePassportDropdown = () => {
    setIsPassportDropdownOpen((v) => !v);
  };

  const selectPassportCountry = (country: string) => {
    setPassportCountry(country);
    setIsPassportDropdownOpen(false);
  };

  // Location functions
  const requestLocationPermission = async () => {
    setIsLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status);

      if (status === "granted") {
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
      const addresses = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      if (addresses && addresses.length > 0) {
        const address = addresses[0];
        setGeocodedAddress(
          `${address.city || ""}, ${address.region || ""}, ${
            address.country || ""
          }`
        );

        // Update location with country and city
        setLocation((prevLocation) => ({
          ...prevLocation!,
          country: address.country || undefined,
          city: address.city || undefined,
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
      const addresses = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      if (addresses && addresses.length > 0) {
        const address = addresses[0];
        setGeocodedAddress(
          `${address.city || ""}, ${address.region || ""}, ${
            address.country || ""
          }`
        );

        // Update location with country and city
        setLocation((prevLocation) => ({
          ...prevLocation!,
          country: address.country || undefined,
          city: address.city || undefined,
        }));
      }
    } catch (error) {
      console.error("Error reverse geocoding:", error);
    }
  };

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShow(false);
    if (selectedDate) {
      setDob(selectedDate);
    }
  };

  const canProceedToNextStep = () => {
    if (step === 1)
      return firstname.trim() !== "" && lastname.trim() !== "" && dob !== null;
    if (step === 2)
      return passportCountry !== "" && passportNumber.trim() !== "";
    if (step === 3) return location !== null;
    return false;
  };

  const showMode = (currentMode: "date" | "time" | "datetime") => {
    setShow(true);
    setMode(currentMode);
  };

  const showDatepicker = () => {
    showMode("date");
  };

  const handleBack = () => {

    if (step > firstStep) {
      setStep((s) => s - 1);
      setIsPassportDropdownOpen(false);
    }
    if (step === 1 && firstStep === 0) {
      setSkippedMRZ(false)
    }
  };

  const handleYes = async () => {
    if (step < 3) {
      setStep((s) => s + 1);
    } else {
      await saveUserData();
    }
  };

  const handleSkip = async () => {
    handleYes()

    if (step === 0) {
      setSkippedMRZ(true)
    }
  }

  const setTitle = (step: number) => {
    if (step === 0) {
      return "Scan your passport or ID";
    }
    else {
      if (skippedMRZ) {
        return "Enter your information"
      }
      else {
        return "Is this information correct?"
      }
    }
  }

  const setConfirmText = (step: number) => {
    if (isLoading) {
      return "Saving...";
    }
    if (step === 3) {
      return "Confirm & Finish";
    }
    if (skippedMRZ) {
      return "Continue";
    } else {
      return "Yes"
    }
  }

  useEffect(() => {
    if (parsedData) {
      console.log("Parsed MRZ Data:", parsedData);
      // When parsedData updates, transfer it to the corresponding states

      // Step 1: Set the name and date of birth from the MRZ data
      setFirstname(parsedData.first_name);
      setLastname(parsedData.last_name);
      setDob(new Date(parsedData.date_of_birth));

      // Step 2: Set passport info
      if (parsedData.type === "TD3") {
        const countryName = getCountryNameFromISO(parsedData.issuing_country);
        console.log("Country Name from ISO:", countryName);
        if (countryName) {
          console.log("Country Name:", countryName);
          setPassportCountry(countryName);
        } else {
          setPassportCountry(parsedData.issuing_country);
        }
        setPassportNumber(parsedData.passport_number);
      }
    }
  }, [parsedData]);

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
        dob: dob ? dob.toISOString().trim() : null,
        passportCountry,
        passportNumber: passportNumber.trim(),
        location: location
          ? {
              latitude: location.latitude,
              longitude: location.longitude,
              country: location.country || null,
              city: location.city || null,
              formattedAddress:
                geocodedAddress ||
                `${location.city || ""}, ${location.country || ""}`,
            }
          : null,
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
      Alert.alert(
        "Error",
        "Failed to save your information. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            {step > firstStep ? (
              <TouchableOpacity
                onPress={handleBack}
                style={{ width: rightWidth }}
              >
                <AntDesign name="left" size={24} color="#fff" />
              </TouchableOpacity>
            ) : (
              <View style={{ width: rightWidth }} />
            )}

            <Text style={styles.headerTitle}>
              {setTitle(step)}
            </Text>
            <TouchableOpacity
              onPress={handleSkip}
              style={styles.skipButton}
              onLayout={(event) => {
                const { width } = event.nativeEvent.layout;
                setRightWidth(width);
              }}
            >
              <Text style={styles.skipText}>
                {step < 3 ? "Skip" : "Finish"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* <Text style={{ color: "#fff", fontSize: 18, marginBottom: 20 }}>
            Step: {step}
          </Text> */}

          {step === 0 ? (
            <>
              {scanning ? (
                <MRZScanner
                  key={scannerKey} // Use the key to force re-render
                  onScanned={(parsedMRZ: MRZData) => {
                    console.log(parsedMRZ);
                    setParsedData(parsedMRZ);
                    setMRZSuccessModalVisible(true);
                    setTimeout(() => {
                      setMRZSuccessModalVisible(false);
                      setStep(1); // Move to the next step after scanning
                      setScanning(true);
                    }, 2000);
                  }} // Type the scanned result
                  onClosed={() => setScanning(false)} // Close the scanner and stop scanning
                  setScanning={setScanning} // Set scanning state
                  onError={(error: string) => {
                    setScanning(false);
                    setMRZErrorModalVisible(true);
                  }} // Handle any errors
                />
              ) : null}
              <MRZErrorModal
                visible={MRZErrorModalVisible}
                onRetry={() => {
                  setMRZErrorModalVisible(false);
                  setTimeout(() => {
                    startScanning(); // Restart scanning after a short delay
                  }, 100);
                }}
                onSkip={() => {
                  setMRZErrorModalVisible(false);
                  setStep(1);
                  setScanning(true);
                }}
                onClose={() => setMRZErrorModalVisible(false)}
              />
              <MRZSuccessModal visible={MRZSuccessModalVisible} />
            </>
          ) : null}

          {step > 0 ? (
            <>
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
                      <TouchableOpacity
                        style={styles.button}
                        onPress={showDatepicker}
                      >
                        <Text>
                          {dob
                            ? dob.toLocaleDateString(undefined, {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })
                            : "Select a date"}
                        </Text>
                      </TouchableOpacity>
                      {show ? (
                        <View
                          style={
                            Platform.OS === "ios" ? styles.datepicker : null
                          }
                        >
                          <DateTimePicker
                            testID="dateTimePicker"
                            value={dob ?? new Date()}
                            mode={mode}
                            display={
                              Platform.OS === "ios" ? "inline" : "default"
                            } // Optional: cleaner look
                            onChange={onDateChange}
                          />
                        </View>
                      ) : null}
                    </View>
                  </ScrollView>
                )}

                {step === 2 && (
                  <View>
                    <Text style={styles.label}>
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
                      <View style={[styles.dropdownList, { top: 123 }]}>
                        <ScrollView style={styles.scrollView}>
                          {allCountries.map((country, index) => (
                            <TouchableOpacity
                              key={index}
                              style={styles.dropdownItem}
                              onPress={() =>
                                selectPassportCountry(country.name)
                              }
                            >
                              <Text style={styles.dropdownItemText}>
                                <CountryFlag
                                  isoCode={country.isoCode2}
                                  size={13}
                                />
                                {" " + country.name}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      </View>
                    )}

                    <Text style={[styles.label, { marginTop: 20 }]}>
                      Passport Number:
                    </Text>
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

                {step === 3 && (
                  <View style={styles.locationContainer}>
                    <Text style={styles.label}>Current Location</Text>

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
                              <MaterialIcons
                                name="my-location"
                                size={22}
                                color="#fff"
                              />
                              <Text style={styles.locationButtonText}>
                                Get My Location
                              </Text>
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
                            <Text style={styles.addressLabel}>
                              Detected Location:
                            </Text>
                            <Text style={styles.addressText}>
                              {geocodedAddress}
                            </Text>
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
                            <MaterialIcons
                              name="refresh"
                              size={24}
                              color="#fff"
                            />
                          )}
                        </TouchableOpacity>

                        <Text style={styles.dragInfoText}>
                          Drag the marker to adjust your location if needed
                        </Text>
                      </View>
                    )}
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
                    {setConfirmText(step)}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    backgroundColor: "#25292e",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    width: "100%",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#fff",
  },
  main: {
    flex: 1,
    padding: 15,
  },
  label: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    color: "#fff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#d3d3d3",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 15,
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
    marginBottom: 15,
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
    minWidth: 120,
  },
  buttonText: {
    fontSize: 16,
    color: "#000000",
    fontWeight: "bold",
    textAlign: "center",
  },
  disabledButton: {
    backgroundColor: "#808080",
  },
  loadingButton: {
    backgroundColor: "#A0A0A0",
  },
  skipButton: {
    zIndex: 10,
  },
  skipText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
  },
  // Location specific styles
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
  },
  map: {
    width: "100%",
    height: "75%",
    borderRadius: 8,
    marginBottom: 10,
  },
  addressBox: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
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
    right: 10,
    backgroundColor: "rgba(0, 122, 255, 0.8)",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  dragInfoText: {
    color: "#fff",
    textAlign: "center",
    marginTop: 10,
    fontStyle: "italic",
  },
  datepicker: {
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 10,
    flexDirection: "column",
    justifyContent: "center",
  },
  safeContainer: {
    flex: 1,
    backgroundColor: "#25292e",
    padding: 15,
  },
});
