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
import { useAppTheme } from "./hooks/useAppTheme";

interface Country {
  name: string;
  code: string;
}
type MRZScannerResult = string | null;

export default function OnboardingPage() {
  const router = useRouter();
  const { colors } = useAppTheme();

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
  const [scannerKey, setScannerKey] = useState(0); // Add a key state for forcing remount

  // Step 1
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [name, setName] = useState("");
  const [dob, setDob] = useState<Date | null>(null);
  const [mode, setMode] = useState<"date" | "time" | "datetime">("date");
  const [show, setShow] = useState(false);
  const [skippedMRZ, setSkippedMRZ] = useState(
    Platform.OS === "ios" ? false : true
  );

  const [tempDate, setTempDate] = useState<Date | null>(null);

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
    if (Platform.OS === "ios") {
      if (selectedDate) {
        setTempDate(selectedDate);
      }
    } else {
      setShow(false);
      if (selectedDate) {
        setDob(selectedDate);
      }
    }
  };

  const handleDateConfirm = () => {
    if (tempDate) {
      setDob(tempDate);
    }
    setShow(false);
  };

  const canProceedToNextStep = () => {
    if (step === 1)
      return firstname.trim() !== "" && lastname.trim() !== "" && dob !== null;
    if (step === 2) return passportCountry !== "";
    if (step === 3) return true;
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
      setSkippedMRZ(false);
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
    handleYes();

    if (step === 0) {
      setSkippedMRZ(true);
    }
  };

  const setTitle = (step: number) => {
    if (step === 0) {
      return "Scan your passport or ID";
    } else {
      if (skippedMRZ) {
        return "Enter your information";
      } else {
        return "Is this information correct?";
      }
    }
  };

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
      return "Yes";
    }
  };

  function parseRawDateString(rawDate: string): Date {
    const [yearStr, monthStr, dayStr] = rawDate.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr); // 1-based
    const day = Number(dayStr);

    // Create a local Date (month is zero-based)
    return new Date(year, month - 1, day);
  }

  function manualFormatDate(date: Date): string {
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const year = date.getFullYear();
    const month = date.getMonth(); // 0-based
    const day = date.getDate();

    return `${monthNames[month]} ${day}, ${year}`;
  }

  useEffect(() => {
    if (parsedData) {
      console.log("Parsed MRZ Data:", parsedData);
      // When parsedData updates, transfer it to the corresponding states

      // Step 1: Set the name and date of birth from the MRZ data
      setFirstname(parsedData.first_name);
      setLastname(parsedData.last_name);

      const mrzDate = parseRawDateString(parsedData.date_of_birth); // month is 0-based

      setDob(mrzDate);
      setTempDate(mrzDate); // Also set the tempDate for consistency

      // Step 2: Set passport info
      if (parsedData.type === "TD3") {
        const countryName = getCountryNameFromISO(parsedData.issuing_country);
        if (countryName) {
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

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      width: "100%",
      backgroundColor: colors.background,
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
      color: colors.text,
    },
    main: {
      flex: 1,
      padding: 15,
    },
    label: {
      fontSize: 18,
      fontWeight: "600",
      marginBottom: 10,
      color: colors.text,
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 15,
      fontSize: 16,
      marginBottom: 15,
      color: colors.text,
    },
    disabledInput: {
      backgroundColor: colors.inputBackground,
    },
    dropdownButton: {
      backgroundColor: colors.inputBackground,
      width: "100%",
      paddingVertical: 12,
      paddingHorizontal: 15,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 10,
    },
    disabledDropdown: {
      backgroundColor: colors.inputBackground,
    },
    dropdownButtonText: {
      fontSize: 16,
      color: colors.text,
    },
    dropdownButtonContent: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    dropdownList: {
      position: "relative",
      width: "100%",
      backgroundColor: colors.card,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      maxHeight: 250,
      zIndex: 1000,
    },
    scrollView: {
      maxHeight: 250,
    },
    dropdownItem: {
      padding: 12,
      borderBottomWidth: 1,
      borderBottomColor: "#E5E5E5",
    },
    dropdownItemText: {
      fontSize: 16,
      color: "#000000",
      flexDirection: "row",
      alignItems: "center",
    },
    footer: {
      flexDirection: "row",
      justifyContent: "center",
      marginBottom: 15,
    },
    button: {
      backgroundColor: colors.primary,
      paddingVertical: 15,
      paddingHorizontal: 30,
      borderRadius: 5,
      shadowColor: colors.shadow,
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
      color: "#FFFFFF",
      fontWeight: "bold",
      textAlign: "center",
    },
    disabledButton: {
      backgroundColor: colors.disabled,
    },
    loadingButton: {
      backgroundColor: colors.disabled,
    },
    skipButton: {
      zIndex: 10,
    },
    skipText: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: "600",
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
      color: colors.text,
      textAlign: "center",
      marginBottom: 20,
    },
    locationButton: {
      backgroundColor: colors.primary,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderRadius: 8,
    },
    locationButtonText: {
      color: "#FFFFFF",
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
      backgroundColor: colors.card,
      padding: 10,
      borderRadius: 8,
      marginTop: 10,
    },
    addressLabel: {
      fontWeight: "bold",
      fontSize: 14,
      marginBottom: 4,
      color: "#000000",
    },
    addressText: {
      fontSize: 16,
      color: "#000000",
    },
    refreshLocationButton: {
      position: "absolute",
      top: 10,
      right: 10,
      backgroundColor: colors.primary,
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: "center",
      alignItems: "center",
    },
    dragInfoText: {
      color: colors.text,
      textAlign: "center",
      marginTop: 10,
      fontStyle: "italic",
    },
    datepicker: {
      borderRadius: 8,
      marginTop: 10,
      flexDirection: "column",
      justifyContent: "center",
      backgroundColor: colors.card,
      padding: 10,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    datePickerButtons: {
      flexDirection: "row",
      justifyContent: "flex-end",
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      marginTop: 10,
    },
    datePickerButton: {
      paddingHorizontal: 20,
      paddingVertical: 8,
      marginLeft: 10,
      borderRadius: 5,
    },
    datePickerButtonPrimary: {
      backgroundColor: colors.primary,
    },
    datePickerButtonText: {
      fontSize: 16,
      color: colors.textSecondary,
    },
    datePickerButtonTextPrimary: {
      color: colors.textInverted,
      fontWeight: "600",
    },
    safeContainer: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 15,
    },
  });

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
                <AntDesign name="left" size={24} color={colors.text} />
              </TouchableOpacity>
            ) : (
              <View style={{ width: rightWidth }} />
            )}

            <Text style={styles.headerTitle}>{setTitle(step)}</Text>
            {step === 0 || step === 3 ? (
              <TouchableOpacity
                onPress={handleSkip}
                style={styles.skipButton}
                onLayout={(event) => {
                  const { width } = event.nativeEvent.layout;
                  setRightWidth(width);
                }}
              >
                <Text style={styles.skipText}>{"Skip"}</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ width: rightWidth }} />
            )}
          </View>

          {/* <Text style={{ color: "#fff", fontSize: 18, marginBottom: 20 }}>
            Step: {step}
          </Text> */}

          {step === 0 ? (
            <>
              {scanning ? (
                <MRZScanner
                  key={scannerKey} // Add key prop to force remount
                  onScanned={(parsedMRZ: MRZData) => {
                    console.log(parsedMRZ);
                    setParsedData(parsedMRZ);
                    setMRZSuccessModalVisible(true);
                    setTimeout(() => {
                      setMRZSuccessModalVisible(false);
                      setStep(1); // Move to the next step after scanning
                      setScanning(true);
                    }, 2000);
                  }}
                  onClosed={() => setScanning(false)}
                  setScanning={setScanning}
                  onError={(error: string) => {
                    setMRZErrorModalVisible(true);
                  }}
                />
              ) : null}
              <MRZErrorModal
                visible={MRZErrorModalVisible}
                onRetry={() => {
                  setMRZErrorModalVisible(false);
                  setScanning(false);
                  setTimeout(() => {
                    setScanning(true);
                  }, 500);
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
                        style={[styles.button]}
                        onPress={showDatepicker}
                      >
                        <Text style={{ color: colors.textInverted }}>
                          {dob ? manualFormatDate(dob) : "Select a date"}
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
                            value={
                              (parsedData?.date_of_birth ? new Date(parsedData.date_of_birth) : null) ??
                              tempDate ??
                              new Date()
                            }
                            mode={mode}
                            display={
                              Platform.OS === "ios" ? "spinner" : "default"
                            }
                            onChange={onDateChange}
                            textColor="#000000"
                            style={{ backgroundColor: "#FFFFFF" }}
                            maximumDate={new Date()}
                            minimumDate={new Date(1900, 0, 1)}
                          />
                          {Platform.OS === "ios" && (
                            <View style={styles.datePickerButtons}>
                              <TouchableOpacity
                                style={styles.datePickerButton}
                                onPress={() => setShow(false)}
                              >
                                <Text style={styles.datePickerButtonText}>
                                  Cancel
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={[
                                  styles.datePickerButton,
                                  styles.datePickerButtonPrimary,
                                ]}
                                onPress={handleDateConfirm}
                              >
                                <Text
                                  style={[
                                    styles.datePickerButtonText,
                                    styles.datePickerButtonTextPrimary,
                                  ]}
                                >
                                  Done
                                </Text>
                              </TouchableOpacity>
                            </View>
                          )}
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
                          color={colors.text}
                        />
                      </View>
                    </TouchableOpacity>
                    {isPassportDropdownOpen && (
                      <View style={styles.dropdownList}>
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
                                  style={{ marginRight: 10 }}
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
                                color={colors.text}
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
                              color={colors.text}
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
                  <Text style={styles.buttonText}>{setConfirmText(step)}</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
