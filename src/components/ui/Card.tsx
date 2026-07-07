import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors } from '../../theme/colors';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'elevated' | 'outlined' | 'glass';
}

export const Card: React.FC<CardProps> = ({ children, style, variant = 'default' }) => {
  if (variant === 'glass') {
    return (
      <BlurView intensity={28} tint="light" style={[styles.base, styles.glass, style]}>
        {children}
      </BlurView>
    );
  }

  return <View style={[styles.base, styles[variant], style]}>{children}</View>;
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
  },
  default: {
    borderColor: 'rgba(17, 24, 39, 0.06)',
    borderWidth: 1,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 3,
  },
  elevated: {
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.14,
    shadowRadius: 30,
    elevation: 8,
  },
  outlined: {
    borderColor: colors.border,
    borderWidth: 1,
  },
  glass: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderColor: 'rgba(255,255,255,0.72)',
    borderWidth: 1,
    overflow: 'hidden',
  },
});
