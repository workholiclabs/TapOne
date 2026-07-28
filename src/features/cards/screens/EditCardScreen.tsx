import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../../theme/colors';
import { useCardBuilder } from '../hooks/useCardBuilder';
import { useCards } from '../../../core/hooks/useCards';
import { ConfirmModal } from '../../../components/modals/ConfirmModal';
import { linkTypes } from '../../../constants/linkTypes';
import { socialPlatforms } from '../../../constants/socialPlatforms';
import { uploadCardImage, deleteCardImage } from '../../../services/cardService';
import { validateNewCard } from '../../../services/cardValidation';

import type { RootStackNavProp, RootStackRouteProp } from '../../../core/navigation/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface EditCardScreenProps {
  navigation: RootStackNavProp<'EditCard'>;
  route: RootStackRouteProp<'EditCard'>;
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

const templateList = [
  { id: 'modern', label: 'Modern', gradient: ['#632CCE', '#966EE0'] },
  { id: 'minimal', label: 'Minimal', gradient: ['#1A1A1A', '#555555'] },
  { id: 'bold', label: 'Bold', gradient: ['#EF4444', '#F87171'] },
  { id: 'creative', label: 'Creative', gradient: ['#8B5CF6', '#C4B5FD'] },
];

export const EditCardScreen: React.FC<EditCardScreenProps> = ({
  navigation,
  route,
}) => {
  const { cardId } = route.params || {};
  const [activeTab, setActiveTab] = useState<TabType>('Info');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [avatarImage, setAvatarImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const builder = useCardBuilder();
  const { cards, createCard, updateCard, deleteCard, duplicateCard, archiveCard, isCreating, isUpdating, isDeleting } = useCards();

  const existingCard = cards?.find((c) => c.id === cardId);
  const isNew = !cardId;

  useEffect(() => {
    if (isNew) {
      builder.reset();
      setBgImage(null);
      setAvatarImage(null);
    } else if (existingCard) {
      builder.loadCard({
        name: existingCard.profile?.name,
        designation: existingCard.profile?.jobTitle,
        company: existingCard.profile?.company,
        phone: existingCard.profile?.phone,
        email: existingCard.profile?.email,
        website: existingCard.profile?.website,
        location: existingCard.profile?.location,
        bio: existingCard.profile?.bio,
        templateId: existingCard.templateId,
        primaryColor: existingCard.settings?.theme?.primaryColor,
        fontFamily: existingCard.settings?.theme?.fontFamily,
        cardStyle: existingCard.settings?.theme?.style,
      });
      if (existingCard.profile?.coverImage) {
        setBgImage(existingCard.profile.coverImage);
      }
      if (existingCard.profile?.avatar) {
        setAvatarImage(existingCard.profile.avatar);
      }
    }
  }, [cardId]);

  const handleSave = useCallback(async () => {
    const validation = validateNewCard({
      title: builder.name,
      profile: {
        name: builder.name,
        jobTitle: builder.designation,
        company: builder.company,
        email: builder.email,
        phone: builder.phone,
        website: builder.website,
        location: builder.location,
        bio: builder.bio,
        avatar: avatarImage,
        coverImage: bgImage,
      },
    });

    if (!validation.isValid) {
      const messages = validation.errors.map((e) => e.message).join('\n');
      Alert.alert('Validation Error', messages);
      return;
    }

    setIsUploading(true);
    let finalAvatar = avatarImage;
    let finalCover = bgImage;

    try {
      if (cardId) {
        if (avatarImage && avatarImage !== existingCard?.profile?.avatar) {
          finalAvatar = await uploadCardImage(cardId, 'avatar', avatarImage, existingCard?.profile?.avatar);
        }
        if (bgImage && bgImage !== existingCard?.profile?.coverImage) {
          finalCover = await uploadCardImage(cardId, 'cover', bgImage, existingCard?.profile?.coverImage);
        }
        if (!avatarImage && existingCard?.profile?.avatar) {
          await deleteCardImage(cardId, 'avatar').catch(() => {});
          finalAvatar = null;
        }
        if (!bgImage && existingCard?.profile?.coverImage) {
          await deleteCardImage(cardId, 'cover').catch(() => {});
          finalCover = null;
        }
      }

      const cardData = {
        title: builder.name,
        templateId: builder.templateId,
        profile: {
          name: builder.name,
          jobTitle: builder.designation,
          company: builder.company,
          bio: builder.bio,
          avatar: finalAvatar,
          coverImage: finalCover,
          email: builder.email,
          phone: builder.phone,
          website: builder.website,
          location: builder.location,
        },
        settings: {
          theme: {
            primaryColor: builder.primaryColor,
            backgroundColor: colors.white,
            textColor: builder.textColor,
            fontFamily: builder.fontFamily,
            style: builder.cardStyle as any,
          },
          showAnalytics: true,
          enableNFC: builder.enableNFC,
          enableQR: true,
          enableLink: true,
          links: builder.links,
          socials: builder.socials,
        },
      };

      if (cardId) {
        updateCard(
          { cardId, updates: cardData },
          { onSuccess: () => navigation.goBack() }
        );
      } else {
        createCard(cardData, {
          onSuccess: async (newCard) => {
            if (finalAvatar && newCard.id) {
              const url = await uploadCardImage(newCard.id, 'avatar', finalAvatar);
              updateCard({ cardId: newCard.id, updates: { profile: { ...cardData.profile, avatar: url } as any } });
            }
            if (finalCover && newCard.id) {
              const url = await uploadCardImage(newCard.id, 'cover', finalCover);
              updateCard({ cardId: newCard.id, updates: { profile: { ...cardData.profile, coverImage: url } as any } });
            }
            navigation.goBack();
          },
        });
      }
    } catch (error) {
      if (__DEV__) {
        console.error('[EditCard] Save failed:', error);
      }
      Alert.alert('Error', 'Failed to save card. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, [cardId, builder, bgImage, avatarImage, existingCard, createCard, updateCard, navigation]);

  const handleDelete = useCallback(() => {
    if (cardId) {
      deleteCard(cardId, { onSuccess: () => navigation.goBack() });
    }
    setShowDeleteModal(false);
  }, [cardId, deleteCard, navigation]);

  const pickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Needed', 'Please grant camera roll access.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatarImage(result.assets[0].uri);
    }
  };

  const pickBgImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Needed', 'Please grant camera roll access.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setBgImage(result.assets[0].uri);
    }
  };

  const renderLivePreview = () => {
    const isGlass = builder.cardStyle === 'glass';
    const borderRadius = builder.cardStyle === 'square' ? 8 : 20;

    return (
      <View style={styles.previewSection}>
        <Text style={styles.sectionTitle}>Live Preview</Text>
        <View style={[styles.previewCardWrap, { borderRadius }]}>
          {bgImage ? (
            <Image source={{ uri: bgImage }} style={[styles.previewBgImage, { borderRadius }]} />
          ) : (
            <LinearGradient
              colors={[builder.primaryColor, builder.primaryColor + '99']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.previewGradient, { borderRadius }]}
            />
          )}
          {isGlass && <View style={[styles.glassOverlay, { borderRadius }]} />}
          <View style={styles.previewContent}>
            <View style={styles.previewTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.previewLabel}>My Card</Text>
                <Text style={styles.previewName}>
                  {builder.name || 'Your Name'}
                </Text>
                <Text style={styles.previewJob}>
                  {builder.designation || 'Designation'}
                </Text>
                {builder.company ? (
                  <Text style={styles.previewCompany}>{builder.company}</Text>
                ) : null}
              </View>
              <TouchableOpacity onPress={pickAvatar} activeOpacity={0.7}>
                {avatarImage ? (
                  <Image source={{ uri: avatarImage }} style={styles.previewAvatarImage} />
                ) : (
                  <View style={styles.previewAvatar}>
                    <Ionicons name="person" size={24} color={colors.white} />
                  </View>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.previewActions}>
              <View style={styles.previewActionBtn}>
                <Ionicons name="call" size={14} color={colors.white} />
              </View>
              <View style={styles.previewActionBtn}>
                <Ionicons name="mail" size={14} color={colors.white} />
              </View>
              <View style={styles.previewActionBtn}>
                <Ionicons name="globe" size={14} color={colors.white} />
              </View>
              <View style={styles.previewActionBtn}>
                <Ionicons name="location" size={14} color={colors.white} />
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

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
        <Text style={styles.headerTitle}>{isNew ? 'Create Card' : 'Edit Card'}</Text>
        <TouchableOpacity onPress={handleSave} activeOpacity={0.7} disabled={isCreating || isUpdating || isUploading}>
          <Text style={[styles.saveButtonText, (isCreating || isUpdating || isUploading) && { opacity: 0.5 }]}>
            {isCreating || isUpdating ? 'Saving...' : isUploading ? 'Uploading...' : 'Save'}
          </Text>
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
            <View>
              {renderLivePreview()}

              <View style={styles.formSection}>
                <TouchableOpacity style={styles.avatarSection} onPress={pickAvatar} activeOpacity={0.7}>
                  {avatarImage ? (
                    <Image source={{ uri: avatarImage }} style={styles.avatarImage} />
                  ) : (
                    <View style={styles.avatar}>
                      <Ionicons name="person" size={40} color={colors.white} />
                    </View>
                  )}
                  <View style={styles.cameraBtn}>
                    <Ionicons name="camera" size={14} color={colors.white} />
                  </View>
                  <Text style={styles.changeAvatarText}>Change Photo</Text>
                </TouchableOpacity>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Full Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={builder.name}
                    onChangeText={builder.setName}
                    placeholder="Enter your name"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Designation *</Text>
                  <TextInput
                    style={styles.input}
                    value={builder.designation}
                    onChangeText={builder.setDesignation}
                    placeholder="e.g. Product Designer"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Company *</Text>
                  <TextInput
                    style={styles.input}
                    value={builder.company}
                    onChangeText={builder.setCompany}
                    placeholder="e.g. TapOne Technologies"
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
                    value={builder.website}
                    onChangeText={builder.setWebsite}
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
                    value={builder.location}
                    onChangeText={builder.setLocation}
                    placeholder="City, Country"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Bio</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={builder.bio}
                    onChangeText={builder.setBio}
                    placeholder="Write a short bio..."
                    placeholderTextColor={colors.textMuted}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>
              </View>
            </View>
          )}

          {activeTab === 'Design' && (
            <View>
              {renderLivePreview()}

              <View style={styles.formSection}>
                <Text style={styles.sectionTitle}>Background Image</Text>
                <TouchableOpacity style={styles.bgPickerBtn} onPress={pickBgImage} activeOpacity={0.7}>
                  {bgImage ? (
                    <Image source={{ uri: bgImage }} style={styles.bgPreview} />
                  ) : (
                    <View style={styles.bgPlaceholder}>
                      <Ionicons name="image-outline" size={32} color={colors.primary} />
                      <Text style={styles.bgPlaceholderText}>Tap to add background image</Text>
                      <Text style={styles.bgPlaceholderSubtext}>Recommended: 800x600px</Text>
                    </View>
                  )}
                </TouchableOpacity>
                {bgImage && (
                  <TouchableOpacity
                    style={styles.removeBgBtn}
                    onPress={() => setBgImage(null)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="close-circle" size={20} color={colors.error} />
                    <Text style={styles.removeBgText}>Remove Image</Text>
                  </TouchableOpacity>
                )}

                <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Template</Text>
                <View style={styles.templateGrid}>
                  {templateList.map((template) => (
                    <TouchableOpacity
                      key={template.id}
                      style={[
                        styles.templateCard,
                        builder.templateId === template.id && styles.templateCardActive,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => builder.setTemplateId(template.id)}
                    >
                      <LinearGradient
                        colors={template.gradient as [string, string]}
                        style={styles.templatePreview}
                      />
                      <Text style={styles.templateName}>{template.label}</Text>
                      {builder.templateId === template.id && (
                        <View style={styles.templateCheck}>
                          <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Color</Text>
                <View style={styles.colorGrid}>
                  {cardColors.map((color) => (
                    <TouchableOpacity
                      key={color.id}
                      style={[
                        styles.colorCircle,
                        builder.primaryColor === color.colors[0] && styles.colorCircleActive,
                      ]}
                      onPress={() => builder.setPrimaryColor(color.colors[0])}
                      activeOpacity={0.7}
                    >
                      <LinearGradient
                        colors={color.colors as [string, string, ...string[]]}
                        style={styles.colorGradient}
                      />
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Card Style</Text>
                <View style={styles.styleGrid}>
                  {cardStyles.map((style) => (
                    <TouchableOpacity
                      key={style.id}
                      style={[
                        styles.styleOption,
                        builder.cardStyle === style.id && styles.styleOptionActive,
                      ]}
                      onPress={() => builder.setCardStyle(style.id)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={style.icon}
                        size={24}
                        color={
                          builder.cardStyle === style.id ? colors.primary : colors.textMuted
                        }
                      />
                      <Text
                        style={[
                          styles.styleLabel,
                          builder.cardStyle === style.id && styles.styleLabelActive,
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
                        builder.fontFamily === font.id && styles.fontOptionActive,
                      ]}
                      onPress={() => builder.setFontFamily(font.id)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.fontLabel,
                          { fontFamily: font.family },
                          builder.fontFamily === font.id && styles.fontLabelActive,
                        ]}
                      >
                        {font.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          )}

          {activeTab === 'Links' && (
            <View style={styles.formSection}>
              {linkTypes.map((link) => {
                const existing = builder.links.find((l) => l.type === link.id);
                return (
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
                        value={existing?.url || ''}
                        onChangeText={(text) => {
                          if (existing) {
                            builder.updateLink(existing.id, text);
                          } else if (text) {
                            builder.addLink(link.id, text);
                          }
                        }}
                      />
                    </View>
                  </View>
                );
              })}
              <TouchableOpacity
                style={styles.addLinkButton}
                activeOpacity={0.7}
                onPress={() => Alert.alert('Add Link', 'Enter a URL in any empty field above to add a custom link.')}
              >
                <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
                <Text style={styles.addLinkText}>Add Custom Link</Text>
              </TouchableOpacity>
            </View>
          )}

          {activeTab === 'Social' && (
            <View style={styles.formSection}>
              {socialPlatforms.map((platform) => {
                const existing = builder.socials.find(
                  (s) => s.platform === platform.id
                );
                return (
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
                        value={existing?.url || ''}
                        onChangeText={(text) =>
                          builder.setSocial(platform.id, text)
                        }
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {activeTab === 'More' && (
            <View style={styles.formSection}>
              <TouchableOpacity
                style={styles.menuItem}
                activeOpacity={0.7}
                onPress={() => {
                  if (cardId) {
                    navigation.navigate('ShareCard', { cardId });
                  }
                }}
              >
                <View style={styles.menuLeft}>
                  <Ionicons name="qr-code-outline" size={22} color={colors.primary} />
                  <Text style={styles.menuLabel}>QR Code</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.menuItem}
                activeOpacity={0.7}
                onPress={() =>
                  builder.setEnableNFC(!builder.enableNFC)
                }
              >
                <View style={styles.menuLeft}>
                  <Ionicons name="radio-outline" size={22} color={colors.primary} />
                  <Text style={styles.menuLabel}>NFC Settings</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={{ fontFamily: 'Inter-Regular', fontSize: 13, color: colors.textMuted }}>
                    {builder.enableNFC ? 'On' : 'Off'}
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.menuItem}
                activeOpacity={0.7}
                onPress={() => {
                  if (cardId) {
                    Alert.alert('Card Analytics', 'Analytics feature coming soon! Track views, saves, and shares.');
                  } else {
                    Alert.alert('Card Analytics', 'Save your card first to view analytics.');
                  }
                }}
              >
                <View style={styles.menuLeft}>
                  <Ionicons name="analytics-outline" size={22} color={colors.primary} />
                  <Text style={styles.menuLabel}>Card Analytics</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.menuItem}
                activeOpacity={0.7}
                onPress={() => {
                  if (cardId) {
                    Alert.alert(
                      'Archive Card',
                      'This card will be hidden from your active cards.',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Archive',
                          onPress: () => {
                            archiveCard(cardId);
                            navigation.goBack();
                          },
                        },
                      ]
                    );
                  }
                }}
              >
                <View style={styles.menuLeft}>
                  <Ionicons name="archive-outline" size={22} color={colors.primary} />
                  <Text style={styles.menuLabel}>Archive Card</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>
              {cardId && (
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
              )}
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
  },
  headerTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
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
  previewSection: {
    marginBottom: 16,
  },
  previewCardWrap: {
    overflow: 'hidden',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  previewBgImage: {
    width: '100%',
    height: 200,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  previewGradient: {
    width: '100%',
    height: 200,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  glassOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  previewContent: {
    padding: 20,
    minHeight: 200,
    justifyContent: 'space-between',
  },
  previewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  previewLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
  },
  previewName: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 20,
    color: colors.white,
    marginBottom: 2,
  },
  previewJob: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
  },
  previewCompany: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  previewAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewAvatarImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  previewActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  previewActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formSection: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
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
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: 12,
  },
  cameraBtn: {
    position: 'absolute',
    bottom: 32,
    right: SCREEN_WIDTH / 2 - 60,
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
  bgPickerBtn: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.primary,
  },
  bgPreview: {
    width: '100%',
    height: 160,
    borderRadius: 12,
  },
  bgPlaceholder: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lavender,
  },
  bgPlaceholderText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.primary,
    marginTop: 8,
  },
  bgPlaceholderSubtext: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  removeBgBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
    paddingVertical: 8,
  },
  removeBgText: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.error,
  },
  templateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  templateCard: {
    width: '47%',
    marginBottom: 8,
    position: 'relative',
  },
  templateCardActive: {
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 14,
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
  templateCheck: {
    position: 'absolute',
    top: 4,
    right: 4,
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
