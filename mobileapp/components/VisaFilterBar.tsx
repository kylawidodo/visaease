import { View, Text, Pressable, StyleSheet } from "react-native";
import useAppTheme from "@/app/hooks/useAppTheme";
import { VISA_FILTERS, getVisaColor } from "@/constants/visa";
import { VisaType } from "@/types/Country";

interface VisaFilterBarProps {
  selected: string;
  onSelect: (value: string) => void;
  counts?: Partial<Record<VisaType, number>>;
}

/**
 * Single control that is BOTH the color legend and the visa filter. Each chip
 * shows its visa-type color (as a fill when selected, or a small dot when not),
 * so the separate legend is no longer needed.
 */
const VisaFilterBar = ({ selected, onSelect, counts }: VisaFilterBarProps) => {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      {VISA_FILTERS.map((type) => {
        const isAll = type === "All";
        const isSelected = selected === type;
        // "All" uses the theme primary; every visa type uses its legend color.
        const color = isAll ? colors.primary : getVisaColor(type as VisaType);
        const count = !isAll ? counts?.[type as VisaType] : undefined;

        return (
          <Pressable
            key={type}
            onPress={() => onSelect(type)}
            style={[
              styles.chip,
              {
                backgroundColor: isSelected ? color : colors.card,
                borderColor: isSelected ? color : colors.border,
              },
            ]}
          >
            {!isAll && !isSelected && (
              <View style={[styles.dot, { backgroundColor: color }]} />
            )}
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                { color: isSelected ? "#ffffff" : colors.textSecondary },
              ]}
            >
              {type}
              {count !== undefined ? ` ${count}` : ""}
            </Text>
          </Pressable>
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
