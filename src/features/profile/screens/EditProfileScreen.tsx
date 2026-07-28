import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { colors } from '../../../theme/colors';
import { useAuth } from '../../../core/hooks/useAuth';
import { useUpdateUser } from '../../../core/hooks/useUser';
import { AppHeader } from '../../../components/ui/AppHeader';
import type { RootStackNavProp } from '../../../core/navigation/types';

const profileSchema = z.object({
  displayName: z.string().min(1, 'Name is required').min(2, 'Name must be at least 2 characters'),
  company: z.string().optional(),
  jobTitle: z.string().optional(),
  bio: z.string().max(300, 'Bio cannot exceed 300 characters').optional(),
  phone: z.string().min(10, 'Phone must be at least 10 digits').optional().or(z.literal('')),
  website: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  linkedin: z.string().url('Enter a valid LinkedIn URL').optional().or(z.literal('')),
  twitter: z.string().url('Enter a valid Twitter URL').optional().or(z.literal('')),
  instagram: z.string().url('Enter a valid Instagram URL').optional().or(z.literal('')),
  github: z.string().url('Enter a valid GitHub URL').optional().or(z.literal('')),
  youtube: z.string().url('Enter a valid YouTube URL').optional().or(z.literal('')),
  tiktok: z.string().url('Enter a valid TikTok URL').optional().or(z.literal('')),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface EditProfileScreenProps {
  navigation: RootStackNavProp<'EditProfile'>;
}

export const EditProfileScreen: React.FC<EditProfileScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const { updateUserAsync, isUpdating } = useUpdateUser(user?.uid);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: '',
      company: '',
      jobTitle: '',
      bio: '',
      phone: '',
      website: '',
      linkedin: '',
      twitter: '',
      instagram: '',
      github: '',
      youtube: '',
      tiktok: '',
    },
  });

  const bioValue = watch('bio');

  useEffect(() => {
    if (user) {
      reset({
        displayName: user.displayName ?? '',
        company: user.company ?? '',
        jobTitle: user.jobTitle ?? '',
        bio: user.bio ?? '',
        phone: user.phoneNumber ?? '',
        website: user.website ?? '',
        linkedin: user.socialLinks?.linkedin ?? '',
        twitter: user.socialLinks?.twitter ?? '',
        instagram: user.socialLinks?.instagram ?? '',
        github: user.socialLinks?.github ?? '',
        youtube: user.socialLinks?.youtube ?? '',
        tiktok: user.socialLinks?.tiktok ?? '',
      });
    }
  }, [user, reset]);

  const onSubmit = useCallback(
    async (data: ProfileFormData) => {
      try {
        const socialLinks = {
          ...(data.linkedin && { linkedin: data.linkedin }),
          ...(data.twitter && { twitter: data.twitter }),
          ...(data.instagram && { instagram: data.instagram }),
          ...(data.github && { github: data.github }),
          ...(data.youtube && { youtube: data.youtube }),
          ...(data.tiktok && { tiktok: data.tiktok }),
        };

        await updateUserAsync({
          displayName: data.displayName,
          company: data.company || undefined,
          jobTitle: data.jobTitle || undefined,
          bio: data.bio || undefined,
          phoneNumber: data.phone || undefined,
          website: data.website || undefined,
          socialLinks: Object.keys(socialLinks).length > 0 ? socialLinks : undefined,
        });

        Alert.alert('Success', 'Profile updated successfully');
        navigation.goBack();
      } catch {
        Alert.alert('Error', 'Failed to update profile. Please try again.');
      }
    },
    [updateUserAsync, navigation]
  );

  const handleBack = useCallback(() => {
    if (isDirty) {
      Alert.alert('Discard Changes', 'You have unsaved changes. Discard?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
      ]);
    } else {
      navigation.goBack();
    }
  }, [isDirty, navigation]);

  const renderField = (
    label: string,
    name: keyof ProfileFormData,
    control: ReturnType<typeof useForm<ProfileFormData>>['control'],
    options: {
      placeholder?: string;
      keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'url';
      autoCapitalize?: 'none' | 'sentences' | 'words';
      multiline?: boolean;
      maxLength?: number;
    } = {}
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={[
              styles.fieldInput,
              options.multiline && styles.fieldInputMultiline,
              errors[name] && styles.fieldInputError,
            ]}
            placeholder={options.placeholder}
            placeholderTextColor={colors.textMuted}
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            keyboardType={options.keyboardType ?? 'default'}
            autoCapitalize={options.autoCapitalize ?? 'sentences'}
            multiline={options.multiline}
            maxLength={options.maxLength}
          />
        )}
      />
      {errors[name] && (
        <Text style={styles.fieldError}>{errors[name]?.message}</Text>
      )}
      {name === 'bio' && (
        <Text style={styles.charCount}>{(bioValue ?? '').length}/300</Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.6}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity
          style={[styles.saveButton, (!isDirty || isUpdating) && styles.saveButtonDisabled]}
          onPress={handleSubmit(onSubmit)}
          disabled={!isDirty || isUpdating}
          activeOpacity={0.6}
        >
          <Text style={[styles.saveButtonText, (!isDirty || isUpdating) && styles.saveButtonTextDisabled]}>
            {isUpdating ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PERSONAL INFORMATION</Text>
            <View style={styles.sectionCard}>
              {renderField('Full Name', 'displayName', control, {
                placeholder: 'Enter your name',
              })}
              {renderField('Job Title', 'jobTitle', control, {
                placeholder: 'e.g. Software Engineer',
              })}
              {renderField('Company', 'company', control, {
                placeholder: 'e.g. Tech Corp',
              })}
              {renderField('Bio', 'bio', control, {
                placeholder: 'Tell us about yourself...',
                multiline: true,
                maxLength: 300,
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>CONTACT INFORMATION</Text>
            <View style={styles.sectionCard}>
              <View style={styles.readOnlyField}>
                <Text style={styles.fieldLabel}>Email</Text>
                <TextInput
                  style={[styles.fieldInput, styles.fieldInputDisabled]}
                  value={user?.email ?? ''}
                  editable={false}
                />
              </View>
              {renderField('Phone', 'phone', control, {
                placeholder: '+1 555-0000',
                keyboardType: 'phone-pad',
              })}
              {renderField('Website', 'website', control, {
                placeholder: 'https://yourwebsite.com',
                keyboardType: 'url',
                autoCapitalize: 'none',
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>SOCIAL LINKS</Text>
            <View style={styles.sectionCard}>
              {renderField('LinkedIn', 'linkedin', control, {
                placeholder: 'https://linkedin.com/in/yourprofile',
                keyboardType: 'url',
                autoCapitalize: 'none',
              })}
              {renderField('Twitter', 'twitter', control, {
                placeholder: 'https://twitter.com/yourhandle',
                keyboardType: 'url',
                autoCapitalize: 'none',
              })}
              {renderField('Instagram', 'instagram', control, {
                placeholder: 'https://instagram.com/yourhandle',
                keyboardType: 'url',
                autoCapitalize: 'none',
              })}
              {renderField('GitHub', 'github', control, {
                placeholder: 'https://github.com/yourusername',
                keyboardType: 'url',
                autoCapitalize: 'none',
              })}
              {renderField('YouTube', 'youtube', control, {
                placeholder: 'https://youtube.com/@yourchannel',
                keyboardType: 'url',
                autoCapitalize: 'none',
              })}
              {renderField('TikTok', 'tiktok', control, {
                placeholder: 'https://tiktok.com/@yourhandle',
                keyboardType: 'url',
                autoCapitalize: 'none',
              })}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  saveButtonDisabled: {
    backgroundColor: colors.border,
  },
  saveButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.white,
  },
  saveButtonTextDisabled: {
    color: colors.textMuted,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontFamily: 'Inter-Medium',
    fontSize: 12,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  fieldContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  fieldLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  fieldInput: {
    fontFamily: 'Inter-Regular',
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.lavender,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  fieldInputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  fieldInputError: {
    borderWidth: 1,
    borderColor: colors.error,
  },
  fieldInputDisabled: {
    backgroundColor: colors.borderLight,
    color: colors.textMuted,
  },
  fieldError: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.error,
    marginTop: 4,
  },
  charCount: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: 4,
  },
  readOnlyField: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
});
