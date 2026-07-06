import { Platform, TextStyle } from 'react-native';

const fontFamily = Platform.select({
  ios: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semibold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
    headingRegular: 'Poppins-Regular',
    headingMedium: 'Poppins-Medium',
    headingSemibold: 'Poppins-SemiBold',
    headingBold: 'Poppins-Bold',
  },
  android: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semibold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
    headingRegular: 'Poppins-Regular',
    headingMedium: 'Poppins-Medium',
    headingSemibold: 'Poppins-SemiBold',
    headingBold: 'Poppins-Bold',
  },
  default: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semibold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
    headingRegular: 'Poppins-Regular',
    headingMedium: 'Poppins-Medium',
    headingSemibold: 'Poppins-SemiBold',
    headingBold: 'Poppins-Bold',
  },
});

export const typography = {
  fontFamily,

  sizes: {
    xs: 10,
    sm: 12,
    md: 14,
    base: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 30,
    display: 36,
    hero: 44,
  },

  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },

  h1: {
    fontFamily: fontFamily.headingBold,
    fontSize: 30 as const,
    lineHeight: 36 as const,
    color: '#1A1A1A',
  } as TextStyle,

  h2: {
    fontFamily: fontFamily.headingBold,
    fontSize: 24 as const,
    lineHeight: 32 as const,
    color: '#1A1A1A',
  } as TextStyle,

  h3: {
    fontFamily: fontFamily.headingSemibold,
    fontSize: 20 as const,
    lineHeight: 28 as const,
    color: '#1A1A1A',
  } as TextStyle,

  h4: {
    fontFamily: fontFamily.headingSemibold,
    fontSize: 18 as const,
    lineHeight: 26 as const,
    color: '#1A1A1A',
  } as TextStyle,

  bodyLg: {
    fontFamily: fontFamily.regular,
    fontSize: 16 as const,
    lineHeight: 24 as const,
    color: '#1A1A1A',
  } as TextStyle,

  body: {
    fontFamily: fontFamily.regular,
    fontSize: 14 as const,
    lineHeight: 21 as const,
    color: '#1A1A1A',
  } as TextStyle,

  bodySm: {
    fontFamily: fontFamily.regular,
    fontSize: 12 as const,
    lineHeight: 18 as const,
    color: '#6B7280',
  } as TextStyle,

  caption: {
    fontFamily: fontFamily.regular,
    fontSize: 10 as const,
    lineHeight: 15 as const,
    color: '#9CA3AF',
  } as TextStyle,

  buttonLg: {
    fontFamily: fontFamily.semibold,
    fontSize: 16 as const,
    lineHeight: 24 as const,
  } as TextStyle,

  button: {
    fontFamily: fontFamily.semibold,
    fontSize: 14 as const,
    lineHeight: 20 as const,
  } as TextStyle,

  buttonSm: {
    fontFamily: fontFamily.semibold,
    fontSize: 12 as const,
    lineHeight: 18 as const,
  } as TextStyle,

  label: {
    fontFamily: fontFamily.medium,
    fontSize: 14 as const,
    lineHeight: 20 as const,
  } as TextStyle,

  labelSm: {
    fontFamily: fontFamily.medium,
    fontSize: 12 as const,
    lineHeight: 16 as const,
  } as TextStyle,
} as const;