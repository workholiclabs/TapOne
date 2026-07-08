import { useState, useEffect } from 'react';
import { Dimensions, Platform } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const useResponsive = () => {
  const [dimensions, setDimensions] = useState({
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions({ width: window.width, height: window.height });
    });
    return () => subscription?.remove();
  }, []);

  const isSmallPhone = dimensions.width < 375;
  const isLargePhone = dimensions.width >= 414;
  const isTablet = dimensions.width >= 768;
  const isLandscape = dimensions.width > dimensions.height;

  const wp = (percentage: number) => (dimensions.width * percentage) / 100;
  const hp = (percentage: number) => (dimensions.height * percentage) / 100;

  const scale = (size: number) => {
    if (isTablet) return size * 1.2;
    if (isSmallPhone) return size * 0.85;
    return size;
  };

  const verticalScale = (size: number) => {
    if (isTablet) return size * 1.1;
    if (isSmallPhone) return size * 0.9;
    return size;
  };

  const moderateScale = (size: number, factor = 0.5) => {
    return size + (scale(size) - size) * factor;
  };

  const fontScale = (size: number) => {
    if (isTablet) return size * 1.15;
    if (isSmallPhone) return size * 0.9;
    return size;
  };

  return {
    width: dimensions.width,
    height: dimensions.height,
    isSmallPhone,
    isLargePhone,
    isTablet,
    isLandscape,
    wp,
    hp,
    scale,
    verticalScale,
    moderateScale,
    fontScale,
    Platform,
  };
};
