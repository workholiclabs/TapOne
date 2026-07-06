import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { typography } from '../../../theme/typography';
import { useCards } from '../../../core/hooks/useCards';
import { useUIStore } from '../../../store/uiStore';
import { useAuthStore } from '../../../store/authStore';

interface EditCardScreenProps {
  navigation: any;
  route: any;
}

type TabType = 'info' | 'design' | 'links' | 'social' | 'more';

export const EditCardScreen: React.FC<EditCardScreenProps> = ({
  navigation,
  route,
}) => {
  const { cardId } = route.params || {};
  const { cards, createCard, updateCard, isCreating, isUpdating } = useCards();
  const { showToast } = useUIStore();
  const user = useAuthStore((state) => state.user);
  const existingCard = cards.find((c: any) => c.id === cardId);

  const [activeTab, setActiveTab] = useState<TabType>('info');
  const [title, setTitle] = useState(existingCard?.title || '');
  const [name, setName] = useState(existingCard?.profile.name || user?.displayName || '');
  const [jobTitle, setJobTitle] = useState(existingCard?.profile.jobTitle || '');
  const [company, setCompany] = useState(existingCard?.profile.company || '');
  const [phone, setPhone] = useState(existingCard?.profile.phone || '');
  const [email, setEmail] = useState(existingCard?.profile.email || user?.email || '');
  const [website, setWebsite] = useState(existingCard?.profile.website || 'tapone.app');
  const [bio, setBio] = useState(existingCard?.profile.bio || '');

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'info', label: 'Info', icon: 'information-circle-outline' },
    { id: 'design', label: 'Design', icon: 'color-palette-outline' },
    { id: 'links', label: 'Links', icon: 'link-outline' },
    { id: 'social', label: 'Social', icon: 'share-social-outline' },
    { id: 'more', label: 'More', icon: 'ellipsis-horizontal-outline' },
  ];

  const handleSave = () => {
    if (!name || !jobTitle) {
      showToast('Please fill in required fields', 'error');
      return;
    }

    const cardData = {
      userId: user?.uid || '',
      title: title || `${name}'s Card`,
      profile: {
        name,
        jobTitle,
        company,
        bio,
        avatar: null,
        coverImage: null,
        email,
        phone,
        website,
        location: '',
      },
    };

    if (existingCard) {
      updateCard({ cardId: existingCard.id, updates: cardData });
      showToast('Card updated successfully', 'success');
    } else {
      createCard(cardData);
      showToast('Card created successfully', 'success');
    }
    navigation.goBack();
  };

  const renderInfoTab = () => (
    <ScrollView
      contentContainerStyle={styles.tabContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={32} color={colors.textMuted} />
        </View>
        <TouchableOpacity style={styles.cameraButton}>
          <Ionicons name="camera" size={16} color={colors.white} />
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Profile Information</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Full Name *</Text>
        <View style={styles.input}>
          <Text style={styles.inputText}>{name || 'Enter your name'}</Text>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Designation *</Text>
        <View style={styles.input}>
          <Text style={styles.inputText}>{jobTitle || 'Product Designer'}</Text>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Company</Text>
        <View style={styles.input}>
          <Text style={styles.inputText}>{company || 'TapConnect'}</Text>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Phone</Text>
        <View style={styles.input}>
          <Text style={styles.inputText}>{phone || '+91 98765 43210'}</Text>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Email</Text>
        <View style={styles.input}>
          <Text style={styles.inputText}>{email || 'arjunmehta@email.com'}</Text>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Website</Text>
        <View style={styles.input}>
          <Text style={styles.inputText}>{website || 'tapone.app'}</Text>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Bio</Text>
        <View style={[styles.input, styles.textArea]}>
          <Text style={styles.inputText}>
            {bio || 'I help brands design digital experiences that are intuitive, meaningful and impactful.'}
          </Text>
        </View>
      </View>
    </ScrollView>
  );

  const renderDesignTab = () => (
    <ScrollView contentContainerStyle={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Card Design</Text>
      <Text style={styles.placeholderText}>Choose a template and customize colors</Text>
    </ScrollView>
  );

  const renderLinksTab = () => (
    <ScrollView contentContainerStyle={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Custom Links</Text>
      <Text style={styles.placeholderText}>Add custom links to your card</Text>
    </ScrollView>
  );

  const renderSocialTab = () => (
    <ScrollView contentContainerStyle={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Social Links</Text>
      <Text style={styles.placeholderText}>Add your social media profiles</Text>
    </ScrollView>
  );

  const renderMoreTab = () => (
    <ScrollView contentContainerStyle={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>More Options</Text>
      <Text style={styles.placeholderText}>Advanced settings and options</Text>
    </ScrollView>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'info': return renderInfoTab();
      case 'design': return renderDesignTab();
      case 'links': return renderLinksTab();
      case 'social': return renderSocialTab();
      case 'more': return renderMoreTab();
      default: return renderInfoTab();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Card</Text>
        <TouchableOpacity style={styles.previewButton}>
          <Text style={styles.previewText}>Preview</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabBar}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tabItem, activeTab === tab.id && styles.activeTabItem]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Ionicons
              name={tab.icon as any}
              size={18}
              color={activeTab === tab.id ? colors.primary : colors.textMuted}
            />
            <Text
              style={[styles.tabLabel, activeTab === tab.id && styles.activeTabLabel]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        {renderTabContent()}
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={isCreating || isUpdating}
        >
          <Text style={styles.saveButtonText}>Save Changes</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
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
  previewButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  previewText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: colors.primary,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    gap: 4,
  },
  activeTabItem: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  tabLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 11,
    color: colors.textMuted,
  },
  activeTabLabel: {
    color: colors.primary,
    fontWeight: '600',
  },
  tabContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
    position: 'relative',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: '35%',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inputText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textPrimary,
  },
  textArea: {
    minHeight: 80,
    paddingTop: 12,
  },
  placeholderText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  saveButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: colors.white,
  },
});
