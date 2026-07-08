import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from "react-native";

import {
  colors,
  radius,
  spacing,
  typography,
  shadows,
} from "../../theme";

interface AppButtonProps {
  title: string;
  onPress: () => void;

  variant?: "primary" | "secondary" | "outline" | "danger";

  loading?: boolean;

  disabled?: boolean;

  leftIcon?: React.ReactNode;

  rightIcon?: React.ReactNode;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
}) => {

  const buttonStyle = [
    styles.button,

    variant === "primary" && styles.primary,

    variant === "secondary" && styles.secondary,

    variant === "outline" && styles.outline,

    variant === "danger" && styles.danger,

    disabled && styles.disabled,
  ];

  const textStyle = [
    styles.text,

    variant === "outline" && styles.outlineText,
  ];

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color={colors.white} />
      ) : (
        <View style={styles.content}>

          {leftIcon}

          <Text style={textStyle}>
            {title}
          </Text>

          {rightIcon}

        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({

  button: {
    height: 56,

    borderRadius: radius.xl,

    justifyContent: "center",

    alignItems: "center",

    ...shadows.md,
  },

  primary: {
    backgroundColor: colors.primary,
  },

  secondary: {
    backgroundColor: colors.surface,
  },

  outline: {
    backgroundColor: colors.surface,

    borderWidth: 1,

    borderColor: colors.primary,
  },

  danger: {
    backgroundColor: colors.danger,
  },

  disabled: {
    opacity: 0.5,
  },

  content: {
    flexDirection: "row",

    alignItems: "center",
  },

  text: {
    ...typography.body,

    color: colors.white,

    fontWeight: "700",
  },

  outlineText: {
    color: colors.primary,
  },

});