import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'primary',
  size = 'sm',
  style,
}) => {
  return (
    <View style={[styles.base, styles[variant], styles[`size_${size}`], style]}>
      <Text style={[styles.text, styles[`text_${variant}`]]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: 999,
  },
  size_sm: {
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  size_md: {
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  primary: {
    backgroundColor: colors.lavender,
  },
  success: {
    backgroundColor: colors.successLight,
  },
  warning: {
    backgroundColor: colors.warningLight,
  },
  error: {
    backgroundColor: colors.errorLight,
  },
  info: {
    backgroundColor: colors.lavender,
  },
  text: {
    fontFamily: 'Inter-SemiBold',
    fontWeight: '600',
  },
  text_primary: {
    fontSize: 11,
    color: colors.primary,
  },
  text_success: {
    fontSize: 11,
    color: colors.success,
  },
  text_warning: {
    fontSize: 11,
    color: '#65A30D',
  },
  text_error: {
    fontSize: 11,
    color: colors.error,
  },
  text_info: {
    fontSize: 11,
    color: colors.primary,
  },
});
