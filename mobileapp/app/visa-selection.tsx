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

  const [hasChecklist, setHasChecklist] = useState(false);
  useEffect(() => {
    setHasChecklist(visaChecklists[country]?.[selectedVisa]?.length > 0);
    console.log("Has checklist" + hasChecklist);
  }, [selectedVisa]);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          Loading visa information...
        </Text>
      </View>
    );
  }

  // If visa is free for the user's passport country
  if (visaRequirement?.visaType === "Visa-Free") {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          Visa-Free Entry to {country}
        </Text>
        <ScrollView style={styles.scrollView}>
          <View style={[styles.section, { backgroundColor: "#FFFFFF" }]}>
            <Text style={[styles.sectionTitle, { color: "#000000" }]}>
              Good News!
            </Text>
            <Text style={[styles.descriptionText, { color: "#000000" }]}>
              As a holder of a {passportCountry} passport, you are eligible for
              visa-free entry to {country}.
            </Text>
            {visaRequirement.stayDuration && (
              <Text style={[styles.descriptionText, { color: "#000000" }]}>
                You can stay for up to {visaRequirement.stayDuration} days.
              </Text>
            )}

            <Text style={[styles.sectionSubtitle, { color: "#000000" }]}>
              Entry Requirements:
            </Text>
            <View style={styles.bulletPoints}>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Valid passport with sufficient validity period
              </Text>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Return or onward flight ticket
              </Text>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Proof of sufficient funds for your stay
              </Text>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Proof of accommodation (if required)
              </Text>
            </View>

            <Text style={[styles.sectionSubtitle, { color: "#000000" }]}>
              Important Notes:
            </Text>
            <View style={styles.bulletPoints}>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Entry is at the discretion of immigration officers
              </Text>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • You may be asked to show proof of funds and accommodation
              </Text>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Overstaying is not permitted and may result in fines or future
                entry restrictions
              </Text>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Some countries require registration with local authorities for
                longer stays
              </Text>
            </View>

            <Text style={[styles.sectionSubtitle, { color: "#000000" }]}>
              Travel Tips:
            </Text>
            <View style={styles.bulletPoints}>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Keep copies of important documents (passport, tickets,
                accommodation)
              </Text>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Check if you need any specific vaccinations
              </Text>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Verify if you need to register with local authorities
              </Text>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Consider purchasing travel insurance
              </Text>
            </View>

            <Text
              style={[
                styles.descriptionText,
                { color: "#000000", marginTop: 10 },
              ]}
            >
              While visa-free entry is available, requirements may vary and can
              change without notice. We recommend checking the official
              immigration website of {country} for the most up-to-date
              information before your travel.
            </Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  // If visa on arrival
  if (visaRequirement?.visaType === "Visa on Arrival") {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          Visa on Arrival for {country}
        </Text>
        <ScrollView style={styles.scrollView}>
          <View style={[styles.section, { backgroundColor: "#FFFFFF" }]}>
            <Text style={[styles.sectionTitle, { color: "#000000" }]}>
              Visa on Arrival Available
            </Text>
            <Text style={[styles.descriptionText, { color: "#000000" }]}>
              As a holder of a {passportCountry} passport, you can obtain a visa
              upon arrival in {country}.
            </Text>
            {visaRequirement.stayDuration && (
              <Text style={[styles.descriptionText, { color: "#000000" }]}>
                You can stay for up to {visaRequirement.stayDuration} days.
              </Text>
            )}

            <Text style={[styles.sectionSubtitle, { color: "#000000" }]}>
              Important Information:
            </Text>
            <Text style={[styles.descriptionText, { color: "#000000" }]}>
              For the most accurate and up-to-date requirements, please:
            </Text>
            <View style={styles.bulletPoints}>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Visit the official immigration website of {country}
              </Text>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Contact the nearest embassy or consulate of {country}
              </Text>
              <Text style={[styles.bulletPoint, { color: "#000000" }]}>
                • Check with your airline for any specific requirements
              </Text>
            </View>

            <Text
              style={[
                styles.descriptionText,
                { color: "#000000", marginTop: 10 },
              ]}
            >
              While Visa on Arrival is available, requirements may vary and can
              change without notice. It's recommended to verify all requirements
              before your travel.
            </Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  // If e-visa
  if (visaRequirement?.visaType === "eVisa") {
    const hasChecklist = visaChecklists[country]?.["E-Visa"]?.length > 0;

    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>
          E-Visa for {country}
        </Text>
        <View style={[styles.section, { backgroundColor: colors.cardAccent }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            E-Visa Available
          </Text>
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
            style={[
              styles.applicationButton,
              { backgroundColor: colors.primary },
            ]}
            onPress={() =>
              router.push({
                pathname: "/checklist-preview",
                params: { country, visaType: "E-Visa" },
              })
            }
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
      <Text style={[styles.title, { color: colors.text }]}>
        Visas for {country}
      </Text>

      {visas.length > 0 ? (
        <ScrollView style={styles.scrollView}>
          <View style={styles.dropdownContainer}>
            <TouchableOpacity
              style={[styles.dropdownButton, { backgroundColor: "#FFFFFF" }]}
              onPress={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <View style={styles.dropdownButtonContent}>
                <Text style={[styles.dropdownButtonText, { color: "#000000" }]}>
                  {selectedVisa || "Tap to select your Visa type"}
                </Text>
                <AntDesign
                  name={isDropdownOpen ? "up" : "down"}
                  size={16}
                  color="#000000"
                />
              </View>
            </TouchableOpacity>

            {isDropdownOpen && (
              <View
                style={[styles.dropdownList, { backgroundColor: "#FFFFFF" }]}
              >
                <ScrollView
                  nestedScrollEnabled={true}
                  style={styles.dropdownScrollView}
                >
                  {visas.map((visa, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.dropdownItem,
                        { borderBottomColor: "#E5E5E5" },
                      ]}
                      onPress={() => {
                        setSelectedVisa(visa.name);
                        setIsDropdownOpen(false);
                      }}
                    >
                      <Text style={{ color: "#000000" }}>{visa.name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          <View style={[styles.descriptionBox, { backgroundColor: "#FFFFFF" }]}>
            <Text style={[styles.descriptionText, { color: "#000000" }]}>
              {visas.find((v) => v.name === selectedVisa)?.description ||
                "Information about your selected Visa type will appear here"}
            </Text>
          </View>

          <TouchableOpacity
            disabled={!selectedVisa || !hasChecklist}
            style={[
              styles.applicationButton,
              {
                backgroundColor:
                  selectedVisa && hasChecklist
                    ? colors.primary
                    : colors.disabled,
              },
            ]}
            onPress={() =>
              router.push({
                pathname: "/checklist-preview",
                params: { country, visaType: selectedVisa },
              })
            }
          >
            <Text style={styles.applicationButtonText}>
              {hasChecklist || !selectedVisa
                ? "Next"
                : "Not Available At This Time"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <View style={[styles.section, { backgroundColor: colors.cardAccent }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Visa Information Not Available
          </Text>
          <Text style={[styles.descriptionText, { color: colors.text }]}>
            We currently don't have detailed visa information for {country} in
            our database.
          </Text>
          <Text style={[styles.descriptionText, { color: colors.text }]}>
            Here's what you can do:
          </Text>
          <View style={styles.bulletPoints}>
            <Text style={[styles.bulletPoint, { color: colors.text }]}>
              • Visit the official embassy or consulate website of {country}
            </Text>
            <Text style={[styles.bulletPoint, { color: colors.text }]}>
              • Contact the nearest embassy or consulate of {country}
            </Text>
            <Text style={[styles.bulletPoint, { color: colors.text }]}>
              • Check with your travel agency for the most up-to-date
              requirements
            </Text>
            <Text style={[styles.bulletPoint, { color: colors.text }]}>
              • Review travel advisories from your government
            </Text>
          </View>
          <Text
            style={[
              styles.descriptionText,
              { color: colors.text, marginTop: 10 },
            ]}
          >
            We're constantly updating our database. Please check back later for
            more information.
          </Text>
        </View>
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
  dropdownContainer: {
    width: "100%",
    marginBottom: 10,
  },
  dropdownButton: {
    width: "100%",
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  dropdownButtonText: {
    fontSize: 16,
  },
  dropdownList: {
    width: "100%",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    maxHeight: 300,
    marginBottom: 10,
  },
  dropdownItem: {
    padding: 15,
    borderBottomWidth: 1,
  },
  dropdownButtonContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownScrollView: {
    maxHeight: 300,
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
    flex: 1,
  },
  bulletPoints: {
    marginTop: 10,
    marginLeft: 10,
  },
  bulletPoint: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  sectionSubtitle: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 15,
    marginBottom: 8,
  },
});
