import re

file_path = 'src/components/wll/StaffPortal.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Update TechProfile interface to add securityRole, assignedProperties, joinedDate
old_tech_interface = """export interface TechProfile {
  name: string;
  specialty: string;
  phone: string;
  email: string;
  licenseNumber: string;
  rating: number;
  totalJobs: number;
  avgResponseMins: number;
  emergencyContact: string;
}"""

new_tech_interface = """export interface TechProfile {
  name: string;
  specialty: string;
  phone: string;
  email: string;
  licenseNumber: string;
  rating: number;
  totalJobs: number;
  avgResponseMins: number;
  emergencyContact: string;
  securityRole?: string;
  assignedProperties?: string;
  joinedDate?: string;
}"""

if old_tech_interface in code:
    code = code.replace(old_tech_interface, new_tech_interface, 1)
    print("1. TechProfile interface updated")
else:
    print("1. TechProfile interface already updated or pattern mismatch")

# 2. Update initial techProfile values & states
old_tech_state = """  // Technician Profile Info
  const [techProfile, setTechProfile] = useState<TechProfile>({
    name: 'Alex Morgan',
    specialty: 'HVAC & Plumbing Lead Specialist',
    phone: '(555) 492-8172',
    email: 'alex.morgan@whatslandlord.com',
    licenseNumber: 'EPA Universal #HV-89210 • NYC Master Plumber #PL-4412',
    rating: 4.9,
    totalJobs: 142,
    avgResponseMins: 24,
    emergencyContact: '(555) 911-0021 (Dispatch Hotline)',
  });"""

new_tech_state = """  // Technician Profile Info (Marcus Vance - Senior Maintenance Lead)
  const [techProfile, setTechProfile] = useState<TechProfile>({
    name: 'Marcus Vance',
    specialty: 'Senior Maintenance Lead',
    phone: '(512) 555-0199',
    email: 'marcus.vance@apexpm.com',
    licenseNumber: 'EPA Universal #HV-89210 • NYC Master Plumber #PL-4412',
    rating: 4.92,
    totalJobs: 142,
    avgResponseMins: 38,
    emergencyContact: '(512) 555-0911 (Dispatch Hotline)',
    securityRole: 'Maintenance Staff',
    assignedProperties: 'Sunset Villas, Apex Heights, Lakeside',
    joinedDate: 'January 15th, 2023',
  });

  // Dynamic Profile Alerts & Loading States
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);
  const [profileErrorMsg, setProfileErrorMsg] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);"""

if old_tech_state in code:
    code = code.replace(old_tech_state, new_tech_state, 1)
    print("2. techProfile initial state updated")
else:
    print("2. Warning: old_tech_state not found")

# 3. Update handleToggleDuty, handleSaveProfile, handleUpdatePassword
old_handlers = """  // 10. Save Profile Details
  const handleSaveProfile = () => {
    setTechProfile({
      ...techProfile,
      name: editName,
      phone: editPhone,
      email: editEmail,
      specialty: editSpecialty,
      licenseNumber: editLicense,
    });
    Alert.alert('Profile Saved', 'Your technician credentials and specialties have been updated.');
    setProfileTab('view');
  };

  // 11. Update Password
  const handleUpdatePassword = () => {
    if (!oldPass || !newPass) {
      Alert.alert('Required', 'Please fill in current and new password.');
      return;
    }
    if (newPass !== confirmPass) {
      Alert.alert('Mismatch', 'New password and confirmation do not match.');
      return;
    }
    Alert.alert('Success', 'Password updated successfully!');
    setOldPass('');
    setNewPass('');
    setConfirmPass('');
    setProfileTab('view');
  };"""

