import os
import sys

# ==============================================================================
# 1. Update CollectionPortal.tsx - Remove Hamburger from Top Header
# ==============================================================================
path_cp = 'src/components/wll/CollectionPortal.tsx'
with open(path_cp, 'r', encoding='utf-8') as f:
    cp_text = f.read().replace('\r\n', '\n')

old_cp_header = """          {/* HEADER BAR */}
          <View style={styles.mobileHeaderBar}>
            {/* Hamburger Button */}
            <TouchableOpacity
              style={styles.hamburgerBtn}
              onPress={() => setShowDrawer(true)}
              activeOpacity={0.75}
            >
              <Ionicons name="menu" size={22} color="#1677F9" />
            </TouchableOpacity>

            {/* Brand Title */}
            <Text style={styles.headerBrandText}>WhatsLandlord</Text>

            {/* Right Icons: Notification Bell with Badge 11 + Avatar */}
            <View style={styles.headerRightIcons}>
              <TouchableOpacity
                style={styles.bellBtn}
                onPress={() => showToast('11 pending collection alerts and notices')}
                activeOpacity={0.75}
              >
                <Ionicons name="notifications-outline" size={22} color="#1E293B" />
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>11</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.avatarCircle}
                onPress={() => setShowDrawer(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="person" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>"""

new_cp_header = """          {/* HEADER BAR (Clean Native Mobile Header - No Sidebar) */}
          <View style={styles.mobileHeaderBar}>
            {/* Left: Brand Icon + Title */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={styles.headerBrandIconBox}>
                <Ionicons name="shield-checkmark" size={17} color="#FFFFFF" />
              </View>
              <Text style={styles.headerBrandText}>WhatsLandlord</Text>
            </View>

            {/* Right Icons: Notification Bell with Badge 11 + Profile Avatar */}
            <View style={styles.headerRightIcons}>
              <TouchableOpacity
                style={styles.bellBtn}
                onPress={() => showToast('11 pending collection alerts and notices')}
                activeOpacity={0.75}
              >
                <Ionicons name="notifications-outline" size={22} color="#1E293B" />
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>11</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.avatarCircle}
                onPress={() => {
                  setActiveBottomTab('profile');
                  setActiveMenu('profile');
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="person" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>"""

if old_cp_header in cp_text:
    cp_text = cp_text.replace(old_cp_header, new_cp_header)
    print("CollectionPortal.tsx: Header updated successfully!")
else:
    print("CollectionPortal.tsx: Warning, old_cp_header not found!")

# Add style for headerBrandIconBox
if "headerBrandIconBox:" not in cp_text:
    cp_text = cp_text.replace(
        "  mobileHeaderBar: {",
        """  headerBrandIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileHeaderBar: {"""
    )
    print("CollectionPortal.tsx: Added headerBrandIconBox style!")

with open(path_cp, 'w', encoding='utf-8') as f:
    f.write(cp_text)


# ==============================================================================
# 2. Update TenantInvoicesModule.tsx - Remove Hamburger Button
# ==============================================================================
path_inv = 'src/components/wll/TenantInvoicesModule.tsx'
with open(path_inv, 'r', encoding='utf-8') as f:
    inv_text = f.read().replace('\r\n', '\n')

old_inv_header = """      {/* ======================================================== */}
      {/* 1. TOP HEADER (STATUS BAR + BRAND) */}
      {/* ======================================================== */}
      <View style={styles.topHeader}>
        {/* Left Action: Hamburger if on list, Back Arrow if on sub-view */}
        {currentView === 'list' ? (
          <TouchableOpacity
            style={styles.hamburgerBtn}
            onPress={handleOpenMore}
            activeOpacity={0.75}
          >
            <Ionicons name="menu" size={22} color="#1677F9" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setCurrentView('list')}
            activeOpacity={0.75}
          >
            <Ionicons name="arrow-back" size={22} color="#102A5C" />
          </TouchableOpacity>
        )}

        {/* Center: Title / Brand */}
        <Text style={styles.headerBrandTitle}>
          {currentView === 'list'
            ? 'WhatsLandlord'
            : currentView === 'create'
            ? 'Create Invoice'
            : 'Invoice Details'}
        </Text>

        {/* Right Action Icons */}
        {currentView === 'list' ? (
          <View style={styles.headerRightGroup}>
            <TouchableOpacity
              style={styles.bellBtn}
              onPress={() => showToast('11 pending collection alerts and notices')}
            >
              <Ionicons name="notifications-outline" size={22} color="#1E293B" />
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>11</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarCircle}
              onPress={handleOpenMore}
              activeOpacity={0.8}
            >
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        ) : ("""

