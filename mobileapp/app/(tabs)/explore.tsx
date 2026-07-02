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
  // Multi-select: canonical visa-type keys. Empty array = "All" (no type filter).
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [selectedGlobeCountry, setSelectedGlobeCountry] = useState<string | null>(null);
  const { passportCountry, isLoadingPassportCountry } = useUser();
  const [filteredCountries, setFilteredCountries] = useState<CountryDisplay[]>([]);

  useEffect(() => {
    if (!passportCountry) return;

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
          stayDuration: requirement.stayDuration,
        };
      })
      // Multi-select: no selection = show all; otherwise match any selected type.
      .filter(
        (country) =>
          selectedFilters.length === 0 || selectedFilters.includes(country.visaType)
      )
      .sort((a, b) => a.name.localeCompare(b.name));

    setFilteredCountries(filtered);
  }, [searchQuery, selectedFilters, passportCountry]);

  // Per-visa-type counts for the filter bar (respects search, ignores the active
  // type filter so the numbers stay stable while filtering).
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
        style={[styles.searchBar, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
        placeholder="Search destination..."
        placeholderTextColor={colors.placeholder}
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      {/* Combined visa color legend + multi-select filter */}
      <View style={styles.filterWrap}>
        <VisaFilterBar
          selected={selectedFilters}
          onChange={setSelectedFilters}
          counts={counts}
        />
      </View>

      {/* Interactive 3D globe of visa requirements */}
      <VisaGlobe
        passportCountry={passportCountry}
        selectedFilters={selectedFilters}
        searchQuery={searchQuery}
        height={240}
        onSelectCountry={(name) => setSelectedGlobeCountry(name)}
      />

      {/* Country List */}
      <FlatList
        style={styles.list}
        data={filteredCountries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CountryCard country={item} highlighted={item.name === selectedGlobeCountry} />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          filteredCountries.length === 0 ? styles.emptyListContent : styles.listContent
        }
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
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  searchBar: {
    padding: 12,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 10,
    borderWidth: 1,
  },
  filterWrap: {
    marginBottom: 10,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 8,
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
});
