import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import useAppTheme from "@/app/hooks/useAppTheme";

interface EmptyStateProps {
  title: string;
  message?: string;
  iconName?: string;
  /**
   * Optional call-to-action. Additive: the button only renders when both a
   * label and a handler are supplied, so existing call sites are unaffected.
   */
  ctaLabel?: string;
  onCtaPress?: () => void;
  /** Optional Ionicon rendered before the CTA label. */
  ctaIcon?: string;
}

const EmptyState = ({
  title,
  message,
  iconName = "earth-outline",
  ctaLabel,
  onCtaPress,
  ctaIcon,
}: EmptyStateProps) => {
  const { colors } = useAppTheme();
  const showCta = Boolean(ctaLabel && onCtaPress);

  return (
    <View style={styles.container}>
      {/* Soft tinted halo gives the icon depth without a hard edge. */}
      <View style={[styles.halo, { backgroundColor: colors.highlight }]}>
        <View
          style={[
            styles.iconChip,
            {
              backgroundColor: colors.surfaceHover,
              borderColor: colors.borderLight,
            },
          ]}
        >
          <Ionicons
            name={iconName as keyof typeof Ionicons.glyphMap}
            size={38}
            color={colors.primary}
          />
        </View>
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {message ? (
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>
      ) : null}

      {showCta ? (
        <TouchableOpacity
          style={[
            styles.cta,
            { backgroundColor: colors.primary, shadowColor: colors.shadowMedium },
          ]}
          onPress={onCtaPress}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={ctaLabel}
        >
          {ctaIcon ? (
            <Ionicons
              name={ctaIcon as keyof typeof Ionicons.glyphMap}
              size={16}
              color={colors.textInverted}
            />
          ) : null}
          <Text style={[styles.ctaText, { color: colors.textInverted }]}>
            {ctaLabel}
          </Text>
        </TouchableOpacity>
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
  halo: {
    width: 108,
    height: 108,
    borderRadius: 54,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  iconChip: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: 0.2,
  },
  message: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 300,
    textAlign: "center",
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 22,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 999,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 3,
  },
  ctaText: {
    fontSize: 14.5,
    fontWeight: "700",
  },
});

export default EmptyState;
