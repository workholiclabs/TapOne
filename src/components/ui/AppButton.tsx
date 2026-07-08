import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
  ViewStyle,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, spacing, typography } from "../../theme";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  fullWidth?: boolean;
  style?: ViewStyle | ViewStyle[];
}

const sizeConfig: Record<ButtonSize, { height: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { height: 44, paddingHorizontal: spacing.lg, fontSize: 14 },
  md: { height: 52, paddingHorizontal: spacing.xl, fontSize: 16 },
  lg: { height: 60, paddingHorizontal: spacing.xxl, fontSize: 18 },
};

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon,
  fullWidth = false,
  style,
}) => {
  const sizeStyle = sizeConfig[size];
  const isDisabled = disabled || loading;

  const getIconColor = (): string => {
    switch (variant) {
      case "primary":
      case "danger":
        return colors.white;
      case "secondary":
        return colors.primary;
      case "outline":
      case "ghost":
        return colors.primary;
      default:
        return colors.white;
    }
  };

  const renderContent = () => {
    if (loading) {
      const loaderColor = variant === "primary" || variant === "danger" ? colors.white : colors.primary;
      return <ActivityIndicator color={loaderColor} size="small" />;
    }

    return (
      <View style={styles.content}>
        {icon && (
          <Ionicons
            name={icon}
            size={size === "sm" ? 18 : size === "lg" ? 24 : 20}
            color={getIconColor()}
            style={styles.iconLeft}
          />
        )}
        <Text
          style={[
            styles.text,
            { fontSize: sizeStyle.fontSize },
            variant === "secondary" && styles.secondaryText,
            variant === "outline" && styles.outlineText,
            variant === "ghost" && styles.ghostText,
            variant === "danger" && styles.dangerText,
            isDisabled && styles.disabledText,
          ]}
        >
          {title}
        </Text>
      </View>
    );
  };

  if (variant === "primary") {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        disabled={isDisabled}
        style={[
          fullWidth && styles.fullWidth,
          { height: sizeStyle.height },
          isDisabled && styles.disabledContainer,
          style,
        ]}
      >
        <LinearGradient
          colors={isDisabled ? [colors.textMuted, colors.textMuted] : [colors.primary, "#7B42F6"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.gradientButton,
            { height: sizeStyle.height, paddingHorizontal: sizeStyle.paddingHorizontal },
            fullWidth && styles.fullWidth,
          ]}
        >
          {renderContent()}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === "danger") {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        disabled={isDisabled}
        style={[
          fullWidth && styles.fullWidth,
          { height: sizeStyle.height },
          isDisabled && styles.disabledContainer,
          style,
        ]}
      >
        <LinearGradient
          colors={isDisabled ? [colors.textMuted, colors.textMuted] : [colors.error, "#DC2626"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.gradientButton,
            { height: sizeStyle.height, paddingHorizontal: sizeStyle.paddingHorizontal },
            fullWidth && styles.fullWidth,
          ]}
        >
          {renderContent()}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.button,
        { height: sizeStyle.height, paddingHorizontal: sizeStyle.paddingHorizontal },
        variant === "secondary" && styles.secondaryButton,
        variant === "outline" && styles.outlineButton,
        variant === "ghost" && styles.ghostButton,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabledContainer,
        style,
      ]}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fullWidth: {
    width: "100%",
  },
  gradientButton: {
    borderRadius: radius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  button: {
    borderRadius: radius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  outlineButton: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  ghostButton: {
    backgroundColor: "transparent",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  iconLeft: {
    marginRight: spacing.sm,
  },
  text: {
    ...typography.body,
    fontWeight: "700",
    color: colors.white,
  },
  secondaryText: {
    color: colors.primary,
  },
  outlineText: {
    color: colors.primary,
  },
  ghostText: {
    color: colors.primary,
    fontWeight: "600",
  },
  dangerText: {
    color: colors.white,
  },
  disabledContainer: {
    opacity: 0.6,
  },
  disabledText: {
    opacity: 0.8,
  },
});
