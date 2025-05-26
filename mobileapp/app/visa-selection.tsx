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
import { useAppTheme } from "@/app/hooks/useAppTheme";
import { AntDesign } from "@expo/vector-icons";

import { visaData } from "@/data/visaData";
import { visaChecklists } from "@/data/visaChecklists";
import destinationCountries from "@/data/countries";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/services/firebaseConfig";
import { getCurrentUser } from "@/services/authService";

export default function VisaSelectionScreen() {
  const { colors } = useAppTheme();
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
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>Loading visa information...</Text>
      </View>
    );
  }

  // If visa is free for the user's passport country
  if (visaRequirement?.visaType === "Visa-Free") {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>Visa-Free Entry to {country}</Text>
        <View style={[styles.section, { backgroundColor: colors.cardAccent }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Good News!</Text>
          <Text style={[styles.descriptionText, { color: colors.text }]}>
            As a holder of a {passportCountry} passport, you are eligible for
            visa-free entry to {country}.
          </Text>
          {visaRequirement.stayDuration && (
            <Text style={[styles.descriptionText, { color: colors.text }]}>
              You can stay for up to {visaRequirement.stayDuration} days.
            </Text>
          )}
          <Text style={[styles.descriptionText, { color: colors.text }]}>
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
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>Visa on Arrival for {country}</Text>
        <View style={[styles.section, { backgroundColor: colors.cardAccent }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Visa on Arrival Available</Text>
          <Text style={[styles.descriptionText, { color: colors.text }]}>
            As a holder of a {passportCountry} passport, you can obtain a visa
            upon arrival in {country}.
          </Text>
          {visaRequirement.stayDuration && (
            <Text style={[styles.descriptionText, { color: colors.text }]}>
              You can stay for up to {visaRequirement.stayDuration} days.
            </Text>
          )}
          <Text style={[styles.descriptionText, { color: colors.text }]}>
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
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>E-Visa for {country}</Text>
        <View style={[styles.section, { backgroundColor: colors.cardAccent }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>E-Visa Available</Text>
          <Text style={[styles.descriptionText, { color: colors.text }]}>
            As a holder of a {passportCountry} passport, you can apply for an
            e-visa to enter {country}.
          </Text>
          {visaRequirement.stayDuration && (
            <Text style={[styles.descriptionText, { color: colors.text }]}>
              You can stay for up to {visaRequirement.stayDuration} days.
            </Text>
          )}
          <Text style={[styles.descriptionText, { color: colors.text }]}>
            You can apply for your e-visa online before your trip.
          </Text>
        </View>
        {hasChecklist && (
          <TouchableOpacity 
            style={[styles.applicationButton, { backgroundColor: colors.primary }]}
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Visas for {country}</Text>

      {visas.length > 0 ? (
        <>
          <TouchableOpacity
            style={[styles.dropdownButton, { backgroundColor: colors.cardAccent }]}
            onPress={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <View style={styles.dropdownButtonContent}>
              <Text style={[styles.dropdownButtonText, { color: colors.text }]}>
                {selectedVisa || "Tap to select your Visa type"}
              </Text>
              <AntDesign
                name={isDropdownOpen ? "up" : "down"}
                size={16}
                color={colors.text}
              />
            </View>
          </TouchableOpacity>

          {isDropdownOpen && (
            <View style={[styles.dropdownList, { backgroundColor: colors.cardAccent }]}>
              <ScrollView nestedScrollEnabled={true} style={styles.scrollView}>
                {visas.map((visa, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.dropdownItem, { borderBottomColor: colors.border }]}
                    onPress={() => {
                      setSelectedVisa(visa.name);
                      setIsDropdownOpen(!isDropdownOpen);
                    }}
                  >
                    <Text style={{ color: colors.text }}>{visa.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          <View style={[styles.descriptionBox, { backgroundColor: colors.cardAccent }]}>
            <Text style={[styles.descriptionText, { color: colors.text }]}>
              {visas.find(v => v.name === selectedVisa)?.description || "Information about your selected Visa type will appear here"}
            </Text>
          </View>

          <TouchableOpacity 
            disabled={visas.find(v => v.name === selectedVisa) ? false : true}
            style={[
              styles.applicationButton,
              { backgroundColor: visas.find(v => v.name === selectedVisa) ? colors.primary : colors.disabled }
            ]} 
            onPress={visas.find(v => v.name === selectedVisa) ? () => router.push({ pathname: "/checklist-preview", params: { country, visaType: selectedVisa } }) : undefined}
          >
            <Text style={styles.applicationButtonText}>Next</Text>
          </TouchableOpacity>
        </>
      ) : (
        <Text style={[styles.noDataText, { color: colors.text }]}>
          No visa information available for this country.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  section: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  descriptionText: {
    fontSize: 16,
    marginBottom: 10,
    lineHeight: 24,
  },
  dropdownButton: {
    width: "100%",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 10,
  },
  dropdownButtonText: {
    fontSize: 16,
  },
  dropdownList: {
    width: "100%",
    borderRadius: 8,
    borderWidth: 1,
    maxHeight: 100,
    zIndex: 1000,
    elevation: 5,
    marginBottom: 10,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
  },
  dropdownButtonContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  descriptionBox: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  applicationButton: {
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
    fontSize: 16,
    textAlign: "center",
  },
});
