import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../theme/colors';
import { useCardBuilder } from '../hooks/useCardBuilder';
import { useCards } from '../../../core/hooks/useCards';
import { ConfirmModal } from '../../../components/modals/ConfirmModal';
import { linkTypes } from '../../../constants/linkTypes';
import { socialPlatforms } from '../../../constants/socialPlatforms';

interface EditCardScreenProps {
  navigation: any;
  route: any;
}

const tabs = ['Info', 'Design', 'Links', 'Social', 'More'] as const;
type TabType = (typeof tabs)[number];

const cardColors = [
  { id: 'purple', colors: ['#632CCE', '#966EE0'], label: 'Purple' },
  { id: 'blue', colors: ['#1E3A5F', '#4A90D9'], label: 'Blue' },
  { id: 'dark', colors: ['#1A1A1A', '#444444'], label: 'Dark' },
  { id: 'green', colors: ['#059669', '#34D399'], label: 'Green' },
  { id: 'rose', colors: ['#E11D48', '#FB7185'], label: 'Rose' },
  { id: 'orange', colors: ['#EA580C', '#FB923C'], label: 'Orange' },
];

const cardStyles = [
  { id: 'rounded', label: 'Rounded', icon: 'square-outline' as const },
  { id: 'square', label: 'Square', icon: 'square-outline' as const },
  { id: 'glass', label: 'Glass', icon: 'water-outline' as const },
];

const fontOptions = [
  { id: 'Inter', label: 'Inter', family: 'Inter-Medium' },
  { id: 'Poppins', label: 'Poppins', family: 'Poppins-Medium' },
  { id: 'Montserrat', label: 'Montserrat', family: 'Inter-Medium' },
];

