import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/radius';
import { typography } from '../../theme/typography';
import { getInitials } from '../../utils/helpers';
import { Image } from 'expo-image';

interface AvatarProps {
  uri?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  style?: ViewStyle;
}

const sizeMap = {
  sm: 32,
  md: 40,
  lg: 56,
  xl: 80,
};

export const Avatar: React.FC<AvatarProps> = ({
  uri,
  name,
  size = 'md',
  style,
}) => {
  const sizeValue = sizeMap[size];

  if (uri) {
    return (
      <View
        style={[
          styles.container,
          { width: sizeValue, height: sizeValue, borderRadius: sizeValue / 2 },
          style,
        ]}
      >
        <Image
          source={{ uri }}
          style={[
            styles.image,
            { width: sizeValue, height: sizeValue, borderRadius: sizeValue / 2 },
          ]}
          contentFit="cover"
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        styles.placeholder,
        {
          width: sizeValue,
          height: sizeValue,
          borderRadius: sizeValue / 2,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.initials,
          size === 'sm' && styles.initialsSm,
          size === 'xl' && styles.initialsXl,
        ]}
      >
        {getInitials(name)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    ...typography.button,
    color: colors.primary,
    fontSize: 14,
  },
  initialsSm: {
    fontSize: 11,
  },
  initialsXl: {
    fontSize: 24,
  },
});
