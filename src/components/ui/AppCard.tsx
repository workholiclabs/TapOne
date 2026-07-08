import React from "react";
import {
  View,
  StyleSheet,
  ViewStyle,
} from "react-native";

import {
  colors,
  radius,
  spacing,
  shadows,
} from "../../theme";

interface AppCardProps {
  children: React.ReactNode;

  style?: ViewStyle | ViewStyle[];
}

export const AppCard: React.FC<AppCardProps> = ({
  children,
  style,
}) => {
  return (
    <View
      style={[
        styles.card,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({

  card: {
    backgroundColor: colors.surface,

    borderRadius: radius.xxl,

    padding: spacing.xl,

    marginBottom: spacing.xl,

    ...shadows.md,
  },

});