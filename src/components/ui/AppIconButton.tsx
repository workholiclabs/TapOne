import React from "react";
import { TouchableOpacity, StyleSheet, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, spacing } from "../../theme";

type IconSize = "sm" | "md" | "lg";
type ButtonVariant = "filled" | "outlined" | "ghost";

interface AppIconButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  size?: IconSize;
  variant?: ButtonVariant;
  color?: string;
  style?: ViewStyle;
}

const sizeConfig: Record<IconSize, { container: number; icon: number }> = {
  sm: { container: 40, icon: 18 },
  md: { container: 48, icon: 22 },
  lg: { container: 56, icon: 26 },
};

export const AppIconButton: React.FC<AppIconButtonProps> = ({
  icon,
  onPress,
  size = "md",
  variant = "ghost",
  color = colors.primary,
  style,
}) => {
  const config = sizeConfig[size];

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[
        styles.base,
        {
          width: config.container,
          height: config.container,
          borderRadius: config.container / 2,
        },
        variant === "filled" && { backgroundColor: color },
        variant === "outlined" && { borderColor: color, borderWidth: 1.5 },
        variant === "ghost" && { backgroundColor: "transparent" },
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={icon}
    >
      <Ionicons
        name={icon}
        size={config.icon}
        color={variant === "filled" ? colors.white : color}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    justifyContent: "center",
    alignItems: "center",
    minWidth: 44,
    minHeight: 44,
  },
});
