import { View, Text, StyleSheet } from "react-native";
import useAppTheme from "@/app/hooks/useAppTheme";
import { VISA_TYPES, VISA_COLORS, getVisaColor } from "@/constants/visa";
import { VisaType } from "@/types/Country";

interface VisaLegendProps {
  counts?: Partial<Record<VisaType, number>>;
  compact?: boolean;
}

// Shorter labels for the compact one-line legend so all four fit without wrapping.
const COMPACT_LABELS: Record<VisaType, string> = {
  "Visa-Free": "Visa-Free",
  "Visa on Arrival": "On Arrival",
  "eVisa": "eVisa",
  "Visa Required": "Required",
};

const VisaLegend = ({ counts, compact = false }: VisaLegendProps) => {
  const { colors } = useAppTheme();

  // Subtle tint of a solid visa color; falls back to a neutral surface if the
  // color isn't a plain 6-digit hex.
  const tint = (hex: string, alpha: string) =>
    /^#[0-9a-fA-F]{6}$/.test(hex) ? hex + alpha : colors.surfaceHover;

  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      {VISA_TYPES.map((type) => {
        const count = counts ? counts[type] : undefined;
        const dotColor = VISA_COLORS[type] ?? getVisaColor(type);
        const label = compact ? COMPACT_LABELS[type] : type;

        return (
          <View
            key={type}
            style={[
              styles.chip,
              compact && styles.chipCompact,
              { backgroundColor: tint(dotColor, "22"), borderColor: tint(dotColor, "55") },
            ]}
          >
            <View
              style={[
                styles.dot,
                compact && styles.dotCompact,
                { backgroundColor: dotColor },
              ]}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                compact && styles.labelCompact,
                { color: colors.text },
              ]}
            >
              {label}
              {count !== undefined ? ` ${count}` : ""}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  containerCompact: {
    flexWrap: "nowrap",
    justifyContent: "space-between",
    gap: 5,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipCompact: {
    flexShrink: 1,
    paddingVertical: 5,
    paddingHorizontal: 9,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 7,
  },
  dotCompact: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 5,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
  },
  labelCompact: {
    fontSize: 11.5,
    fontWeight: "600",
  },
});

export default VisaLegend;
