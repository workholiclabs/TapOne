import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../theme/colors';
import { useCards } from '../../../core/hooks/useCards';
import { Card } from '../../../types/card';
import { AppHeader } from '../../../components/ui/AppHeader';
import type { BottomTabNavProp } from '../../../core/navigation/types';

interface MyCardsScreenProps {
  navigation: BottomTabNavProp<'Cards'>;
}

type TabType = 'all' | 'archived';

export const MyCardsScreen: React.FC<MyCardsScreenProps> = ({ navigation }) => {
  const { cards, archivedCards, isLoading, refreshCards, duplicateCard } = useCards();
  const [activeTab, setActiveTab] = useState<TabType>('all');

  const displayCards = activeTab === 'archived' ? archivedCards : cards;

  const renderCard = ({ item }: { item: Card }) => {
    const cardColor = item.settings?.theme?.primaryColor || colors.primary;
    const isGlass = item.settings?.theme?.style === 'glass';

    return (
      <TouchableOpacity
        style={styles.cardItem}
        onPress={() => navigation.navigate('EditCard', { cardId: item.id })}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={[cardColor, cardColor + '99']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cardGradient}
        >
          {isGlass && <View style={styles.glassOverlay} />}
          <View style={styles.cardContent}>
            {item.profile?.avatar ? (
              <Image source={{ uri: item.profile.avatar }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatar}>
                <Ionicons name="person" size={24} color={colors.white} />
              </View>
            )}
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{item.profile?.name || 'Untitled'}</Text>
              <Text style={styles.cardTitle}>{item.profile?.jobTitle || ''}</Text>
              <Text style={styles.cardCompany}>{item.profile?.company || ''}</Text>
            </View>
            <TouchableOpacity
              style={styles.moreButton}
              activeOpacity={0.7}
              onPress={(e) => {
                e.stopPropagation();
                Alert.alert('Card Options', 'Choose an action', [
                  { text: 'Edit', onPress: () => navigation.navigate('EditCard', { cardId: item.id }) },
                  { text: 'Share', onPress: () => navigation.navigate('ShareCard', { cardId: item.id }) },
                  { text: 'Duplicate', onPress: () => duplicateCard(item) },
                  { text: 'Cancel', style: 'cancel' },
                ]);
              }}
            >
              <Ionicons name="ellipsis-vertical" size={18} color={colors.white} />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconWrap}>
        <Ionicons
          name={activeTab === 'archived' ? 'archive-outline' : 'card-outline'}
          size={56}
          color={colors.lavender}
        />
      </View>
      <Text style={styles.emptyTitle}>
        {activeTab === 'archived' ? 'No Archived Cards' : 'No Cards Yet'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {activeTab === 'archived'
          ? 'Archived business cards will appear here.'
          : 'Create your first business card.'}
      </Text>
      {activeTab === 'all' && (
        <TouchableOpacity
          style={styles.emptyAction}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Templates')}
        >
          <LinearGradient
            colors={['#632CCE', '#7B42F6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.emptyActionGradient}
          >
            <Ionicons name="add" size={18} color={colors.white} />
            <Text style={styles.emptyActionText}>Create Card</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader
        showLogo={false}
        title="My Cards"
        rightIcon="add-circle-outline"
        onRightPress={() => navigation.navigate('Templates')}
      />

      <View style={styles.tabContainer}>
        {(['all', 'archived'] as TabType[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
            activeOpacity={0.7}
          >
            <Text
              style={[styles.tabText, activeTab === tab && styles.activeTabText]}
            >
              {tab === 'all' ? 'All Cards' : 'Archived'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={displayCards}
        renderItem={renderCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
        onRefresh={refreshCards}
        refreshing={isLoading}
      />

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('Templates')}
      >
        <LinearGradient
          colors={['#632CCE', '#7B42F6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabGradient}
        >
          <Ionicons name="add" size={28} color={colors.white} />
        </LinearGradient>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    paddingVertical: 12,
    marginRight: 24,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: colors.textMuted,
  },
  activeTabText: {
    fontFamily: 'Inter-SemiBold',
    color: colors.primary,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 100,
    flexGrow: 1,
  },
  cardItem: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardGradient: {
    padding: 16,
    minHeight: 100,
  },
  glassOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: colors.white,
    marginBottom: 1,
  },
  cardTitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 1,
  },
  cardCompany: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: 'rgba(255,255,255,0.65)',
  },
  moreButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 40,
  },
  emptyIconWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 24,
    textAlign: 'center',
  },
  emptyAction: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  emptyActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    gap: 6,
  },
  emptyActionText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: colors.white,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    shadowColor: '#632CCE',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  fabGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
