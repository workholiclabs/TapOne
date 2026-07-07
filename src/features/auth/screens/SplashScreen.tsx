import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface SplashScreenProps {
  navigation: any;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ navigation }) => {
  const logoSize = useMemo(() => Math.min(170, Math.max(140, SCREEN_WIDTH * 0.28)), []);
  const cardWrapWidth = useMemo(() => Math.min(340, SCREEN_WIDTH * 0.86), []);

  return (
    <View style={styles.container}>
      {/* Top wave */}
      <LinearGradient
        colors={['#FFFFFF', '#F3E8FF']}
        style={styles.waveWrap}
        pointerEvents="none"
      >
        <View style={styles.wave} />
      </LinearGradient>

      {/* Small centered diamonds */}
      <View style={styles.topDiamonds} pointerEvents="none">
        <View style={[styles.diamond, { top: 22, left: SCREEN_WIDTH / 2 - 8 }]} />
        <View style={[styles.diamond, { top: 10, left: SCREEN_WIDTH / 2 - 28 }]} />
        <View style={[styles.diamond, { top: 10, left: SCREEN_WIDTH / 2 + 12 }]} />
      </View>

      {/* Logo */}
      <View style={styles.logoRow}>
        <Text style={[styles.logoText, { fontSize: Math.min(54, Math.max(44, SCREEN_WIDTH * 0.11)) }]}>TapOne</Text>
      </View>

      {/* Subtitle */}
      <Text style={styles.subtitle}>Smart Digital Business Cards</Text>

      {/* Connect. Share. Grow. Always up to date. */}
      <View style={styles.kickerBlock}>
        <Text style={styles.kickerMain}>Connect. Share. Grow.</Text>
        <Text style={styles.kickerSub}>Always up to date.</Text>
      </View>

      {/* Illustration block */}
      <View style={[styles.illustrationWrap, { width: cardWrapWidth }]}>
        {/* Floating purple diamonds around illustration */}
        <View style={styles.floaters} pointerEvents="none">
          <View style={[styles.floaterDiamond, { left: -12, top: 22, transform: [{ rotate: '45deg' }] }]} />
          <View style={[styles.floaterDiamond, { right: -10, top: 56, transform: [{ rotate: '45deg' }] }]} />
          <View style={[styles.floaterDiamond, { left: 8, top: 190, transform: [{ rotate: '45deg' }] }]} />
          <View style={[styles.floaterDiamond, { right: 18, top: 200, transform: [{ rotate: '45deg' }] }]} />
          <View style={[styles.floaterDiamondSmall, { left: 40, top: 120, transform: [{ rotate: '45deg' }] }]} />
          <View style={[styles.floaterDiamondSmall, { right: 40, top: 138, transform: [{ rotate: '45deg' }] }]} />
        </View>

        {/* 3D NFC card illustration */}
        <View style={styles.nfcStack}>
          {/* back glow */}
          <LinearGradient
            colors={['rgba(124,58,237,0.22)', 'rgba(79,70,229,0.10)']}
            style={styles.nfcGlow}
          />

          <View style={styles.nfcCardBack}>
            <LinearGradient
              colors={['#F5F3FF', '#EFE7FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.nfcCardBackInner}
            >
              <View style={styles.nfcBackTop}>
                <View style={styles.nfcLogoDot} />
                <Text style={styles.nfcBackLabel}>TAP.ONE</Text>
              </View>
              <View style={styles.nfcChipArea}>
                <View style={styles.nfcChip} />
                <View style={styles.nfcNfcLines}>
                  <View style={styles.nfcLine} />
                  <View style={styles.nfcLine} />
                  <View style={styles.nfcLine} />
                </View>
              </View>
            </LinearGradient>
          </View>

          <View style={styles.nfcCardFront}>
            <LinearGradient
              colors={['#111827', '#4F46E5', '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.nfcCardFrontInner}
            >
              <View style={styles.frontHeader}>
                <Text style={styles.frontLogo}>TapOne</Text>
                <View style={styles.frontBadge}>
                </View>
              </View>

              <View style={styles.frontAvatarWrap}>
                <View style={styles.frontAvatar}>
                  <Ionicons name="person" size={18} color={colors.textMuted} />
                </View>
              </View>

              <View style={styles.frontLines}>
                <View style={styles.frontName} />
                <View style={styles.frontRole} />
                <View style={styles.frontMeta} />
              </View>

              {/* NFC waves */}
              <View style={styles.frontWaves} pointerEvents="none">
                <View style={[styles.waveRing, { borderColor: 'rgba(255,255,255,0.35)' }]} />
                <View style={[styles.waveRing, { borderColor: 'rgba(167,139,250,0.55)' }]} />
                <View style={[styles.waveRing, { borderColor: 'rgba(124,58,237,0.55)' }]} />
              </View>
            </LinearGradient>

            {/* faux perspective shadow */}
            <View style={styles.frontShadow} />
          </View>
        </View>
      </View>

      {/* CTA */}
      <View style={styles.ctaWrap}>
        <TouchableOpacity
          style={styles.ctaButton}
          activeOpacity={0.9}
          onPress={() => navigation.replace('Login')}
        >
          <LinearGradient
            colors={['#111827', colors.primary, '#7C3AED']}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaText}>Get Started</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Bottom login row */}
      <View style={styles.bottomRow}>
        <Text style={styles.bottomText}>Already have an account?</Text>
        <TouchableOpacity onPress={() => navigation.replace('Login')}>
          <Text style={styles.bottomLink}>Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 8,
  },

  waveWrap: {
    position: 'absolute',
    top: -20,
    left: 0,
    right: 0,
    height: 190,
    alignItems: 'center',
  },
  wave: {
    width: '120%',
    height: 130,
    backgroundColor: 'rgba(124,58,237,0.10)',
    borderBottomLeftRadius: 140,
    borderBottomRightRadius: 140,
    marginTop: 30,
  },

  topDiamonds: {
    position: 'absolute',
    top: 54,
    width: SCREEN_WIDTH,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },

  diamond: {
    width: 16,
    height: 16,
    borderRadius: 4,
    backgroundColor: 'rgba(124,58,237,0.32)',
    transform: [{ rotate: '45deg' }],
    shadowColor: '#7C3AED',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },

  logoRow: {
    marginTop: 86,
    alignItems: 'center',
  },
  logoText: {
    fontFamily: 'Poppins-Bold',
    color: colors.textPrimary,
    letterSpacing: -0.4,
    includeFontPadding: false,
  },

  subtitle: {
    marginTop: 10,
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
  },

  kickerBlock: {
    marginTop: 22,
    alignItems: 'center',
  },
  kickerMain: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  kickerSub: {
    marginTop: 6,
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },

  illustrationWrap: {
    marginTop: 18,
    alignItems: 'center',
  },

  floaters: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  floaterDiamond: {
    width: 18,
    height: 18,
    borderRadius: 5,
    backgroundColor: 'rgba(124,58,237,0.22)',
    shadowColor: '#7C3AED',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
    position: 'absolute',
  },
  floaterDiamondSmall: {
    width: 12,
    height: 12,
    borderRadius: 4,
    backgroundColor: 'rgba(124,58,237,0.20)',
    shadowColor: '#7C3AED',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
    position: 'absolute',
  },

  nfcStack: {
    width: '100%',
    height: 350,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  nfcGlow: {
    position: 'absolute',
    width: '88%',
    height: 250,
    borderRadius: 36,
    top: 38,
    opacity: 1,
    transform: [{ perspective: 700 }, { rotateX: '14deg' }],
  },

  nfcCardBack: {
    position: 'absolute',
    width: '86%',
    height: 220,
    borderRadius: 22,
    backgroundColor: '#F3E8FF',
    top: 78,
    transform: [{ translateY: 16 }, { translateX: 6 }, { rotate: '6deg' }],
    shadowColor: '#7C3AED',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
    elevation: 4,
  },
  nfcCardBackInner: {
    flex: 1,
    borderRadius: 22,
    padding: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(124,58,237,0.18)',
  },
  nfcBackTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 22,
  },
  nfcLogoDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(124,58,237,0.35)',
    shadowColor: '#7C3AED',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
  nfcBackLabel: {
    fontFamily: 'Inter-SemiBold',
    color: 'rgba(17,24,39,0.65)',
    fontSize: 12,
    letterSpacing: 1,
  },
  nfcChipArea: {
    marginTop: 6,
    alignItems: 'center',
  },
  nfcChip: {
    width: 76,
    height: 76,
    borderRadius: 18,
    backgroundColor: 'rgba(124,58,237,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(124,58,237,0.25)',
    marginBottom: 14,
  },
  nfcNfcLines: {
    width: '78%',
    gap: 8,
  },
  nfcLine: {
    height: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(124,58,237,0.12)',
  },

  nfcCardFront: {
    position: 'absolute',
    width: '88%',
    height: 240,
    borderRadius: 26,
    top: 58,
    transform: [{ translateY: 0 }, { translateX: -2 }, { rotate: '-2deg' }],
    shadowColor: '#111827',
    shadowOpacity: 0.22,
    shadowRadius: 26,
    shadowOffset: { width: 0, height: 16 },
    elevation: 7,
  },
  nfcCardFrontInner: {
    flex: 1,
    borderRadius: 26,
    padding: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  frontShadow: {
    position: 'absolute',
    bottom: -12,
    left: 18,
    right: 18,
    height: 24,
    borderRadius: 18,
    backgroundColor: 'rgba(17,24,39,0.18)',
    transform: [{ rotateX: '70deg' }],
  },

  frontHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  frontLogo: {
    fontFamily: 'Poppins-SemiBold',
    color: colors.white,
    fontSize: 18,
  },
  frontBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(124,58,237,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },

  frontAvatarWrap: {
    marginTop: 18,
    alignItems: 'flex-start',
  },
  frontAvatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },

  frontLines: {
    marginTop: 10,
  },
  frontName: {
    width: '72%',
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginBottom: 10,
  },
  frontRole: {
    width: '56%',
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(167,139,250,0.35)',
    marginBottom: 10,
  },
  frontMeta: {
    width: '64%',
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },

  frontWaves: {
    position: 'absolute',
    right: -10,
    bottom: 24,
    width: 130,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waveRing: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderStyle: 'dashed',
    opacity: 0.95,
  },

  ctaWrap: {
    width: '100%',
    marginTop: 18,
    paddingBottom: 10,
  },
  ctaButton: {
    width: '100%',
    borderRadius: 16,
    shadowColor: '#7C3AED',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  },
  ctaGradient: {
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  ctaText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: colors.white,
  },

  bottomRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingBottom: 18,
  },
  bottomText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
  },
  bottomLink: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.primary,
  },
});

