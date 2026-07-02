import { View, Text, Pressable, StyleSheet } from "react-native";
import useAppTheme from "@/app/hooks/useAppTheme";
import { VISA_TYPES, VISA_LABELS, getVisaColor } from "@/constants/visa";
import { VisaType } from "@/types/Country";

interface VisaFilterBarProps {
  /** Canonical visa-type keys that are active. Empty array = "All" (no filter). */
  selected: string[];
  /** Called with the next full selection when a chip is toggled. */
  onChange: (next: string[]) => void;
  counts?: Partial<Record<VisaType, number>>;
}

/**
 * Combined color legend + multi-select visa filter. Each chip shows its visa-type
 * color (a fill when active, or a small dot when not) so the separate legend is no
 * longer needed. "All" clears the selection; the type chips toggle independently.
 */
const VisaFilterBar = ({ selected, onChange, counts }: VisaFilterBarProps) => {
  const { colors } = useAppTheme();

  const toggle = (type: VisaType) => {
    if (selected.includes(type)) {
      onChange(selected.filter((t) => t !== type));
    } else {
      onChange([...selected, type]);
    }
  };

  const renderChip = (
    key: string,
    label: string,
    color: string,
    active: boolean,
    showDot: boolean,
    onPress: () => void
  ) => (
    <Pressable
      key={key}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? color : colors.card,
          borderColor: active ? color : colors.border,
        },
      ]}
    >
      {showDot && !active && <View style={[styles.dot, { backgroundColor: color }]} />}
      <Text
        numberOfLines={1}
        style={[styles.label, { color: active ? "#ffffff" : colors.textSecondary }]}
      >
        {label}
      </Text>
    </Pressable>
  );

  return (
    <View>
      <Text style={[styles.subhead, { color: colors.textTertiary }]}>Filter by visa type</Text>
      <View style={styles.row}>
        {renderChip(
          "All",
          "All",
          colors.primary,
          selected.length === 0,
          false,
          () => onChange([])
        )}
        {VISA_TYPES.map((type) => {
          const count = counts?.[type];
          const label = count !== undefined ? `${VISA_LABELS[type]} ${count}` : VISA_LABELS[type];
          return renderChip(
            type,
            label,
            getVisaColor(type),
            selected.includes(type),
            true,
            () => toggle(type)
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  subhead: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.3,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 7,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
  },
});

export default VisaFilterBar;