export const EditCardScreen: React.FC<EditCardScreenProps> = ({
  navigation,
  route,
}) => {
  const { cardId } = route.params || {};
  const [activeTab, setActiveTab] = useState<TabType>('Info');
  const [selectedColor, setSelectedColor] = useState('purple');
  const [selectedStyle, setSelectedStyle] = useState('rounded');
  const [selectedFont, setSelectedFont] = useState('Inter');
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const builder = useCardBuilder();
  const { cards, updateCard, deleteCard, isUpdating, isDeleting } = useCards();

  const existingCard = cards?.find((c) => c.id === cardId);

  const handleSave = useCallback(() => {
    if (!builder.isValid()) return;
    if (cardId) {
      updateCard(
        { cardId, updates: { title: builder.name } },
        { onSuccess: () => navigation.goBack() }
      );
    } else {
      navigation.goBack();
    }
  }, [cardId, builder, updateCard, navigation]);

  const handleDelete = useCallback(() => {
    if (cardId) {
      deleteCard(cardId, { onSuccess: () => navigation.goBack() });
    }
    setShowDeleteModal(false);
  }, [cardId, deleteCard, navigation]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Card</Text>
        <TouchableOpacity onPress={handleSave} activeOpacity={0.7}>
          <Text style={styles.saveButtonText}>Save</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.tabText, activeTab === tab && styles.activeTabText]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'Info' && (
            <View style={styles.formSection}>
              <View style={styles.avatarSection}>
                <View style={styles.avatar}>
                  <Ionicons name="person" size={40} color={colors.white} />
                  <TouchableOpacity style={styles.cameraBtn} activeOpacity={0.7}>
                    <Ionicons name="camera" size={14} color={colors.white} />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.changeAvatarText}>Change Photo</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  value={builder.name}
                  onChangeText={builder.setName}
                  placeholder="Enter your name"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Designation</Text>
                <TextInput
                  style={styles.input}
                  value={builder.designation}
                  onChangeText={builder.setDesignation}
                  placeholder="Enter your designation"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Company</Text>
                <TextInput
                  style={styles.input}
                  value={builder.company}
                  onChangeText={builder.setCompany}
                  placeholder="Enter your company"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone</Text>
                <TextInput
                  style={styles.input}
                  value={builder.phone}
                  onChangeText={builder.setPhone}
                  placeholder="+1 234 567 890"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={builder.email}
                  onChangeText={builder.setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Website</Text>
                <TextInput
                  style={styles.input}
                  placeholder="https://yourwebsite.com"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="url"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Location</Text>
                <TextInput
                  style={styles.input}
                  placeholder="City, Country"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Bio</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Write a short bio..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
            </View>
          )}

          {activeTab === 'Design' && (
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Color</Text>
              <View style={styles.colorGrid}>
                {cardColors.map((color) => (
                  <TouchableOpacity
                    key={color.id}
                    style={[
                      styles.colorCircle,
                      selectedColor === color.id && styles.colorCircleActive,
                    ]}
                    onPress={() => setSelectedColor(color.id)}
                    activeOpacity={0.7}
                  >
                    <LinearGradient
                      colors={color.colors as [string, string, ...string[]]}
                      style={styles.colorGradient}
                    />
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Template</Text>
              <View style={styles.templateGrid}>
                {['Modern', 'Minimal', 'Bold', 'Creative'].map((template, i) => (
                  <TouchableOpacity
                    key={template}
                    style={styles.templateCard}
                    activeOpacity={0.7}
                  >
                    <LinearGradient
                      colors={
                        i === 0
                          ? ['#632CCE', '#966EE0']
                          : i === 1
                          ? ['#F1EDF8', '#E2DAF0']
                          : i === 2
                          ? ['#1A1A1A', '#444444']
                          : ['#059669', '#34D399']
                      }
                      style={styles.templatePreview}
                    />
                    <Text style={styles.templateName}>{template}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Style</Text>
              <View style={styles.styleGrid}>
                {cardStyles.map((style) => (
                  <TouchableOpacity
                    key={style.id}
                    style={[
                      styles.styleOption,
                      selectedStyle === style.id && styles.styleOptionActive,
                    ]}
                    onPress={() => setSelectedStyle(style.id)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={style.icon}
                      size={24}
                      color={
                        selectedStyle === style.id ? colors.primary : colors.textMuted
                      }
                    />
                    <Text
                      style={[
                        styles.styleLabel,
                        selectedStyle === style.id && styles.styleLabelActive,
                      ]}
                    >
                      {style.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Font</Text>
              <View style={styles.fontGrid}>
                {fontOptions.map((font) => (
                  <TouchableOpacity
                    key={font.id}
                    style={[
                      styles.fontOption,
                      selectedFont === font.id && styles.fontOptionActive,
                    ]}
                    onPress={() => setSelectedFont(font.id)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.fontLabel,
                        { fontFamily: font.family },
                        selectedFont === font.id && styles.fontLabelActive,
                      ]}
                    >
                      {font.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {activeTab === 'Links' && (
            <View style={styles.formSection}>
              {linkTypes.map((link) => (
                <View key={link.id} style={styles.linkItem}>
                  <View style={styles.linkIconWrap}>
                    <Ionicons
                      name={link.icon as any}
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.linkInfo}>
                    <Text style={styles.linkLabel}>{link.label}</Text>
                    <TextInput
                      style={styles.linkInput}
                      placeholder={link.placeholder}
                      placeholderTextColor={colors.textMuted}
                      keyboardType="url"
                      autoCapitalize="none"
                    />
                  </View>
                </View>
              ))}
              <TouchableOpacity style={styles.addLinkButton} activeOpacity={0.7}>
                <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
                <Text style={styles.addLinkText}>Add Custom Link</Text>
              </TouchableOpacity>
            </View>
          )}

          {activeTab === 'Social' && (
            <View style={styles.formSection}>
              {socialPlatforms.map((platform) => (
                <View key={platform.id} style={styles.socialItem}>
                  <View
                    style={[
                      styles.socialIconWrap,
                      { backgroundColor: platform.color + '15' },
                    ]}
                  >
                    <Ionicons
                      name={platform.icon as any}
                      size={20}
                      color={platform.color}
                    />
                  </View>
                  <View style={styles.socialInfo}>
                    <Text style={styles.socialLabel}>{platform.name}</Text>
                    <TextInput
                      style={styles.socialInput}
                      placeholder={platform.placeholder}
                      placeholderTextColor={colors.textMuted}
                      keyboardType="url"
                      autoCapitalize="none"
                    />
                  </View>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'More' && (
            <View style={styles.formSection}>
              <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
                <View style={styles.menuLeft}>
                  <Ionicons name="qr-code-outline" size={22} color={colors.primary} />
                  <Text style={styles.menuLabel}>QR Code</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
                <View style={styles.menuLeft}>
                  <Ionicons name="radio-outline" size={22} color={colors.primary} />
                  <Text style={styles.menuLabel}>NFC Settings</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
                <View style={styles.menuLeft}>
                  <Ionicons name="analytics-outline" size={22} color={colors.primary} />
                  <Text style={styles.menuLabel}>Card Analytics</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
                <View style={styles.menuLeft}>
                  <Ionicons name="archive-outline" size={22} color={colors.primary} />
                  <Text style={styles.menuLabel}>Archive Card</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.menuItem, styles.dangerItem]}
                activeOpacity={0.7}
                onPress={() => setShowDeleteModal(true)}
              >
                <View style={styles.menuLeft}>
                  <Ionicons name="trash-outline" size={22} color={colors.error} />
                  <Text style={[styles.menuLabel, styles.dangerText]}>Delete Card</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.error} />
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmModal
        visible={showDeleteModal}
        title="Delete Card"
        message="Are you sure you want to delete this card? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        loading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    marginBottom: 12,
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
  },
  saveButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  saveButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.primary,
  },
  tabsContainer: {
    marginBottom: 16,
  },
  tabsScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeTab: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.textSecondary,
  },
  activeTabText: {
    fontFamily: 'Inter-SemiBold',
    color: colors.white,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  formSection: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cameraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  changeAvatarText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: colors.primary,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: 'Inter-Regular',
    fontSize: 15,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textArea: {
    height: 100,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  colorGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  colorCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    padding: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorCircleActive: {
    borderColor: colors.textPrimary,
  },
  colorGradient: {
    flex: 1,
    borderRadius: 22,
  },
  templateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  templateCard: {
    width: '47%',
    marginBottom: 8,
  },
  templatePreview: {
    height: 80,
    borderRadius: 12,
    marginBottom: 8,
  },
  templateName: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  styleGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  styleOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  styleOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.lavender,
  },
  styleLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 6,
  },
  styleLabelActive: {
    fontFamily: 'Inter-SemiBold',
    color: colors.primary,
  },
  fontGrid: {
    gap: 10,
  },
  fontOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  fontOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.lavender,
  },
  fontLabel: {
    fontSize: 15,
    color: colors.textPrimary,
  },
  fontLabelActive: {
    fontFamily: 'Poppins-SemiBold',
    color: colors.primary,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  linkIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  linkInfo: {
    flex: 1,
  },
  linkLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  linkInput: {
    backgroundColor: colors.background,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    gap: 6,
    marginTop: 4,
  },
  addLinkText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.primary,
  },
  socialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  socialIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  socialInfo: {
    flex: 1,
  },
  socialLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  socialInput: {
    backgroundColor: colors.background,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 15,
    color: colors.textPrimary,
  },
  dangerItem: {
    borderBottomWidth: 0,
  },
  dangerText: {
    color: colors.error,
  },
});
