import React from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { Button } from '../../../components/ui';
import { colors } from '../../../theme/colors';
import { useCards } from '../../../core/hooks/useCards';
import { formatCardUrl } from '../../../utils/formatters';

interface ShareCardScreenProps {
  navigation: any;
  route: any;
}

export const ShareCardScreen: React.FC<ShareCardScreenProps> = ({ navigation, route }) => {
  const { cards } = useCards();
  const card = cards.find((item) => item.id === route.params?.cardId) || cards[0];
  const cardUrl = card ? formatCardUrl(card.slug) : 'https://tapone.app/arjun-mehta';

  const nativeShare = async (message = `Here is my TapOne card: ${cardUrl}`) => {
    await Share.share({ title: card?.title || 'TapOne Card', message, url: cardUrl });
  };

  const actions = [
    { label: 'Download QR', icon: 'download-outline', onPress: () => Alert.alert('QR ready', 'QR export can be connected to media-library in production.') },
    { label: 'Copy Link', icon: 'copy-outline', onPress: () => Alert.alert('Copied', cardUrl) },
    { label: 'WhatsApp', icon: 'logo-whatsapp', onPress: () => nativeShare(`Let us connect on TapOne: ${cardUrl}`) },
    { label: 'LinkedIn', icon: 'logo-linkedin', onPress: () => nativeShare(`My digital business card: ${cardUrl}`) },
    { label: 'NFC Tap', icon: 'radio-outline', onPress: () => Alert.alert('NFC', 'Hold your NFC card near a phone to open this TapOne profile.') },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.textPrimary} /></TouchableOpacity>
        <Text style={styles.title}>Share Card</Text>
        <TouchableOpacity style={styles.iconButton} onPress={() => nativeShare()}><Ionicons name="share-outline" size={21} color={colors.textPrimary} /></TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#111827', '#312E81']} style={styles.qrHero}>
          <Text style={styles.heroTitle}>{card?.profile.name || 'TapOne Card'}</Text>
          <Text style={styles.heroSub}>{card?.profile.jobTitle || 'Premium digital identity'}</Text>
          <View style={styles.qrBox}>
            <QRCode value={cardUrl} size={210} color="#111827" backgroundColor="#FFFFFF" />
          </View>
          <Text style={styles.scanText}>Scan to open profile</Text>
        </LinearGradient>

        <View style={styles.linkCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.linkLabel}>Share link</Text>
            <Text numberOfLines={1} style={styles.linkText}>{cardUrl}</Text>
          </View>
          <TouchableOpacity style={styles.copyButton} onPress={() => Alert.alert('Copied', cardUrl)}>
            <Ionicons name="copy-outline" size={18} color={colors.white} />
          </TouchableOpacity>
        </View>

        <View style={styles.grid}>
          {actions.map((item) => (
            <TouchableOpacity key={item.label} style={styles.action} onPress={item.onPress}>
              <View style={styles.actionIcon}><Ionicons name={item.icon as any} size={23} color="#4F46E5" /></View>
              <Text style={styles.actionText}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button title="Share with system sheet" size="lg" fullWidth onPress={() => nativeShare()} icon={<Ionicons name="paper-plane-outline" size={20} color={colors.white} />} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { backgroundColor: '#F8FAFC', flex: 1 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 18, paddingTop: 8 },
  iconButton: { alignItems: 'center', backgroundColor: colors.white, borderColor: colors.border, borderRadius: 18, borderWidth: 1, height: 44, justifyContent: 'center', width: 44 },
  title: { color: colors.textPrimary, fontFamily: 'Poppins-SemiBold', fontSize: 20 },
  content: { padding: 20, paddingBottom: 110 },
  qrHero: { alignItems: 'center', borderRadius: 32, padding: 22 },
  heroTitle: { color: colors.white, fontFamily: 'Poppins-SemiBold', fontSize: 22 },
  heroSub: { color: 'rgba(255,255,255,0.68)', fontFamily: 'Inter-Regular', fontSize: 13, marginTop: 4 },
  qrBox: { backgroundColor: colors.white, borderRadius: 30, marginTop: 24, padding: 18 },
  scanText: { color: 'rgba(255,255,255,0.72)', fontFamily: 'Inter-SemiBold', fontSize: 13, marginTop: 18 },
  linkCard: { alignItems: 'center', backgroundColor: colors.white, borderRadius: 22, flexDirection: 'row', gap: 12, marginTop: 18, padding: 16 },
  linkLabel: { color: colors.textMuted, fontFamily: 'Inter-SemiBold', fontSize: 12, textTransform: 'uppercase' },
  linkText: { color: colors.textPrimary, fontFamily: 'Inter-Medium', fontSize: 14, marginTop: 4 },
  copyButton: { alignItems: 'center', backgroundColor: colors.textPrimary, borderRadius: 16, height: 44, justifyContent: 'center', width: 44 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginVertical: 18 },
  action: { alignItems: 'center', backgroundColor: colors.white, borderRadius: 22, flexBasis: '30%', flexGrow: 1, padding: 16 },
  actionIcon: { alignItems: 'center', backgroundColor: '#EEF2FF', borderRadius: 18, height: 46, justifyContent: 'center', marginBottom: 10, width: 46 },
  actionText: { color: colors.textPrimary, fontFamily: 'Inter-SemiBold', fontSize: 12, textAlign: 'center' },
});
