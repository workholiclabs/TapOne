import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { getInitials } from '../../utils/helpers';
import { colors } from '../../theme/colors';

interface AvatarProps {
  uri?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  style?: ViewStyle;
}

const sizes = { sm: 32, md: 44, lg: 60, xl: 88 };

export const Avatar: React.FC<AvatarProps> = ({ uri, name, size = 'md', style }) => {
  const value = sizes[size];
  const radius = value / 2;

  return (
    <View style={[styles.ring, { width: value + 6, height: value + 6, borderRadius: radius + 3 }, style]}>
      {uri ? (
        <Image source={{ uri }} contentFit="cover" style={{ width: value, height: value, borderRadius: radius }} />
      ) : (
        <LinearGradient colors={['#EEF2FF', '#F5F3FF', '#ECFEFF']} style={[styles.placeholder, { width: value, height: value, borderRadius: radius }]}>
          <Text style={[styles.initials, size === 'xl' && styles.initialsXl]}>{getInitials(name)}</Text>
        </LinearGradient>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  ring: {
    alignItems: 'center',
    backgroundColor: colors.white,
    justifyContent: 'center',
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 3,
  },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  initials: { color: '#3730A3', fontFamily: 'Inter-Bold', fontSize: 15 },
  initialsXl: { fontSize: 28 },
});
