import React from "react";
import { View, Text, Image, StyleSheet, ImageSourcePropType, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, radius, typography } from "../../theme";

type AvatarSize = "sm" | "md" | "lg" | "xl";

interface AppAvatarProps {
  source?: ImageSourcePropType | null;
  name?: string;
  size?: AvatarSize;
  style?: ViewStyle;
}

const sizeConfig: Record<AvatarSize, { dimension: number; fontSize: number; borderWidth: number }> = {
  sm: { dimension: 40, fontSize: 14, borderWidth: 2 },
  md: { dimension: 56, fontSize: 18, borderWidth: 2 },
  lg: { dimension: 72, fontSize: 24, borderWidth: 3 },
  xl: { dimension: 96, fontSize: 32, borderWidth: 3 },
};

const getInitials = (name?: string): string => {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

export const AppAvatar: React.FC<AppAvatarProps> = ({
  source,
  name,
  size = "md",
  style,
}) => {
  const config = sizeConfig[size];

  return (
    <View
      style={[
        styles.container,
        { width: config.dimension, height: config.dimension },
        style,
      ]}
    >
      {source ? (
        <Image
          source={source}
          style={[
            styles.image,
            {
              width: config.dimension,
              height: config.dimension,
              borderRadius: config.dimension / 2,
            },
          ]}
          resizeMode="cover"
        />
      ) : (
        <LinearGradient
          colors={[colors.primary, colors.accent]}
          style={[
            styles.gradient,
            {
              width: config.dimension,
              height: config.dimension,
              borderRadius: config.dimension / 2,
            },
          ]}
        >
          <Text
            style={[
              styles.initials,
              { fontSize: config.fontSize },
            ]}
          >
            {getInitials(name)}
          </Text>
        </LinearGradient>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
  },
  image: {},
  gradient: {
    justifyContent: "center",
    alignItems: "center",
  },
  initials: {
    ...typography.body,
    fontWeight: "700",
    color: colors.white,
  },
});
