import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { colors, radius, spacing, typography } from "../../theme";

type BadgeVariant = "primary" | "success" | "warning" | "error" | "info";
type BadgeSize = "sm" | "md";

interface AppBadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  style?: ViewStyle;
}

const variantConfig: Record<BadgeVariant, { bg: string; text: string }> = {
  primary: { bg: colors.primaryLight, text: colors.primary },
  success: { bg: colors.successLight, text: colors.success },
  warning: { bg: colors.warningLight, text: "#65A30D" },
  error: { bg: colors.errorLight, text: colors.error },
  info: { bg: colors.lavender, text: colors.primary },
};

export const AppBadge: React.FC<AppBadgeProps> = ({
  label,
  variant = "primary",
  size = "md",
  style,
}) => {
  const config = variantConfig[variant];

  return (
    <View
      style={[
        styles.badge,
        size === "sm" ? styles.sm : styles.md,
        { backgroundColor: config.bg },
        style,
      ]}
      accessibilityRole="text"
    >
      <Text
        style={[
          styles.text,
          size === "sm" ? styles.textSm : styles.textMd,
          { color: config.text },
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: radius.round,
    alignSelf: "flex-start",
  },
  sm: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  md: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  text: {
    ...typography.caption,
    fontWeight: "600",
  },
  textSm: {
    fontSize: 11,
  },
  textMd: {
    fontSize: 13,
  },
});
