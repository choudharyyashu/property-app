import re

file_path = 'src/components/wll/StaffPortal.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update imports
old_import = "import {\n  View,\n  Text,\n  ScrollView,\n  TouchableOpacity,\n  TextInput,\n  Modal,\n  Alert,\n  StyleSheet,\n  Platform,\n  Linking,\n} from 'react-native';"
new_import = "import {\n  View,\n  Text,\n  ScrollView,\n  TouchableOpacity,\n  TextInput,\n  Modal,\n  Alert,\n  StyleSheet,\n  Platform,\n  Linking,\n  useWindowDimensions,\n} from 'react-native';"

if old_import in content:
    content = content.replace(old_import, new_import, 1)
    print("1. Updated imports with useWindowDimensions")
else:
    print("1. Could not find exact old_import, checking alternative...")
    content = re.sub(r"import\s*\{([^}]+)\}\s*from\s*'react-native';", 
                     r"import {\1, useWindowDimensions} from 'react-native';", 
                     content, count=1)

# 2. Add isTabletOrDesktop inside StaffPortalContent
old_comp_start = """export function StaffPortalContent({
  initialMenu = 'dashboard',
}: {
  initialMenu?: StaffPortalMenu;
}) {
  // Navigation State"""

new_comp_start = """export function StaffPortalContent({
  initialMenu = 'dashboard',
}: {
  initialMenu?: StaffPortalMenu;
}) {
  const { width: windowWidth } = useWindowDimensions();
  const isTabletOrDesktop = windowWidth >= 768;

  // Navigation State"""

if old_comp_start in content:
    content = content.replace(old_comp_start, new_comp_start, 1)
    print("2. Added isTabletOrDesktop in component")
else:
    print("2. Warning: old_comp_start not found")

# 3. Update Global Header and layout JSX
old_header_block = """      <View style={styles.globalHeader}>
        {/* Left: Greeting & On-Duty Badge */}
        <View style={styles.headerLeft}>
          <View style={styles.headerAvatarBox}>
            <Ionicons name="build" size={16} color="#1765F5" />
          </View>
          <View>
            <Text style={styles.headerGreeting}>
              {t('welcomeGreeting')}, {techProfile.name.toUpperCase()}
            </Text>
            <View style={styles.headerDutyRow}>
              <View
                style={[
                  styles.headerDutyDot,
                  { backgroundColor: onDuty ? '#10B981' : '#EF4444' },
                ]}
              />
              <Text
                style={[
                  styles.headerDutyText,
                  { color: onDuty ? '#059669' : '#DC2626' },
                ]}
              >
                {onDuty ? t('onDuty') : t('offDuty')}
              </Text>
            </View>
          </View>
        </View>

        {/* Right: Quick Controls */}
        <View style={styles.headerRight}>
          {/* Quick Clock-In / Out Power Icon */}
          <TouchableOpacity
            style={[
              styles.headerControlBtn,
              { backgroundColor: onDuty ? '#FEF2F2' : '#ECFDF5' },
            ]}
            onPress={handleToggleDuty}
            activeOpacity={0.7}
          >
            <Ionicons
              name="power"
              size={16}
              color={onDuty ? '#EF4444' : '#10B981'}
            />
          </TouchableOpacity>

          {/* Notification Bell */}
          <TouchableOpacity
            style={styles.headerControlBtn}
            onPress={() => setShowNotifModal(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications-outline" size={17} color="#142544" />
            {unreadNotifsCount > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>{unreadNotifsCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Language Switcher */}
          <TouchableOpacity
            style={styles.headerControlBtn}
            onPress={() => setShowLanguageModal(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.langText}>{language}</Text>
          </TouchableOpacity>

          {/* Profile Dropdown Shortcut */}
          <TouchableOpacity
            style={styles.headerAvatarCircle}
            onPress={() => setActiveMenu('profile')}
            activeOpacity={0.8}
          >
            <Text style={styles.headerAvatarInitials}>AM</Text>
          </TouchableOpacity>
        </View>
      </View>"""

