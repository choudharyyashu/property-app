import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Image,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontFamilies } from '@/constants/theme';
import { roleStore, AppUserRole } from '@/store/roleStore';
import { apiFetch, isNetworkOrTimeoutError } from '@/config/api';

const BG_HERO_IMAGE = require('@/../assets/images/skyscraper-bg-full.jpg');

export default function SignupScreen() {
  const params = useLocalSearchParams<{ role?: string }>();
  const rawRole = (params.role as AppUserRole) || 'tenant';
  const signupRole: AppUserRole =
    rawRole === 'owner' || rawRole === 'property_manager' || rawRole === 'tenant'
      ? rawRole
      : 'tenant';
  const isOwner = signupRole === 'owner';
  const isPropertyManager = signupRole === 'property_manager';

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [unitCode, setUnitCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  const roleLabel = isPropertyManager ? 'Property Manager' : isOwner ? 'Owner' : 'Tenant';

  const handleCreateAccount = async () => {
    if (!fullName.trim() || !email.trim()) {
      Alert.alert('Missing Details', 'Please enter your name and email address.');
      return;
    }
    if (!password || password.length < 6) {
      Alert.alert('Invalid Password', 'Password must be at least 6 characters long.');
      return;
    }
    if (confirmPassword && password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match. Please re-enter.');
      return;
    }

    const backendRoleMap: Record<AppUserRole, string> = {
      super_admin: 'SUPER_ADMIN',
      property_manager: 'PROPERTY_MANAGER',
      owner: 'OWNER',
      tenant: 'TENANT',
      staff: 'STAFF',
    };

    const completeActivation = (targetRole: AppUserRole) => {
      roleStore.setRole(targetRole);
      Alert.alert(
        `${roleLabel} Portal Activated`,
        `Your account has been created successfully. Redirecting to your dashboard.`,
        [
          {
            text: 'Continue',
            onPress: () =>
              router.replace({
                pathname: '/(tabs)/dashboard',
                params: { role: targetRole },
              } as any),
          },
        ],
      );
    };

    try {
      const response = await apiFetch('/api/v1/auth/register', {
        method: 'POST',
        timeoutMs: 5000,
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          role: backendRoleMap[signupRole] || 'TENANT',
          companyName: companyName.trim() || undefined,
          phone: phone.trim() || undefined,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const msg = Array.isArray(data?.error?.message)
          ? data.error.message[0]
          : data?.message || 'Registration failed';
        Alert.alert('Registration Failed', msg);
        return;
      }

      if (!data?.accessToken || !data?.user?.role) {
        Alert.alert('Registration Failed', 'Server did not return a valid authentication session.');
        return;
      }

      await AsyncStorage.setItem('@whatslandlord_access_token', data.accessToken);
      await AsyncStorage.setItem('@whatslandlord_user', JSON.stringify(data.user));

      const resolvedRole = String(data.user.role).toLowerCase() as AppUserRole;
      completeActivation(resolvedRole);
    } catch (err) {
      if (isNetworkOrTimeoutError(err)) {
        Alert.alert(
          'Connection Error',
          'Cannot reach registration server. Please check your connection and try again.',
        );
        return;
      }
      Alert.alert('Registration Error', 'Could not create account. Please try again.');
    }
  };

  return (
    <View style={styles.rootContainer}>
      <StatusBar style="dark" />

      {/* Skyscraper background matching Access Gate */}
      <Image
        source={BG_HERO_IMAGE}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Header */}
          <View style={styles.brandContainer}>
            <View style={styles.brandRow}>
              <View style={styles.brandIconWrap}>
                <Ionicons name="business" size={32} color="#1765F5" />
              </View>
              <View style={styles.brandTextWrap}>
                <Text style={styles.brandTitleText}>WhatsLandlord</Text>
                <Text style={styles.brandTaglineText}>ENTERPRISE PROPERTY SUITE</Text>
              </View>
            </View>
          </View>

          {/* Floating Luxury White Signup Card */}
          <View style={styles.signupCard}>
            {/* Back Button */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={16} color="#1765F5" />
              <Text style={styles.backButtonText}>Back to Sign In</Text>
            </TouchableOpacity>

            <View style={styles.cardHeaderBox}>
              <Text style={styles.cardTitle}>Signup for {roleLabel}</Text>
              <Text style={styles.cardSubtitle}>
                {isPropertyManager
                  ? 'Create your verified enterprise property management account to oversee properties, units & tenants'
                  : isOwner
                  ? 'Create your verified property owner portal account to monitor investments & payouts'
                  : 'Create your verified resident portal account for rent & maintenance'}
              </Text>
            </View>

            {/* Input 1: Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>FULL NAME *</Text>
              <View style={styles.inputBox}>
                <Ionicons name="person-outline" size={17} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Alex Morgan"
                  placeholderTextColor="#94A3B8"
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>
            </View>

            {/* Input 1.5: Company Name (Only for Property Manager) */}
            {isPropertyManager && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>MANAGEMENT COMPANY / BUSINESS NAME</Text>
                <View style={styles.inputBox}>
                  <Ionicons name="business-outline" size={17} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. Skyline Property Management LLC"
                    placeholderTextColor="#94A3B8"
                    value={companyName}
                    onChangeText={setCompanyName}
                  />
                </View>
              </View>
            )}

            {/* Input 2: Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>WORK / PERSONAL EMAIL *</Text>
              <View style={styles.inputBox}>
                <Ionicons name="mail-outline" size={17} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="name@example.com"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </View>

            {/* Input 2.5: Phone (For Property Manager) */}
            {isPropertyManager && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>OFFICE / MOBILE PHONE</Text>
                <View style={styles.inputBox}>
                  <Ionicons name="call-outline" size={17} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="+1 (555) 000-0000"
                    placeholderTextColor="#94A3B8"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                  />
                </View>
              </View>
            )}

            {/* Input 3: Unit Code / Portfolio Code (Only for Tenant & Owner) */}
            {!isPropertyManager && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {isOwner ? 'PORTFOLIO ACCESS CODE (OPTIONAL)' : 'PROPERTY / UNIT INVITE CODE'}
                </Text>
                <View style={styles.inputBox}>
                  <Ionicons name="home-outline" size={17} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder={isOwner ? 'e.g. WLL-OWN-01' : 'e.g. WLL-APT-101'}
                    placeholderTextColor="#94A3B8"
                    value={unitCode}
                    onChangeText={setUnitCode}
                  />
                </View>
              </View>
            )}

            {/* Input 4: Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>CREATE PASSWORD *</Text>
              <View style={styles.inputBox}>
                <Ionicons name="lock-closed-outline" size={17} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Minimum 6 characters"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPw}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setShowPw(!showPw)} style={{ padding: 4 }}>
                  <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={18} color="#64748B" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Input 5: Confirm Password (For Property Manager) */}
            {isPropertyManager && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>CONFIRM PASSWORD *</Text>
                <View style={styles.inputBox}>
                  <Ionicons name="shield-checkmark-outline" size={17} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Re-enter password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showPw}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                  />
                </View>
              </View>
            )}

            {/* Primary Action Button */}
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleCreateAccount}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Create {roleLabel} Account →</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.bottomFooter}>
            <Text style={styles.footerText}>
              © 2026 WhatsLandlord Inc. • Privacy Policy • Terms of Service
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  brandContainer: {
    width: '92%',
    maxWidth: 390,
    marginBottom: 18,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandIconWrap: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTextWrap: {
    marginLeft: 8,
  },
  brandTitleText: {
    color: '#142B55',
    fontFamily: FontFamilies.bold,
    fontSize: 21,
    letterSpacing: -0.4,
  },
  brandTaglineText: {
    color: '#64748B',
    fontFamily: FontFamilies.medium,
    fontSize: 9.5,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  signupCard: {
    width: '92%',
    maxWidth: 390,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 22,
    borderWidth: 1.5,
    borderColor: '#D5E3FF',
    ...Platform.select({
      ios: {
        shadowColor: '#142B55',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.12,
        shadowRadius: 24,
      },
      android: {
        elevation: 8,
      },
      default: {
        shadowColor: '#142B55',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.12,
        shadowRadius: 24,
      },
    }),
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  backButtonText: {
    color: '#1765F5',
    fontFamily: FontFamilies.semiBold,
    fontSize: 13.5,
  },
  cardHeaderBox: {
    marginBottom: 16,
  },
  cardTitle: {
    color: '#142B55',
    fontFamily: FontFamilies.bold,
    fontSize: 24,
    letterSpacing: -0.4,
  },
  cardSubtitle: {
    color: '#64748B',
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    color: '#142B55',
    fontFamily: FontFamilies.medium,
    fontSize: 11,
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#D5E3FF',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    color: '#142B55',
    fontFamily: FontFamilies.regular,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  primaryButton: {
    backgroundColor: '#1765F5',
    borderRadius: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
  },
  bottomFooter: {
    marginTop: 20,
    alignItems: 'center',
  },
  footerText: {
    color: '#64748B',
    fontFamily: FontFamilies.regular,
    fontSize: 11.5,
  },
});