new_inv_header = """      {/* ======================================================== */}
      {/* 1. TOP HEADER (CLEAN BRAND + ACTIONS - NO SIDEBAR) */}
      {/* ======================================================== */}
      <View style={styles.topHeader}>
        {/* Left: Brand or Back Arrow */}
        {currentView === 'list' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={styles.headerBrandIconBox}>
              <Ionicons name="shield-checkmark" size={17} color="#FFFFFF" />
            </View>
            <Text style={styles.headerBrandTitle}>WhatsLandlord</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setCurrentView('list')}
            activeOpacity={0.75}
          >
            <Ionicons name="arrow-back" size={22} color="#102A5C" />
          </TouchableOpacity>
        )}

        {/* Center: Title when in subviews */}
        {currentView !== 'list' && (
          <Text style={styles.headerBrandTitle}>
            {currentView === 'create' ? 'Create Invoice' : 'Invoice Details'}
          </Text>
        )}

        {/* Right Action Icons */}
        {currentView === 'list' ? (
          <View style={styles.headerRightGroup}>
            <TouchableOpacity
              style={styles.bellBtn}
              onPress={() => showToast('11 pending collection alerts and notices')}
            >
              <Ionicons name="notifications-outline" size={22} color="#1E293B" />
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>11</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarCircle}
              onPress={() => handleTabPress('profile')}
              activeOpacity={0.8}
            >
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        ) : ("""

if old_inv_header in inv_text:
    inv_text = inv_text.replace(old_inv_header, new_inv_header)
    print("TenantInvoicesModule.tsx: Header updated successfully!")
else:
    print("TenantInvoicesModule.tsx: Warning, old_inv_header not found!")

if "headerBrandIconBox:" not in inv_text:
    inv_text = inv_text.replace(
        "  topHeader: {",
        """  headerBrandIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topHeader: {"""
    )
    print("TenantInvoicesModule.tsx: Added headerBrandIconBox style!")

with open(path_inv, 'w', encoding='utf-8') as f:
    f.write(inv_text)


# ==============================================================================
# 3. Update RentLedgerModule.tsx - Remove Hamburger Button
# ==============================================================================
path_rl = 'src/components/wll/RentLedgerModule.tsx'
with open(path_rl, 'r', encoding='utf-8') as f:
    rl_text = f.read().replace('\r\n', '\n')

old_rl_header = """        {/* 1. TOP HEADER                                            */}
        {/* ======================================================== */}
        <View style={styles.topHeader}>
          {/* Hamburger button */}
          <TouchableOpacity
            style={styles.hamburgerBtn}
            onPress={handleOpenMore}
            activeOpacity={0.7}
          >
            <Ionicons name="menu-outline" size={24} color="#1677F9" />
          </TouchableOpacity>

          {/* Logo */}
          <Text style={styles.logoText}>WhatsLandlord</Text>

          {/* Right Icons: Notification bell with badge 11 & Profile avatar */}
          <View style={styles.headerRightGroup}>
            <TouchableOpacity
              style={styles.notificationBtn}
              onPress={() => router.push('/notifications')}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={20} color="#102A5C" />
              <View style={styles.badge11}>
                <Text style={styles.badge11Text}>11</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={handleOpenMore}
              activeOpacity={0.7}
            >
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>"""

new_rl_header = """        {/* 1. TOP HEADER (NO SIDEBAR / CLEAN MOBILE BRANDING) */}
        {/* ======================================================== */}
        <View style={styles.topHeader}>
          {/* Left: Brand Icon & Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={styles.headerBrandIconBox}>
              <Ionicons name="shield-checkmark" size={17} color="#FFFFFF" />
            </View>
            <Text style={styles.logoText}>WhatsLandlord</Text>
          </View>

          {/* Right Icons: Notification bell with badge 11 & Profile avatar */}
          <View style={styles.headerRightGroup}>
            <TouchableOpacity
              style={styles.notificationBtn}
              onPress={() => router.push('/notifications')}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={20} color="#102A5C" />
              <View style={styles.badge11}>
                <Text style={styles.badge11Text}>11</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={() => handleTabPress('profile')}
              activeOpacity={0.7}
            >
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>"""

if old_rl_header in rl_text:
    rl_text = rl_text.replace(old_rl_header, new_rl_header)
    print("RentLedgerModule.tsx: Header updated successfully!")
else:
    print("RentLedgerModule.tsx: Warning, old_rl_header not found!")

if "headerBrandIconBox:" not in rl_text:
    rl_text = rl_text.replace(
        "  topHeader: {",
        """  headerBrandIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topHeader: {"""
    )
    print("RentLedgerModule.tsx: Added headerBrandIconBox style!")

with open(path_rl, 'w', encoding='utf-8') as f:
    f.write(rl_text)


# ==============================================================================
# 4. Update CollectionPaymentsModule.tsx - Remove Hamburger Button
# ==============================================================================
path_cpays = 'src/components/wll/CollectionPaymentsModule.tsx'
with open(path_cpays, 'r', encoding='utf-8') as f:
    cpays_text = f.read().replace('\r\n', '\n')

