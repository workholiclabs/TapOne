import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../theme/colors';
import { useAuth } from '../../../core/hooks/useAuth';
import { useCards } from '../../../core/hooks/useCards';
import { useResponsive } from '../../../core/hooks/useResponsive';
import { formatNumber } from '../../../utils/formatters';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const { cards, isLoading: cardsLoading } = useCards();
  const { wp, fontScale } = useResponsive();
  const [refreshing, setRefreshing] = useState(false);

  const activeCard = cards?.find((c) => c.isActive) || cards?.[0];

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning,';
    if (hour < 17) return 'Good afternoon,';
    return 'Good evening,';
  };

  const quickActions = [
    { icon: 'qr-code-outline', label: 'Share via QR', route: 'ShareCard' },
    { icon: 'radio-outline', label: 'NFC Card', route: 'ShareCard' },
    { icon: 'card-outline', label: 'My Cards', route: 'Cards' },
    { icon: 'bar-chart-outline', label: 'Analytics', route: 'Leads' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.menuButton} activeOpacity={0.7}>
            <Ionicons name="menu" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.brandName}>
            Tap<Text style={styles.brandHighlight}>One</Text>
          </Text>
          <TouchableOpacity style={styles.notificationButton} activeOpacity={0.7}>
            <Ionicons name="notifications-outline" size={22} color={colors.textPrimary} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        <View style={styles.greetingSection}>
          <Text style={styles.greeting}>{getGreeting()} 👋</Text>
          <View style={styles.nameRow}>
            <Text style={styles.userName}>{user?.displayName || 'User'}</Text>
            <View style={styles.proBadge}>
              <Text style={styles.proText}>Pro Plan</Text>
            </View>
          </View>
        </View>

        <View style={styles.cardSection}>
          <View style={styles.cardSectionHeader}>
            <Text style={styles.sectionTitle}>Your Card</Text>
            <View style={styles.activeBadge}>
              <Text style={styles.activeText}>Active</Text>
            </View>
          </View>

          <LinearGradient
            colors={['#632CCE', '#966EE0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.mainCard}
          >
            <View style={styles.mainCardContent}>
              <View style={styles.cardAvatarSection}>
                <View style={styles.cardAvatar}>
                  <Ionicons name="person" size={32} color={colors.white} />
                </View>
                <View style={styles.cardUserInfo}>
                  <Text style={styles.cardUserName}>
                    {activeCard?.profile?.name || user?.displayName || 'Your Name'}
                  </Text>
                  <Text style={styles.cardUserRole}>
                    {activeCard?.profile?.jobTitle || 'Job Title'}
                  </Text>
                  <Text style={styles.cardUserCompany}>
                    {activeCard?.profile?.company || 'Company'}
                  </Text>
                </View>
              </View>

              <View style={styles.cardActions}>
                <TouchableOpacity style={styles.cardActionBtn} activeOpacity={0.7}>
                  <Ionicons name="call" size={18} color={colors.white} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.cardActionBtn} activeOpacity={0.7}>
                  <Ionicons name="mail" size={18} color={colors.white} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.cardActionBtn} activeOpacity={0.7}>
                  <Ionicons name="globe" size={18} color={colors.white} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.cardActionBtn} activeOpacity={0.7}>
                  <Ionicons name="location" size={18} color={colors.white} />
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.shareBtnWrapper}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('ShareCard', { cardId: activeCard?.id || '' })
            }
          >
            <LinearGradient
              colors={['#632CCE', '#7B42F6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.shareBtn}
            >
              <Ionicons name="share-outline" size={18} color={colors.white} />
              <Text style={styles.shareBtnText}>Share Card</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.editBtn}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('EditCard', { cardId: activeCard?.id || '' })
            }
          >
            <Ionicons name="pencil-outline" size={18} color={colors.textPrimary} />
            <Text style={styles.editBtnText}>Edit Card</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>Quick Actions</Text>
        <View style={styles.quickActions}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={styles.actionItem}
              activeOpacity={0.7}
              onPress={() => {
                if (action.route === 'ShareCard') {
                  navigation.navigate('ShareCard', { cardId: activeCard?.id || '' });
                } else {
                  navigation.navigate(action.route);
                }
              }}
            >
              <View style={styles.actionIcon}>
                <Ionicons name={action.icon as any} size={24} color={colors.primary} />
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity activeOpacity={0.9} style={styles.upgradeWrapper}>
          <LinearGradient
            colors={['#632CCE', '#A78BFA']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.upgradeCard}
          >
            <View style={styles.upgradeContent}>
              <View style={styles.upgradeIconWrap}>
                <Ionicons name="diamond" size={22} color={colors.white} />
              </View>
              <View style={styles.upgradeInfo}>
                <Text style={styles.upgradeTitle}>Upgrade to Premium</Text>
                <Text style={styles.upgradeSubtitle}>
                  Unlock advanced features, premium templates & analytics
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.white} />
            </View>
          </LinearGradient>
        </TouchableOpacity>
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
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    marginBottom: 16,
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  brandName: {
    fontFamily: 'Poppins-Bold',
    fontSize: 22,
    color: colors.primary,
  },
  brandHighlight: {
    color: colors.primary,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.error,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  greetingSection: {
    marginBottom: 20,
  },
  greeting: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  userName: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 24,
    color: colors.textPrimary,
  },
  proBadge: {
    backgroundColor: colors.lavender,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  proText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
    color: colors.primary,
  },
  cardSection: {
    marginBottom: 16,
  },
  cardSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: colors.textPrimary,
  },
  activeBadge: {
    backgroundColor: colors.successLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
    color: colors.success,
  },
  mainCard: {
    borderRadius: 24,
    padding: 20,
    minHeight: 180,
    shadowColor: '#632CCE',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  mainCardContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardAvatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
  },
  cardAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    marginRight: 16,
  },
  cardUserInfo: {
    flex: 1,
  },
  cardUserName: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 20,
    color: colors.white,
    marginBottom: 2,
  },
  cardUserRole: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 2,
  },
  cardUserCompany: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  cardActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  shareBtnWrapper: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 6,
  },
  shareBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.white,
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  editBtnText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.textPrimary,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionItem: {
    alignItems: 'center',
    width: '22%',
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#632CCE',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  actionLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  upgradeWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  upgradeCard: {
    padding: 16,
  },
  upgradeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  upgradeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  upgradeInfo: {
    flex: 1,
    marginRight: 8,
  },
  upgradeTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.white,
    marginBottom: 2,
  },
  upgradeSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
  },
});
