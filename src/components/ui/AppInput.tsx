import React from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
} from "react-native";

import {
  colors,
  spacing,
  radius,
  typography,
  shadows,
} from "../../theme";

interface AppInputProps extends TextInputProps {
  label: string;
}

export const AppInput: React.FC<AppInputProps> = ({
  label,
  ...props
}) => {
  return (
    <View style={styles.container}>

      <Text style={styles.label}>
        {label}
      </Text>

      <TextInput
        {...props}
        style={styles.input}
        placeholderTextColor={colors.textMuted}
      />

    </View>
  );
};

const styles = StyleSheet.create({

  container: {
    marginBottom: spacing.xl,
  },

  label: {
    ...typography.caption,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },

  input: {
    height: 56,

    backgroundColor: colors.surface,

    borderRadius: radius.lg,

    paddingHorizontal: spacing.lg,

    color: colors.text,

    ...typography.body,

    borderWidth: 1,
    borderColor: colors.border,

    ...shadows.sm,
  },

});