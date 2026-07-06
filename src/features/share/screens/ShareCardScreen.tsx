import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { colors } from '../../../theme/colors';
import { typography } from '../../../theme/typography';
import { useCards } from '../../../core/hooks/useCards';
import { formatCardUrl } from '../../../utils/formatters';

interface ShareCardScreenProps {
  navigation: any;
  route: any;
}

export const ShareCardScreen: React.FC<ShareCardScreenProps> = ({
  navigation,
  route,
}) => {
  const { cardId } = route.params;
  const { cards } = useCards();
  const card = cards.find((c: any) => c.id === cardId);
  const cardUrl = card ? formatCardUrl(card.slug) : 'tapone.app/u/arjunmehta';
  const qrRef = useRef(null);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out my digital business card: ${cardUrl}`,
        url: cardUrl,
        title: card?.title || 'My Business Card',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const shareOptions = [
    {
      icon: 'link-outline',
      title: 'Share via Link',
      subtitle: 'Anyone with the link can view your card',
      onPress: handleShare,
    },
    {
      icon: 'qr-code-outline',
      title: 'Share via QR Code',
      subtitle: 'Generate a QR code to share your card',
      onPress: () => {},
    },
    {
      icon: 'radio-outline',
      title: 'Share via NFC',
      subtitle: 'Tap your NFC card on someone\'s phone',
      onPress: () => {},
    },
    {
      icon: 'mail-outline',
      title: 'Share via Email',
      subtitle: 'Send your card via email',
      onPress: () => {},
    },
    {
      icon: 'apps-outline',
      title: 'Share via Apps',
      subtitle: 'Share your card through other apps',
      onPress: handleShare,
    },
  ];

  const socialApps = [
    { icon: 'logo-whatsapp', label: 'WhatsApp', color: '#25D366' },
    { icon: 'chatbubble', label: 'Messenger', color: '#0084FF' },
    { icon: 'logo-instagram', label: 'Instagram', color: '#E4405F' },
    { icon: 'mail', label: 'Email', color: '#EA4335' },
    { icon: 'ellipsis-horizontal', label: 'More', color: colors.textMuted },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Share Your Card</Text>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.content}>
        <Text style={styles.subtitle}>Choose a method to share your card</Text>

        <View style={styles.shareOptions}>
          {shareOptions.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={styles.shareOption}
              onPress={option.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.shareIcon}>
                <Ionicons name={option.icon as any} size={22} color={colors.primary} />
              </View>
              <View style={styles.shareInfo}>
                <Text style={styles.shareTitle}>{option.title}</Text>
                <Text style={styles.shareSubtitle}>{option.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.linkSection}>
          <Text style={styles.linkLabel}>Your Card Link</Text>
          <View style={styles.linkContainer}>
            <Text style={styles.linkText} numberOfLines={1}>
              {cardUrl}
            </Text>
            <TouchableOpacity style={styles.copyButton}>
              <Text style={styles.copyButtonText}>Copy</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.socialSection}>
          <View style={styles.socialApps}>
            {socialApps.map((app, index) => (
              <TouchableOpacity key={index} style={styles.socialApp}>
                <View style={[styles.socialIcon, { backgroundColor: app.color + '15' }]}>
                  <Ionicons name={app.icon as any} size={22} color={app.color} />
                </View>
                <Text style={styles.socialLabel}>{app.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: colors.textPrimary,
  },
  headerRight: {
    width: 36,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 20,
  },
  shareOptions: {
    backgroundColor: colors.white,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  shareOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  shareIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  shareInfo: {
    flex: 1,
  },
  shareTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  shareSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textSecondary,
  },
  linkSection: {
    marginBottom: 24,
  },
  linkLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  linkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  linkText: {
    flex: 1,
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textPrimary,
    marginRight: 12,
  },
  copyButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  copyButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: colors.white,
  },
  socialSection: {
    marginBottom: 24,
  },
  socialApps: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  socialApp: {
    alignItems: 'center',
    gap: 6,
  },
  socialIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: colors.textSecondary,
  },
});