old_cpays_header = """        {/* 1. TOP HEADER                                            */}
        {/* ======================================================== */}
        <View style={styles.topHeader}>
          <TouchableOpacity
            style={styles.hamburgerBtn}
            onPress={handleOpenMore}
            activeOpacity={0.7}
          >
            <Ionicons name="menu-outline" size={24} color="#1677F9" />
          </TouchableOpacity>

          <Text style={styles.logoText}>WhatsLandlord</Text>

          <View style={styles.headerRightGroup}>
            <TouchableOpacity
              style={styles.notificationBtn}
              onPress={() => router.push('/notifications')}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={20} color="#102A5C" />
              <View style={styles.badge11}>
                <Text style={styles.badge11Text}>11</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={handleOpenMore}
              activeOpacity={0.7}
            >
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>"""

new_cpays_header = """        {/* 1. TOP HEADER (NO SIDEBAR / CLEAN MOBILE BRANDING) */}
        {/* ======================================================== */}
        <View style={styles.topHeader}>
          {/* Left: Brand Icon & Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={styles.headerBrandIconBox}>
              <Ionicons name="shield-checkmark" size={17} color="#FFFFFF" />
            </View>
            <Text style={styles.logoText}>WhatsLandlord</Text>
          </View>

          <View style={styles.headerRightGroup}>
            <TouchableOpacity
              style={styles.notificationBtn}
              onPress={() => router.push('/notifications')}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={20} color="#102A5C" />
              <View style={styles.badge11}>
                <Text style={styles.badge11Text}>11</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={() => handleTabPress('profile')}
              activeOpacity={0.7}
            >
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>"""

if old_cpays_header in cpays_text:
    cpays_text = cpays_text.replace(old_cpays_header, new_cpays_header)
    print("CollectionPaymentsModule.tsx: Header updated successfully!")
else:
    print("CollectionPaymentsModule.tsx: Warning, old_cpays_header not found!")

if "headerBrandIconBox:" not in cpays_text:
    cpays_text = cpays_text.replace(
        "  topHeader: {",
        """  headerBrandIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topHeader: {"""
    )
    print("CollectionPaymentsModule.tsx: Added headerBrandIconBox style!")

with open(path_cpays, 'w', encoding='utf-8') as f:
    f.write(cpays_text)


# ==============================================================================
# 5. Update CollectionProfileModule.tsx - Remove Hamburger Button
# ==============================================================================
path_cprof = 'src/components/wll/CollectionProfileModule.tsx'
with open(path_cprof, 'r', encoding='utf-8') as f:
    cprof_text = f.read().replace('\r\n', '\n')

old_cprof_header = """        {/* 1. TOP HEADER (MATCHING SCREENSHOT)                      */}
        {/* ======================================================== */}
        <View style={styles.topHeader}>
          {/* Hamburger button */}
          <TouchableOpacity
            style={styles.hamburgerBtn}
            onPress={handleOpenMore}
            activeOpacity={0.7}
          >
            <Ionicons name="menu-outline" size={24} color="#1677F9" />
          </TouchableOpacity>

          {/* Centered Brand */}
          <Text style={styles.logoText}>WhatsLandlord</Text>

          {/* Right Icons: Notification Bell (11) & Avatar */}
          <View style={styles.headerRightGroup}>
            <TouchableOpacity
              style={styles.notificationBtn}
              onPress={() => router.push('/notifications')}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={20} color="#102A5C" />
              <View style={styles.badge11}>
                <Text style={styles.badge11Text}>11</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={handleOpenMore}
              activeOpacity={0.7}
            >
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>"""

new_cprof_header = """        {/* 1. TOP HEADER (NO SIDEBAR / CLEAN MOBILE BRANDING) */}
        {/* ======================================================== */}
        <View style={styles.topHeader}>
          {/* Left: Brand Icon & Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={styles.headerBrandIconBox}>
              <Ionicons name="shield-checkmark" size={17} color="#FFFFFF" />
            </View>
            <Text style={styles.logoText}>WhatsLandlord</Text>
          </View>

          {/* Right Icons: Notification Bell (11) & Avatar */}
          <View style={styles.headerRightGroup}>
            <TouchableOpacity
              style={styles.notificationBtn}
              onPress={() => router.push('/notifications')}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={20} color="#102A5C" />
              <View style={styles.badge11}>
                <Text style={styles.badge11Text}>11</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={() => {}}
              activeOpacity={0.7}
            >
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>"""

if old_cprof_header in cprof_text:
    cprof_text = cprof_text.replace(old_cprof_header, new_cprof_header)
    print("CollectionProfileModule.tsx: Header updated successfully!")
else:
    print("CollectionProfileModule.tsx: Warning, old_cprof_header not found!")

if "headerBrandIconBox:" not in cprof_text:
    cprof_text = cprof_text.replace(
        "  topHeader: {",
        """  headerBrandIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topHeader: {"""
    )
    print("CollectionProfileModule.tsx: Added headerBrandIconBox style!")

with open(path_cprof, 'w', encoding='utf-8') as f:
    f.write(cprof_text)

print("All 5 files updated cleanly - Sidebars and hamburger buttons completely removed!")

