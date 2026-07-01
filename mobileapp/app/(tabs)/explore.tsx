// app/(tabs)/explore.tsx
import React, { useState, useEffect, useMemo } from "react";
import { Text, View, StyleSheet, FlatList, TextInput } from "react-native";
import CountryCard from "@/components/CountryCard";
import destinationCountries from "@/data/countries";
import { CountryDisplay, VisaType } from "@/types/Country";
import { useUser } from "../../context/UserContext";
import { useAppTheme } from "../hooks/useAppTheme";
import VisaFilterBar from "@/components/VisaFilterBar";
import VisaGlobe from "@/components/VisaGlobe";
import EmptyState from "@/components/EmptyState";

export default function ExploreScreen() {
  const { colors } = useAppTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  const [selectedGlobeCountry, setSelectedGlobeCountry] = useState<string | null>(null);
  const { passportCountry, isLoadingPassportCountry } = useUser();
  const [filteredCountries, setFilteredCountries] = useState<CountryDisplay[]>([]);

  useEffect(() => {
    if (!passportCountry) return;

    // Filter and transform countries based on passport country and search query
    const filtered = destinationCountries
      .filter((country) => {
        const matchesSearch = country.name.toLowerCase().includes(searchQuery.toLowerCase());
        const hasVisaRequirement = country.visaRequirements[passportCountry];
        return matchesSearch && hasVisaRequirement;
      })
      .map((country) => {
        const requirement = country.visaRequirements[passportCountry];
        return {
          id: country.id,
          name: country.name,
          isoCode: country.isoCode,
          visaType: requirement.visaType as VisaType,
          stayDuration: requirement.stayDuration
        };
      })
      .filter((country) => {
        return selectedFilter === "All" || country.visaType === selectedFilter;
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    setFilteredCountries(filtered);
  }, [searchQuery, selectedFilter, passportCountry]);

  // Per-visa-type counts for the filter bar (respects search, ignores the
  // active visa-type filter so the numbers stay stable while filtering).
  const counts = useMemo(() => {
    const result: Partial<Record<VisaType, number>> = {};
    if (!passportCountry) return result;
    const query = searchQuery.toLowerCase();
    destinationCountries.forEach((country) => {
      const requirement = country.visaRequirements[passportCountry];
      if (!requirement) return;
      if (!country.name.toLowerCase().includes(query)) return;
      const visaType = requirement.visaType as VisaType;
      result[visaType] = (result[visaType] ?? 0) + 1;
    });
    return result;
  }, [passportCountry, searchQuery]);

  if (isLoadingPassportCountry) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading passport information...</Text>
      </View>
    );
  }

  if (!passportCountry) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.loadingText, { color: colors.text }]}>Please set your passport country in the profile page.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Search Bar */}
      <TextInput
        style={[styles.searchBar, {
          backgroundColor: colors.card,
          color: colors.text,
          borderColor: colors.border
        }]}
        placeholder="Search country..."
        placeholderTextColor={colors.placeholder}
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      {/* Combined visa color legend + filter */}
      <VisaFilterBar
        selected={selectedFilter}
        onSelect={setSelectedFilter}
        counts={counts}
      />

      {/* Interactive 3D globe of visa requirements */}
      <VisaGlobe
        passportCountry={passportCountry}
        selectedFilter={selectedFilter}
        searchQuery={searchQuery}
        onSelectCountry={(name) => setSelectedGlobeCountry(name)}
      />

      {/* Country List */}
      <FlatList
        data={filteredCountries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CountryCard country={item} highlighted={item.name === selectedGlobeCountry} />
        )}
        contentContainerStyle={filteredCountries.length === 0 ? styles.emptyListContent : undefined}
        ListEmptyComponent={
          <EmptyState
            title="No countries found"
            message={
              searchQuery
                ? `No destinations match "${searchQuery}".`
                : "No destinations match this filter yet."
            }
            iconName="search-outline"
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 24,
  },
  loadingText: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
  },
  searchBar: {
    padding: 12,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 10,
    borderWidth: 1,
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
    textAlign: "center",
  },
  dropdownButtonContent: {
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center",
  },
  dropdownList: {
    position: "absolute",
    top: 105,
    left: 0,
    right: 0,
    borderRadius: 12,
    borderWidth: 1,
    maxHeight: 300,
    zIndex: 1000,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 8,
  },
  scrollView: {
    maxHeight: 300,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    alignItems: "center",
  },
  dropdownItemText: {
    fontSize: 17,
  },
});