new_header_block = """      {/* Desktop Left Sidebar (Tablet / Desktop Only) */}
      {isTabletOrDesktop && (
        <View style={styles.desktopSidebar}>
          {/* Brand Header */}
          <View style={styles.sidebarBrandRow}>
            <View style={styles.sidebarBrandIcon}>
              <Ionicons name="construct" size={20} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.sidebarBrandTitle}>WhatsLandlord</Text>
              <Text style={styles.sidebarBrandSub}>STAFF PORTAL</Text>
            </View>
          </View>

          {/* Technician Profile Card */}
          <View style={styles.sidebarProfileBox}>
            <View style={styles.sidebarAvatar}>
              <Text style={styles.sidebarAvatarText}>AM</Text>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.sidebarProfileName} numberOfLines={1}>{techProfile.name}</Text>
              <Text style={styles.sidebarProfileSpecialty} numberOfLines={1}>{techProfile.specialty}</Text>
              <View style={styles.sidebarDutyBadge}>
                <View style={[styles.sidebarDutyDot, { backgroundColor: onDuty ? '#16A36A' : '#EF4444' }]} />
                <Text style={[styles.sidebarDutyText, { color: onDuty ? '#16A36A' : '#EF4444' }]}>
                  {onDuty ? (language === 'ES' ? 'En Servicio' : 'On Duty') : (language === 'ES' ? 'Fuera de Servicio' : 'Off Duty')}
                </Text>
              </View>
            </View>
          </View>

          {/* Exactly 4 Navigation Menus */}
          <View style={styles.sidebarNavList}>
            <TouchableOpacity
              style={[styles.sidebarNavItem, activeMenu === 'dashboard' && styles.sidebarNavItemActive]}
              onPress={() => setActiveMenu('dashboard')}
              activeOpacity={0.75}
            >
              <Ionicons
                name={activeMenu === 'dashboard' ? 'home' : 'home-outline'}
                size={19}
                color={activeMenu === 'dashboard' ? '#2163EB' : '#64748B'}
              />
              <Text style={[styles.sidebarNavLabel, activeMenu === 'dashboard' && styles.sidebarNavLabelActive]}>
                {t('dashboard')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sidebarNavItem, activeMenu === 'tasks' && styles.sidebarNavItemActive]}
              onPress={() => setActiveMenu('tasks')}
              activeOpacity={0.75}
            >
              <Ionicons
                name={activeMenu === 'tasks' ? 'clipboard' : 'clipboard-outline'}
                size={19}
                color={activeMenu === 'tasks' ? '#2163EB' : '#64748B'}
              />
              <Text style={[styles.sidebarNavLabel, activeMenu === 'tasks' && styles.sidebarNavLabelActive]}>
                {t('myTasks')}
              </Text>
              {assignedCount > 0 && (
                <View style={styles.sidebarNavBadge}>
                  <Text style={styles.sidebarNavBadgeText}>{assignedCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sidebarNavItem, activeMenu === 'completed' && styles.sidebarNavItemActive]}
              onPress={() => setActiveMenu('completed')}
              activeOpacity={0.75}
            >
              <Ionicons
                name={activeMenu === 'completed' ? 'time' : 'time-outline'}
                size={19}
                color={activeMenu === 'completed' ? '#2163EB' : '#64748B'}
              />
              <Text style={[styles.sidebarNavLabel, activeMenu === 'completed' && styles.sidebarNavLabelActive]}>
                {t('history')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sidebarNavItem, activeMenu === 'profile' && styles.sidebarNavItemActive]}
              onPress={() => setActiveMenu('profile')}
              activeOpacity={0.75}
            >
              <Ionicons
                name={activeMenu === 'profile' ? 'person' : 'person-outline'}
                size={19}
                color={activeMenu === 'profile' ? '#2163EB' : '#64748B'}
              />
              <Text style={[styles.sidebarNavLabel, activeMenu === 'profile' && styles.sidebarNavLabelActive]}>
                {t('profile')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Shift Duty Toggle Button */}
          <TouchableOpacity
            style={[styles.sidebarShiftBtn, { backgroundColor: onDuty ? '#FEF2F2' : '#ECFDF5' }]}
            onPress={handleToggleDuty}
            activeOpacity={0.8}
          >
            <Ionicons name="power" size={16} color={onDuty ? '#EF4444' : '#16A36A'} />
            <Text style={[styles.sidebarShiftText, { color: onDuty ? '#EF4444' : '#16A36A' }]}>
              {onDuty ? (language === 'ES' ? 'Registrar Salida' : 'Clock Out (Off Duty)') : (language === 'ES' ? 'Registrar Entrada' : 'Clock In (On Duty)')}
            </Text>
          </TouchableOpacity>

          {/* Sign Out Button at bottom of sidebar */}
          <TouchableOpacity
            style={styles.sidebarLogoutBtn}
            onPress={handleSignOut}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={18} color="#EF4444" />
            <Text style={styles.sidebarLogoutText}>{t('signOut')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Main Content Container (Mobile Full-width, Desktop Flex-1) */}
      <View style={{ flex: 1, minWidth: 0 }}>
        {/* Top Header */}
        <View style={styles.globalHeader}>
          {/* Left: Branding & Staff Portal Subtitle */}
          <View style={styles.headerLeft}>
            <View style={styles.headerAvatarBox}>
              <Ionicons name="construct" size={17} color="#2163EB" />
            </View>
            <View>
              <Text style={styles.headerBrandTitle}>WhatsLandlord</Text>
              <View style={styles.headerStaffTagRow}>
                <Text style={styles.headerStaffTag}>STAFF PORTAL</Text>
                <View
                  style={[
                    styles.headerDutyDot,
                    { backgroundColor: onDuty ? '#16A36A' : '#EF4444' },
                  ]}
                />
                <Text
                  style={[
                    styles.headerDutyText,
                    { color: onDuty ? '#16A36A' : '#EF4444' },
                  ]}
                >
                  {onDuty ? (language === 'ES' ? 'En Turno' : 'On Duty') : (language === 'ES' ? 'Fuera de Turno' : 'Off Duty')}
                </Text>
              </View>
            </View>
          </View>

          {/* Right: Controls */}
          <View style={styles.headerRight}>
            {/* Quick Clock-In / Out Power Icon */}
            <TouchableOpacity
              style={[
                styles.headerControlBtn,
                { backgroundColor: onDuty ? '#FEF2F2' : '#ECFDF5' },
              ]}
              onPress={handleToggleDuty}
              activeOpacity={0.7}
            >
              <Ionicons
                name="power"
                size={16}
                color={onDuty ? '#EF4444' : '#16A36A'}
              />
            </TouchableOpacity>

            {/* Notification Bell */}
            <TouchableOpacity
              style={styles.headerControlBtn}
              onPress={() => setShowNotifModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={17} color="#172B4D" />
              {unreadNotifsCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{unreadNotifsCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Language Switcher */}
            <TouchableOpacity
              style={styles.headerControlBtn}
              onPress={() => setShowLanguageModal(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.langText}>{language}</Text>
            </TouchableOpacity>

            {/* Profile Dropdown Shortcut */}
            <TouchableOpacity
              style={styles.headerAvatarCircle}
              onPress={() => setActiveMenu('profile')}
              activeOpacity={0.8}
            >
              <Text style={styles.headerAvatarInitials}>AM</Text>
            </TouchableOpacity>
          </View>
        </View>"""

