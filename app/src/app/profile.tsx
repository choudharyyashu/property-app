import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { roleStore, AppUserRole } from '@/store/roleStore';
import { drawerStore } from '@/store/drawerStore';
import { apiFetch, apiUrl } from '@/config/api';
import { AuthRouteGate } from '@/components/wll/AuthRouteGate';
import { ROUTE_ALLOWED_ROLES } from '@/utils/accessControl';
import { showAlert } from '@/utils/crossAlert';

function getProfileInitials(name: string, fallback: string) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0]?.[0] || fallback).toUpperCase();
}

function ProfileScreenContent() {
  const [role, setRole] = useState<AppUserRole>(roleStore.getRole());
  const [activeTab, setActiveTab] = useState<'overview' | 'edit' | 'security'>('overview');

  // Property Manager Profile State (hydrated from /api/v1/auth/me)
  const [pmName, setPmName] = useState('');
  const [pmEmail, setPmEmail] = useState('');
  const [pmPhone, setPmPhone] = useState('');
  const [pmCompany, setPmCompany] = useState('');
  const [pmLicense, setPmLicense] = useState('');
  const [pmOffice, setPmOffice] = useState('');

  // Owner Profile State
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerCompany, setOwnerCompany] = useState('');
  const [ownerBank, setOwnerBank] = useState('');
  const [ownerTaxId, setOwnerTaxId] = useState('');

  // Tenant Profile State (hydrated from /api/v1/auth/me)
  const [tenantName, setTenantName] = useState('');
  const [tenantEmail, setTenantEmail] = useState('');
  const [tenantPhone, setTenantPhone] = useState('');
  const [tenantEmergency, setTenantEmergency] = useState('');

  // Security Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    const applyUserToState = (u: {
      fullName?: string;
      email?: string;
      phone?: string;
      avatar?: string | null;
      entityName?: string;
      taxId?: string;
      payoutBankAccount?: string;
      company?: { name?: string };
    }) => {
      if (u.fullName) {
        setPmName(u.fullName);
        setOwnerName(u.fullName);
        setTenantName(u.fullName);
      }
      if (u.email) {
        setPmEmail(u.email);
        setOwnerEmail(u.email);
        setTenantEmail(u.email);
      }
      if (u.phone !== undefined && u.phone !== null) {
        setPmPhone(u.phone);
        setOwnerPhone(u.phone);
        setTenantPhone(u.phone);
      }
      if (u.entityName) {
        setOwnerCompany(u.entityName);
      } else if (u.company?.name) {
        setPmCompany(u.company.name);
        setOwnerCompany(u.company.name);
      }
      if (u.company?.name) {
        setPmCompany(u.company.name);
      }
      if (u.taxId !== undefined && u.taxId !== null) {
        setOwnerTaxId(u.taxId);
      }
      if (u.payoutBankAccount !== undefined && u.payoutBankAccount !== null) {
        setOwnerBank(u.payoutBankAccount);
      }
      if (u.avatar !== undefined && u.avatar !== null) {
        setAvatarUrl(String(u.avatar));
      }
    };

    (async () => {
      try {
        const cached = await AsyncStorage.getItem('@whatslandlord_user');
        if (cached) {
          applyUserToState(JSON.parse(cached));
        }
        const res = await apiFetch('/api/v1/auth/me');
        if (res.ok) {
          const freshUser = await res.json();
          if (freshUser) {
            applyUserToState(freshUser);
            await AsyncStorage.setItem('@whatslandlord_user', JSON.stringify(freshUser));
          }
        }
      } catch {
        // Keep cached/local state if offline
      }
    })();

    return roleStore.subscribeRole((newRole) => {
      setRole(newRole);
    });
  }, []);

  const handleSaveProfile = async () => {
    const activeName =
      role === 'owner' ? ownerName : role === 'tenant' ? tenantName : pmName;
    const activePhone =
      role === 'owner' ? ownerPhone : role === 'tenant' ? tenantPhone : pmPhone;
    const activeEmail =
      role === 'owner' ? ownerEmail : role === 'tenant' ? tenantEmail : pmEmail;
    const trimmedEmail = activeEmail.trim().toLowerCase();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      showAlert('Invalid Email', 'Please enter a valid primary email address.');
      return;
    }

    try {
      const extraPayload =
        role === 'owner'
          ? {
              entityName: ownerCompany.trim(),
              taxId: ownerTaxId.trim(),
              payoutBankAccount: ownerBank.trim(),
            }
          : {};

      const res = await apiFetch('/api/v1/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: activeName.trim(),
          phone: activePhone.trim(),
          email: trimmedEmail,
          ...extraPayload,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg = Array.isArray(err?.message) ? err.message[0] : err?.message;
        showAlert('Update Failed', msg || 'Could not update your profile on server.');
        return;
      }
      const updated = await res.json();
      await AsyncStorage.setItem('@whatslandlord_user', JSON.stringify(updated));
      showAlert('Profile Updated', 'Your profile details have been saved successfully.');
      setActiveTab('overview');
    } catch {
      showAlert('Network Error', 'Could not reach server to update your profile.');
    }
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword) {
      showAlert('Required Fields', 'Please enter your current and new password.');
      return;
    }
    if (newPassword.trim().length < 8) {
      showAlert('Weak Password', 'New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showAlert('Mismatch', 'New password and confirmation do not match.');
      return;
    }

    try {
      const res = await apiFetch('/api/v1/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg = Array.isArray(err?.message) ? err.message[0] : err?.message;
        showAlert('Password Update Failed', msg || 'Could not update password.');
        return;
      }

      showAlert('Security Credentials Updated', 'Your account password has been updated securely.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setActiveTab('overview');
    } catch {
      showAlert('Network Error', 'Could not reach the server to update your password.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => drawerStore.open('Profile')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="menu" size={24} color="#102A5C" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>
              {role === 'super_admin'
                ? 'Super Admin Profile'
                : role === 'property_manager'
                  ? 'Property Manager Profile'
                  : role === 'owner'
                    ? 'Property Owner Profile'
                    : role === 'staff'
                      ? 'Maintenance Staff Profile'
                      : 'Resident Profile'}
            </Text>
            <Text style={styles.headerSubtitle}>
              {role === 'super_admin'
                ? 'Platform Oversight'
                : role === 'property_manager'
                  ? 'Licensed Asset Management'
                  : role === 'owner'
                    ? 'Portfolio Investor'
                    : role === 'staff'
                      ? 'Field Maintenance Operations'
                      : 'Active Resident Portal'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.replace('/(tabs)/dashboard' as any)}
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={22} color="#64748B" />
        </TouchableOpacity>
      </View>

      {/* Profile Sub-Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'overview' && styles.tabBtnActive]}
          onPress={() => setActiveTab('overview')}
        >
          <Ionicons
            name="person-outline"
            size={16}
            color={activeTab === 'overview' ? '#FFFFFF' : '#64748B'}
          />
          <Text style={[styles.tabText, activeTab === 'overview' && styles.tabTextActive]}>
            Overview
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'edit' && styles.tabBtnActive]}
          onPress={() => setActiveTab('edit')}
        >
          <Ionicons
            name="create-outline"
            size={16}
            color={activeTab === 'edit' ? '#FFFFFF' : '#64748B'}
          />
          <Text style={[styles.tabText, activeTab === 'edit' && styles.tabTextActive]}>
            Edit Profile
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'security' && styles.tabBtnActive]}
          onPress={() => setActiveTab('security')}
        >
          <Ionicons
            name="shield-checkmark-outline"
            size={16}
            color={activeTab === 'security' ? '#FFFFFF' : '#64748B'}
          />
          <Text style={[styles.tabText, activeTab === 'security' && styles.tabTextActive]}>
            Security
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* TAB 1: OVERVIEW                                                     */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'overview' && (
          <View style={{ gap: 14 }}>
            {/* User Hero Card */}
            <View style={styles.heroCard}>
              <View style={styles.avatarCircle}>
                {avatarUrl ? (
                  <Image source={{ uri: apiUrl(avatarUrl) }} style={styles.avatarImage} />
                ) : (
                  <Text style={styles.avatarInitials}>
                    {role === 'owner'
                      ? getProfileInitials(ownerName, 'OW')
                      : role === 'tenant'
                      ? getProfileInitials(tenantName, 'TN')
                      : role === 'super_admin'
                      ? getProfileInitials(pmName, 'SA')
                      : role === 'staff'
                      ? getProfileInitials(pmName, 'ST')
                      : getProfileInitials(pmName, 'PM')}
                  </Text>
                )}
                <TouchableOpacity
                  style={[styles.avatarCameraBtn, uploadingAvatar && { opacity: 0.6 }]}
                  disabled={uploadingAvatar}
                  onPress={() => {
                    if (Platform.OS === 'web' && typeof document !== 'undefined') {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/png,image/jpeg,image/webp';
                      input.onchange = async (e: any) => {
                        const file = e?.target?.files?.[0];
                        if (!file) return;
                        if (file.size > 5 * 1024 * 1024) {
                          showAlert('File Too Large', 'Please choose an image smaller than 5 MB.');
                          return;
                        }
                        setUploadingAvatar(true);
                        try {
                          const formData = new FormData();
                          formData.append('file', file);
                          const res = await apiFetch('/api/v1/auth/me/avatar', {
                            method: 'POST',
                            body: formData as any,
                          });
                          if (!res.ok) {
                            const err = await res.json().catch(() => ({}));
                            const msg = Array.isArray(err?.message) ? err.message[0] : err?.message;
                            showAlert('Upload Failed', msg || 'Could not upload profile photo.');
                            return;
                          }
                          const data = await res.json();
                          const nextAvatar = String(data?.avatar || '');
                          setAvatarUrl(nextAvatar);
                          if (data?.user) {
                            await AsyncStorage.setItem('@whatslandlord_user', JSON.stringify(data.user));
                          }
                          showAlert('Photo Updated', 'Your profile photo has been updated.');
                        } catch {
                          showAlert('Network Error', 'Could not reach server to upload profile photo.');
                        } finally {
                          setUploadingAvatar(false);
                        }
                      };
                      input.click();
                      return;
                    }
                    showAlert('Upload Photo', 'Profile photo upload is currently available on Web.');
                  }}
                >
                  <Ionicons name="camera" size={13} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <Text style={styles.heroName}>
                {role === 'owner' ? ownerName : role === 'tenant' ? tenantName : pmName}
              </Text>

              <View style={styles.roleTag}>
                <Ionicons
                  name={
                    role === 'super_admin'
                      ? 'shield-outline'
                      : role === 'property_manager'
                      ? 'briefcase-outline'
                      : role === 'owner'
                      ? 'business-outline'
                      : role === 'staff'
                      ? 'construct-outline'
                      : 'home-outline'
                  }
                  size={13}
                  color="#1765F5"
                />
                <Text style={styles.roleTagText}>
                  {role === 'super_admin'
                    ? 'Platform Super Administrator'
                    : role === 'property_manager'
                    ? 'Licensed Property Manager'
                    : role === 'owner'
                    ? 'Portfolio Real Estate Investor'
                    : role === 'staff'
                    ? 'Maintenance Technician'
                    : 'Primary Lease Resident'}
                </Text>
              </View>

              <Text style={styles.heroSub}>
                {role === 'super_admin'
                  ? 'Platform Governance & Security'
                  : role === 'property_manager'
                  ? `${pmCompany || 'Property Management'}${pmLicense ? ` • License #${pmLicense}` : ''}`
                  : role === 'owner'
                  ? `${ownerCompany || 'Portfolio Owner'} • Registered Investor`
                  : role === 'staff'
                  ? `${pmCompany || 'Field Maintenance Operations'}`
                  : 'Tenant Account'}
              </Text>
            </View>

            {/* Role Specific Account Details Card */}
            {role === 'super_admin' || role === 'staff' ? (
              <View style={styles.card}>
                <Text style={styles.cardHeader}>
                  {role === 'super_admin' ? 'Platform Administrator Details' : 'Technician Account Details'}
                </Text>
                <View style={styles.detailList}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Account Name</Text>
                    <Text style={styles.detailValue}>{pmName || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Email</Text>
                    <Text style={styles.detailValue}>{pmEmail || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Phone</Text>
                    <Text style={styles.detailValue}>{pmPhone || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Organization</Text>
                    <Text style={styles.detailValue}>{pmCompany || 'WhatsLandlord Platform'}</Text>
                  </View>
                </View>
              </View>
            ) : role === 'property_manager' ? (
              <View style={styles.card}>
                <Text style={styles.cardHeader}>Account & Portfolio Details</Text>
                <View style={styles.detailList}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Office Location</Text>
                    <Text style={styles.detailValue}>{pmOffice || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Direct Email</Text>
                    <Text style={styles.detailValue}>{pmEmail || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Office Phone</Text>
                    <Text style={styles.detailValue}>{pmPhone || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Broker License</Text>
                    <Text style={styles.detailValue}>{pmLicense || '—'}</Text>
                  </View>
                </View>
              </View>
            ) : role === 'owner' ? (
              <View style={styles.card}>
                <Text style={styles.cardHeader}>Asset Ownership & Distributions</Text>
                <View style={styles.detailList}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Distribution Account</Text>
                    <Text style={styles.detailValue}>{ownerBank || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Tax ID / EIN</Text>
                    <Text style={styles.detailValue}>{ownerTaxId || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Disbursement Cycle</Text>
                    <Text style={styles.detailValue}>
                      {ownerBank ? 'Payout label on file (Manual)' : 'Not configured'}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Investor Contact</Text>
                    <Text style={styles.detailValue}>{ownerEmail || '—'}</Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.card}>
                <Text style={styles.cardHeader}>Resident Account Details</Text>
                <View style={styles.detailList}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Account Name</Text>
                    <Text style={styles.detailValue}>{tenantName || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Email</Text>
                    <Text style={styles.detailValue}>{tenantEmail || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Phone</Text>
                    <Text style={styles.detailValue}>{tenantPhone || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Emergency Contact</Text>
                    <Text style={styles.detailValue}>{tenantEmergency || '—'}</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Quick Action Button */}
            <TouchableOpacity
              style={styles.editProfileBtn}
              onPress={() => setActiveTab('edit')}
            >
              <Ionicons name="create-outline" size={17} color="#FFFFFF" />
              <Text style={styles.editProfileBtnText}>Edit Profile Information</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* TAB 2: EDIT PROFILE                                                 */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'edit' && (
          <View style={styles.card}>
            <Text style={styles.cardHeader}>
              Edit{' '}
              {role === 'super_admin'
                ? 'Super Admin'
                : role === 'property_manager'
                ? 'Property Manager'
                : role === 'owner'
                ? 'Owner'
                : role === 'staff'
                ? 'Staff'
                : 'Resident'}{' '}
              Details
            </Text>
            <Text style={styles.cardSub}>
              Update your contact credentials, organizational title, and notification details.
            </Text>

            {role === 'super_admin' || role === 'staff' ? (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>FULL NAME *</Text>
                  <TextInput
                    style={styles.input}
                    value={pmName}
                    onChangeText={setPmName}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>EMAIL ADDRESS *</Text>
                  <TextInput
                    style={styles.input}
                    value={pmEmail}
                    onChangeText={setPmEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>PHONE NUMBER</Text>
                  <TextInput
                    style={styles.input}
                    value={pmPhone}
                    onChangeText={setPmPhone}
                    keyboardType="phone-pad"
                  />
                </View>
              </>
            ) : role === 'property_manager' ? (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>FULL NAME *</Text>
                  <TextInput
                    style={styles.input}
                    value={pmName}
                    onChangeText={setPmName}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>EMAIL ADDRESS *</Text>
                  <TextInput
                    style={styles.input}
                    value={pmEmail}
                    onChangeText={setPmEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>DIRECT PHONE *</Text>
                  <TextInput
                    style={styles.input}
                    value={pmPhone}
                    onChangeText={setPmPhone}
                    keyboardType="phone-pad"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>MANAGEMENT COMPANY</Text>
                  <TextInput
                    style={styles.input}
                    value={pmCompany}
                    onChangeText={setPmCompany}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>BROKER / PM LICENSE NUMBER (UNAVAILABLE)</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: '#F1F5F9', color: '#64748B' }]}
                    value={pmLicense}
                    editable={false}
                    placeholder="Not supported by backend profile"
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>OFFICE ADDRESS (UNAVAILABLE)</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: '#F1F5F9', color: '#64748B' }]}
                    value={pmOffice}
                    editable={false}
                    placeholder="Not supported by backend profile"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </>
            ) : role === 'owner' ? (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>INVESTOR / OWNER NAME *</Text>
                  <TextInput
                    style={styles.input}
                    value={ownerName}
                    onChangeText={setOwnerName}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>PRIMARY EMAIL *</Text>
                  <TextInput
                    style={styles.input}
                    value={ownerEmail}
                    onChangeText={setOwnerEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>PRIMARY PHONE *</Text>
                  <TextInput
                    style={styles.input}
                    value={ownerPhone}
                    onChangeText={setOwnerPhone}
                    keyboardType="phone-pad"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>HOLDING COMPANY / ENTITY</Text>
                  <TextInput
                    style={styles.input}
                    value={ownerCompany}
                    onChangeText={setOwnerCompany}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>TAX IDENTIFICATION (EIN / SSN)</Text>
                  <TextInput
                    style={styles.input}
                    value={ownerTaxId}
                    onChangeText={setOwnerTaxId}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>PAYOUT BANK ACCOUNT</Text>
                  <TextInput
                    style={styles.input}
                    value={ownerBank}
                    onChangeText={setOwnerBank}
                  />
                </View>
              </>
            ) : (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>RESIDENT NAME *</Text>
                  <TextInput
                    style={styles.input}
                    value={tenantName}
                    onChangeText={setTenantName}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>EMAIL ADDRESS *</Text>
                  <TextInput
                    style={styles.input}
                    value={tenantEmail}
                    onChangeText={setTenantEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>PHONE NUMBER *</Text>
                  <TextInput
                    style={styles.input}
                    value={tenantPhone}
                    onChangeText={setTenantPhone}
                    keyboardType="phone-pad"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>EMERGENCY CONTACT (UNAVAILABLE)</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: '#F1F5F9', color: '#64748B' }]}
                    value={tenantEmergency}
                    editable={false}
                    placeholder="Not supported by backend profile"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </>
            )}

            <View style={styles.btnRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setActiveTab('overview')}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSaveProfile}
              >
                <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Save Profile Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* TAB 3: SECURITY                                                     */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'security' && (
          <View style={styles.card}>
            <Text style={styles.cardHeader}>Security & Credentials</Text>
            <Text style={styles.cardSub}>
              Manage your password and multi-factor authentication security settings.
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>CURRENT PASSWORD *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter current password"
                placeholderTextColor="#94A3B8"
                secureTextEntry
                value={currentPassword}
                onChangeText={setCurrentPassword}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>NEW PASSWORD *</Text>
              <TextInput
                style={styles.input}
                placeholder="Minimum 8 characters"
                placeholderTextColor="#94A3B8"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>CONFIRM NEW PASSWORD *</Text>
              <TextInput
                style={styles.input}
                placeholder="Re-type new password"
                placeholderTextColor="#94A3B8"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>

            <View style={[styles.switchRow, { opacity: 0.65 }]}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={styles.switchTitle}>Two-Factor Authentication (Unavailable)</Text>
                <Text style={styles.switchSub}>
                  Two-factor authentication is not supported by the backend in this release.
                </Text>
              </View>
              <Switch
                value={false}
                disabled={true}
                trackColor={{ true: '#1765F5', false: '#CBD5E1' }}
              />
            </View>

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleUpdatePassword}
            >
              <Ionicons name="shield-checkmark" size={16} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>Update Security Credentials</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function ProfileScreen() {
  return (
    <AuthRouteGate allowedRoles={ROUTE_ALLOWED_ROLES['/profile']}>
      <ProfileScreenContent />
    </AuthRouteGate>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  iconBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#1765F5',
    fontWeight: '700',
  },
  backBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },

  /* Role Switcher Bar */
  roleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  roleBarLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    marginRight: 8,
    letterSpacing: 0.5,
  },
  rolePillsRow: {
    flexDirection: 'row',
    gap: 6,
    paddingRight: 16,
  },
  roleSwitchPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  roleSwitchPillActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  roleSwitchText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  roleSwitchTextActive: {
    color: '#FFFFFF',
  },

  /* Tab Bar */
  tabBar: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#FFFFFF',
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tabBtnActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },

  /* Scroll Body */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  /* Hero Card */
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    position: 'relative',
  },
  avatarInitials: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  avatarImage: {
    width: 68,
    height: 68,
    borderRadius: 34,
  },
  avatarCameraBtn: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#0F172A',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  roleTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 6,
    marginBottom: 4,
  },
  roleTagText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  heroSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
  },

  /* Card */
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  cardHeader: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  cardSub: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 16,
    lineHeight: 17,
  },

  /* Mini KPI Row */
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 12,
  },
  kpiMiniCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  kpiMiniVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  kpiMiniLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 2,
    letterSpacing: 0.4,
  },

  /* Detail Rows */
  detailList: {
    gap: 8,
    marginTop: 4,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    flexShrink: 1,
  },
  detailValue: {
    fontSize: 12.5,
    color: '#0F172A',
    fontWeight: '700',
    maxWidth: '65%',
    textAlign: 'right',
    flexShrink: 1,
  },

  /* Edit Button */
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1765F5',
    borderRadius: 10,
    paddingVertical: 12,
  },
  editProfileBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  /* Form Fields */
  fieldGroup: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 6,
    letterSpacing: 0.4,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    marginVertical: 10,
  },
  switchTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  switchSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  cancelBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  saveBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
