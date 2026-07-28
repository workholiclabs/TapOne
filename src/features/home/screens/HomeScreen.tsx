import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Linking,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../theme/colors';
import { useAuth } from '../../../core/hooks/useAuth';
import { useCards } from '../../../core/hooks/useCards';
import { useDashboard } from '../../../core/hooks/useDashboard';
import { AppHeader } from '../../../components/ui/AppHeader';
import type { BottomTabNavProp } from '../../../core/navigation/types';

interface HomeScreenProps {
  navigation: BottomTabNavProp<'Home'>;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const { cards } = useCards();
  const { data: dashboard } = useDashboard(user?.uid);
  const [refreshing, setRefreshing] = useState(false);

  const activeCard = cards?.find((c) => c.isActive) || cards?.[0];

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning,';
    if (hour < 17) return 'Good afternoon,';
    return 'Good evening,';
  };

  const handleCall = () => {
    const phone = activeCard?.profile?.phone;
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    } else {
      Alert.alert('No Phone', 'Add a phone number to your card first.');
    }
  };

  const handleEmail = () => {
    const email = activeCard?.profile?.email || user?.email;
    if (email) {
      Linking.openURL(`mailto:${email}`);
    } else {
      Alert.alert('No Email', 'Add an email to your card first.');
    }
  };

  const handleWebsite = () => {
    const website = activeCard?.profile?.website;
    if (website) {
      Linking.openURL(website.startsWith('http') ? website : `https://${website}`);
    } else {
      Alert.alert('No Website', 'Add a website to your card first.');
    }
  };

  const handleLocation = () => {
    const location = activeCard?.profile?.location;
    if (location) {
      Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(location)}`);
    } else {
      Alert.alert('No Location', 'Add a location to your card first.');
    }
  };

  const quickActions = [
    {
      icon: 'card-outline',
      label: 'Create Card',
      color: colors.primary,
      onPress: () => navigation.navigate('Templates'),
    },
    {
      icon: 'share-outline',
      label: 'Share Card',
      color: '#7C3AED',
      onPress: () => {
        if (activeCard?.id) {
          navigation.navigate('ShareCard', { cardId: activeCard.id });
        } else {
          Alert.alert('No Card', 'Create a card first to share it.');
        }
      },
    },
    {
      icon: 'qr-code-outline',
      label: 'Scan QR',
      color: '#2563EB',
      onPress: () => {
        if (activeCard?.id) {
          navigation.navigate('ShareCard', { cardId: activeCard.id });
        } else {
          Alert.alert('No Card', 'Create a card first.');
        }
      },
    },
    {
      icon: 'radio-outline',
      label: 'NFC Card',
      color: '#059669',
      onPress: () => {
        if (activeCard?.id) {
          navigation.navigate('ShareCard', { cardId: activeCard.id });
        } else {
          Alert.alert('No Card', 'Create a card first.');
        }
      },
    },
  ];

  const stats = [
    { label: 'Cards', value: (dashboard?.totalCards ?? cards?.length ?? 0).toString(), trend: activeCard ? 'Active' : 'Create one', up: !!activeCard },
    { label: 'Views', value: (dashboard?.totalViews ?? 0).toString(), trend: 'Total', up: true },
    { label: 'Leads', value: (dashboard?.totalLeads ?? 0).toString(), trend: 'Total', up: true },
  ];

  const renderCardPreview = () => {
    const cardColor = activeCard?.settings?.theme?.primaryColor || colors.primary;
    const isGlass = activeCard?.settings?.theme?.style === 'glass';

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.cardWrapper}
        onPress={() => {
          if (activeCard?.id) {
            navigation.navigate('EditCard', { cardId: activeCard.id });
          } else {
            navigation.navigate('Templates');
          }
        }}
      >
        <LinearGradient
          colors={[cardColor, cardColor + '99']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.mainCard}
        >
          {isGlass && <View style={styles.glassOverlay} />}
          <View style={styles.cardTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardLabel}>My Card</Text>
              <Text style={styles.cardTitle}>
                {activeCard?.profile?.name || user?.displayName || 'Your Name'}
              </Text>
              <Text style={styles.cardSubtitle}>
                {activeCard?.profile?.jobTitle || 'Product Designer'}
              </Text>
              {activeCard?.profile?.company ? (
                <Text style={styles.cardCompany}>{activeCard.profile.company}</Text>
              ) : null}
            </View>
            {activeCard?.profile?.avatar ? (
              <Image source={{ uri: activeCard.profile.avatar }} style={styles.cardAvatarImage} />
            ) : (
              <View style={styles.cardAvatar}>
                <Ionicons name="person" size={28} color={colors.white} />
              </View>
            )}
          </View>

          <View style={styles.cardActions}>
            <TouchableOpacity style={styles.cardActionBtn} activeOpacity={0.7} onPress={handleCall}>
              <Ionicons name="call" size={16} color={colors.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardActionBtn} activeOpacity={0.7} onPress={handleEmail}>
              <Ionicons name="mail" size={16} color={colors.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardActionBtn} activeOpacity={0.7} onPress={handleWebsite}>
              <Ionicons name="globe" size={16} color={colors.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardActionBtn} activeOpacity={0.7} onPress={handleLocation}>
              <Ionicons name="location" size={16} color={colors.white} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.viewCardBtn}
            activeOpacity={0.8}
            onPress={() => {
              if (activeCard?.id) {
                navigation.navigate('ShareCard', { cardId: activeCard.id });
              }
            }}
          >
            <Text style={styles.viewCardText}>
              {activeCard ? 'Share My Card' : 'Create Your First Card'}
            </Text>
          </TouchableOpacity>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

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
        <AppHeader />

        <View style={styles.greetingSection}>
          <Text style={styles.greeting}>{getGreeting()} 👋</Text>
          <Text style={styles.userName}>{user?.displayName || 'John'}</Text>
        </View>

        {renderCardPreview()}

        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Quick Actions</Text>
        <View style={styles.quickActions}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={styles.actionItem}
              activeOpacity={0.7}
              onPress={action.onPress}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color + '15' }]}>
                <Ionicons name={action.icon as any} size={22} color={action.color} />
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.analyticsHeader}>
          <Text style={styles.sectionTitle}>Analytics Overview</Text>
          <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.navigate('Leads')}>
            <Text style={styles.thisMonth}>This Month ▾</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          {stats.map((stat, index) => (
            <TouchableOpacity
              key={index}
              style={styles.statCard}
              activeOpacity={0.7}
              onPress={() => navigation.navigate('Leads')}
            >
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statValue}>{stat.value}</Text>
              <View style={styles.trendRow}>
                <Ionicons
                  name={stat.up ? 'arrow-up' : 'arrow-down'}
                  size={12}
                  color={stat.up ? colors.success : colors.error}
                />
                <Text style={[styles.trendText, { color: stat.up ? colors.success : colors.error }]}>
                  {stat.trend}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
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
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  greetingSection: {
    marginBottom: 20,
  },
  greeting: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  userName: {
    fontFamily: 'Poppins-Bold',
    fontSize: 24,
    color: colors.textPrimary,
  },
  cardWrapper: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  mainCard: {
    padding: 20,
  },
  glassOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  cardLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
  },
  cardTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 20,
    color: colors.white,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  cardCompany: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
  },
  cardAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardAvatarImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  cardActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewCardBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  viewCardText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.white,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 12,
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
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  analyticsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  thisMonth: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.primary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 4,
  },
  statValue: {
    fontFamily: 'Poppins-Bold',
    fontSize: 20,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  trendText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
  },
});
