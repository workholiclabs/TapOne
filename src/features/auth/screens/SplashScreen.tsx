import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../theme/colors';
import { useResponsive } from '../../../core/hooks/useResponsive';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface SplashScreenProps {
  navigation: any;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ navigation }) => {
  const { wp, hp, fontScale, scale } = useResponsive();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const cardFade = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(30)).current;
  const bottomFade = useRef(new Animated.Value(0)).current;
  const bottomSlide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    StatusBar.setBarStyle('dark-content');
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start(() => {
      Animated.parallel([
        Animated.timing(cardFade, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(cardSlide, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start(() => {
        Animated.parallel([
          Animated.timing(bottomFade, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(bottomSlide, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]).start();
      });
    });
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.waveContainer}>
        <LinearGradient
          colors={[colors.lavender, '#F7F4FF', colors.background]}
          style={styles.gradient}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.dotsContainer}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === 3 && styles.dotActive,
                i === 2 && styles.dotMedium,
                i === 4 && styles.dotMedium,
                (i === 1 || i === 5) && styles.dotSmall,
              ]}
            />
          ))}
        </View>

        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={[colors.primaryDark, colors.primary]}
            style={[styles.logoBox, { width: scale(88), height: scale(88), borderRadius: scale(26) }]}
          >
            <Ionicons name="card-outline" size={scale(30)} color={colors.white} />
            <Ionicons
              name="wifi"
              size={scale(18)}
              color={colors.white}
              style={styles.logoWifi}
            />
          </LinearGradient>

          <Text style={[styles.brandName, { fontSize: fontScale(52) }]}>
            Tap<Text style={styles.brandHighlight}>One</Text>
          </Text>

          <Text style={[styles.subtitle, { fontSize: fontScale(18) }]}>
            Smart Digital Business Cards
          </Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.taglineContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={[styles.tagline, { fontSize: fontScale(28) }]}>
            One Tap. Infinite Connections.
          </Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.heroCardWrapper,
            {
              opacity: cardFade,
              transform: [{ translateY: cardSlide }],
            },
          ]}
        >
          <LinearGradient
            colors={[colors.accent, colors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.heroAvatar}>
              <Ionicons
                name="person"
                size={scale(40)}
                color={colors.white}
              />
            </View>

            <View style={styles.heroLines}>
              <View style={styles.heroLine} />
              <View style={[styles.heroLine, { width: 70 }]} />
              <View style={[styles.heroLine, { width: 50 }]} />
            </View>

            <Ionicons
              name="wifi"
              size={scale(36)}
              color={colors.white}
              style={styles.heroNfc}
            />
          </LinearGradient>
        </Animated.View>

        <Animated.View
          style={[
            styles.bottomSection,
            {
              opacity: bottomFade,
              transform: [{ translateY: bottomSlide }],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.getStartedButton}
            onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Auth' }] })}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientButton}
            >
              <Text style={styles.getStartedText}>Get Started</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Auth' }] })}>
              <Text style={styles.loginLink}>Login</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  waveContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
    borderBottomLeftRadius: 80,
    borderBottomRightRadius: 80,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 32,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 40,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D1D5DB',
  },
  dotActive: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  dotMedium: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  dotSmall: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#E5E7EB',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoBox: {
    width: 88,
    height: 88,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  logoWifi: {
    position: 'absolute',
    right: 18,
    top: 18,
  },
  brandName: {
    fontFamily: 'Poppins-Bold',
    fontSize: 52,
    color: colors.textPrimary,
  },
  brandHighlight: {
    color: colors.primary,
  },
  subtitle: {
    marginTop: 12,
    fontSize: 18,
    color: colors.textSecondary,
    fontFamily: 'Inter-Medium',
  },
  taglineContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  tagline: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 28,
    textAlign: 'center',
    color: colors.textPrimary,
  },
  heroCardWrapper: {
    marginTop: 20,
    marginBottom: 50,
  },
  heroCard: {
    width: 280,
    height: 160,
    borderRadius: 28,
    padding: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 12,
  },
  heroAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroLines: {
    flex: 1,
    marginLeft: 20,
  },
  heroLine: {
    height: 10,
    width: 100,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginBottom: 10,
  },
  heroNfc: {
    marginLeft: 10,
  },
  bottomSection: {
    width: '100%',
    marginTop: 'auto',
    paddingBottom: 40,
  },
  getStartedButton: {
    width: '100%',
    height: 56,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  gradientButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  getStartedText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: colors.white,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
  },
  loginLink: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.primary,
  },
});