new_handlers = """  // 10. Save Profile Details (with loading & success banner)
  const handleSaveProfile = () => {
    if (!editName.trim()) {
      setProfileErrorMsg('Full name cannot be empty.');
      return;
    }
    setProfileErrorMsg(null);
    setIsSavingProfile(true);
    setTimeout(() => {
      setTechProfile((prev) => ({
        ...prev,
        name: editName.trim(),
        phone: editPhone.trim(),
        specialty: editSpecialty.trim(),
      }));
      setIsSavingProfile(false);
      setProfileSuccessMsg('Staff profile updated successfully.');
      setProfileTab('view');
      setTimeout(() => {
        setProfileSuccessMsg(null);
      }, 4000);
    }, 600);
  };

  // 11. Update Password (with strict 6-char validation & matching check)
  const handleUpdatePassword = () => {
    setProfileErrorMsg(null);
    if (!oldPass) {
      setProfileErrorMsg('Current password is required.');
      return;
    }
    if (newPass.length < 6) {
      setProfileErrorMsg('New password must be at least 6 characters.');
      return;
    }
    if (newPass !== confirmPass) {
      setProfileErrorMsg('New passwords do not match.');
      return;
    }

    setIsUpdatingPassword(true);
    setTimeout(() => {
      setIsUpdatingPassword(false);
      setProfileSuccessMsg('Password reset successfully!');
      setOldPass('');
      setNewPass('');
      setConfirmPass('');
      setTimeout(() => {
        setProfileSuccessMsg(null);
        setProfileTab('view');
      }, 2500);
    }, 700);
  };"""

if old_handlers in code:
    code = code.replace(old_handlers, new_handlers, 1)
    print("3. Profile handlers updated")
else:
    print("3. Warning: old_handlers not found")

# Also update handleToggleDuty
old_toggle_duty = """  const handleToggleDuty = () => {
    setOnDuty(!onDuty);
  };"""

new_toggle_duty = """  const handleToggleDuty = () => {
    const nextDuty = !onDuty;
    setOnDuty(nextDuty);
    if (nextDuty) {
      setClockInTime('08:00 AM');
      setProfileSuccessMsg('Status updated to On Duty & Active. Ready for dispatch.');
    } else {
      setProfileSuccessMsg('Status updated to Off Duty & Offline. Shift paused.');
    }
    setTimeout(() => {
      setProfileSuccessMsg(null);
    }, 4000);
  };"""

if old_toggle_duty in code:
    code = code.replace(old_toggle_duty, new_toggle_duty, 1)
    print("3.1 handleToggleDuty updated with feedback")

# 4. Replace renderProfileView() with the exact design
old_profile_render_start = "  function renderProfileView() {"
old_profile_render_end = "  function renderTaskDetailsView(task: StaffTask) {"

pattern = r"  function renderProfileView\(\) \{.*?(?=  function renderTaskDetailsView)"

