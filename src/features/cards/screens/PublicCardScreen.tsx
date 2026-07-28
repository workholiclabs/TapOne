import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery } from '@tanstack/react-query';

import { colors } from '../../../theme/colors';
import { getPublicCardBySlug } from '../../../services/cardService';
import { trackCardView, trackLinkClick } from '../../../services/analyticsService';
import { Card, CardSection } from '../../../types/card';
import type { RootStackNavProp, RootStackRouteProp } from '../../../core/navigation/types';

interface PublicCardScreenProps {
  navigation: RootStackNavProp<'PublicCard'>;
  route: RootStackRouteProp<'PublicCard'>;
}

export const PublicCardScreen: React.FC<PublicCardScreenProps> = ({ navigation, route }) => {
  const { slug } = route.params || {};
  const [viewTracked, setViewTracked] = useState(false);

  const { data: card, isLoading, error } = useQuery({
    queryKey: ['publicCard', slug],
    queryFn: () => getPublicCardBySlug(slug),
    enabled: !!slug,
  });

  useEffect(() => {
    if (card && !viewTracked) {
      trackCardView({
        cardId: card.id,
        cardOwnerId: card.userId,
        device: 'mobile',
        referrer: 'deep_link',
      }).catch(() => {});
      setViewTracked(true);
    }
  }, [card, viewTracked]);

  const handleLinkPress = async (url: string, linkId: string) => {
    try {
      await Linking.openURL(url);
      if (card) {
        trackLinkClick({
          linkId,
          cardId: card.id,
          cardOwnerId: card.userId,
          url,
        }).catch(() => {});
      }
    } catch {}
  };

  const handleSaveContact = () => {
    if (!card) return;
    const { profile } = card;
    const vCard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${profile.name}`,
      `ORG:${profile.company}`,
      `TITLE:${profile.jobTitle}`,
      profile.phone ? `TEL:${profile.phone}` : '',
      profile.email ? `EMAIL:${profile.email}` : '',
      profile.website ? `URL:${profile.website}` : '',
      profile.location ? `ADR:;;${profile.location};;;` : '',
      'END:VCARD',
    ].filter(Boolean).join('\n');

    Linking.openURL(`data:text/vcard;charset=utf-8,${encodeURIComponent(vCard)}`).catch(() => {});
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading card...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !card) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.lavender} />
          <Text style={styles.errorTitle}>Card Not Found</Text>
          <Text style={styles.errorSubtitle}>
            This card may have been removed or is no longer available.
          </Text>
          <TouchableOpacity
            style={styles.homeBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.homeBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const cardColor = card.settings?.theme?.primaryColor || colors.primary;
  const textColor = card.settings?.theme?.textColor || colors.textPrimary;
  const isGlass = card.settings?.theme?.style === 'glass';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={[cardColor, cardColor + 'CC']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          {isGlass && <View style={styles.glassOverlay} />}
          <View style={styles.headerContent}>
            {card.profile?.avatar ? (
              <Image source={{ uri: card.profile.avatar }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatarPlaceholder, { borderColor: 'rgba(255,255,255,0.3)' }]}>
                <Ionicons name="person" size={40} color={colors.white} />
              </View>
            )}
            <Text style={styles.name}>{card.profile?.name || 'Unknown'}</Text>
            {card.profile?.jobTitle ? (
              <Text style={styles.role}>{card.profile.jobTitle}</Text>
            ) : null}
            {card.profile?.company ? (
              <Text style={styles.company}>{card.profile.company}</Text>
            ) : null}
            {card.profile?.bio ? (
              <Text style={styles.bio}>{card.profile.bio}</Text>
            ) : null}
          </View>
        </LinearGradient>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: cardColor + '15' }]} onPress={handleSaveContact}>
            <Ionicons name="person-add-outline" size={20} color={cardColor} />
            <Text style={[styles.actionText, { color: cardColor }]}>Save Contact</Text>
          </TouchableOpacity>
          {card.profile?.phone ? (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#10B98115' }]}
              onPress={() => Linking.openURL(`tel:${card.profile.phone}`)}
            >
              <Ionicons name="call-outline" size={20} color="#10B981" />
              <Text style={[styles.actionText, { color: '#10B981' }]}>Call</Text>
            </TouchableOpacity>
          ) : null}
          {card.profile?.email ? (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#F59E0B15' }]}
              onPress={() => Linking.openURL(`mailto:${card.profile.email}`)}
            >
              <Ionicons name="mail-outline" size={20} color="#F59E0B" />
              <Text style={[styles.actionText, { color: '#F59E0B' }]}>Email</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {card.sections?.filter((s) => s.isVisible).map((section) => (
          <View key={section.id} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>{section.title}</Text>
            {section.type === 'text' && (
              <Text style={[styles.sectionContent, { color: textColor + 'CC' }]}>{section.content}</Text>
            )}
            {section.type === 'links' && section.items?.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.linkItem}
                onPress={() => item.url && handleLinkPress(item.url, item.id)}
              >
                <Ionicons name="link-outline" size={18} color={cardColor} />
                <Text style={[styles.linkText, { color: cardColor }]}>{item.title}</Text>
                <Ionicons name="open-outline" size={14} color={colors.textMuted} />
              </TouchableOpacity>
            ))}
            {section.type === 'portfolio' && section.items?.map((item) => (
              <View key={item.id} style={styles.portfolioItem}>
                {item.image && <Image source={{ uri: item.image }} style={styles.portfolioImage} />}
                <Text style={[styles.portfolioTitle, { color: textColor }]}>{item.title}</Text>
                {item.description && (
                  <Text style={[styles.portfolioDesc, { color: textColor + 'AA' }]}>{item.description}</Text>
                )}
                {item.url && (
                  <TouchableOpacity onPress={() => handleLinkPress(item.url!, item.id)}>
                    <Text style={[styles.portfolioLink, { color: cardColor }]}>View Project</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
            {section.type === 'services' && section.items?.map((item) => (
              <View key={item.id} style={styles.serviceItem}>
                <Ionicons name="checkmark-circle" size={18} color={cardColor} />
                <Text style={[styles.serviceText, { color: textColor }]}>{item.title}</Text>
              </View>
            ))}
          </View>
        ))}

        <View style={styles.socialSection}>
          {Object.entries(card.socialLinks || {}).map(([platform, url]) => {
            if (!url) return null;
            const iconMap: Record<string, string> = {
              linkedin: 'logo-linkedin',
              twitter: 'logo-twitter',
              instagram: 'logo-instagram',
              github: 'logo-github',
              website: 'globe-outline',
              youtube: 'logo-youtube',
              facebook: 'logo-facebook',
            };
            return (
              <TouchableOpacity
                key={platform}
                style={[styles.socialBtn, { backgroundColor: cardColor + '10' }]}
                onPress={() => handleLinkPress(url as string, platform)}
              >
                <Ionicons name={(iconMap[platform] || 'link-outline') as any} size={22} color={cardColor} />
                <Text style={[styles.socialLabel, { color: cardColor }]}>{platform}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.footer}>
          <Text style={styles.poweredBy}>Powered by TapOne</Text>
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  loadingText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 12,
  },
  errorTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 20,
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  homeBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  homeBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.white,
  },
  headerGradient: {
    padding: 32,
    paddingTop: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  glassOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    alignItems: 'center',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
    marginBottom: 16,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  name: {
    fontFamily: 'Poppins-Bold',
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
    marginBottom: 12,
  },
  bio: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    lineHeight: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  actionText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    marginBottom: 12,
  },
  sectionContent: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    lineHeight: 22,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 8,
    gap: 10,
  },
  linkText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    flex: 1,
  },
  portfolioItem: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  portfolioImage: {
    width: '100%',
    height: 160,
    borderRadius: 8,
    marginBottom: 12,
  },
  portfolioTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    marginBottom: 4,
  },
  portfolioDesc: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
  },
  portfolioLink: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
  },
  serviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10,
  },
  serviceText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
  },
  socialSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 20,
    marginTop: 28,
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  socialLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    textTransform: 'capitalize',
  },
  footer: {
    alignItems: 'center',
    marginTop: 32,
    paddingBottom: 16,
  },
  poweredBy: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textMuted,
  },
});
