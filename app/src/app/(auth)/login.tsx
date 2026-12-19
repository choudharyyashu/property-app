import React, { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { roleStore, AppUserRole } from '@/store/roleStore';
import { FontFamilies } from '@/constants/theme';
import { apiUrl } from '@/config/api';

// Skyscraper architectural glass & sky background
const BG_HERO_IMAGE = require('@/../assets/images/skyscraper-bg-full.jpg');

export type DemoLoginRole =
  | 'super_admin'
  | 'property_manager'
  | 'owner'
  | 'tenant'
  | 'staff';

export interface RoleOption {
  id: DemoLoginRole;
  portalName: string;
  mainUser: string;
  mainKaam: string;
  primaryUrl: string;
  email: string;
  icon: keyof typeof Ionicons.glyphMap;
  badgeColor: string;
  badgeBg: string;
}

const IS_DEV_DEMO =
  (typeof __DEV__ !== 'undefined' && __DEV__) ||
  process.env.EXPO_PUBLIC_SHOW_DEMO_LOGIN === 'true';

export const DEMO_ROLES: RoleOption[] = IS_DEV_DEMO
  ? [
      {
        id: 'super_admin',
        portalName: 'Super Admin',
        mainUser: 'Platform Master',
        mainKaam: 'Saas companies, billing plans, system security',
        primaryUrl: '/(tabs)/dashboard',
        email: 'superadmin@gmail.com',
        icon: 'shield-checkmark',
        badgeColor: '#7C3AED',
        badgeBg: '#F5F3FF',
      },
      {
        id: 'owner',
        portalName: 'Owner Portal',
        mainUser: 'Property Owner',
        mainKaam: 'Net profit, statements, property ROI, payouts',
        primaryUrl: '/(tabs)/dashboard',
        email: 'owner1@gmail.com',
        icon: 'home',
        badgeColor: '#059669',
        badgeBg: '#ECFDF5',
      },
      {
        id: 'property_manager',
        portalName: 'Property Manager',
        mainUser: 'Property Manager',
        mainKaam: 'Properties, tenants, leases, accounting, repairs',
        primaryUrl: '/(tabs)/dashboard',
        email: 'pm1@gmail.com',
        icon: 'business',
        badgeColor: '#1765F5',
        badgeBg: '#EFF6FF',
      },
      {
        id: 'tenant',
        portalName: 'Tenant Portal',
        mainUser: 'Resident / Tenant',
        mainKaam: 'Pay rent online, view lease agreements, submit maintenance tickets',
        primaryUrl: '/(tabs)/dashboard',
        email: 'tenant1@gmail.com',
        icon: 'key',
        badgeColor: '#0891B2',
        badgeBg: '#ECFEFF',
      },
      {
        id: 'staff',
        portalName: 'Staff Portal',
        mainUser: 'Maintenance Technician',
        mainKaam: 'View assigned work orders, update repair progress, log parts',
        primaryUrl: '/(tabs)/dashboard',
        email: 'staff1@gmail.com',
        icon: 'construct',
        badgeColor: '#D97706',
        badgeBg: '#FFFBEB',
      },
    ]
  : [];

export default function LoginScreen() {
  const { width } = useWindowDimensions();
  const isTabletOrDesktop = width >= 768;

  // Initial State: prefill demo credentials ONLY in development mode
  const [selectedRole, setSelectedRole] = useState<DemoLoginRole>('property_manager');
  const [email, setEmail] = useState(IS_DEV_DEMO ? 'pm1@gmail.com' : '');
  const [password, setPassword] = useState(IS_DEV_DEMO ? '123456' : '');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const currentRoleItem = DEMO_ROLES.find((r) => r.id === selectedRole) || DEMO_ROLES[0];

  const isValidEmail = (val: string) => /\S+@\S+\.\S+/.test(val);

  const handleSignIn = async () => {
    setErrorMsg('');
    const trimmedEmail = email.trim();
    const trimmedPass = password.trim();

    if (!trimmedEmail) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setErrorMsg('Please enter a valid work email address.');
      return;
    }
    if (!trimmedPass) {
      setErrorMsg('Please enter your password.');
      return;
    }

    const navigateToPortal = (roleToUse: AppUserRole) => {
      roleStore.setRole(roleToUse);
      router.replace({
        pathname: '/(tabs)/dashboard',
        params: { role: roleToUse },
      } as any);
    };

    setLoading(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(apiUrl('/api/v1/auth/login'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: trimmedEmail,
          password: trimmedPass,
        }),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const msg = Array.isArray(data?.error?.message)
          ? data.error.message[0]
          : data?.message || 'Invalid email or password';
        throw new Error(msg);
      }

      if (!data?.accessToken || !data?.user?.role) {
        throw new Error('Authentication server did not return a valid session token.');
      }

      await AsyncStorage.setItem('@whatslandlord_access_token', data.accessToken);
      await AsyncStorage.setItem('@whatslandlord_user', JSON.stringify(data.user));

      const backendRole = String(data.user.role).toLowerCase() as AppUserRole;
      navigateToPortal(backendRole);
    } catch (err: any) {
      const isNetworkOrTimeout =
        err?.name === 'AbortError' ||
        err instanceof TypeError ||
        /network request failed|failed to fetch|connectexception|canceled|cancelled|aborted|timed out/i.test(
          String(err?.message || ''),
        );

      if (isNetworkOrTimeout) {
        setErrorMsg('Cannot reach authentication server. Please verify backend connectivity and try again.');
        return;
      }

      setErrorMsg(err?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleQuickRole = (roleItem: RoleOption) => {
    if (!IS_DEV_DEMO) return;
    setSelectedRole(roleItem.id);
    setErrorMsg('');
    setEmail(roleItem.email);
    setPassword('123456');
  };

  return (
    <View style={styles.rootContainer}>
      <StatusBar style="dark" />

      {/* 1. Architectural Skyscraper Hero Background */}
      <Image
        source={BG_HERO_IMAGE}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      {/* Ambient sky glow layers */}
      <View style={styles.ambientTopGlow} pointerEvents="none" />
      <View style={styles.bottomWaveGlow} pointerEvents="none" />

      {/* 2. Main Content Scroll & Centered Floating White Card */}
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardWrap}
        >
          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              isTabletOrDesktop && styles.scrollContentDesktop,
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Top Brand Header */}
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

            {/* 3. The Floating White Login Card */}
            <View
              style={[
                styles.loginCard,
                isTabletOrDesktop && styles.loginCardDesktop,
              ]}
            >
              {/* Card Header Box */}
              <View style={styles.cardHeaderBox}>
                <Text style={styles.cardTitle}>Access Gate</Text>
                <Text style={styles.cardSubtitle}>
                  Sign in to access your dedicated role portal & dashboard
                </Text>
              </View>

              {IS_DEV_DEMO && currentRoleItem && (
                <>
                  {/* 6 Portal Selection Header */}
                  <View style={styles.rolesHeaderRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
                      <Text style={styles.rolesLabel}>SELECT DEMO PORTAL ({DEMO_ROLES.length})</Text>
                      <Ionicons name="arrow-forward" size={12} color="#1765F5" />
                    </View>
                    <View style={styles.roleSubBadgeWrap}>
                      <Text style={styles.roleSubBadge}>Instant Access</Text>
                    </View>
                  </View>

                  {/* 6 Quick Role Selection Pills */}
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.rolesRow}
                  >
                    {DEMO_ROLES.map((roleItem) => {
                      const isSelected = selectedRole === roleItem.id;
                      return (
                        <TouchableOpacity
                          key={roleItem.id}
                          style={[
                            styles.rolePill,
                            isSelected && [
                              styles.rolePillActive,
                              { borderColor: roleItem.badgeColor },
                            ],
                          ]}
                          onPress={() => handleQuickRole(roleItem)}
                          activeOpacity={0.8}
                        >
                          <Ionicons
                            name={roleItem.icon}
                            size={14}
                            color={isSelected ? roleItem.badgeColor : '#64748B'}
                          />
                          <Text
                            style={[
                              styles.rolePillText,
                              isSelected && [
                                styles.rolePillTextActive,
                                { color: roleItem.badgeColor },
                              ],
                            ]}
                            numberOfLines={1}
                          >
                            {roleItem.portalName}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  {/* Selected Portal Info Card matching Table requirements */}
                  <View
                    style={[
                      styles.portalInfoCard,
                      { borderColor: currentRoleItem.badgeColor },
                    ]}
                  >
                    <View style={styles.portalInfoTopRow}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Ionicons
                          name={currentRoleItem.icon}
                          size={16}
                          color={currentRoleItem.badgeColor}
                        />
                        <Text style={styles.portalInfoTitle}>
                          {currentRoleItem.portalName}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.mainUserBadge,
                          {
                            backgroundColor: currentRoleItem.badgeBg,
                            borderColor: currentRoleItem.badgeColor,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.mainUserBadgeText,
                            { color: currentRoleItem.badgeColor },
                          ]}
                        >
                          {currentRoleItem.mainUser}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.portalInfoKaamRow}>
                      <Text style={styles.portalInfoKaamLabel}>CORE RESPONSIBILITIES:</Text>
                      <Text style={styles.portalInfoKaamText}>
                        {currentRoleItem.mainKaam}
                      </Text>
                    </View>

                    <View style={styles.portalInfoUrlRow}>
                      <Text style={styles.portalInfoUrlLabel}>PRIMARY URL:</Text>
                      <View style={styles.urlPill}>
                        <Text style={styles.urlText}>{currentRoleItem.primaryUrl}</Text>
                      </View>
                    </View>
                  </View>
                </>
              )}

              {/* Error Banner */}
              {!!errorMsg && (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle" size={16} color="#DC2626" />
                  <Text style={styles.errorBannerText}>{errorMsg}</Text>
                </View>
              )}

              {/* Input 1: Email Address */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
                <View style={styles.inputBox}>
                  <Ionicons
                    name="mail-outline"
                    size={18}
                    color="#64748B"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.textInput}
                    placeholder="name@example.com"
                    placeholderTextColor="#94A3B8"
                    value={email}
                    onChangeText={(val) => {
                      setEmail(val);
                      if (errorMsg) setErrorMsg('');
                    }}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* Input 2: Password */}
              <View style={styles.inputGroup}>
                <View style={styles.passwordLabelRow}>
                  <Text style={styles.inputLabel}>PASSWORD</Text>
                  <TouchableOpacity
                    onPress={() =>
                      router.push('/(auth)/forgot-password' as any)
                    }
                    activeOpacity={0.7}
                  >
                    <Text style={styles.forgotPasswordLink}>
                      Forgot Password?
                    </Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.inputBox}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color="#64748B"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.textInput}
                    placeholder="••••••••"
                    placeholderTextColor="#94A3B8"
                    value={password}
                    onChangeText={(val) => {
                      setPassword(val);
                      if (errorMsg) setErrorMsg('');
                    }}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowPassword(!showPassword)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Remember Me Checkbox */}
              <TouchableOpacity
                style={styles.rememberMeRow}
                onPress={() => setRememberMe(!rememberMe)}
                activeOpacity={0.8}
              >
                <View style={[styles.checkboxBox, rememberMe && styles.checkboxBoxChecked]}>
                  {rememberMe && <Ionicons name="checkmark" size={13} color="#FFFFFF" />}
                </View>
                <Text style={styles.rememberMeText}>
                  Remember this device for 30 days
                </Text>
              </TouchableOpacity>

              {/* Primary Action Button: Sign In */}
              <TouchableOpacity
                style={styles.signInButton}
                onPress={handleSignIn}
                activeOpacity={0.88}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <View style={styles.signInButtonInner}>
                    <Text style={styles.signInButtonText}>
                      {IS_DEV_DEMO && currentRoleItem ? `Sign In to ${currentRoleItem.portalName}` : 'Sign In'}
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={17}
                      color="#FFFFFF"
                      style={{ marginLeft: 6 }}
                    />
                  </View>
                )}
              </TouchableOpacity>

              {/* Secondary Action Button — public self-registration strictly limited to Tenant accounts */}
              {!IS_DEV_DEMO || selectedRole === 'tenant' ? (
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() =>
                    router.push({
                      pathname: '/(auth)/signup',
                      params: { role: 'tenant' },
                    } as any)
                  }
                  activeOpacity={0.85}
                >
                  <Text style={styles.secondaryButtonText}>
                    {IS_DEV_DEMO && currentRoleItem
                      ? `Create New Account for ${currentRoleItem.portalName}`
                      : 'Create Tenant Account'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <Text style={{ fontSize: 11, color: '#64748B', textAlign: 'center', marginTop: 10, lineHeight: 16 }}>
                  {selectedRole === 'owner'
                    ? 'Owner accounts are provisioned by your Platform Super Admin.'
                    : selectedRole === 'property_manager'
                    ? 'Property Manager accounts are provisioned by your Portfolio Owner.'
                    : selectedRole === 'staff'
                    ? 'Maintenance Staff accounts are provisioned by your Property Manager.'
                    : 'Super Admin access is pre-provisioned by platform security.'}
                </Text>
              )}
            </View>

            {/* Bottom Footer Credits */}
            <View style={styles.bottomFooter}>
              <Text style={styles.footerBrandText}>
                WhatsLandlord Enterprise App v2.4.0 (Build 58.2)
              </Text>
              <Text style={styles.footerSubText}>
                SOC-2 Type II Certified • AES-256 Encrypted Multi-Tenant Suite
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  ambientTopGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 380,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
  },
  bottomWaveGlow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 250,
    backgroundColor: 'rgba(23, 101, 245, 0.15)',
  },
  safeArea: {
    flex: 1,
  },
  keyboardWrap: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 28,
    justifyContent: 'center',
  },
  scrollContentDesktop: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  brandTextWrap: {
    justifyContent: 'center',
  },
  brandTitleText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: 0.2,
    fontFamily: FontFamilies.bold,
  },
  brandTaglineText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
    letterSpacing: 1.2,
    marginTop: 1,
  },
  loginCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.2,
    shadowRadius: 28,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)',
  },
  loginCardDesktop: {
    width: 480,
    maxWidth: '100%',
    padding: 30,
  },
  cardHeaderBox: {
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#172B4D',
    letterSpacing: -0.4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 3,
    lineHeight: 18,
  },
  rolesHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
    flexWrap: 'wrap',
  },
  rolesLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#172B4D',
    letterSpacing: 0.6,
  },
  roleSubBadgeWrap: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  roleSubBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1765F5',
  },
  rolesRow: {
    flexDirection: 'row',
    gap: 7,
    paddingBottom: 8,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rolePillActive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  rolePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  rolePillTextActive: {
    fontWeight: '800',
  },
  portalInfoCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1.2,
    marginBottom: 14,
  },
  portalInfoTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  portalInfoTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#172B4D',
  },
  mainUserBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
  },
  mainUserBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  portalInfoKaamRow: {
    marginBottom: 6,
  },
  portalInfoKaamLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  portalInfoKaamText: {
    fontSize: 11.5,
    color: '#172B4D',
    marginTop: 1,
    fontWeight: '500',
  },
  portalInfoUrlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  portalInfoUrlLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  urlPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  urlText: {
    fontSize: 10.5,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontWeight: '700',
    color: '#1765F5',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 12,
  },
  errorBannerText: {
    color: '#B91C1C',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#172B4D',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    paddingHorizontal: 12,
    height: 46,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#172B4D',
    padding: 0,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  forgotPasswordLink: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  eyeBtn: {
    padding: 6,
  },
  rememberMeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
    marginBottom: 16,
  },
  checkboxBox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  rememberMeText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  signInButton: {
    backgroundColor: '#1765F5',
    borderRadius: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 10,
  },
  signInButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  secondaryButton: {
    borderRadius: 12,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secondaryButtonText: {
    color: '#1765F5',
    fontSize: 12.5,
    fontWeight: '700',
  },
  bottomFooter: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerBrandText: {
    color: '#334155',
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  footerSubText: {
    color: '#64748B',
    fontSize: 10.5,
    marginTop: 3,
    textAlign: 'center',
  },
});
