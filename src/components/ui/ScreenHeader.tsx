import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography } from "../../theme";
import { AppIconButton } from "./AppIconButton";

interface ScreenHeaderProps {
  title?: string;
  showLogo?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  onLeftPress?: () => void;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
  showBack?: boolean;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  showLogo = false,
  leftIcon,
  onLeftPress,
  rightIcon,
  onRightPress,
  showBack = false,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <View style={styles.side}>
          {showBack && (
            <AppIconButton
              icon="chevron-back"
              onPress={onLeftPress || (() => {})}
              size="sm"
              variant="ghost"
              color={colors.textPrimary}
            />
          )}
          {leftIcon && onLeftPress && (
            <AppIconButton
              icon={leftIcon}
              onPress={onLeftPress}
              size="sm"
              variant="ghost"
              color={colors.textPrimary}
            />
          )}
        </View>

        {showLogo ? (
          <Image
            source={require("../../assets/tapit-logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        ) : (
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        )}

        <View style={styles.side}>
          {rightIcon && onRightPress && (
            <AppIconButton
              icon={rightIcon}
              onPress={onRightPress}
              size="sm"
              variant="ghost"
              color={colors.textPrimary}
            />
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 56,
    paddingHorizontal: spacing.sm,
  },
  side: {
    width: 48,
    alignItems: "center",
  },
  logo: {
    width: 100,
    height: 34,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    flex: 1,
    textAlign: "center",
  },
});