new_profile_render = """  function renderProfileView() {
    return (
      <View style={styles.viewContent}>
        {/* Top Header Title & Subtitle */}
        <View style={styles.profileHeaderBox}>
          <Text style={styles.profileMainTitle}>{language === 'ES' ? 'Mi Perfil' : 'My Profile'}</Text>
          <Text style={styles.profileMainSub}>
            {language === 'ES'
              ? 'Vea sus credenciales de técnico, calificaciones de especialidad y estadísticas de trabajo.'
              : 'View your technician credentials, specialty ratings, and work statistics.'}
          </Text>
        </View>

        {/* 3 Work Performance Metric Cards */}
        <View style={styles.perfMetricsRow}>
          {/* Card 1: Completed Jobs */}
          <View style={[styles.perfMetricCard, styles.cardShadow]}>
            <View style={[styles.perfMetricIconCircle, { backgroundColor: '#ECFDF5' }]}>
              <Ionicons name="checkmark-circle" size={20} color="#16A36A" />
            </View>
            <Text style={styles.perfMetricLabel}>{language === 'ES' ? 'TRABAJOS COMPLETADOS' : 'COMPLETED JOBS'}</Text>
            <Text style={[styles.perfMetricValue, { color: '#16A36A' }]}>{techProfile.totalJobs}</Text>
          </View>

          {/* Card 2: Avg Response Time */}
          <View style={[styles.perfMetricCard, styles.cardShadow]}>
            <View style={[styles.perfMetricIconCircle, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="time" size={20} color="#2163EB" />
            </View>
            <Text style={styles.perfMetricLabel}>{language === 'ES' ? 'TIEMPO DE RESPUESTA' : 'AVG RESPONSE TIME'}</Text>
            <Text style={[styles.perfMetricValue, { color: '#2163EB' }]}>{techProfile.avgResponseMins} Min</Text>
          </View>

          {/* Card 3: Customer Rating */}
          <View style={[styles.perfMetricCard, styles.cardShadow]}>
            <View style={[styles.perfMetricIconCircle, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="star" size={20} color="#F59E0B" />
            </View>
            <Text style={styles.perfMetricLabel}>{language === 'ES' ? 'CALIFICACIÓN' : 'CUSTOMER RATING'}</Text>
            <Text style={[styles.perfMetricValue, { color: '#D97706' }]}>{techProfile.rating} / 5.0</Text>
          </View>
        </View>

        {/* Dynamic Success Alert Banner */}
        {profileSuccessMsg && (
          <View style={styles.successAlertBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#16A36A" />
            <Text style={styles.successAlertText}>{profileSuccessMsg}</Text>
          </View>
        )}

        {/* Dynamic Error Alert Banner */}
        {profileErrorMsg && (
          <View style={styles.errorAlertBanner}>
            <Ionicons name="alert-circle" size={18} color="#EF4444" />
            <Text style={styles.errorAlertText}>{profileErrorMsg}</Text>
          </View>
        )}

        {/* Main Combined Card: Left (Technician & Attendance) + Right (Credentials & 3 Modes) */}
        <View style={[styles.profileMainCard, styles.cardShadow, isTabletOrDesktop && { flexDirection: 'row' }]}>
          {/* LEFT SECTION: Technician Card & Attendance */}
          <View style={[styles.profileLeftCol, isTabletOrDesktop && { width: 280, borderRightWidth: 1, borderRightColor: '#DCE6F2' }]}>
            {/* Avatar with Live Indicator Dot */}
            <View style={styles.avatarWrap}>
              <View style={styles.avatarMainCircle}>
                <Ionicons name="person" size={44} color="#2163EB" />
              </View>
              <View
                style={[
                  styles.avatarLiveDot,
                  { backgroundColor: onDuty ? '#16A36A' : '#EF4444' },
                ]}
              />
            </View>

            <Text style={styles.profileTechName}>{techProfile.name}</Text>
            <View style={styles.profileTechSpecialtyRow}>
              <Ionicons name="briefcase-outline" size={14} color="#64748B" />
              <Text style={styles.profileTechSpecialtyText}>{techProfile.specialty}</Text>
            </View>

            <View style={styles.profileDutyDivider} />

            {/* Duty Status Display Row */}
            <View style={styles.dutyStatusDisplayRow}>
              <Text style={styles.dutyStatusLabel}>Duty Status:</Text>
              <Text style={[styles.dutyStatusValue, { color: onDuty ? '#16A36A' : '#EF4444' }]}>
                {onDuty ? (language === 'ES' ? 'En Turno y Activo' : 'On Duty & Active') : (language === 'ES' ? 'Fuera de Turno' : 'Off Duty & Offline')}
              </Text>
            </View>

            {/* Clock Out / Clock In Power Button */}
            <TouchableOpacity
              style={[
                styles.profileDutyToggleBtn,
                {
                  backgroundColor: onDuty ? '#FEF2F2' : '#ECFDF5',
                  borderColor: onDuty ? '#FCA5A5' : '#A7F3D0',
                },
              ]}
              onPress={handleToggleDuty}
              activeOpacity={0.8}
            >
              <Ionicons
                name="power"
                size={16}
                color={onDuty ? '#EF4444' : '#16A36A'}
              />
              <Text
                style={[
                  styles.profileDutyToggleBtnText,
                  { color: onDuty ? '#EF4444' : '#16A36A' },
                ]}
              >
                {onDuty
                  ? (language === 'ES' ? 'Registrar Salida / Desconectar' : 'Clock Out / Go Offline')
                  : (language === 'ES' ? 'Registrar Entrada / Conectar' : 'Clock In / Go Online')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* RIGHT SECTION: Staff Credentials & Security (3 Dynamic Modes) */}
          <View style={styles.profileRightCol}>
            {/* Header with Mode Switch Buttons */}
            <View style={styles.credentialsHeaderRow}>
              <View>
                <Text style={styles.credentialsHeaderTitle}>
                  {language === 'ES' ? 'CREDENCIALES PROFESIONALES' : 'PROFESSIONAL CREDENTIALS'}
                </Text>
              </View>

              <View style={styles.credentialsActionsRow}>
                {/* Mode 2: Edit Profile Button */}
                <TouchableOpacity
                  style={[
                    styles.modeSwitchBtn,
                    styles.modeSwitchBtnBlue,
                    profileTab === 'edit' && styles.modeSwitchBtnActiveBlue,
                  ]}
                  onPress={() => {
                    setProfileErrorMsg(null);
                    setProfileSuccessMsg(null);
                    setEditName(techProfile.name);
                    setEditPhone(techProfile.phone);
                    setEditSpecialty(techProfile.specialty);
                    setProfileTab(profileTab === 'edit' ? 'view' : 'edit');
                  }}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name="pencil-outline"
                    size={14}
                    color={profileTab === 'edit' ? '#FFFFFF' : '#2163EB'}
                  />
                  <Text
                    style={[
                      styles.modeSwitchBtnTextBlue,
                      profileTab === 'edit' && { color: '#FFFFFF' },
                    ]}
                  >
                    {language === 'ES' ? 'Editar Perfil' : 'Edit Profile'}
                  </Text>
                </TouchableOpacity>

                {/* Mode 3: Reset Password Button */}
                <TouchableOpacity
                  style={[
                    styles.modeSwitchBtn,
                    styles.modeSwitchBtnAmber,
                    profileTab === 'password' && styles.modeSwitchBtnActiveAmber,
                  ]}
                  onPress={() => {
                    setProfileErrorMsg(null);
                    setProfileSuccessMsg(null);
                    setOldPass('');
                    setNewPass('');
                    setConfirmPass('');
                    setProfileTab(profileTab === 'password' ? 'view' : 'password');
                  }}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name="key-outline"
                    size={14}
                    color={profileTab === 'password' ? '#FFFFFF' : '#D97706'}
                  />
                  <Text
                    style={[
                      styles.modeSwitchBtnTextAmber,
                      profileTab === 'password' && { color: '#FFFFFF' },
                    ]}
                  >
                    {language === 'ES' ? 'Cambiar Clave' : 'Reset Password'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* ============================================================== */}
            {/* MODE 1: VIEW MODE (DEFAULT READ-ONLY)                          */}
            {/* ============================================================== */}
            {profileTab === 'view' && (
              <View style={styles.credentialsList}>
                {/* 1. Full Name */}
                <View style={styles.credentialItemRow}>
                  <View style={styles.credentialIconBox}>
                    <Ionicons name="person-outline" size={17} color="#2163EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credentialFieldLabel}>{language === 'ES' ? 'NOMBRE COMPLETO' : 'FULL NAME'}</Text>
                    <Text style={styles.credentialFieldValue}>{techProfile.name}</Text>
                  </View>
                </View>

                {/* 2. Email Address with Locked Badge */}
                <View style={styles.credentialItemRow}>
                  <View style={styles.credentialIconBox}>
                    <Ionicons name="mail-outline" size={17} color="#2163EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credentialFieldLabel}>{language === 'ES' ? 'CORREO ELECTRÓNICO' : 'EMAIL ADDRESS'}</Text>
                    <View style={styles.emailValueRow}>
                      <Text style={styles.credentialFieldValue}>{techProfile.email}</Text>
                      <View style={styles.lockedBadge}>
                        <Ionicons name="lock-closed" size={11} color="#D97706" />
                        <Text style={styles.lockedBadgeText}>{language === 'ES' ? 'Bloqueado' : 'Locked'}</Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* 3. Security Role */}
                <View style={styles.credentialItemRow}>
                  <View style={styles.credentialIconBox}>
                    <Ionicons name="shield-checkmark-outline" size={17} color="#2163EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credentialFieldLabel}>{language === 'ES' ? 'ROL DE SEGURIDAD' : 'SECURITY ROLE'}</Text>
                    <Text style={styles.credentialFieldValue}>{techProfile.securityRole || 'Maintenance Staff'}</Text>
                  </View>
                </View>

                {/* 4. Assigned Properties */}
                <View style={styles.credentialItemRow}>
                  <View style={styles.credentialIconBox}>
                    <Ionicons name="location-outline" size={17} color="#2163EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credentialFieldLabel}>{language === 'ES' ? 'PROPIEDADES ASIGNADAS' : 'ASSIGNED PROPERTIES'}</Text>
                    <Text style={styles.credentialFieldValue}>{techProfile.assignedProperties || 'Sunset Villas, Apex Heights, Lakeside'}</Text>
                  </View>
                </View>

                {/* 5. Joined Date */}
                <View style={styles.credentialItemRow}>
                  <View style={styles.credentialIconBox}>
                    <Ionicons name="calendar-outline" size={17} color="#2163EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credentialFieldLabel}>{language === 'ES' ? 'FECHA DE INGRESO' : 'JOINED DATE'}</Text>
                    <Text style={styles.credentialFieldValue}>{techProfile.joinedDate || 'January 15th, 2023'}</Text>
                  </View>
                </View>

                {/* 6. Phone Number */}
                <View style={styles.credentialItemRow}>
                  <View style={styles.credentialIconBox}>
                    <Ionicons name="call-outline" size={17} color="#2163EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credentialFieldLabel}>{language === 'ES' ? 'TELÉFONO DE CONTACTO' : 'CONTACT PHONE'}</Text>
                    <Text style={styles.credentialFieldValue}>{techProfile.phone}</Text>
                  </View>
                </View>
              </View>
            )}

            {/* ============================================================== */}
            {/* MODE 2: EDIT PROFILE MODE                                      */}
            {/* ============================================================== */}
            {profileTab === 'edit' && (
              <View style={styles.formContainer}>
                <Text style={styles.formModeHeader}>
                  {language === 'ES' ? 'Editar Información del Técnico' : 'Edit Profile Details'}
                </Text>

                {/* Full Name */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Nombre Completo' : 'Full Name *'}</Text>
                <TextInput
                  style={styles.formInputBox}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="e.g. Marcus Vance"
                  placeholderTextColor="#94A3B8"
                />

                {/* Contact Phone */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Teléfono de Contacto' : 'Contact Phone *'}</Text>
                <TextInput
                  style={styles.formInputBox}
                  value={editPhone}
                  onChangeText={setEditPhone}
                  keyboardType="phone-pad"
                  placeholder="e.g. (512) 555-0199"
                  placeholderTextColor="#94A3B8"
                />

                {/* Specialist Area */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Especialidad / Rol' : 'Specialist Area / Title *'}</Text>
                <TextInput
                  style={styles.formInputBox}
                  value={editSpecialty}
                  onChangeText={setEditSpecialty}
                  placeholder="e.g. Senior Maintenance Lead"
                  placeholderTextColor="#94A3B8"
                />

                {/* Locked Email Address */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Correo Electrónico (Bloqueado)' : 'Email Address (Locked 🔒)'}</Text>
                <View style={[styles.formInputBox, styles.formInputBoxDisabled]}>
                  <Text style={styles.disabledInputText}>{techProfile.email}</Text>
                  <Ionicons name="lock-closed" size={15} color="#94A3B8" />
                </View>
                <Text style={styles.inputHelperNote}>
                  {language === 'ES'
                    ? 'El correo electrónico no se puede cambiar por motivos de seguridad y registro de auditoría.'
                    : 'Email cannot be changed for security & system audit tracking.'}
                </Text>

                {/* Form Buttons */}
                <View style={styles.formButtonsRow}>
                  <TouchableOpacity
                    style={styles.formCancelBtn}
                    onPress={() => {
                      setProfileErrorMsg(null);
                      setProfileTab('view');
                    }}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.formCancelBtnText}>{language === 'ES' ? 'Cancelar' : 'Cancel'}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.formSubmitBtn, isSavingProfile && { opacity: 0.7 }]}
                    onPress={handleSaveProfile}
                    disabled={isSavingProfile}
                    activeOpacity={0.8}
                  >
                    {isSavingProfile ? (
                      <Text style={styles.formSubmitBtnText}>{language === 'ES' ? 'Guardando...' : 'Saving Changes...'}</Text>
                    ) : (
                      <>
                        <Ionicons name="checkmark-sharp" size={16} color="#FFFFFF" />
                        <Text style={styles.formSubmitBtnText}>{language === 'ES' ? 'Guardar Cambios' : 'Save Profile Changes'}</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* ============================================================== */}
            {/* MODE 3: RESET PASSWORD MODE                                    */}
            {/* ============================================================== */}
            {profileTab === 'password' && (
              <View style={styles.formContainer}>
                <Text style={styles.formModeHeader}>
                  {language === 'ES' ? 'Restablecer Contraseña de Seguridad' : 'Reset Security Password'}
                </Text>

                {/* Current Password */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Contraseña Actual' : 'Current Password *'}</Text>
                <TextInput
                  style={styles.formInputBox}
                  secureTextEntry
                  value={oldPass}
                  onChangeText={setOldPass}
                  placeholder={language === 'ES' ? 'Ingrese su contraseña actual' : 'Enter current password'}
                  placeholderTextColor="#94A3B8"
                />

                {/* New Password */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Nueva Contraseña (mínimo 6 caracteres)' : 'New Password (min 6 characters) *'}</Text>
                <TextInput
                  style={styles.formInputBox}
                  secureTextEntry
                  value={newPass}
                  onChangeText={setNewPass}
                  placeholder={language === 'ES' ? 'Mínimo 6 caracteres' : 'Min 6 characters'}
                  placeholderTextColor="#94A3B8"
                />

                {/* Confirm New Password */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Confirmar Nueva Contraseña' : 'Confirm New Password *'}</Text>
                <TextInput
                  style={styles.formInputBox}
                  secureTextEntry
                  value={confirmPass}
                  onChangeText={setConfirmPass}
                  placeholder={language === 'ES' ? 'Vuelva a ingresar su nueva contraseña' : 'Re-enter new password'}
                  placeholderTextColor="#94A3B8"
                />

                {/* Form Buttons */}
                <View style={styles.formButtonsRow}>
                  <TouchableOpacity
                    style={styles.formCancelBtn}
                    onPress={() => {
                      setProfileErrorMsg(null);
                      setProfileTab('view');
                    }}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.formCancelBtnText}>{language === 'ES' ? 'Cancelar' : 'Cancel'}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.formSubmitBtn, { backgroundColor: '#D97706' }, isUpdatingPassword && { opacity: 0.7 }]}
                    onPress={handleUpdatePassword}
                    disabled={isUpdatingPassword}
                    activeOpacity={0.8}
                  >
                    {isUpdatingPassword ? (
                      <Text style={styles.formSubmitBtnText}>{language === 'ES' ? 'Actualizando...' : 'Updating Password...'}</Text>
                    ) : (
                      <>
                        <Ionicons name="key" size={15} color="#FFFFFF" />
                        <Text style={styles.formSubmitBtnText}>{language === 'ES' ? 'Actualizar Contraseña' : 'Update Password'}</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Sign Out Button in Profile */}
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={handleSignOut}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={18} color="#EF4444" />
          <Text style={styles.signOutBtnText}>
            {language === 'ES' ? 'Cerrar Sesión del Portal de Personal' : 'Sign Out of Staff Portal'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

"""

