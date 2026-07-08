import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Image,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import QRCode from 'react-native-qrcode-svg';

import { colors } from '../../../theme/colors';
import { useCards } from '../../../core/hooks/useCards';
import { formatCardUrl } from '../../../utils/formatters';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ShareCardScreenProps {
  navigation: any;
  route: any;
}

export const ShareCardScreen: React.FC<ShareCardScreenProps> = ({ navigation, route }) => {
  const { cardId } = route.params || {};
  const { cards } = useCards();
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);

  const card = useMemo(() => cards.find((c) => c.id === cardId), [cards, cardId]);
  const cardLink = card ? formatCardUrl(card.slug) : 'https://tapone.app/preview';
  const cardColor = card?.settings?.theme?.primaryColor || colors.primary;
  const isGlass = card?.settings?.theme?.style === 'glass';

  const shareOptions = [
    { icon: 'qr-code-outline', label: 'QR Code', color: colors.primary, action: () => setShowQR(true) },
    { icon: 'radio-outline', label: 'NFC Tap', color: '#10B981', action: () => Alert.alert('NFC', 'Hold your phone near an NFC tag to share.') },
    { icon: 'link-outline', label: 'Copy Link', color: '#6366F1', action: () => handleCopyLink() },
    { icon: 'mail-outline', label: 'Email', color: '#F59E0B', action: () => handleNativeShare() },
    { icon: 'chatbubble-outline', label: 'Message', color: '#EC4899', action: () => handleNativeShare() },
  ];

  const socialApps = [
    { icon: 'logo-whatsapp', label: 'WhatsApp', color: '#25D366' },
    { icon: 'logo-linkedin', label: 'LinkedIn', color: '#0A66C2' },
    { icon: 'logo-twitter', label: 'Twitter', color: '#1DA1F2' },
    { icon: 'logo-instagram', label: 'Instagram', color: '#E4405F' },
  ];

  const handleCopyLink = async () => {
    try {
      await Share.share({ message: cardLink });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleNativeShare = async () => {
    try {
      await Share.share({
        message: `Check out my profile: ${cardLink}`,
        url: cardLink,
        title: card?.profile?.name || 'My TapOne Card',
      });
    } catch {}
  };

  if (!card) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Share Card</Text>
          <View style={{ width: 44 }} />
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="card-outline" size={64} color={colors.lavender} />
          <Text style={styles.emptyTitle}>No Card Found</Text>
          <Text style={styles.emptySubtitle}>Create a card first to share it.</Text>
          <TouchableOpacity
            style={styles.createBtn}
            onPress={() => navigation.navigate('Templates')}
          >
            <LinearGradient
              colors={['#632CCE', '#7B42F6']}
              style={styles.createBtnGradient}
            >
              <Text style={styles.createBtnText}>Create Card</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Share Card</Text>
          <View style={{ width: 44 }} />
        </View>

        <LinearGradient
          colors={[cardColor, cardColor + '99']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.previewCard}
        >
          {isGlass && <View style={styles.glassOverlay} />}
          <View style={styles.previewContent}>
            {card.profile?.avatar ? (
              <Image source={{ uri: card.profile.avatar }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatar}>
                <Ionicons name="person" size={40} color={colors.white} />
              </View>
            )}
            <Text style={styles.name}>{card.profile?.name || 'Your Name'}</Text>
            <Text style={styles.role}>{card.profile?.jobTitle || 'Your Role'}</Text>
            <Text style={styles.company}>{card.profile?.company || 'Your Company'}</Text>
          </View>
        </LinearGradient>

        <Text style={styles.sectionTitle}>Share via</Text>
        <View style={styles.shareOptions}>
          {shareOptions.map((option, index) => (
            <TouchableOpacity key={index} style={styles.shareOption} onPress={option.action}>
              <View style={[styles.shareIcon, { backgroundColor: `${option.color}18` }]}>
                <Ionicons name={option.icon as any} size={24} color={option.color} />
              </View>
              <Text style={styles.shareLabel}>{option.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Share on Social</Text>
        <View style={styles.socialRow}>
          {socialApps.map((app, index) => (
            <TouchableOpacity key={index} style={styles.socialBtn} onPress={handleNativeShare}>
              <View style={[styles.socialIcon, { backgroundColor: app.color + '15' }]}>
                <Ionicons name={app.icon as any} size={24} color={app.color} />
              </View>
              <Text style={styles.socialLabel}>{app.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {showQR && (
        <View style={styles.qrModal}>
          <View style={styles.qrContent}>
            <TouchableOpacity style={styles.qrClose} onPress={() => setShowQR(false)}>
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.qrTitle}>Scan QR Code</Text>
            <Text style={styles.qrSubtitle}>{card.profile?.name || 'My Card'}</Text>
            <View style={styles.qrCodeWrap}>
              <QRCode
                value={cardLink}
                size={200}
                color={colors.textPrimary}
                backgroundColor={colors.white}
              />
            </View>
            <Text style={styles.qrLink}>{cardLink}</Text>
            <TouchableOpacity style={styles.qrCopyBtn} onPress={handleCopyLink}>
              <Text style={styles.qrCopyText}>{copied ? 'Copied!' : 'Copy Link'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    marginBottom: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
  },
  previewCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  glassOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
  },
  previewContent: {
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  name: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 22,
    color: colors.white,
    marginBottom: 4,
  },
  role: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 2,
  },
  company: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  shareOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  shareOption: {
    alignItems: 'center',
    width: (SCREEN_WIDTH - 64) / 5,
  },
  shareIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  shareLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  socialBtn: {
    alignItems: 'center',
    width: '22%',
  },
  socialIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  socialLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 11,
    color: colors.textSecondary,
  },
  qrModal: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  qrContent: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 24,
    width: SCREEN_WIDTH - 60,
    alignItems: 'center',
  },
  qrClose: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  qrTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: 4,
    marginTop: 8,
  },
  qrSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 20,
  },
  qrCodeWrap: {
    padding: 16,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  qrLink: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 16,
    textAlign: 'center',
  },
  qrCopyBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
  },
  qrCopyText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.white,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
  },
  emptyTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 24,
  },
  createBtn: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  createBtnGradient: {
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  createBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: colors.white,
  },
});
