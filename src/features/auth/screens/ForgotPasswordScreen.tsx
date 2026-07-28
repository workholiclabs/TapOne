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
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../theme/colors';
import { useAuth } from '../../../core/hooks/useAuth';
import { useResponsive } from '../../../core/hooks/useResponsive';
import { AppInput } from '../../../components/ui/AppInput';
import { AppButton } from '../../../components/ui/AppButton';
import { resetPasswordSchema } from '../../../utils/validators';
import type { AuthNavProp } from '../../../core/navigation/types';

interface ForgotPasswordScreenProps {
  navigation: AuthNavProp<'ForgotPassword'>;
}

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ navigation }) => {
  const { fontScale, scale } = useResponsive();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string }>({});
  const [sent, setSent] = useState(false);
  const { resetPassword } = useAuth();

  const validateForm = (): boolean => {
    const result = resetPasswordSchema.safeParse({ email });
    if (!result.success) {
      const fieldErrors: { email?: string } = {};
      result.error.issues.forEach((issue) => {
        if (issue.path[0] === 'email') fieldErrors.email = issue.message;
      });
      setErrors(fieldErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleSendResetLink = async () => {
    if (!validateForm()) return;
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to send reset link';
      setErrors({ email: message });
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successContent}>
          <View style={[styles.successIconBg, { width: scale(88), height: scale(88), borderRadius: scale(44) }]}>
            <LinearGradient
              colors={[colors.successLight, '#BBF7D0']}
              style={styles.successIconGradient}
            >
              <Ionicons name="mail-open-outline" size={scale(40)} color={colors.success} />
            </LinearGradient>
          </View>

          <Text style={[styles.successTitle, { fontSize: fontScale(24) }]}>Check Your Email</Text>
          <Text style={[styles.successText, { fontSize: fontScale(15) }]}>
            We've sent a password reset link to
          </Text>
          <Text style={[styles.successEmail, { fontSize: fontScale(15) }]}>{email}</Text>
          <Text style={[styles.successSubtext, { fontSize: fontScale(14) }]}>
            Didn't receive the email? Check your spam folder or try again.
          </Text>

          <View style={styles.successActions}>
            <AppButton
              title="Back to Sign In"
              onPress={() => navigation.navigate('Login')}
              fullWidth
            />
            <TouchableOpacity
              style={styles.resendButton}
              onPress={() => {
                setSent(false);
                setEmail('');
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.resendText}>Try another email</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={[styles.backButton, { width: scale(40), height: scale(40), borderRadius: scale(20) }]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={scale(22)} color={colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={[styles.title, { fontSize: fontScale(28) }]}>Reset Password</Text>
            <Text style={[styles.subtitle, { fontSize: fontScale(15) }]}>
              Enter your email to receive reset link
            </Text>
          </View>

          <View style={styles.iconContainer}>
            <LinearGradient
              colors={[colors.lavender, '#E8E0F5']}
              style={[styles.iconCircle, { width: scale(80), height: scale(80), borderRadius: scale(40) }]}
            >
              <Ionicons name="key-outline" size={scale(36)} color={colors.primary} />
            </LinearGradient>
          </View>

          <View style={styles.form}>
            <AppInput
              label="Email"
              placeholder="Enter your email"
              leftIcon="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) setErrors({ email: undefined });
              }}
              error={errors.email}
            />

            <View style={styles.buttonSpacer}>
              <AppButton
                title="Send Reset Link"
                onPress={handleSendResetLink}
                loading={loading}
                fullWidth
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.backToLogin}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={16} color={colors.primary} />
            <Text style={styles.backToLoginText}>Back to Sign In</Text>
          </TouchableOpacity>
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  header: {
    marginTop: 32,
    marginBottom: 32,
  },
  title: {
    fontFamily: 'Poppins-Bold',
    fontSize: 28,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 15,
    color: colors.textSecondary,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    marginBottom: 24,
  },
  buttonSpacer: {
    marginTop: 8,
  },
  backToLogin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  backToLoginText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.primary,
  },
  successContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  successIconBg: {
    width: 88,
    height: 88,
    borderRadius: 44,
    marginBottom: 24,
    overflow: 'hidden',
  },
  successIconGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 24,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  successText: {
    fontFamily: 'Inter-Regular',
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  successEmail: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: colors.primary,
    marginTop: 4,
    marginBottom: 16,
  },
  successSubtext: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  successActions: {
    width: '100%',
  },
  resendButton: {
    alignItems: 'center',
    marginTop: 16,
  },
  resendText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: colors.textSecondary,
  },
});
