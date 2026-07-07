import React from 'react';
import { ActivityIndicator, Text, TextStyle, TouchableOpacity, ViewStyle, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../theme/colors';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading,
  disabled,
  icon,
  style,
  textStyle,
  fullWidth,
}) => {
  const inactive = Boolean(disabled || loading);
  const content = loading ? (
    <ActivityIndicator color={variant === 'primary' || variant === 'danger' ? colors.white : colors.primary} />
  ) : (
    <>
      {icon}
      <Text style={[styles.text, styles[`${variant}Text`], styles[`${size}Text`], textStyle]} numberOfLines={1}>
        {title}
      </Text>
    </>
  );

  if (variant === 'primary') {
    return (
      <TouchableOpacity activeOpacity={0.86} disabled={inactive} onPress={onPress} style={[fullWidth && styles.fullWidth, inactive && styles.disabled, style]}>
        <LinearGradient colors={['#111827', '#4F46E5', '#7C3AED']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.base, styles[size]]}>
          {content}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity activeOpacity={0.78} disabled={inactive} onPress={onPress} style={[styles.base, styles[size], styles[variant], fullWidth && styles.fullWidth, inactive && styles.disabled, style]}>
      {content}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    borderRadius: 18,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 4,
  },
  sm: { minHeight: 38, paddingHorizontal: 14, paddingVertical: 8 },
  md: { minHeight: 48, paddingHorizontal: 18, paddingVertical: 12 },
  lg: { minHeight: 56, paddingHorizontal: 22, paddingVertical: 15 },
  secondary: { backgroundColor: '#EEF2FF' },
  outline: { backgroundColor: colors.white, borderColor: '#E5E7EB', borderWidth: 1 },
  ghost: { backgroundColor: 'transparent', elevation: 0, shadowOpacity: 0 },
  danger: { backgroundColor: colors.error },
  fullWidth: { width: '100%' },
  disabled: { opacity: 0.48 },
  text: { fontFamily: 'Inter-SemiBold', fontSize: 14, color: colors.white },
  primaryText: { color: colors.white },
  secondaryText: { color: '#3730A3' },
  outlineText: { color: colors.textPrimary },
  ghostText: { color: colors.primary },
  dangerText: { color: colors.white },
  smText: { fontSize: 12 },
  mdText: { fontSize: 14 },
  lgText: { fontSize: 16 },
});
