import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { useAuth } from '../../../core/hooks/useAuth';
import { useResponsive } from '../../../core/hooks/useResponsive';
import { AppInput } from '../../../components/ui/AppInput';
import { AppButton } from '../../../components/ui/AppButton';
import { registerSchema } from '../../../utils/validators';

interface RegisterScreenProps {
  navigation: any;
}

type PasswordStrength = 'weak' | 'medium' | 'strong';

const getPasswordStrength = (password: string): { level: PasswordStrength; color: string; label: string } => {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { level: 'weak', color: colors.error, label: 'Weak' };
  if (score <= 2) return { level: 'medium', color: colors.warning, label: 'Medium' };
  return { level: 'strong', color: colors.success, label: 'Strong' };
};

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const { fontScale, scale } = useResponsive();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const { signUp } = useAuth();

  const passwordStrength = useMemo(() => {
    if (!password) return null;
    return getPasswordStrength(password);
  }, [password]);

  const strengthWidth = useMemo(() => {
    if (!password) return 0;
    if (passwordStrength?.level === 'weak') return '33%';
    if (passwordStrength?.level === 'medium') return '66%';
    return '100%';
  }, [password, passwordStrength]);

  const validateForm = (): boolean => {
    const result = registerSchema.safeParse({
      displayName,
      email,
      password,
      confirmPassword,
    });

    console.log(result);

    if (!result.success) {
      console.log(result.error.flatten());

      const fieldErrors: Record<string, string | undefined> = {};

      result.error.issues.forEach((issue) => {
        console.log(issue.path[0], issue.message);
        fieldErrors[issue.path[0] as string] = issue.message;
      });

      setErrors(fieldErrors);
      return false;
    }

    if (!agreedToTerms) {
      console.log("Terms not checked");
      setErrors({ terms: "You must agree to the Terms & Privacy Policy" });
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    console.log("REGISTER CLICKED");

    if (!validateForm()) {
      console.log("Validation Failed");
      return;
    }

    console.log("Validation Passed");

    setLoading(true);

    try {
      console.log("Before signUp");

      await signUp(email, password, displayName);

      console.log("After signUp");
    } catch (e) {
      console.log("REGISTER ERROR", e);
    } finally {
      setLoading(false);
    }
  };

  const clearError = (field: string) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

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
          <View style={styles.header}>
            <Image
              source={require('../../../assets/tapit-logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.welcomeSection}>
            <Text style={[styles.title, { fontSize: fontScale(26) }]}>Create Account</Text>
            <Text style={[styles.subtitle, { fontSize: fontScale(14) }]}>
              Let's get started with your account
            </Text>
          </View>

          {errors.general && (
            <View style={styles.generalError}>
              <Ionicons name="alert-circle" size={16} color={colors.error} />
              <Text style={styles.generalErrorText}>{errors.general}</Text>
            </View>
          )}

          <View style={styles.form}>
            <AppInput
              label="Full Name"
              placeholder="John Doe"
              leftIcon="person-outline"
              autoCapitalize="words"
              autoComplete="name"
              value={displayName}
              onChangeText={(text) => {
                setDisplayName(text);
                clearError('displayName');
              }}
              error={errors.displayName}
            />

            <AppInput
              label="Email"
              placeholder="you@example.com"
              leftIcon="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearError('email');
              }}
              error={errors.email}
            />

            <AppInput
              label="Password"
              placeholder="••••••••"
              leftIcon="lock-closed-outline"
              secureTextEntry={!showPassword}
              rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
              onRightIconPress={() => setShowPassword(!showPassword)}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                clearError('password');
              }}
              error={errors.password}
            />

            <AppInput
              label="Confirm Password"
              placeholder="••••••••"
              leftIcon="lock-closed-outline"
              secureTextEntry={!showConfirmPassword}
              rightIcon={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
              onRightIconPress={() => setShowConfirmPassword(!showConfirmPassword)}
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                clearError('confirmPassword');
              }}
              error={errors.confirmPassword}
            />

            {password.length > 0 && passwordStrength && (
              <View style={styles.strengthContainer}>
                <View style={styles.strengthBarBg}>
                  <View
                    style={[
                      styles.strengthBarFill,
                      { width: strengthWidth, backgroundColor: passwordStrength.color },
                    ]}
                  />
                </View>
                <Text style={[styles.strengthLabel, { color: passwordStrength.color }]}>
                  {passwordStrength.label}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setAgreedToTerms(!agreedToTerms)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, agreedToTerms && styles.checkboxActive]}>
                {agreedToTerms && <Ionicons name="checkmark" size={14} color={colors.white} />}
              </View>
              <Text style={styles.termsText}>
                I agree to the{' '}
                <Text style={styles.termsLink}>Terms</Text>
                {' & '}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </TouchableOpacity>
            {errors.terms && <Text style={styles.termsError}>{errors.terms}</Text>}

            <View style={styles.buttonSpacer}>
              <AppButton
                title="Sign Up"
                onPress={handleRegister}
                loading={loading}
                fullWidth
              />
            </View>
          </View>

          <View style={styles.socialRow}>
            <TouchableOpacity style={styles.socialButton} activeOpacity={0.7}>
              <Ionicons name="logo-google" size={20} color={colors.textPrimary} />
              <Text style={styles.socialButtonText}>Google</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialButton} activeOpacity={0.7}>
              <Ionicons name="logo-apple" size={22} color={colors.textPrimary} />
              <Text style={styles.socialButtonText}>Apple</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { fontSize: fontScale(14) }]}>
              Already have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')} activeOpacity={0.7}>
              <Text style={[styles.footerLink, { fontSize: fontScale(14) }]}>Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  logoImage: {
    width: 140,
    height: 48,
  },
  welcomeSection: {
    marginBottom: 24,
  },
  title: {
    fontFamily: 'Poppins-Bold',
    fontSize: 26,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
  },
  generalError: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.errorLight,
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    gap: 8,
  },
  generalErrorText: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.error,
    flex: 1,
  },
  form: {
    marginBottom: 16,
  },
  strengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -12,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  strengthBarBg: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  strengthBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  strengthLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
    marginLeft: 8,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  termsText: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: colors.textSecondary,
    flex: 1,
  },
  termsLink: {
    fontFamily: 'Inter-SemiBold',
    color: colors.primary,
  },
  termsError: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.error,
    marginBottom: 8,
    marginLeft: 30,
  },
  buttonSpacer: {
    marginTop: 8,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    gap: 8,
  },
  socialButtonText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: colors.textPrimary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
  },
  footerLink: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.primary,
  },
});