code = re.sub(pattern, new_profile_render, code, flags=re.DOTALL)
print("4. renderProfileView() completely replaced with modern 2-section & 3-mode design")

# 5. Add matching styles to StyleSheet
new_profile_styles = """
  // Modern Profile Screen Styles
  profileHeaderBox: {
    marginBottom: 6,
  },
  profileMainTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#172B4D',
    letterSpacing: -0.4,
  },
  profileMainSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 3,
  },

  // 3 Work Performance Metric Cards Row
  perfMetricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  perfMetricCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 13,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  perfMetricIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  perfMetricLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  perfMetricValue: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
  },

  // Alert Banners
  successAlertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    padding: 12,
    borderRadius: 12,
  },
  successAlertText: {
    fontSize: 12.5,
    color: '#16A36A',
    fontWeight: '700',
    flex: 1,
  },
  errorAlertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 12,
    borderRadius: 12,
  },
  errorAlertText: {
    fontSize: 12.5,
    color: '#EF4444',
    fontWeight: '700',
    flex: 1,
  },

  // Main Profile Combined Card
  profileMainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DCE6F2',
  },
  profileLeftCol: {
    padding: 18,
    alignItems: 'center',
  },
  avatarWrap: {
    position: 'relative',
    width: 84,
    height: 84,
    marginBottom: 8,
  },
  avatarMainCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#EFF6FF',
    borderWidth: 2,
    borderColor: '#2163EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLiveDot: {
    position: 'absolute',
    bottom: 2,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  profileTechName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#172B4D',
  },
  profileTechSpecialtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  profileTechSpecialtyText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  profileDutyDivider: {
    width: '100%',
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  dutyStatusDisplayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 10,
  },
  dutyStatusLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '700',
  },
  dutyStatusValue: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  profileDutyToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    width: '100%',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  profileDutyToggleBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },

  // Right Section
  profileRightCol: {
    padding: 18,
    flex: 1,
  },
  credentialsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  credentialsHeaderTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#172B4D',
    letterSpacing: 0.5,
  },
  credentialsActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modeSwitchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 9,
    borderWidth: 1,
  },
  modeSwitchBtnBlue: {
    borderColor: '#2163EB',
    backgroundColor: '#FFFFFF',
  },
  modeSwitchBtnAmber: {
    borderColor: '#D97706',
    backgroundColor: '#FFFFFF',
  },
  modeSwitchBtnActiveBlue: {
    backgroundColor: '#2163EB',
  },
  modeSwitchBtnActiveAmber: {
    backgroundColor: '#D97706',
  },
  modeSwitchBtnTextBlue: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2163EB',
  },
  modeSwitchBtnTextAmber: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#D97706',
  },

  // View Mode List
  credentialsList: {
    gap: 12,
  },
  credentialItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 4,
  },
  credentialIconBox: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  credentialFieldLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  credentialFieldValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#172B4D',
    marginTop: 2,
  },
  emailValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  lockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEF3C7',
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 6,
  },
  lockedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#D97706',
  },

  // Edit / Password Forms
  formContainer: {
    gap: 10,
  },
  formModeHeader: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#172B4D',
    marginBottom: 4,
  },
  inputFieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#172B4D',
  },
  formInputBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 13,
    color: '#172B4D',
  },
  formInputBoxDisabled: {
    backgroundColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  disabledInputText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },
  inputHelperNote: {
    fontSize: 10.5,
    color: '#64748B',
    fontStyle: 'italic',
    marginTop: -4,
    marginBottom: 4,
  },
  formButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  formCancelBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCancelBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#475569',
  },
  formSubmitBtn: {
    flex: 1.6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 11,
    backgroundColor: '#2163EB',
  },
  formSubmitBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
"""

code = code.replace("  // Duty Hero Card", new_profile_styles + "\n  // Duty Hero Card")

# 6. Update Header Avatar initials to MV (Marcus Vance)
code = code.replace('<Text style={styles.headerAvatarInitials}>AM</Text>', '<Text style={styles.headerAvatarInitials}>MV</Text>')
code = code.replace('<Text style={styles.sidebarAvatarText}>AM</Text>', '<Text style={styles.sidebarAvatarText}>MV</Text>')

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(code)

print("StaffPortal.tsx Profile Menu updated successfully!")

