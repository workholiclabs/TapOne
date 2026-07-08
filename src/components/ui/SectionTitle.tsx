import React from 'react';
import { Text, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';

interface SectionTitleProps {
  title: string;
  style?: ViewStyle;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({ title, style }) => {
  return (
    <Text style={[styles.title, style]}>
      {title}
    </Text>
  );
};

const styles = StyleSheet.create({
  title: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: 12,
  },
});
