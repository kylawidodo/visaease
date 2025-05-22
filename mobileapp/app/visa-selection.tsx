import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { AntDesign } from "@expo/vector-icons";

import { visaData } from "@/data/visaData";
import { visaChecklists } from "@/data/visaChecklists";
import destinationCountries from "@/data/countries";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/services/firebaseConfig";
import { getCurrentUser } from "@/services/authService";

export default function VisaSelectionScreen() {
  const { country: countryParam } = useLocalSearchParams();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const country = Array.isArray(countryParam) ? countryParam[0] : countryParam;
  const router = useRouter();

  const [passportCountry, setPassportCountry] = useState<string>("");
  const [visaRequirement, setVisaRequirement] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Get visa options for the selected country, or set an empty array if not found
  const visas = visaData[country as string] || [];

  const [selectedVisa, setSelectedVisa] = useState<string>(
    visas.length > 0 ? "" : "No Visa Data Available"
  );

  useEffect(() => {
    const fetchUserData = async () => {
      const user = getCurrentUser();
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const userDocRef = doc(db, "users", user.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          setPassportCountry(userData.passportCountry);

          // Get visa requirement for the user's passport country
          const countryData = destinationCountries.find(
            (c) => c.name === country
          );
          if (countryData) {
            const requirement =
              countryData.visaRequirements[userData.passportCountry];
            setVisaRequirement(requirement);
          }
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [country]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Loading visa information...</Text>
      </View>
    );
  }

  // If visa is free for the user's passport country
  if (visaRequirement?.visaType === "Visa-Free") {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Visa-Free Entry to {country}</Text>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Good News!</Text>
          <Text style={styles.descriptionText}>
            As a holder of a {passportCountry} passport, you are eligible for
            visa-free entry to {country}.
          </Text>
          {visaRequirement.stayDuration && (
            <Text style={styles.descriptionText}>
              You can stay for up to {visaRequirement.stayDuration} days.
            </Text>
          )}
          <Text style={styles.descriptionText}>
            No additional visa application is required. You're all set to
            travel!
          </Text>
        </View>
      </View>
    );
  }

  // If visa on arrival
  if (visaRequirement?.visaType === "Visa on Arrival") {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Visa on Arrival for {country}</Text>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Visa on Arrival Available</Text>
          <Text style={styles.descriptionText}>
            As a holder of a {passportCountry} passport, you can obtain a visa
            upon arrival in {country}.
          </Text>
          {visaRequirement.stayDuration && (
            <Text style={styles.descriptionText}>
              You can stay for up to {visaRequirement.stayDuration} days.
            </Text>
          )}
          <Text style={styles.descriptionText}>
            Make sure to have all necessary documents ready for immigration.
          </Text>
        </View>
      </View>
    );
  }

  // If e-visa
  if (visaRequirement?.visaType === "eVisa") {
    const hasChecklist = visaChecklists[country]?.["E-Visa"]?.length > 0;
    
    return (
      <View style={styles.container}>
        <Text style={styles.title}>E-Visa for {country}</Text>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>E-Visa Available</Text>
          <Text style={styles.descriptionText}>
            As a holder of a {passportCountry} passport, you can apply for an
            e-visa to enter {country}.
          </Text>
          {visaRequirement.stayDuration && (
            <Text style={styles.descriptionText}>
              You can stay for up to {visaRequirement.stayDuration} days.
            </Text>
          )}
          <Text style={styles.descriptionText}>
            You can apply for your e-visa online before your trip.
          </Text>
        </View>
        {hasChecklist && (
          <TouchableOpacity 
            style={styles.applicationButton}
            onPress={() => router.push({ pathname: "/checklist-preview", params: { country, visaType: "E-Visa" } })}
          >
            <Text style={styles.applicationButtonText}>Next</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // If visa is required, show the visa selection options
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Visas for {country}</Text>

      {visas.length > 0 ? (
        <>
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <View style={styles.dropdownButtonContent}>
              <Text style={styles.dropdownButtonText}>
                {selectedVisa || "Tap to select your Visa type"}
              </Text>
              <AntDesign
                name={isDropdownOpen ? "up" : "down"}
                size={16}
                color="#333"
              />
            </View>
          </TouchableOpacity>

          {isDropdownOpen && (
            <View style={styles.dropdownList}>
              <ScrollView nestedScrollEnabled={true} style={styles.scrollView}>
                {visas.map((visa, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setSelectedVisa(visa.name);
                      setIsDropdownOpen(!isDropdownOpen);
                    }}
                  >
                    <Text>{visa.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          <View style={styles.descriptionBox}>
            <Text style={styles.descriptionText}>
              {visas.find(v => v.name === selectedVisa)?.description || "Information about your selected Visa type will appear here"}
            </Text>
          </View>

          <TouchableOpacity 
            disabled={visas.find(v => v.name === selectedVisa) ? false : true}
            style={[visas.find(v => v.name === selectedVisa) ? styles.applicationButton : styles.applicationButtonGrey]} 
            onPress={visas.find(v => v.name === selectedVisa) ? () => router.push({ pathname: "/checklist-preview", params: { country, visaType: selectedVisa } }) : undefined}

          >
            <Text style={styles.applicationButtonText}>Next</Text>
          </TouchableOpacity>
            
        </>
      ) : (
        <Text style={styles.noDataText}>
          No visa information available for this country.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#ffd33d",
    textAlign: "center",
    marginBottom: 20,
  },
  section: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  descriptionText: {
    fontSize: 16,
    color: "#333",
    marginBottom: 10,
    lineHeight: 24,
  },
  dropdownButton: {
    backgroundColor: "#F0F0F0",
    width: "100%",
    padding: 10,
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
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    maxHeight: 100,
    zIndex: 1000,
    elevation: 5,
    marginBottom: 10,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  dropdownItemText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownButtonContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  descriptionBox: {
    backgroundColor: "#F0F0F0",
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  applicationButton: {
    backgroundColor: "#3498db",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  applicationButtonGrey: {
    backgroundColor: "#808080",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  applicationButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  scrollView: {
    maxHeight: 100,
  },
  noDataText: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
  },
});
