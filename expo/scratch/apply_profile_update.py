with open('src/components/wll/TenantPortal.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. New renderProfilePage()
new_render_profile = """  // ==========================================================================
  // PAGE 8: RESIDENT PROFILE (PREMIUM SKY BLUE & WHITE GLASSMORPHISM THEME)
  // ==========================================================================
  function renderProfilePage() {
    return (
      <View style={{ gap: 16, paddingBottom: 32 }}>
        {/* 1. Mobile Screen Header (Compact & Premium with Back Navigation) */}
        <View style={styles.profileMobileHeaderRow}>
          <TouchableOpacity
            style={styles.profileHeaderBackBtn}
            onPress={() => setActiveMenu('dashboard')}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color="#1765F5" />
          </TouchableOpacity>
          <View style={{ flex: 1, paddingHorizontal: 10 }}>
            <Text style={styles.profileMobileHeaderTitle}>My Profile</Text>
            <Text style={styles.profileMobileHeaderSub} numberOfLines={1}>
              Manage personal details, credentials & permits
            </Text>
          </View>
          <View style={styles.profileHeaderAvatarBadge}>
            <Ionicons name="person" size={17} color="#1765F5" />
          </View>
        </View>

        {/* 2. Tenant Identity Hero Glassmorphic Card */}
        <View style={styles.profileHeroCard}>
          <View style={styles.profileHeroCardInner}>
            <View style={styles.profileHeroAvatarContainer}>
              <View style={styles.profileHeroAvatarCircle}>
                <Text style={styles.profileHeroAvatarInitials}>
                  {tenantFirstName ? `${tenantFirstName.charAt(0)}${tenantLastName ? tenantLastName.charAt(0) : ''}` : 'DS'}
                </Text>
              </View>
              <View style={styles.profileHeroOnlineDot} />
            </View>

            <View style={{ flex: 1, marginLeft: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={styles.profileHeroName}>{tenantName || `${tenantFirstName} ${tenantLastName}`}</Text>
                <View style={styles.profileActiveStatusBadge}>
                  <View style={styles.profileActiveStatusDot} />
                  <Text style={styles.profileActiveStatusText}>Active</Text>
                </View>
              </View>

              <Text style={styles.profileHeroUnitText}>
                Unit 202 • Skyline Metro Apartments
              </Text>

              <View style={styles.profileHeroTagsRow}>
                <View style={styles.profileHeroTagPill}>
                  <Ionicons name="shield-checkmark" size={11} color="#1765F5" />
                  <Text style={styles.profileHeroTagText}>Resident ID #WLL-88219</Text>
                </View>
                <View style={[styles.profileHeroTagPill, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                  <Text style={[styles.profileHeroTagText, { color: '#059669' }]}>Lease Active</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Success Alert Banners */}
        {profileSuccessMsg && (
          <View style={styles.profileSuccessBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#059669" />
            <Text style={styles.profileSuccessBannerText}>{profileSuccessMsg}</Text>
          </View>
        )}

        {permitsSuccessMsg && (
          <View style={styles.profileSuccessBanner}>
            <Ionicons name="shield-checkmark" size={18} color="#059669" />
            <Text style={styles.profileSuccessBannerText}>{permitsSuccessMsg}</Text>
          </View>
        )}

        {/* ==============================================================
            3. PERSONAL INFORMATION CARD (VIEW / EDIT / PASSWORD)
            ============================================================== */}
        <View style={styles.profileSectionCard}>
          {/* Section Header */}
          <View style={styles.profileSectionHeaderRow}>
            <View style={styles.profileSectionTitleBox}>
              <View style={styles.profileSectionIconBox}>
                <Ionicons
                  name={profileMode === 'password' ? 'key-outline' : 'person-outline'}
                  size={16}
                  color="#1765F5"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.profileSectionTitle}>
                  {profileMode === 'password'
                    ? 'SECURITY & PASSWORD'
                    : profileMode === 'edit'
                    ? 'EDIT PERSONAL DETAILS'
                    : 'PERSONAL INFORMATION'}
                </Text>
                <Text style={styles.profileSectionSubtitle}>
                  {profileMode === 'password'
                    ? 'Update your resident portal authentication password'
                    : profileMode === 'edit'
                    ? 'Update contact number & profile information'
                    : 'Verified resident contact & account credentials'}
                </Text>
              </View>
            </View>

            {profileMode === 'view' ? (
              <View style={styles.profileViewModeBadge}>
                <Text style={styles.profileViewModeBadgeText}>Verified</Text>
              </View>
            ) : profileMode === 'edit' ? (
              <View style={[styles.profileViewModeBadge, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
                <Text style={[styles.profileViewModeBadgeText, { color: '#1765F5' }]}>Editing</Text>
              </View>
            ) : (
              <View style={[styles.profileViewModeBadge, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}>
                <Text style={[styles.profileViewModeBadgeText, { color: '#D97706' }]}>Password Reset</Text>
              </View>
            )}
          </View>

          <View style={styles.profileDivider} />

          {/* ------------------------------------------------------------
              VIEW MODE: PERSONAL DETAILS
              ------------------------------------------------------------ */}
          {profileMode === 'view' && (
            <View style={{ gap: 14 }}>
              {/* First Name & Last Name (Mobile 2-Column Row) */}
              <View style={styles.profileTwoColRow}>
                <View style={styles.profileColHalf}>
                  <Text style={styles.profileFieldLabel}>FIRST NAME</Text>
                  <View style={styles.profileValueCardMobile}>
                    <Text style={styles.profileValueCardTextMobile}>{tenantFirstName}</Text>
                  </View>
                </View>

                <View style={styles.profileColHalf}>
                  <Text style={styles.profileFieldLabel}>LAST NAME</Text>
                  <View style={styles.profileValueCardMobile}>
                    <Text style={styles.profileValueCardTextMobile}>{tenantLastName}</Text>
                  </View>
                </View>
              </View>

              {/* Phone Number */}
              <View>
                <Text style={styles.profileFieldLabel}>PHONE NUMBER</Text>
                <View style={styles.profileValueCardWithIcon}>
                  <View style={styles.profileFieldIconCircle}>
                    <Ionicons name="call-outline" size={15} color="#1765F5" />
                  </View>
                  <Text style={styles.profileValueCardTextMobile}>{tenantPhone}</Text>
                </View>
              </View>

              {/* Email Address (Locked with Lock Icon) */}
              <View>
                <Text style={styles.profileFieldLabel}>EMAIL ADDRESS</Text>
                <View style={styles.profileValueCardWithIcon}>
                  <View style={styles.profileFieldIconCircle}>
                    <Ionicons name="mail-outline" size={15} color="#1765F5" />
                  </View>
                  <Text style={[styles.profileValueCardTextMobile, { flex: 1 }]} numberOfLines={1}>
                    {tenantEmail}
                  </Text>
                  <View style={styles.profileLockedBadge}>
                    <Ionicons name="lock-closed" size={11} color="#D97706" />
                    <Text style={styles.profileLockedBadgeText}>Locked</Text>
                  </View>
                </View>
                <Text style={styles.profileFieldNoteText}>
                  Authentication email is locked to protect lease agreement records.
                </Text>
              </View>

              {/* Preferred Language */}
              <View>
                <Text style={styles.profileFieldLabel}>PREFERRED LANGUAGE</Text>
                <View style={styles.profileValueCardWithIcon}>
                  <View style={styles.profileFieldIconCircle}>
                    <Ionicons name="globe-outline" size={15} color="#1765F5" />
                  </View>
                  <Text style={styles.profileValueCardTextMobile}>{tenantLanguage}</Text>
                </View>
              </View>

              <View style={styles.profileDivider} />

              {/* Action Buttons: Edit Profile & Reset Password */}
              <View style={styles.profileActionButtonsContainer}>
                <TouchableOpacity
                  style={styles.profilePrimaryActionBtn}
                  activeOpacity={0.8}
                  onPress={handleStartEditProfile}
                >
                  <Ionicons name="create-outline" size={17} color="#FFFFFF" />
                  <Text style={styles.profilePrimaryActionBtnText}>Edit Profile</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.profileSecondaryActionBtn}
                  activeOpacity={0.8}
                  onPress={handleStartResetPassword}
                >
                  <Ionicons name="key-outline" size={17} color="#1765F5" />
                  <Text style={styles.profileSecondaryActionBtnText}>Reset Password</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ------------------------------------------------------------
              EDIT MODE: EDIT PROFILE WORKFLOW
              ------------------------------------------------------------ */}
          {profileMode === 'edit' && (
            <View style={{ gap: 14 }}>
              {/* First Name & Last Name Inputs */}
              <View style={styles.profileTwoColRow}>
                <View style={styles.profileColHalf}>
                  <Text style={styles.profileFieldLabel}>FIRST NAME *</Text>
                  <TextInput
                    style={styles.profileTextInputMobile}
                    placeholder="First Name"
                    placeholderTextColor="#94A3B8"
                    value={editFirstName}
                    onChangeText={setEditFirstName}
                  />
                </View>

                <View style={styles.profileColHalf}>
                  <Text style={styles.profileFieldLabel}>LAST NAME *</Text>
                  <TextInput
                    style={styles.profileTextInputMobile}
                    placeholder="Last Name"
                    placeholderTextColor="#94A3B8"
                    value={editLastName}
                    onChangeText={setEditLastName}
                  />
                </View>
              </View>

              {/* Phone Number Input */}
              <View>
                <Text style={styles.profileFieldLabel}>PHONE NUMBER *</Text>
                <TextInput
                  style={styles.profileTextInputMobile}
                  placeholder="Enter phone number"
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                  value={editPhone}
                  onChangeText={setEditPhone}
                />
                <Text style={styles.profileFieldNoteText}>
                  Used by building management and technicians for scheduled visits.
                </Text>
              </View>

              {/* Email Address (Locked & Read-Only with Lock Icon) */}
              <View>
                <Text style={styles.profileFieldLabel}>EMAIL ADDRESS (LOCKED 🔒)</Text>
                <View style={[styles.profileTextInputMobile, styles.profileDisabledInputBox]}>
                  <Text style={styles.profileDisabledInputText} numberOfLines={1}>
                    {tenantEmail}
                  </Text>
                  <View style={styles.profileLockedBadge}>
                    <Ionicons name="lock-closed" size={11} color="#D97706" />
                    <Text style={styles.profileLockedBadgeText}>Locked</Text>
                  </View>
                </View>
                <Text style={styles.profileFieldNoteText}>
                  Authentication email cannot be modified directly for fraud prevention.
                </Text>
              </View>

              {/* Preferred Language Selector */}
              <View>
                <Text style={styles.profileFieldLabel}>PREFERRED LANGUAGE</Text>
                <View style={styles.profileLangChipsRow}>
                  {['English (US)', 'Spanish (ES)'].map((lang) => (
                    <TouchableOpacity
                      key={lang}
                      style={[
                        styles.profileLangChipMobile,
                        editLanguage === lang && styles.profileLangChipActiveMobile,
                      ]}
                      onPress={() => setEditLanguage(lang)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.profileLangChipTextMobile,
                          editLanguage === lang && styles.profileLangChipTextActiveMobile,
                        ]}
                      >
                        {lang}
                      </Text>
                      {editLanguage === lang && (
                        <Ionicons name="checkmark-circle" size={15} color="#FFFFFF" style={{ marginLeft: 4 }} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.profileDivider} />

              {/* Save & Cancel Buttons */}
              <View style={styles.profileActionButtonsContainer}>
                <TouchableOpacity
                  style={styles.profilePrimaryActionBtn}
                  activeOpacity={0.8}
                  onPress={handleSaveProfile}
                >
                  <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.profilePrimaryActionBtnText}>Save Profile Changes</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.profileCancelActionBtn}
                  activeOpacity={0.7}
                  onPress={() => setProfileMode('view')}
                >
                  <Text style={styles.profileCancelActionBtnText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ------------------------------------------------------------
              RESET PASSWORD MODE: WORKFLOW
              ------------------------------------------------------------ */}
          {profileMode === 'password' && (
            <View style={{ gap: 14 }}>
              {passwordError && (
                <View style={styles.profilePasswordErrorBanner}>
                  <Ionicons name="alert-circle" size={16} color="#DC2626" />
                  <Text style={styles.profilePasswordErrorBannerText}>{passwordError}</Text>
                </View>
              )}

              {/* Current Password */}
              <View>
                <Text style={styles.profileFieldLabel}>CURRENT ACTIVE PASSWORD *</Text>
                <View style={styles.profilePasswordInputWrap}>
                  <TextInput
                    style={styles.profilePasswordInput}
                    placeholder="Enter current password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showCurrentPassword}
                    value={currentPassword}
                    onChangeText={(val) => {
                      setCurrentPassword(val);
                      if (passwordError) setPasswordError(null);
                    }}
                  />
                  <TouchableOpacity
                    style={styles.profilePasswordEyeBtn}
                    onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showCurrentPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* New Password */}
              <View>
                <Text style={styles.profileFieldLabel}>NEW PASSWORD (MIN 6 CHARACTERS) *</Text>
                <View style={styles.profilePasswordInputWrap}>
                  <TextInput
                    style={styles.profilePasswordInput}
                    placeholder="Enter new secure password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showNewPassword}
                    value={newPassword}
                    onChangeText={(val) => {
                      setNewPassword(val);
                      if (passwordError) setPasswordError(null);
                    }}
                  />
                  <TouchableOpacity
                    style={styles.profilePasswordEyeBtn}
                    onPress={() => setShowNewPassword(!showNewPassword)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showNewPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm New Password */}
              <View>
                <Text style={styles.profileFieldLabel}>CONFIRM NEW PASSWORD *</Text>
                <View style={styles.profilePasswordInputWrap}>
                  <TextInput
                    style={styles.profilePasswordInput}
                    placeholder="Re-type new password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showConfirmPassword}
                    value={confirmPassword}
                    onChangeText={(val) => {
                      setConfirmPassword(val);
                      if (passwordError) setPasswordError(null);
                    }}
                  />
                  <TouchableOpacity
                    style={styles.profilePasswordEyeBtn}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.profileDivider} />

              {/* Update & Cancel Buttons */}
              <View style={styles.profileActionButtonsContainer}>
                <TouchableOpacity
                  style={[styles.profilePrimaryActionBtn, { backgroundColor: '#1765F5' }]}
                  activeOpacity={0.8}
                  onPress={handleUpdatePassword}
                >
                  <Ionicons name="shield-checkmark-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.profilePrimaryActionBtnText}>Update Password</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.profileCancelActionBtn}
                  activeOpacity={0.7}
                  onPress={() => {
                    setPasswordError(null);
                    setProfileMode('view');
                  }}
                >
                  <Text style={styles.profileCancelActionBtnText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* ==============================================================
            4. VEHICLES & PETS PERMITS SECTION (MOBILE CARDS)
            ============================================================== */}
        <View style={styles.profileSectionCard}>
          {/* Section Header */}
          <View style={styles.profileSectionHeaderRow}>
            <View style={styles.profileSectionTitleBox}>
              <View style={[styles.profileSectionIconBox, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="car-sport-outline" size={16} color="#1765F5" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.profileSectionTitle}>PERMITS & REGISTRATIONS</Text>
                <Text style={styles.profileSectionSubtitle}>
                  Authorized vehicles, pet registry & access credentials
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.profilePermitEditToggleBtn}
              activeOpacity={0.8}
              onPress={() => {
                if (isEditingPermits) {
                  handleSavePermits();
                } else {
                  setIsEditingPermits(true);
                }
              }}
            >
              <Ionicons
                name={isEditingPermits ? 'checkmark-circle-outline' : 'create-outline'}
                size={14}
                color="#1765F5"
              />
              <Text style={styles.profilePermitEditToggleBtnText}>
                {isEditingPermits ? 'Save' : 'Edit Permits'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.profileDivider} />

          {/* Permits Content */}
          {isEditingPermits ? (
            /* Editing Permits Mode */
            <View style={{ gap: 14 }}>
              {/* Vehicle Input */}
              <View>
                <Text style={styles.profileFieldLabel}>REGISTERED VEHICLES</Text>
                <TextInput
                  style={styles.profileTextInputMobile}
                  placeholder="e.g. Toyota Camry (2022) • Plate: TX 7829"
                  placeholderTextColor="#94A3B8"
                  value={registeredVehicle}
                  onChangeText={setRegisteredVehicle}
                />
                <Text style={styles.profileFieldNoteText}>
                  Used for security gate RFID clearance and reserved parking spot protection.
                </Text>
              </View>

              {/* Pet Input */}
              <View>
                <Text style={styles.profileFieldLabel}>REGISTERED PETS</Text>
                <TextInput
                  style={styles.profileTextInputMobile}
                  placeholder="e.g. Golden Retriever (Dog)"
                  placeholderTextColor="#94A3B8"
                  value={registeredPet}
                  onChangeText={setRegisteredPet}
                />
                <Text style={styles.profileFieldNoteText}>
                  Required for community pet policy compliance and vaccination records.
                </Text>
              </View>

              {/* Language Selector */}
              <View>
                <Text style={styles.profileFieldLabel}>CORRESPONDENCE LANGUAGE</Text>
                <View style={styles.profileLangChipsRow}>
                  {['English (US)', 'Spanish (ES)'].map((lang) => (
                    <TouchableOpacity
                      key={lang}
                      style={[
                        styles.profileLangChipMobile,
                        permitsLanguage === lang && styles.profileLangChipActiveMobile,
                      ]}
                      onPress={() => setPermitsLanguage(lang)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.profileLangChipTextMobile,
                          permitsLanguage === lang && styles.profileLangChipTextActiveMobile,
                        ]}
                      >
                        {lang}
                      </Text>
                      {permitsLanguage === lang && (
                        <Ionicons name="checkmark-circle" size={15} color="#FFFFFF" style={{ marginLeft: 4 }} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={styles.profileFieldNoteText}>
                  Notices and building circulars will be delivered in this language.
                </Text>
              </View>

              <View style={styles.profileDivider} />

              {/* Edit Permits Actions */}
              <View style={styles.profileActionButtonsContainer}>
                <TouchableOpacity
                  style={styles.profilePrimaryActionBtn}
                  activeOpacity={0.8}
                  onPress={handleSavePermits}
                >
                  <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.profilePrimaryActionBtnText}>Save Permits Changes</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.profileCancelActionBtn}
                  activeOpacity={0.7}
                  onPress={() => setIsEditingPermits(false)}
                >
                  <Text style={styles.profileCancelActionBtnText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            /* View Permits Cards (Requirement 5: Separate compact cards with appropriate icons) */
            <View style={{ gap: 12 }}>
              {/* 1. Vehicle Permit Card */}
              <View style={styles.profilePermitItemCard}>
                <View style={[styles.profilePermitItemIconBox, { backgroundColor: '#EFF6FF' }]}>
                  <Ionicons name="car-sport" size={20} color="#1765F5" />
                </View>
                <View style={{ flex: 1, paddingHorizontal: 10 }}>
                  <Text style={styles.profilePermitItemLabel}>REGISTERED VEHICLE</Text>
                  <Text style={styles.profilePermitItemTitle}>
                    {registeredVehicle || 'N/A'}
                  </Text>
                  <Text style={styles.profilePermitItemSub}>
                    Reserved Bay #B-14 • RFID Tag Active
                  </Text>
                </View>
                <View style={styles.profilePermitStatusPill}>
                  <Ionicons name="checkmark-circle" size={12} color="#16A34A" />
                  <Text style={styles.profilePermitStatusText}>Approved</Text>
                </View>
              </View>

              {/* 2. Pet Permit Card */}
              <View style={styles.profilePermitItemCard}>
                <View style={[styles.profilePermitItemIconBox, { backgroundColor: '#FFFBEB' }]}>
                  <Ionicons name="paw" size={20} color="#D97706" />
                </View>
                <View style={{ flex: 1, paddingHorizontal: 10 }}>
                  <Text style={styles.profilePermitItemLabel}>REGISTERED PET</Text>
                  <Text style={styles.profilePermitItemTitle}>
                    {registeredPet || 'N/A'}
                  </Text>
                  <Text style={styles.profilePermitItemSub}>
                    Vaccination on File • Deposit Verified
                  </Text>
                </View>
                <View style={[styles.profilePermitStatusPill, { backgroundColor: '#ECFDF5', borderColor: '#BBF7D0' }]}>
                  <Ionicons name="checkmark-circle" size={12} color="#16A34A" />
                  <Text style={styles.profilePermitStatusText}>Compliant</Text>
                </View>
              </View>

              {/* 3. Preferred Correspondence Language Card */}
              <View style={styles.profilePermitItemCard}>
                <View style={[styles.profilePermitItemIconBox, { backgroundColor: '#EEF2FF' }]}>
                  <Ionicons name="globe" size={20} color="#4F46E5" />
                </View>
                <View style={{ flex: 1, paddingHorizontal: 10 }}>
                  <Text style={styles.profilePermitItemLabel}>OFFICIAL CORRESPONDENCE</Text>
                  <Text style={styles.profilePermitItemTitle}>
                    {permitsLanguage || 'English (US)'}
                  </Text>
                  <Text style={styles.profilePermitItemSub}>
                    Emergency alerts & circulars delivery
                  </Text>
                </View>
                <View style={[styles.profilePermitStatusPill, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
                  <Text style={[styles.profilePermitStatusText, { color: '#1765F5' }]}>Active</Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </View>
    );
  }"""

# 2. New Styles for Profile
new_profile_styles = """  // 11. Resident Profile & Permits Styles (Premium Sky Blue & White Glassmorphism Theme)
  profileMobileHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  profileHeaderBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  profileMobileHeaderTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#142544',
    letterSpacing: -0.3,
  },
  profileMobileHeaderSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  profileHeaderAvatarBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  profileHeroCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileHeroAvatarContainer: {
    position: 'relative',
  },
  profileHeroAvatarCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  profileHeroAvatarInitials: {
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  profileHeroOnlineDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileHeroName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#142544',
  },
  profileHeroUnitText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  profileHeroTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  profileHeroTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  profileHeroTagText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  profileActiveStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  profileActiveStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#059669',
  },
  profileActiveStatusText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#059669',
  },
  profileSectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  profileSectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  profileSectionTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  profileSectionIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#142544',
    letterSpacing: 0.4,
  },
  profileSectionSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  profileViewModeBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  profileViewModeBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  profileDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 14,
  },
  profileTwoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  profileColHalf: {
    flex: 1,
  },
  profileFieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 6,
    letterSpacing: 0.4,
  },
  profileValueCardMobile: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    minHeight: 44,
    justifyContent: 'center',
  },
  profileValueCardTextMobile: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#142544',
  },
  profileValueCardWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
  },
  profileFieldIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  profileLockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  profileLockedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D97706',
  },
  profileFieldNoteText: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 5,
    lineHeight: 15,
  },
  profileActionButtonsContainer: {
    gap: 10,
    marginTop: 4,
  },
  profilePrimaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1765F5',
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  profilePrimaryActionBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  profileSecondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 12,
    borderRadius: 12,
  },
  profileSecondaryActionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1765F5',
  },
  profileCancelActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingVertical: 12,
    borderRadius: 12,
  },
  profileCancelActionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  profileTextInputMobile: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 13.5,
    color: '#142544',
  },
  profileDisabledInputBox: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileDisabledInputText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
    flex: 1,
  },
  profileLangChipsRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
    marginTop: 4,
  },
  profileLangChipMobile: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  profileLangChipActiveMobile: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  profileLangChipTextMobile: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#475569',
  },
  profileLangChipTextActiveMobile: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  profilePasswordErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 10,
  },
  profilePasswordErrorBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },
  profilePasswordInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  profilePasswordInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#142544',
    paddingVertical: 11,
  },
  profilePasswordEyeBtn: {
    padding: 8,
  },
  profilePermitEditToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  profilePermitEditToggleBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  profilePermitItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    padding: 12,
  },
  profilePermitItemIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilePermitItemLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  profilePermitItemTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#142544',
    marginTop: 2,
  },
  profilePermitItemSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 1,
  },
  profilePermitStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  profilePermitStatusText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#16A34A',
  },
  // Backward compatibility keys
  profileCardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  profileCardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#142544',
    letterSpacing: 0.5,
  },
  profileEditToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },
  profileEditToggleBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  profileResetPwdToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },
  profileResetPwdToggleBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#D97706',
  },
  profileModeBadgePill: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  profileModeBadgePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1765F5',
  },
  profileGridRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  profileGridItem: {
    flex: 1,
    minWidth: 140,
  },
  profileValueCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 42,
    justifyContent: 'center',
  },
  profileValueCardText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#142544',
  },
  lockedPillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  lockedPillBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D97706',
  },
  profileSecurityNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    padding: 10,
    marginTop: 4,
  },
  profileSecurityNoticeText: {
    flex: 1,
    fontSize: 11.5,
    color: '#64748B',
    lineHeight: 16,
  },
  fieldHelpText: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 4,
  },
  profileLangChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  profileLangChipActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  profileLangChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  profileLangChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  profileFormActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  profileSaveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  profileSaveBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  profileCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  profileCancelBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#475569',
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  passwordTextInput: {
    flex: 1,
    fontSize: 13,
    color: '#142544',
    paddingVertical: 10,
  },
  passwordEyeToggleBtn: {
    padding: 6,
  },
  passwordErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 10,
  },
  passwordErrorBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },
"""

# Let's locate target_start and target_end
target_start = content.find('  // ==========================================================================\n  // PAGE 8: RESIDENT PROFILE\n  // ==========================================================================\n  function renderProfilePage()')
target_end_marker = '    );\n  }\n}'
target_end = content.find(target_end_marker, target_start) + len('    );\n  }')

s_start = content.find('  // 11. Resident Profile & Permits Styles')
s_end = content.find('  // ==========================================================================\n  // PREMIUM LEASE PAGE STYLES')

print(f"Replacing function between {target_start} and {target_end}")
print(f"Replacing styles between {s_start} and {s_end}")

# First replace function (since target_end < s_start)
content_stage1 = content[:target_start] + new_render_profile + content[target_end:]

# Recalculate style positions in content_stage1
s_start_new = content_stage1.find('  // 11. Resident Profile & Permits Styles')
s_end_new = content_stage1.find('  // ==========================================================================\n  // PREMIUM LEASE PAGE STYLES')

final_content = content_stage1[:s_start_new] + new_profile_styles + content_stage1[s_end_new:]

with open('src/components/wll/TenantPortal.tsx', 'w', encoding='utf-8', newline='\n') as f:
    f.write(final_content)

print("Successfully written updated TenantPortal.tsx with LF line endings!")

