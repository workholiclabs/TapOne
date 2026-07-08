import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Modal,
  Dimensions,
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
  const { cardId } = route.params || { cardId: 'card-1' };
  const { cards } = useCards();
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);

  const card = useMemo(() => cards.find((c) => c.id === cardId) || cards[0], [cards, cardId]);
  const cardLink = card ? formatCardUrl(card.slug) : 'https://tapone.app/preview';

  const shareOptions = [
    { icon: 'qr-code-outline', label: 'QR Code', color: colors.primary, action: () => setShowQR(true) },
    { icon: 'radio-outline', label: 'NFC Tap', color: '#10B981', action: () => {} },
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
    await Share.share({ message: cardLink });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    try {
      await Share.share({
        message: `Check out my profile: ${cardLink}`,
        url: cardLink,
        title: card?.profile.name || 'My TapOne Card',
      });
    } catch {}
  };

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
          colors={['#632CCE', '#966EE0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.previewCard}
        >
          <View style={styles.previewContent}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color={colors.white} />
            </View>
            <Text style={styles.name}>{card?.profile.name || 'Your Name'}</Text>
            <Text style={styles.role}>{card?.profile.jobTitle || 'Your Role'}</Text>
            <Text style={styles.company}>{card?.profile.company || 'Your Company'}</Text>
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

        <View style={styles.linkCard}>
          <Text style={styles.linkLabel}>Your Card Link</Text>
          <View style={styles.linkRow}>
            <Text style={styles.linkText} numberOfLines={1}>
              {cardLink}
            </Text>
            <TouchableOpacity style={styles.copyButton} onPress={handleCopyLink}>
              <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={18} color={copied ? colors.success : colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Share to Apps</Text>
        <View style={styles.socialApps}>
          {socialApps.map((app, index) => (
            <TouchableOpacity key={index} style={styles.socialApp}>
              <View style={[styles.socialIcon, { backgroundColor: `${app.color}15` }]}>
                <Ionicons name={app.icon as any} size={28} color={app.color} />
              </View>
              <Text style={styles.socialLabel}>{app.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.shareAllButton} onPress={handleNativeShare}>
          <LinearGradient
            colors={['#632CCE', '#7B42F6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.shareAllGradient}
          >
            <Ionicons name="share-outline" size={20} color={colors.white} />
            <Text style={styles.shareAllText}>Share to All Contacts</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showQR} transparent animationType="slide" onRequestClose={() => setShowQR(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Scan QR Code</Text>
              <TouchableOpacity onPress={() => setShowQR(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <View style={styles.qrContainer}>
              <View style={styles.qrCard}>
                <QRCode value={cardLink} size={200} backgroundColor={colors.white} color={colors.primaryDark} />
              </View>
            </View>
            <Text style={styles.qrSubtext}>Point your camera to scan</Text>
            <TouchableOpacity style={styles.qrCloseButton} onPress={() => setShowQR(false)}>
              <LinearGradient
                colors={['#632CCE', '#7B42F6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.qrCloseGradient}
              >
                <Text style={styles.qrCloseText}>Done</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 100,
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
    borderRadius: 24,
    padding: 28,
    marginBottom: 28,
    shadowColor: '#632CCE',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  previewContent: {
    alignItems: 'center',
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
    marginBottom: 16,
  },
  name: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 24,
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
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 14,
  },
  shareOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  shareOption: {
    alignItems: 'center',
    width: '18%',
  },
  shareIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  shareLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  linkCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: colors.border,
  },
  linkLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  linkText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: colors.primary,
    flex: 1,
    marginRight: 10,
  },
  copyButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialApps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  socialApp: {
    alignItems: 'center',
    width: '22%',
  },
  socialIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  socialLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  shareAllButton: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  shareAllGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 10,
  },
  shareAllText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: colors.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 24,
    width: SCREEN_WIDTH - 48,
    alignItems: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 24,
  },
  modalTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
  },
  qrContainer: {
    marginBottom: 20,
  },
  qrCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  qrSubtext: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 24,
  },
  qrCloseButton: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
  },
  qrCloseGradient: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  qrCloseText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: colors.white,
  },
});
