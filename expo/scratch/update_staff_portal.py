import re

with open(r'src/components/wll/StaffPortal.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add receipt modal state
target_state = "  const [showLanguageModal, setShowLanguageModal] = useState(false);"
replacement_state = """  const [showLanguageModal, setShowLanguageModal] = useState(false);

  // Receipt Modal State
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptTask, setReceiptTask] = useState<StaffTask | null>(null);"""

if target_state in content:
    content = content.replace(target_state, replacement_state, 1)
    print("1. Added receipt modal state.")
else:
    print("ERROR: target_state not found.")

# 2. Fix activeTasksList & historyTasksList filter logic
old_active_filter = """  // Filter Active Tasks for Dashboard & My Tasks
  const activeTasksList = tasks.filter((item) => {
    const isActiveStatus =
      item.status === 'New' || item.status === 'Assigned' || item.status === 'In Progress';
    if (!isActiveStatus) return false;

    if (taskFilter === 'New') return item.status === 'New';
    if (taskFilter === 'Assigned') return item.status === 'Assigned';
    if (taskFilter === 'In Progress') return item.status === 'In Progress';
    if (taskFilter === 'Urgent') return item.priority === 'Urgent';

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.woNumber.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.property.toLowerCase().includes(q) ||
      item.unit.toLowerCase().includes(q)
    );
  });

  // Filter History Tasks
  const historyTasksList = tasks.filter((item) => {
    const isFinished = item.status === 'Completed' || item.status === 'Rejected';
    if (!isFinished) return false;

    if (historyFilter === 'Completed') return item.status === 'Completed';
    if (historyFilter === 'Rejected') return item.status === 'Rejected';

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.woNumber.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.property.toLowerCase().includes(q) ||
      item.unit.toLowerCase().includes(q)
    );
  });"""

new_active_filter = """  // Filter Active Tasks for Dashboard & My Tasks (supports both filter chips and search)
  const activeTasksList = tasks.filter((item) => {
    const isActiveStatus =
      item.status === 'New' || item.status === 'Assigned' || item.status === 'In Progress';
    if (!isActiveStatus) return false;

    if (taskFilter === 'New' && item.status !== 'New') return false;
    if (taskFilter === 'Assigned' && item.status !== 'Assigned') return false;
    if (taskFilter === 'In Progress' && item.status !== 'In Progress') return false;
    if (taskFilter === 'Urgent' && item.priority !== 'Urgent') return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.woNumber.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.property.toLowerCase().includes(q) ||
      item.unit.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q))
    );
  });

  // Filter History Tasks (supports both filter chips and search)
  const historyTasksList = tasks.filter((item) => {
    const isFinished = item.status === 'Completed' || item.status === 'Rejected';
    if (!isFinished) return false;

    if (historyFilter === 'Completed' && item.status !== 'Completed') return false;
    if (historyFilter === 'Rejected' && item.status !== 'Rejected') return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.woNumber.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.property.toLowerCase().includes(q) ||
      item.unit.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q))
    );
  });"""

if old_active_filter in content:
    content = content.replace(old_active_filter, new_active_filter, 1)
    print("2. Fixed active & history filter logic.")
else:
    print("ERROR: old_active_filter not found.")

# 3. Update handlePrintJobSheet to open receipt modal
old_print_handler = """  const handlePrintJobSheet = (task: StaffTask) => {
    Alert.alert(
      'Work Order Job Sheet Generated 📄',
      `Official Field Dispatch Sheet #${task.woNumber} for ${task.property} (${task.unit}) prepared.\\nStatus: ${task.status}\\nTenant: ${task.tenantName} (${task.tenantPhone})\\nReady for wireless air-print & PDF archiving.`
    );
  };"""

new_print_handler = """  const handlePrintJobSheet = (task: StaffTask) => {
    setReceiptTask(task);
    setShowReceiptModal(true);
  };"""

if old_print_handler in content:
    content = content.replace(old_print_handler, new_print_handler, 1)
    print("3. Updated handlePrintJobSheet.")
else:
    print("ERROR: old_print_handler not found.")

# 4. Remove desktopSidebar
old_sidebar_block = """  return (
    <View style={[styles.rootContainer, isTabletOrDesktop && styles.desktopRootRow]}>
      {/* Desktop Left Sidebar (Tablet / Desktop Only) */}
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
              <Text style={styles.sidebarAvatarText}>MV</Text>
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
      <View style={{ flex: 1, minWidth: 0 }}>"""

new_sidebar_block = """  return (
    <View style={styles.rootContainer}>
      {/* Main Content Container (Mobile Full-width, Unified Layout) */}
      <View style={{ flex: 1, minWidth: 0, width: '100%' }}>"""

if old_sidebar_block in content:
    content = content.replace(old_sidebar_block, new_sidebar_block, 1)
    print("4. Removed desktop sidebar.")
else:
    print("ERROR: old_sidebar_block not found.")

# 5. Fix Header JSX (flex wrapping, numberOfLines, reactive badge)
old_header_jsx = """        {/* Top Header - Mobile Reference Matching */}
        <View style={styles.globalHeader}>
          {/* Left: Branding & Greeting */}
          <View style={styles.headerLeft}>
            <View style={styles.headerAvatarBox}>
              <Ionicons name="business" size={20} color="#2163EB" />
            </View>
            <View>
              <Text style={styles.headerBrandTitle}>Staff Portal</Text>
              <Text style={styles.headerGreetingSub}>
                {language === 'ES' ? 'BIENVENIDO DE NUEVO, MARK USER' : 'WELCOME BACK, MARK USER'}
              </Text>
            </View>
          </View>

          {/* Right: Controls (Bell, Language Pill, Avatar) */}
          <View style={styles.headerRight}>
            {/* Notification Bell with Red Badge */}
            <TouchableOpacity
              style={styles.headerControlCircle}
              onPress={() => setShowNotifModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={19} color="#0F172A" />
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>3</Text>
              </View>
            </TouchableOpacity>

            {/* Language Switcher Pill */}
            <TouchableOpacity
              style={styles.headerLangPill}
              onPress={() => setShowLanguageModal(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.headerLangPillText}>
                {language === 'ES' ? '🇪🇸 ES ⌵' : '🇺🇸 EN ⌵'}
              </Text>
            </TouchableOpacity>

            {/* Profile Avatar Circle */}
            <TouchableOpacity
              style={styles.headerAvatarCircle}
              onPress={() => setActiveMenu('profile')}
              activeOpacity={0.8}
            >
              <Text style={styles.headerAvatarInitials}>MV</Text>
            </TouchableOpacity>
          </View>
        </View>"""

new_header_jsx = """        {/* Top Header - Mobile Reference Matching (Fixed Screen Boundary & Controls) */}
        <View style={styles.globalHeader}>
          {/* Left: Branding & Greeting */}
          <View style={styles.headerLeft}>
            <View style={styles.headerAvatarBox}>
              <Ionicons name="business" size={18} color="#2163EB" />
            </View>
            <View style={{ flex: 1, minWidth: 0, justifyContent: 'center' }}>
              <Text style={styles.headerBrandTitle} numberOfLines={1}>Staff Portal</Text>
              <Text style={styles.headerGreetingSub} numberOfLines={1} ellipsizeMode="tail">
                {language === 'ES' ? 'BIENVENIDO, MARK USER' : 'WELCOME BACK, MARK USER'}
              </Text>
            </View>
          </View>

          {/* Right: Controls (Bell, Language Pill, Avatar) */}
          <View style={styles.headerRight}>
            {/* Notification Bell with Dynamic Red Badge */}
            <TouchableOpacity
              style={styles.headerControlCircle}
              onPress={() => setShowNotifModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={17} color="#0F172A" />
              {unreadNotifsCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{unreadNotifsCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Language Switcher Pill */}
            <TouchableOpacity
              style={styles.headerLangPill}
              onPress={() => setShowLanguageModal(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.headerLangPillText}>
                {language === 'ES' ? '🇪🇸 ES ⌵' : '🇺🇸 EN ⌵'}
              </Text>
            </TouchableOpacity>

            {/* Profile Avatar Circle */}
            <TouchableOpacity
              style={styles.headerAvatarCircle}
              onPress={() => setActiveMenu('profile')}
              activeOpacity={0.8}
            >
              <Text style={styles.headerAvatarInitials}>MV</Text>
            </TouchableOpacity>
          </View>
        </View>"""

if old_header_jsx in content:
    content = content.replace(old_header_jsx, new_header_jsx, 1)
    print("5. Fixed header JSX.")
else:
    print("ERROR: old_header_jsx not found.")

# 6. Add Modal 5: Receipt Modal after Modal 4
old_modal4_end = """            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setShowLanguageModal(false)}
            >
              <Text style={styles.modalCloseBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>"""

new_modal4_and_receipt = """            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setShowLanguageModal(false)}
            >
              <Text style={styles.modalCloseBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 5: OFFICIAL WORK ORDER RECEIPT & JOB SHEET MODAL
          ==================================================================== */}
      <Modal visible={showReceiptModal} transparent animationType="slide" onRequestClose={() => setShowReceiptModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, styles.cardShadow, { maxWidth: 390 }]}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                  <Ionicons name="receipt" size={18} color="#2163EB" />
                  <Text style={styles.modalTitle}>Official Work Order Receipt</Text>
                </View>
                <Text style={styles.modalSub}>{receiptTask?.woNumber} • {receiptTask?.property} ({receiptTask?.unit})</Text>
              </View>
              <TouchableOpacity onPress={() => setShowReceiptModal(false)} activeOpacity={0.7}>
                <Ionicons name="close-circle" size={24} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
              {/* Receipt Summary Card */}
              <View style={styles.receiptSummaryBox}>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Work Order #:</Text>
                  <Text style={styles.receiptValueBold}>{receiptTask?.woNumber}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Issue Title:</Text>
                  <Text style={[styles.receiptValueBold, { flex: 1, textAlign: 'right' }]} numberOfLines={1}>
                    {receiptTask?.title}
                  </Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Resident / Tenant:</Text>
                  <Text style={styles.receiptValue}>{receiptTask?.tenantName} ({receiptTask?.tenantPhone})</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Scheduled / Done:</Text>
                  <Text style={styles.receiptValue}>{receiptTask?.scheduledDate || '15 Oct 2026'}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Status:</Text>
                  <View style={[styles.receiptStatusPill, receiptTask?.status === 'Completed' ? styles.receiptStatusGreen : styles.receiptStatusRed]}>
                    <Text style={[styles.receiptStatusText, receiptTask?.status === 'Completed' ? styles.receiptStatusTextGreen : styles.receiptStatusTextRed]}>
                      {receiptTask?.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Resolution Notes Box */}
              {receiptTask?.resolutionNotes ? (
                <View style={styles.receiptNotesBox}>
                  <Text style={styles.receiptNotesHeading}>Technician Resolution Notes:</Text>
                  <Text style={styles.receiptNotesText}>"{receiptTask.resolutionNotes}"</Text>
                </View>
              ) : null}

              {/* Itemized Cost Breakdown */}
              <View style={styles.receiptCostTable}>
                <Text style={styles.receiptCostTableHeading}>Cost & Labor Breakdown</Text>
                <View style={styles.receiptCostRow}>
                  <Text style={styles.receiptCostItem}>Base Labor & Repair Cost</Text>
                  <Text style={styles.receiptCostPrice}>${(receiptTask?.actualCost || 125).toFixed(2)}</Text>
                </View>
                {receiptTask?.extraExpenses ? (
                  <View style={styles.receiptCostRow}>
                    <Text style={styles.receiptCostItem}>Parts / Extra Expenses</Text>
                    <Text style={styles.receiptCostPrice}>+${receiptTask.extraExpenses.toFixed(2)}</Text>
                  </View>
                ) : null}
                <View style={styles.receiptDivider} />
                <View style={styles.receiptCostRowTotal}>
                  <Text style={styles.receiptCostTotalLabel}>Total Reconciled Amount</Text>
                  <Text style={styles.receiptCostTotalValue}>
                    ${((receiptTask?.actualCost || 125) + (receiptTask?.extraExpenses || 0)).toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Staff Verification Stamp */}
              <View style={styles.receiptSealRow}>
                <Ionicons name="shield-checkmark" size={18} color="#16A36A" />
                <Text style={styles.receiptSealText}>
                  Verified by Marcus Vance • Lead Technician (License #TX-HVAC-9921)
                </Text>
              </View>
            </ScrollView>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowReceiptModal(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelBtnText}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmitBtn, { backgroundColor: '#2163EB' }]}
                onPress={() => {
                  setShowReceiptModal(false);
                  Alert.alert('PDF Exported', `Official Receipt #${receiptTask?.woNumber} downloaded & sent to Property Management.`);
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="download-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.modalSubmitBtnText}>Download PDF</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>"""

if old_modal4_end in content:
    content = content.replace(old_modal4_end, new_modal4_and_receipt, 1)
    print("6. Added Receipt Modal.")
else:
    print("ERROR: old_modal4_end not found.")

# 7. Update styles for header and receipt modal
old_global_header_style = """  globalHeader: {
    height: 64,
    backgroundColor: '#EFF6FF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(219, 234, 254, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },"""

new_global_header_style = """  globalHeader: {
    height: 60,
    backgroundColor: '#EFF6FF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(219, 234, 254, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    width: '100%',
  },
  headerLeft: {
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 6,
  },"""

if old_global_header_style in content:
    content = content.replace(old_global_header_style, new_global_header_style, 1)
    print("7a. Updated globalHeader & headerLeft styles.")
else:
    print("ERROR: old_global_header_style not found.")

old_header_controls_style = """  headerGreetingSub: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#2163EB',
    letterSpacing: 0.5,
    marginTop: 1,
    textTransform: 'uppercase',
  },
  headerControlCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  headerLangPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  headerLangPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1E293B',
  },"""

new_header_controls_style = """  headerGreetingSub: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#2163EB',
    letterSpacing: 0.3,
    marginTop: 1,
    textTransform: 'uppercase',
  },
  headerControlCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    position: 'relative',
  },
  headerLangPill: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  headerLangPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1E293B',
  },"""

if old_header_controls_style in content:
    content = content.replace(old_header_controls_style, new_header_controls_style, 1)
    print("7b. Updated header controls styles.")
else:
    print("ERROR: old_header_controls_style not found.")

old_avatar_style = """  headerAvatarCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#2163EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatarInitials: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },"""

new_avatar_style = """  headerAvatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2163EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2163EB',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
  },
  headerAvatarInitials: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },"""

if old_avatar_style in content:
    content = content.replace(old_avatar_style, new_avatar_style, 1)
    print("7c. Updated avatar styles.")
else:
    print("ERROR: old_avatar_style not found.")

# Append Receipt Modal styles at end of StyleSheet
receipt_modal_styles = """
  /* Receipt Modal Styles */
  receiptSummaryBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
    marginBottom: 14,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  receiptValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
  },
  receiptValueBold: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  receiptStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  receiptStatusGreen: {
    backgroundColor: '#DCFCE7',
  },
  receiptStatusRed: {
    backgroundColor: '#FEE2E2',
  },
  receiptStatusText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  receiptStatusTextGreen: {
    color: '#16A34A',
  },
  receiptStatusTextRed: {
    color: '#DC2626',
  },
  receiptNotesBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#2163EB',
    marginBottom: 14,
  },
  receiptNotesHeading: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2163EB',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  receiptNotesText: {
    fontSize: 12,
    color: '#1E293B',
    lineHeight: 17,
    fontStyle: 'italic',
  },
  receiptCostTable: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  receiptCostTableHeading: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#172B4D',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  receiptCostRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  receiptCostItem: {
    fontSize: 12,
    color: '#64748B',
  },
  receiptCostPrice: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#172B4D',
  },
  receiptDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 8,
  },
  receiptCostRowTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptCostTotalLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  receiptCostTotalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#16A36A',
  },
  receiptSealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    marginBottom: 14,
  },
  receiptSealText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
    flex: 1,
  },
});"""

content = content.replace("\n});", receipt_modal_styles, 1)

with open(r'src/components/wll/StaffPortal.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("StaffPortal.tsx successfully updated!")