if old_header_block in content:
    # also wrap scroll in rootContainer and add closing view
    content = content.replace(
        "    <View style={styles.rootContainer}>\n" + old_header_block,
        "    <View style={[styles.rootContainer, isTabletOrDesktop && styles.desktopRootRow]}>\n" + new_header_block,
        1
    )
    # close the extra <View style={{ flex: 1, minWidth: 0 }}> before closing rootContainer
    # find closing </View> before export default or styles
    old_end_jsx = """      {/* ====================================================================
          MODAL 4: LANGUAGE MODAL"""
    new_end_jsx = """      </View>

      {/* ====================================================================
          MODAL 4: LANGUAGE MODAL"""
    content = content.replace(old_end_jsx, new_end_jsx, 1)
    print("3. Successfully updated Global Header & Desktop Sidebar layout")
else:
    print("3. Warning: old_header_block not found")

# 4. Color Palette standardization
# Primary Blue: #1765F5 -> #2163EB
content = content.replace("'#1765F5'", "'#2163EB'")
content = content.replace('"#1765F5"', '"#2163EB"')

# Main Text: #142544 -> #172B4D
content = content.replace("'#142544'", "'#172B4D'")
content = content.replace('"#142544"', '"#172B4D"')

# Soft Green: #10B981 -> #16A36A, #059669 -> #16A36A
content = content.replace("'#10B981'", "'#16A36A'")
content = content.replace('"#10B981"', '"#16A36A"')
content = content.replace("'#059669'", "'#16A36A'")
content = content.replace('"#059669"', '"#16A36A"')

# Light Blue Grey Border: #DCE6F5 -> #DCE6F2
content = content.replace("'#DCE6F5'", "'#DCE6F2'")
content = content.replace('"#DCE6F5"', '"#DCE6F2"')

# 5. Add new Desktop Sidebar styles and refined header styles to StyleSheet
new_styles = """
  desktopRootRow: {
    flexDirection: 'row',
  },
  desktopSidebar: {
    width: 250,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: '#DCE6F2',
    padding: 18,
    display: 'flex',
    flexDirection: 'column',
  },
  sidebarBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  sidebarBrandIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#2163EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarBrandTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#172B4D',
    letterSpacing: -0.3,
  },
  sidebarBrandSub: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#2163EB',
    letterSpacing: 0.8,
  },
  sidebarProfileBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    marginBottom: 20,
  },
  sidebarAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#2163EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarAvatarText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  sidebarProfileName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#172B4D',
  },
  sidebarProfileSpecialty: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 1,
  },
  sidebarDutyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  sidebarDutyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sidebarDutyText: {
    fontSize: 10,
    fontWeight: '700',
  },
  sidebarNavList: {
    gap: 6,
    flex: 1,
  },
  sidebarNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  sidebarNavItemActive: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
  },
  sidebarNavLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    flex: 1,
  },
  sidebarNavLabelActive: {
    fontWeight: '800',
    color: '#2163EB',
  },
  sidebarNavBadge: {
    backgroundColor: '#2163EB',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  sidebarNavBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  sidebarShiftBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    marginBottom: 10,
  },
  sidebarShiftText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sidebarLogoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  sidebarLogoutText: {
    color: '#EF4444',
    fontSize: 12.5,
    fontWeight: '800',
  },

  // Header Branding styles
  headerBrandTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#172B4D',
    letterSpacing: -0.3,
  },
  headerStaffTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 1,
  },
  headerStaffTag: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#2163EB',
    letterSpacing: 0.6,
  },
"""

content = content.replace("  rootContainer: {", new_styles + "\n  rootContainer: {")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("StaffPortal.tsx successfully updated!")

