import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../theme/colors';
import { useCards } from '../../../core/hooks/useCards';
import { formatNumber } from '../../../utils/formatters';
import { SocialLinks } from '../../../types/user';
import type { RootStackNavProp, RootStackRouteProp } from '../../../core/navigation/types';

interface CardDetailScreenProps {
  navigation: RootStackNavProp<'CardDetail'>;
  route: RootStackRouteProp<'CardDetail'>;
}

export const CardDetailScreen: React.FC<CardDetailScreenProps> = ({
  navigation,
  route,
}) => {
  const { cardId } = route.params || {};
  const { cards } = useCards();
  const card = cards?.find((c) => c.id === cardId);

  const profile = card?.profile;
  const socialLinks = card?.socialLinks || {};

  const socialItems = [
    { key: 'linkedin' as keyof SocialLinks, icon: 'logo-linkedin' as const, label: 'LinkedIn', color: '#0A66C2' },
    { key: 'twitter' as keyof SocialLinks, icon: 'logo-twitter' as const, label: 'Twitter', color: '#1DA1F2' },
    { key: 'instagram' as keyof SocialLinks, icon: 'logo-instagram' as const, label: 'Instagram', color: '#E4405F' },
    { key: 'github' as keyof SocialLinks, icon: 'logo-github' as const, label: 'GitHub', color: '#333' },
  ].filter((s) => socialLinks[s.key]);

  const handleOpenLink = (url: string) => {
    if (url) {
      Linking.openURL(url.startsWith('http') ? url : `https://${url}`);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={['#632CCE', '#966EE0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientHeader}
        >
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={24} color={colors.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Card Details</Text>
            <TouchableOpacity style={styles.shareButton} activeOpacity={0.7}>
              <Ionicons name="share-outline" size={22} color={colors.white} />
            </TouchableOpacity>
          </View>

          <View style={styles.avatarSection}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color={colors.white} />
            </View>
            <Text style={styles.name}>{profile?.name || 'No Name'}</Text>
            {profile?.jobTitle ? (
              <Text style={styles.role}>{profile.jobTitle}</Text>
            ) : null}
            {profile?.company ? (
              <Text style={styles.company}>{profile.company}</Text>
            ) : null}
            {profile?.location ? (
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={14} color="rgba(255,255,255,0.8)" />
                <Text style={styles.locationText}>{profile.location}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="eye-outline" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{formatNumber(0)}</Text>
              <Text style={styles.statLabel}>Views</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="bookmark-outline" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{formatNumber(0)}</Text>
              <Text style={styles.statLabel}>Saves</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="share-social-outline" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{formatNumber(0)}</Text>
              <Text style={styles.statLabel}>Shares</Text>
            </View>
          </View>
        </LinearGradient>

        {profile?.bio ? (
          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.aboutText}>{profile.bio}</Text>
          </View>
        ) : null}

        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Contact</Text>
          {profile?.phone ? (
            <TouchableOpacity
              style={styles.infoRow}
              activeOpacity={0.7}
              onPress={() => handleOpenLink(`tel:${profile.phone}`)}
            >
              <View style={styles.infoIcon}>
                <Ionicons name="call-outline" size={18} color={colors.primary} />
              </View>
              <Text style={styles.infoText}>{profile.phone}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
          {profile?.email ? (
            <TouchableOpacity
              style={styles.infoRow}
              activeOpacity={0.7}
              onPress={() => handleOpenLink(`mailto:${profile.email}`)}
            >
              <View style={styles.infoIcon}>
                <Ionicons name="mail-outline" size={18} color={colors.primary} />
              </View>
              <Text style={styles.infoText}>{profile.email}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
          {profile?.website ? (
            <TouchableOpacity
              style={styles.infoRow}
              activeOpacity={0.7}
              onPress={() => handleOpenLink(profile.website)}
            >
              <View style={styles.infoIcon}>
                <Ionicons name="globe-outline" size={18} color={colors.primary} />
              </View>
              <Text style={styles.infoText}>{profile.website}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
          {profile?.location ? (
            <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
              <View style={styles.infoIcon}>
                <Ionicons name="location-outline" size={18} color={colors.primary} />
              </View>
              <Text style={styles.infoText}>{profile.location}</Text>
            </View>
          ) : null}
        </View>

        {socialItems.length > 0 ? (
          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>Social Links</Text>
            {socialItems.map((social) => (
              <TouchableOpacity
                key={social.key}
                style={styles.socialRow}
                activeOpacity={0.7}
                onPress={() => handleOpenLink(socialLinks[social.key] || '')}
              >
                <View style={[styles.socialIcon, { backgroundColor: social.color + '15' }]}>
                  <Ionicons name={social.icon} size={20} color={social.color} />
                </View>
                <View style={styles.socialInfo}>
                  <Text style={styles.socialLabel}>{social.label}</Text>
                  <Text style={styles.socialHandle} numberOfLines={1}>
                    {socialLinks[social.key]}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        <View style={styles.buttonGroup}>
          <TouchableOpacity activeOpacity={0.85} style={styles.saveContactWrapper}>
            <LinearGradient
              colors={['#632CCE', '#7B42F6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveContactBtn}
            >
              <Ionicons name="person-add-outline" size={20} color={colors.white} />
              <Text style={styles.saveContactText}>Save Contact</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.shareCardBtn}
            onPress={() => navigation.navigate('ShareCard', { cardId })}
          >
            <Ionicons name="share-outline" size={18} color={colors.primary} />
            <Text style={styles.shareCardText}>Share Card</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  gradientHeader: {
    paddingTop: 12,
    paddingBottom: 32,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.white,
  },
  shareButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
    marginBottom: 16,
  },
  name: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 26,
    color: colors.white,
    marginBottom: 4,
  },
  role: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 2,
  },
  company: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    marginHorizontal: 20,
    paddingVertical: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  statValue: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: colors.white,
    marginTop: 4,
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  aboutText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoText: {
    flex: 1,
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: colors.textPrimary,
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  socialIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  socialInfo: {
    flex: 1,
  },
  socialLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.textPrimary,
  },
  socialHandle: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textMuted,
  },
  buttonGroup: {
    paddingHorizontal: 20,
    marginTop: 24,
    gap: 12,
  },
  saveContactWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  saveContactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  saveContactText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: colors.white,
  },
  shareCardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.white,
    gap: 8,
  },
  shareCardText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: colors.primary,
  },
});
