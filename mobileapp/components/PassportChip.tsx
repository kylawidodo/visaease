import { Text, Pressable, StyleSheet } from "react-native";
import CountryFlag from "react-native-country-flag";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useUser } from "@/context/UserContext";
import { allCountries } from "@/data/allCountries";
import useAppTheme from "@/app/hooks/useAppTheme";

/**
 * Self-contained header chip showing the user's current passport (flag + label)
 * read live from UserContext — nothing hardcoded. Tapping it routes to the
 * Profile tab where the passport country is selected.
 */
export default function PassportChip() {
  const { colors } = useAppTheme();
  const { passportCountry } = useUser();
  const router = useRouter();

  const match = allCountries.find((c) => c.name === passportCountry);
  const iso = match?.isoCode2;
  const label = passportCountry || "Set passport";

  return (
    <Pressable
      onPress={() => router.push("/profile")}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Passport: ${label}. Tap to change.`}
    >
      {iso ? (
        <CountryFlag isoCode={iso} size={16} />
      ) : (
        <Ionicons name="airplane-outline" size={15} color={colors.textSecondary} />
      )}
      <Text numberOfLines={1} style={[styles.label, { color: colors.text }]}>
        {label}
      </Text>
      <Ionicons name="chevron-down" size={14} color={colors.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    maxWidth: 220,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    flexShrink: 1,
  },
});
