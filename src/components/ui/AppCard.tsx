import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { colors, radius, spacing, shadows } from "../../theme";

type CardVariant = "default" | "elevated" | "outlined" | "glass";

interface AppCardProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  variant?: CardVariant;
  padding?: number;
}

export const AppCard: React.FC<AppCardProps> = ({
  children,
  style,
  variant = "default",
  padding = spacing.xl,
}) => {
  if (variant === "glass") {
    return (
      <View style={[styles.glassWrapper, style]}>
        <BlurView intensity={20} tint="light" style={[styles.glass, { padding }]}>
          {children}
        </BlurView>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.base,
        variant === "default" && styles.defaultCard,
        variant === "elevated" && styles.elevatedCard,
        variant === "outlined" && styles.outlinedCard,
        { padding },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
  },
  defaultCard: {
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  elevatedCard: {
    ...shadows.lg,
  },
  outlinedCard: {
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: "transparent",
  },
  glassWrapper: {
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  glass: {
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    borderRadius: radius.lg,
  },
});
