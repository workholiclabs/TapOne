import React from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Text,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { radius } from "../../theme/radius";
import { typography } from "../../theme/typography";

interface Props {
  title?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onLeftPress?: () => void;
  onRightPress?: () => void;
}

export default function ScreenHeader({
  title = "TapOne",
  leftIcon = "menu-outline",
  rightIcon = "notifications-outline",
  onLeftPress,
  onRightPress,
}: Props) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.icon}
        onPress={onLeftPress}
        activeOpacity={0.8}
      >
        <Ionicons
          name={leftIcon}
          size={22}
          color={colors.textPrimary}
        />
      </TouchableOpacity>

      <Text style={styles.title}>{title}</Text>

      <TouchableOpacity
        style={styles.icon}
        onPress={onRightPress}
        activeOpacity={0.8}
      >
        <Ionicons
          name={rightIcon}
          size={22}
          color={colors.textPrimary}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.base,
  },

  title: {
    ...typography.h2,
    fontSize: 26,
    color: colors.textPrimary,
  },

  icon: {
    width: 46,
    height: 46,
    borderRadius: radius.full,
    backgroundColor: colors.surface,

    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 3,
  },
});