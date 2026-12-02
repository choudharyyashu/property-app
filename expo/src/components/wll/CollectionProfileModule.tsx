import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  Alert,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  collectionProfileService,
  UserProfile,
} from '@/services/collectionProfileService';
import { roleStore, useAppLanguage } from '@/store/roleStore';
import { drawerStore } from '@/store/drawerStore';
import { CollectionMoreDrawer } from '@/components/wll/CollectionMoreDrawer';

interface CollectionProfileModuleProps {
  onNavigateTab?: (tab: 'dashboard' | 'invoices' | 'payments' | 'ledger' | 'profile') => void;
  onOpenMore?: () => void;
}

export function CollectionProfileModule({ onNavigateTab, onOpenMore }: CollectionProfileModuleProps) {
  const router = useRouter();
  const [language] = useAppLanguage();
  const isES = language === 'ES';
  const { width } = useWindowDimensions();

  // More drawer state
  const [showMoreDrawer, setShowMoreDrawer] = useState(false);

  const handleOpenMore = () => {
    if (onOpenMore) {
      onOpenMore();
    } else {
      setShowMoreDrawer(true);
    }
  };

  // Active sub-tab: 'overview' | 'edit' | 'security'
  const [activeTab, setActiveTab] = useState<'overview' | 'edit' | 'security'>('overview');

  // Profile data from service
  const [profile, setProfile] = useState<UserProfile>(collectionProfileService.getProfileSync());
  const [loading, setLoading] = useState(false);

  // Edit form state
  const [formName, setFormName] = useState(profile.fullName);
  const [formPhone, setFormPhone] = useState(profile.phone);
  const [formDept, setFormDept] = useState(profile.department);
  const [formCompany, setFormCompany] = useState(profile.company);

  // Security form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // Feedback toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    // Initial fetch from real storage
    collectionProfileService.getProfile().then((p) => {
      setProfile(p);
      setFormName(p.fullName);
      setFormPhone(p.phone);
      setFormDept(p.department);
      setFormCompany(p.company);
    });

    return collectionProfileService.subscribe((updated) => {
      setProfile(updated);
    });
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Switch to Edit tab with populated fields
  const handleStartEdit = () => {
    setFormName(profile.fullName);
    setFormPhone(profile.phone);
    setFormDept(profile.department);
    setFormCompany(profile.company);
    setActiveTab('edit');
  };

  // Save changes to DB
  const handleSaveProfile = async () => {
    setLoading(true);
    const result = await collectionProfileService.updateProfile({
      fullName: formName,
      phone: formPhone,
      department: formDept,
      company: formCompany,
    });
    setLoading(false);

    if (result.success) {
      showToast(isES ? 'Perfil actualizado con éxito en la base de datos.' : 'Profile updated successfully.');
      setActiveTab('overview');
    } else {
      Alert.alert(isES ? 'Error de Validación' : 'Validation Error', result.message);
    }
  };

  // Update password in DB
  const handleUpdatePassword = async () => {
    setLoading(true);
    const result = await collectionProfileService.changePassword(
      currentPassword,
      newPassword,
      confirmPassword
    );
    setLoading(false);

    if (result.success) {
      showToast(isES ? 'Contraseña actualizada con éxito en la base de datos.' : 'Password updated successfully in DB.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setActiveTab('overview');
      }, 2500);
    } else {
      Alert.alert(isES ? 'Seguridad' : 'Security Alert', result.message);
    }
  };

  // Secure Sign Out
  const handleLogout = () => {
    const doLogout = async () => {
      await collectionProfileService.logout();
      roleStore.setRole('collection');
      router.replace('/(auth)/login' as any);
    };

    if (Platform.OS === 'web') {
      const msg = isES
        ? '¿Estás seguro de que deseas cerrar sesión de forma segura?'
        : 'Are you sure you want to securely end your active session?';
      if (typeof window !== 'undefined' && window.confirm(msg)) {
        doLogout();
      }
      return;
    }

    Alert.alert(
      isES ? 'Cerrar Sesión' : 'Sign Out',
      isES
        ? '¿Estás seguro de que deseas cerrar sesión de forma segura?'
        : 'Are you sure you want to securely end your active session?',
      [
        { text: isES ? 'Cancelar' : 'Cancel', style: 'cancel' },
        {
          text: isES ? 'Cerrar Sesión' : 'Sign Out',
          style: 'destructive',
          onPress: doLogout,
        },
      ]
    );
  };

  // Bottom navigation tab click
  const handleTabPress = (tab: 'dashboard' | 'invoices' | 'payments' | 'ledger' | 'profile') => {
    if (tab === 'dashboard') {
      if (onNavigateTab) onNavigateTab('dashboard');
      else router.push('/collection-dashboard');
    } else if (tab === 'invoices') {
      if (onNavigateTab) onNavigateTab('invoices');
      else router.push('/invoices');
    } else if (tab === 'payments') {
      if (onNavigateTab) onNavigateTab('payments');
      else router.push('/payments');
    } else if (tab === 'ledger') {
      if (onNavigateTab) onNavigateTab('ledger');
      else router.push('/rent-ledger');
    } else if (tab === 'profile') {
      setActiveTab('overview');
    }
  };

  return (
    <View style={styles.container}>
      {/* Toast Notification */}
      {toastMessage && (
        <View style={styles.toastContainer}>
          <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ======================================================== */}
        {/* 1. TOP HEADER (NO SIDEBAR / CLEAN MOBILE BRANDING) */}
        {/* ======================================================== */}
        <View style={styles.topHeader}>
          {/* Left: Brand Icon & Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity
              onPress={() => drawerStore.open('Profile')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="menu" size={22} color="#102A5C" />
            </TouchableOpacity>
            <View style={styles.headerBrandIconBox}>
              <Ionicons name="shield-checkmark" size={17} color="#FFFFFF" />
            </View>
            <Text style={styles.logoText}>WhatsLandlord</Text>
          </View>

          {/* Right Icons: Notification Bell (11) & Avatar */}
          <View style={styles.headerRightGroup}>
            <TouchableOpacity
              style={styles.notificationBtn}
              onPress={() => router.push('/notifications' as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={20} color="#102A5C" />
              <View style={styles.badge11}>
                <Text style={styles.badge11Text}>11</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={() => router.push('/profile' as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ======================================================== */}
        {/* 2. TITLE SECTION                                         */}
        {/* ======================================================== */}
        <View style={styles.titleSection}>
          <Text style={styles.pageTitle}>
            {isES ? 'Perfil de Usuario y Seguridad' : 'User Profile & Security'}
          </Text>
          <Text style={styles.pageSubtitle}>
            {isES
              ? 'Administre sus datos personales y la seguridad de su cuenta.'
              : 'Manage your personal details and account security.'}
          </Text>
        </View>

        {/* ======================================================== */}
        {/* 3. PROFILE HEADER CARD (EXACT MATCH)                     */}
        {/* ======================================================== */}
        <View style={[styles.profileHeaderCard, styles.cardShadow]}>
          <View style={styles.avatarSquareWrap}>
            <View style={styles.avatarSquare}>
              <Ionicons name="person" size={44} color="#1677F9" />
            </View>
            {profile.isVerified && (
              <View style={styles.verifiedCheckBadge}>
                <Ionicons name="checkmark" size={12} color="#FFFFFF" />
              </View>
            )}
          </View>

          <View style={styles.profileHeaderInfo}>
            <Text style={styles.profileHeaderName}>{profile.fullName}</Text>

            {/* Collection Manager Role Badge */}
            <View style={styles.roleBadgePill}>
              <Ionicons name="shield-checkmark" size={13} color="#1677F9" style={{ marginRight: 5 }} />
              <Text style={styles.roleBadgeText}>{profile.roleBadge}</Text>
            </View>

            {/* Email */}
            <View style={styles.emailRow}>
              <Ionicons name="mail" size={14} color="#1677F9" style={{ marginRight: 6 }} />
              <Text style={styles.emailText}>{profile.email}</Text>
            </View>

            {/* Entity & Dept Line */}
            <View style={styles.entityDeptRow}>
              <View style={styles.metaItem}>
                <Ionicons name="business" size={13} color="#1677F9" style={{ marginRight: 4 }} />
                <Text style={styles.metaText}>{profile.company}</Text>
              </View>
              <Text style={styles.metaDivider}>|</Text>
              <View style={styles.metaItem}>
                <Ionicons name="briefcase" size={13} color="#1677F9" style={{ marginRight: 4 }} />
                <Text style={styles.metaText}>{profile.department}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ======================================================== */}
        {/* 4. THREE MAIN TABS (OVERVIEW, EDIT PROFILE, SECURITY)    */}
        {/* ======================================================== */}
        <View style={styles.tabsRow}>
          {/* Tab 1: Overview */}
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'overview' && styles.tabButtonActive]}
            onPress={() => setActiveTab('overview')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="person-outline"
              size={15}
              color={activeTab === 'overview' ? '#FFFFFF' : '#1677F9'}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.tabButtonText, activeTab === 'overview' && styles.tabButtonTextActive]}>
              {isES ? 'Resumen' : 'Overview'}
            </Text>
          </TouchableOpacity>

          {/* Tab 2: Edit Profile */}
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'edit' && styles.tabButtonActive]}
            onPress={handleStartEdit}
            activeOpacity={0.8}
          >
            <Ionicons
              name="pencil-outline"
              size={15}
              color={activeTab === 'edit' ? '#FFFFFF' : '#1677F9'}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.tabButtonText, activeTab === 'edit' && styles.tabButtonTextActive]}>
              {isES ? 'Editar Perfil' : 'Edit Profile'}
            </Text>
          </TouchableOpacity>

          {/* Tab 3: Security */}
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'security' && styles.tabButtonActive]}
            onPress={() => setActiveTab('security')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="shield-outline"
              size={15}
              color={activeTab === 'security' ? '#FFFFFF' : '#1677F9'}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.tabButtonText, activeTab === 'security' && styles.tabButtonTextActive]}>
              {isES ? 'Seguridad' : 'Security'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ======================================================== */}
        {/* TAB 1: OVERVIEW CONTENT                                  */}
        {/* ======================================================== */}
        {activeTab === 'overview' && (
          <View>
            {/* Card 1: Account & Personal Information */}
            <View style={[styles.overviewCard, styles.cardShadow]}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardHeaderLeft}>
                  <View style={styles.headerIconCircle}>
                    <Ionicons name="person" size={15} color="#FFFFFF" />
                  </View>
                  <Text style={styles.cardHeaderTitle}>
                    {isES ? 'Información Personal y Cuenta' : 'Account & Personal Information'}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.cardHeaderEditBtn}
                  onPress={handleStartEdit}
                  activeOpacity={0.7}
                >
                  <Ionicons name="pencil-outline" size={13} color="#1677F9" style={{ marginRight: 4 }} />
                  <Text style={styles.cardHeaderEditBtnText} numberOfLines={1}>
                    {isES ? 'Editar' : 'Edit'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* 2-Column Grid */}
              <View style={styles.grid2x3}>
                {/* Row 1 */}
                <View style={styles.gridRow}>
                  <View style={styles.gridCol}>
                    <Text style={styles.fieldLabel}>{isES ? 'Nombre Completo' : 'Full Name'}</Text>
                    <Text style={styles.fieldValue} numberOfLines={1}>
                      {profile.fullName}
                    </Text>
                  </View>
                  <View style={styles.gridCol}>
                    <Text style={styles.fieldLabel}>{isES ? 'Correo Electrónico' : 'Email Address'}</Text>
                    <View style={styles.valWithIcon}>
                      <Ionicons name="mail" size={13} color="#1677F9" style={{ marginRight: 5, flexShrink: 0 }} />
                      <Text style={styles.fieldValue} numberOfLines={1}>
                        {profile.email}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Row 2 */}
                <View style={styles.gridRow}>
                  <View style={styles.gridCol}>
                    <Text style={styles.fieldLabel}>{isES ? 'Número de Teléfono' : 'Phone Number'}</Text>
                    <View style={styles.valWithIcon}>
                      <Ionicons name="call" size={13} color="#1677F9" style={{ marginRight: 5, flexShrink: 0 }} />
                      <Text style={styles.fieldValue} numberOfLines={1}>
                        {profile.phone}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.gridCol}>
                    <Text style={styles.fieldLabel}>{isES ? 'Rol del Sistema' : 'System Role'}</Text>
                    <View style={styles.valWithIcon}>
                      <Ionicons name="star" size={13} color="#1677F9" style={{ marginRight: 5, flexShrink: 0 }} />
                      <Text style={[styles.fieldValue, { color: '#1677F9' }]} numberOfLines={1}>
                        {profile.systemRole}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Row 3 */}
                <View style={[styles.gridRow, { borderBottomWidth: 0 }]}>
                  <View style={styles.gridCol}>
                    <Text style={styles.fieldLabel}>{isES ? 'Departamento' : 'Department'}</Text>
                    <View style={styles.valWithIcon}>
                      <Ionicons name="briefcase" size={13} color="#1677F9" style={{ marginRight: 5, flexShrink: 0 }} />
                      <Text style={styles.fieldValue} numberOfLines={2}>
                        {profile.department}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.gridCol}>
                    <Text style={styles.fieldLabel}>{isES ? 'Empresa / Entidad' : 'Company / Entity'}</Text>
                    <View style={styles.valWithIcon}>
                      <Ionicons name="business" size={13} color="#1677F9" style={{ marginRight: 5, flexShrink: 0 }} />
                      <Text style={styles.fieldValue} numberOfLines={1}>
                        {profile.company}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/* Card 2: Database Status */}
            <View style={[styles.overviewCard, styles.cardShadow]}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardHeaderLeft}>
                  <View style={[styles.headerIconCircle, { backgroundColor: '#10B981' }]}>
                    <Ionicons name="server" size={14} color="#FFFFFF" />
                  </View>
                  <Text style={styles.cardHeaderTitle}>
                    {isES ? 'Estado de Base de Datos' : 'Database Status'}
                  </Text>
                </View>
              </View>

              {/* Status Rows */}
              <View style={styles.statusList}>
                {/* Engine */}
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>{isES ? 'Motor de Base de Datos' : 'Database Engine'}</Text>
                  <View style={styles.statusPillGreen}>
                    <Ionicons name="checkmark-circle" size={13} color="#16A34A" style={{ marginRight: 4 }} />
                    <Text style={styles.statusPillGreenText}>{profile.dbEngine}</Text>
                  </View>
                </View>

                {/* 2FA */}
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>{isES ? 'Seguridad 2FA' : '2FA Security'}</Text>
                  <View style={styles.statusPillGreen}>
                    <Ionicons name="checkmark-circle" size={13} color="#16A34A" style={{ marginRight: 4 }} />
                    <Text style={styles.statusPillGreenText}>
                      {profile.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                    </Text>
                  </View>
                </View>

                {/* Session */}
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>{isES ? 'Estado de Sesión' : 'Session Status'}</Text>
                  <View style={styles.statusPillBlue}>
                    <Ionicons name="pulse" size={13} color="#1677F9" style={{ marginRight: 4 }} />
                    <Text style={styles.statusPillBlueText}>{profile.sessionStatus}</Text>
                  </View>
                </View>
              </View>

              {/* Change Password Button */}
              <TouchableOpacity
                style={styles.changePasswordCardBtn}
                onPress={() => setActiveTab('security')}
                activeOpacity={0.8}
              >
                <Ionicons name="lock-closed" size={14} color="#1677F9" style={{ marginRight: 6 }} />
                <Text style={styles.changePasswordCardBtnText}>
                  {isES ? 'Cambiar Contraseña' : 'Change Password'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Card 3: Security Banner */}
            <View style={styles.securityBannerCard}>
              <View style={styles.securityBannerLeft}>
                <View style={styles.shieldBlueCircle}>
                  <Ionicons name="shield-checkmark" size={16} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.securityBannerTitle}>
                    {isES ? 'Su cuenta está segura y actualizada.' : 'Your account is secure and up to date.'}
                  </Text>
                  <Text style={styles.securityBannerSub}>
                    {isES ? 'Última actividad: Hoy, 9:41 AM' : `Last active: ${profile.lastActive}`}
                  </Text>
                </View>
              </View>
              <View style={styles.shieldWatermark}>
                <Ionicons name="shield" size={24} color="#60A5FA" />
              </View>
            </View>
          </View>
        )}

        {/* ======================================================== */}
        {/* TAB 2: EDIT PROFILE CONTENT                              */}
        {/* ======================================================== */}
        {activeTab === 'edit' && (
          <View style={[styles.formCard, styles.cardShadow]}>
            <View style={styles.formCardHeader}>
              <Text style={styles.formCardTitle}>
                {isES ? 'Editar Información de Perfil' : 'Edit Profile Information'}
              </Text>
              <Text style={styles.formCardSubtitle}>
                {isES
                  ? 'Actualice sus datos de contacto en la base de datos MySQL.'
                  : 'Update your official contact credentials in the MySQL database.'}
              </Text>
            </View>

            {/* Full Name */}
            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>
                {isES ? 'Nombre Completo' : 'Full Name'} <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={formName}
                onChangeText={setFormName}
                placeholder="Enter full name"
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* Email (Read-only & Disabled) */}
            <View style={styles.formGroup}>
              <View style={styles.labelWithBadge}>
                <Text style={styles.inputLabel}>{isES ? 'Correo Electrónico' : 'Email Address'}</Text>
                <View style={styles.lockedBadge}>
                  <Ionicons name="lock-closed" size={11} color="#64748B" style={{ marginRight: 3 }} />
                  <Text style={styles.lockedBadgeText}>Read-Only</Text>
                </View>
              </View>
              <TextInput
                style={[styles.textInput, styles.textInputDisabled]}
                value={profile.email}
                editable={false}
              />
              <Text style={styles.inputHelperText}>
                Email address is bound to your primary authentication login and cannot be altered directly.
              </Text>
            </View>

            {/* Phone Number */}
            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>
                {isES ? 'Número de Teléfono' : 'Phone Number'} <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={formPhone}
                onChangeText={setFormPhone}
                placeholder="(512) 555-0188"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
              />
            </View>

            {/* Department */}
            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>
                {isES ? 'Departamento' : 'Department'} <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={formDept}
                onChangeText={setFormDept}
                placeholder="Collections & Revenue"
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* Company / Entity */}
            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>
                {isES ? 'Empresa / Entidad' : 'Company / Entity'} <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={formCompany}
                onChangeText={setFormCompany}
                placeholder="Divine"
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* Action Buttons */}
            <View style={styles.formActionButtonsRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setActiveTab('overview')}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelButtonText}>{isES ? 'Cancelar' : 'Cancel'}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveProfile}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.saveButtonText}>
                      {isES ? 'Guardar Cambios en BD' : 'Save Changes to DB'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ======================================================== */}
        {/* TAB 3: SECURITY CONTENT                                  */}
        {/* ======================================================== */}
        {activeTab === 'security' && (
          <View>
            <View style={[styles.formCard, styles.cardShadow]}>
              <View style={styles.formCardHeader}>
                <Text style={styles.formCardTitle}>
                  {isES ? 'Actualizar Contraseña de Cuenta' : 'Update Account Password'}
                </Text>
                <Text style={styles.formCardSubtitle}>
                  {isES
                    ? 'Proteja su portal con cifrado criptográfico robusto.'
                    : 'Protect your portal access with cryptographically hashed credentials.'}
                </Text>
              </View>

              {/* Current Password */}
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>
                  {isES ? 'Contraseña Actual' : 'Current Password'} <Text style={{ color: '#EF4444' }}>*</Text>
                </Text>
                <View style={styles.passwordInputWrap}>
                  <TextInput
                    style={styles.passwordInput}
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    secureTextEntry={!showCurrentPass}
                    placeholder="Enter current password"
                    placeholderTextColor="#94A3B8"
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowCurrentPass(!showCurrentPass)}
                  >
                    <Ionicons
                      name={showCurrentPass ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* New Password */}
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>
                  {isES ? 'Nueva Contraseña' : 'New Password (min 6 chars)'} <Text style={{ color: '#EF4444' }}>*</Text>
                </Text>
                <View style={styles.passwordInputWrap}>
                  <TextInput
                    style={styles.passwordInput}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry={!showNewPass}
                    placeholder="Enter new strong password"
                    placeholderTextColor="#94A3B8"
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowNewPass(!showNewPass)}
                  >
                    <Ionicons
                      name={showNewPass ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm New Password */}
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>
                  {isES ? 'Confirmar Nueva Contraseña' : 'Confirm New Password'} <Text style={{ color: '#EF4444' }}>*</Text>
                </Text>
                <View style={styles.passwordInputWrap}>
                  <TextInput
                    style={styles.passwordInput}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPass}
                    placeholder="Re-enter new password"
                    placeholderTextColor="#94A3B8"
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowConfirmPass(!showConfirmPass)}
                  >
                    <Ionicons
                      name={showConfirmPass ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Security Policy Alert */}
              <View style={styles.securityPolicyBox}>
                <Ionicons name="shield-checkmark" size={18} color="#16A34A" style={{ marginRight: 8 }} />
                <Text style={styles.securityPolicyText}>
                  Passwords are authenticated and encrypted using SHA-256 / bcrypt hash algorithms before saving to the MySQL database.
                </Text>
              </View>

              {/* Action Buttons */}
              <View style={styles.formActionButtonsRow}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setActiveTab('overview')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.cancelButtonText}>{isES ? 'Cancelar' : 'Cancel'}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleUpdatePassword}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="key" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                      <Text style={styles.saveButtonText}>
                        {isES ? 'Actualizar Contraseña en BD' : 'Update Password in DB'}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Logout Card */}
            <View style={[styles.logoutCard, styles.cardShadow]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.logoutTitle}>{isES ? 'Sesión y Autenticación' : 'Session & Sign Out'}</Text>
                <Text style={styles.logoutSubtitle}>
                  {isES
                    ? 'Cierre su sesión activa de forma segura en este dispositivo.'
                    : 'Clear auth tokens and end your active management session.'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.logoutBtn}
                onPress={handleLogout}
                activeOpacity={0.8}
              >
                <Ionicons name="log-out-outline" size={16} color="#EF4444" style={{ marginRight: 6 }} />
                <Text style={styles.logoutBtnText}>{isES ? 'Cerrar Sesión' : 'Sign Out'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ======================================================== */}
      {/* 5. FIXED BOTTOM NAVIGATION BAR                           */}
      {/* ======================================================== */}
      <View style={styles.bottomNavContainer}>
        {/* Tab 1: Dashboard */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabPress('dashboard')}
          activeOpacity={0.8}
        >
          <Ionicons name="home-outline" size={20} color="#64748B" />
          <Text style={styles.tabLabel}>{isES ? 'Tablero' : 'Dashboard'}</Text>
        </TouchableOpacity>

        {/* Tab 2: Invoices */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabPress('invoices')}
          activeOpacity={0.8}
        >
          <Ionicons name="document-text-outline" size={20} color="#64748B" />
          <Text style={styles.tabLabel}>{isES ? 'Facturas' : 'Invoices'}</Text>
        </TouchableOpacity>

        {/* Tab 3: Payments */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabPress('payments')}
          activeOpacity={0.8}
        >
          <Ionicons name="card-outline" size={20} color="#64748B" />
          <Text style={styles.tabLabel}>{isES ? 'Pagos' : 'Payments'}</Text>
        </TouchableOpacity>

        {/* Tab 4: Ledger */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabPress('ledger')}
          activeOpacity={0.8}
        >
          <Ionicons name="book-outline" size={20} color="#64748B" />
          <Text style={styles.tabLabel}>{isES ? 'Libro' : 'Ledger'}</Text>
        </TouchableOpacity>

        {/* Tab 5: More */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={handleOpenMore}
          activeOpacity={0.8}
        >
          <Ionicons name="ellipsis-horizontal" size={20} color="#64748B" />
          <Text style={styles.tabLabel}>{isES ? 'Más' : 'More'}</Text>
        </TouchableOpacity>
      </View>

      {/* MORE MENU DRAWER */}
      <CollectionMoreDrawer
        visible={showMoreDrawer}
        onClose={() => setShowMoreDrawer(false)}
        activeMenu="profile"
        onSelectMenu={(tab) => handleTabPress(tab)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAF5FF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  cardShadow: {
    ...Platform.select({
      ios: {
        shadowColor: '#102A5C',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: '0 2px 10px rgba(16, 42, 92, 0.05)',
      },
    }),
  },

  /* 1. Header */
  headerBrandIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    marginBottom: 10,
  },
  hamburgerBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E1EFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1677F9',
    letterSpacing: -0.4,
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  notificationBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    position: 'relative',
  },
  badge11: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  badge11Text: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  avatarBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  /* 2. Title Section */
  titleSection: {
    marginBottom: 14,
  },
  pageTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: '#102A5C',
    letterSpacing: -0.4,
  },
  pageSubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 3,
  },

  /* 3. Profile Header Card */
  profileHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D9EAFE',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarSquareWrap: {
    position: 'relative',
    marginRight: 14,
  },
  avatarSquare: {
    width: 82,
    height: 82,
    borderRadius: 20,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedCheckBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileHeaderInfo: {
    flex: 1,
  },
  profileHeaderName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#102A5C',
    marginBottom: 4,
  },
  roleBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 6,
  },
  roleBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#1677F9',
    textTransform: 'uppercase',
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  emailText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#102A5C',
  },
  entityDeptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#102A5C',
  },
  metaDivider: {
    marginHorizontal: 8,
    color: '#CBD5E1',
    fontSize: 11,
  },

  /* 4. Three Main Tabs */
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    borderRadius: 12,
    paddingVertical: 10,
  },
  tabButtonActive: {
    backgroundColor: '#1677F9',
    borderColor: '#1677F9',
  },
  tabButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#102A5C',
  },
  tabButtonTextActive: {
    color: '#FFFFFF',
  },

  /* Overview Card */
  overviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D9EAFE',
    marginBottom: 14,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 10,
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 160,
    marginRight: 6,
  },
  headerIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    flexShrink: 0,
  },
  cardHeaderTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#102A5C',
    flex: 1,
    flexShrink: 1,
  },
  cardHeaderEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    flexShrink: 0,
  },
  cardHeaderEditBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1677F9',
  },

  /* 2x3 Grid */
  grid2x3: {
    paddingTop: 2,
  },
  gridRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 10,
    gap: 8,
  },
  gridCol: {
    flex: 1,
    minWidth: 0,
  },
  fieldLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 3,
  },
  fieldValue: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#102A5C',
    flex: 1,
    minWidth: 0,
    flexWrap: 'wrap',
  },
  valWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },

  /* Database Status List */
  statusList: {
    marginBottom: 14,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  statusLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#102A5C',
  },
  statusPillGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPillGreenText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A',
  },
  statusPillBlue: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPillBlueText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1677F9',
  },
  changePasswordCardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    paddingVertical: 10,
  },
  changePasswordCardBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1677F9',
  },

  /* Security Status Banner */
  securityBannerCard: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  securityBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  shieldBlueCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  securityBannerTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#102A5C',
  },
  securityBannerSub: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 2,
  },
  shieldWatermark: {
    opacity: 0.7,
    paddingLeft: 6,
  },

  /* Form Card (Edit Profile & Security) */
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D9EAFE',
    marginBottom: 14,
  },
  formCardHeader: {
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 10,
  },
  formCardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#102A5C',
  },
  formCardSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  formGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#102A5C',
    marginBottom: 5,
  },
  labelWithBadge: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  lockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  lockedBadgeText: {
    fontSize: 9.5,
    color: '#64748B',
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#102A5C',
  },
  textInputDisabled: {
    backgroundColor: '#F8FAFC',
    color: '#64748B',
    borderColor: '#E2E8F0',
  },
  inputHelperText: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 3,
  },
  passwordInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 9,
    fontSize: 13,
    color: '#102A5C',
  },
  eyeBtn: {
    padding: 6,
  },
  securityPolicyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 10,
    padding: 10,
    marginVertical: 10,
  },
  securityPolicyText: {
    flex: 1,
    fontSize: 11,
    color: '#166534',
    lineHeight: 15,
  },
  formActionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1677F9',
  },
  saveButton: {
    flex: 1.4,
    flexDirection: 'row',
    backgroundColor: '#1677F9',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* Logout Card */
  logoutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  logoutTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#102A5C',
  },
  logoutSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  logoutBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#EF4444',
  },

  /* 5. Bottom Navigation Bar */
  bottomNavContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#D9EAFE',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    ...Platform.select({
      ios: {
        shadowColor: '#102A5C',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 -3px 12px rgba(16, 42, 92, 0.07)',
      },
    }),
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  tabItemActive: {
    alignItems: 'center',
  },
  activePillIcon: {
    width: 38,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#1677F9',
    fontWeight: '800',
  },

  /* Toast Notification */
  toastContainer: {
    position: 'absolute',
    top: 14,
    left: 20,
    right: 20,
    backgroundColor: '#102A5C',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 999,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
  },
});

