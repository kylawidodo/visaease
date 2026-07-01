import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import useAppTheme from "@/app/hooks/useAppTheme";

interface EmptyStateProps {
  title: string;
  message?: string;
  iconName?: string;
}

const EmptyState = ({ title, message, iconName = "earth-outline" }: EmptyStateProps) => {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconChip,
          { backgroundColor: colors.surfaceHover, borderColor: colors.border },
        ]}
      >
        <Ionicons
          name={iconName as keyof typeof Ionicons.glyphMap}
          size={40}
          color={colors.textTertiary}
        />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {message ? (
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  iconChip: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
  },
  message: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    maxWidth: 280,
    textAlign: "center",
  },
});

export default EmptyState;
