import { useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Animated } from "react-native";
import { useRouter } from "expo-router";
import CountryFlag from "react-native-country-flag";
import { Ionicons } from "@expo/vector-icons";
import { getVisaColor, VISA_LABELS } from "@/constants/visa";
import { useAppTheme } from "@/app/hooks/useAppTheme";

interface Country {
  name: string;
  isoCode: string;
  visaType: "Visa-Free" | "Visa on Arrival" | "eVisa" | "Visa Required";
  stayDuration?: number;
}

const CountryCard = ({ country, highlighted = false }: { country: Country; highlighted?: boolean }) => {
  const router = useRouter();
  const { colors } = useAppTheme();
  const visaColor = getVisaColor(country.visaType);
  const scale = useRef(new Animated.Value(1)).current;
  const pressIn = () =>
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 40, bounciness: 4 }).start();
  const pressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 4 }).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
    <TouchableOpacity
      activeOpacity={0.85}
      onPressIn={pressIn}
      onPressOut={pressOut}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.shadowStrong,
        },
        highlighted && {
          backgroundColor: colors.primary + "1A",
          borderColor: colors.primary,
          borderWidth: 1.5,
          shadowColor: colors.primary,
          shadowOpacity: 0.3,
          elevation: 6,
        },
      ]}
      onPress={() => {
        console.log("Navigating to Visa Selection for:", country.name);
        router.push({ pathname: "/visa-selection", params: { country: country.name } });
      }}
    >
      {/* Accent rail keyed to the visa status */}
      <View style={[styles.accent, { backgroundColor: visaColor }]} />

      {/* Flag and Country Name */}
      <View style={styles.mainTitle}>
        <View style={[styles.flagWrap, { borderColor: colors.border }]}>
          <CountryFlag isoCode={country.isoCode} size={26} />
        </View>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
          {country.name}
        </Text>
      </View>

      {/* Fixed-width trailing region keeps the visa pills in a straight column */}
      <View style={styles.trailing}>
        {/* Visa Type & Stay Duration */}
        <View style={styles.visaContainer}>
          <View style={[styles.visaTag, { backgroundColor: visaColor }]}>
            <Text style={styles.visaText} numberOfLines={1}>{VISA_LABELS[country.visaType] || country.visaType}</Text>
          </View>
          {country.stayDuration !== undefined && (
            <Text style={[styles.stayDuration, { color: colors.textSecondary }]}>
              Max stay: {String(country.stayDuration)} days
            </Text>
          )}
        </View>

        <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} style={styles.chevron} />
      </View>
    </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    paddingLeft: 20,
    paddingRight: 12,
    marginVertical: 5,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
    elevation: 3,
    overflow: "hidden",
  },
  accent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
  },
  mainTitle: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 0,
  },
  flagWrap: {
    width: 38,
    height: 28,
    borderRadius: 6,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  name: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "700",
    marginLeft: 12,
    marginRight: 10,
    flex: 1,
  },
  trailing: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  visaContainer: {
    width: 118,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  visaTag: {
    minWidth: 102,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  visaText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
    textAlign: "center",
  },
  stayDuration: {
    fontSize: 12,
    marginTop: 5,
    textAlign: "right",
  },
  chevron: {
    marginLeft: 4,
  },
});

export default CountryCard;
