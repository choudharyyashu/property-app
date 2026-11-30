import sys

file_path = 'src/components/wll/TenantPortal.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update interface TenantNotification to include 'lease'
old_iface = "  type: 'rent' | 'package' | 'maintenance' | 'community';"
new_iface = "  type: 'rent' | 'package' | 'maintenance' | 'community' | 'lease';"
if old_iface in content:
    content = content.replace(old_iface, new_iface, 1)
    print("Interface updated successfully!")
else:
    print("WARNING: old_iface not found!")

# 2. Add notif-6 to INITIAL_NOTIFICATIONS
old_notif5 = """  {
    id: 'notif-5',
    title: 'Rooftop Pool & Lounge Extended Hours',
    body: 'The outdoor rooftop pool and fitness center are now open until 10:00 PM on weekends for all residents.',
    time: '2026-10-20 11:00 AM',
    read: true,
    type: 'community',
    statusBadge: 'Info',
    targetUnit: '202',
    targetResident: 'Divyansh Pal',
  },
];"""

new_notif6 = """  {
    id: 'notif-5',
    title: 'Rooftop Pool & Lounge Extended Hours',
    body: 'The outdoor rooftop pool and fitness center are now open until 10:00 PM on weekends for all residents.',
    time: '2026-10-20 11:00 AM',
    read: true,
    type: 'community',
    statusBadge: 'Info',
    targetUnit: '202',
    targetResident: 'Divyansh Pal',
  },
  {
    id: 'notif-6',
    title: 'Lease Renewal Option Available',
    body: 'Your 12-month lock-in renewal rate for Unit 202 is ready. Review your contract addendum under Lease.',
    time: '2026-10-25 04:00 PM',
    read: false,
    type: 'lease',
    statusBadge: 'Info',
    targetUnit: '202',
    targetResident: 'Divyansh Pal',
  },
];"""

if old_notif5 in content:
    content = content.replace(old_notif5, new_notif6, 1)
    print("INITIAL_NOTIFICATIONS updated successfully!")
else:
    print("WARNING: old_notif5 not found!")

# 3. Dynamic bell badge in subheader
old_badge = """            {/* Notification Bell with Red Badge 2 */}
            <TouchableOpacity
              style={styles.heroIconButton}
              onPress={() => setShowNotifModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={19} color="#142544" />
              <View style={styles.heroNotifBadge}>
                <Text style={styles.heroNotifBadgeText}>2</Text>
              </View>
            </TouchableOpacity>"""

new_badge = """            {/* Notification Bell with Dynamic Unread Badge */}
            <TouchableOpacity
              style={styles.heroIconButton}
              onPress={() => setShowNotifModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={19} color="#142544" />
              {unreadNotifsCount > 0 && (
                <View style={styles.heroNotifBadge}>
                  <Text style={styles.heroNotifBadgeText}>{unreadNotifsCount}</Text>
                </View>
              )}
            </TouchableOpacity>"""

if old_badge in content:
    content = content.replace(old_badge, new_badge, 1)
    print("Subheader bell badge updated successfully!")
else:
    print("WARNING: old_badge not found!")

# 4. Add polling effect & update handleNotificationTap
handlers_start_marker = "  const isNoticeForTenant = (n: TenantNotification) => {"
handlers_end_marker = "  // Profile 3-Mode & Permits Handlers"

h_start = content.find(handlers_start_marker)
h_end = content.find(handlers_end_marker)

if h_start != -1 and h_end != -1:
    new_notif_handlers = """  const isNoticeForTenant = (n: TenantNotification) => {
    const unitMatch = !n.targetUnit || n.targetUnit === '202';
    const residentMatch =
      !n.targetResident ||
      n.targetResident.toLowerCase().includes('divyansh') ||
      n.targetResident === tenantName;
    return unitMatch && residentMatch;
  };

  const handleNotificationTap = (n: TenantNotification) => {
    // Mark selected notification as read immediately
    setNotifications((prev) =>
      prev.map((item) => (item.id === n.id ? { ...item, read: true } : item))
    );
    setShowNotifModal(false);

    // Smart auto-redirect action to target module
    if (n.type === 'rent') {
      setActiveMenu('payments');
    } else if (n.type === 'maintenance') {
      setActiveMenu('maintenance');
    } else if (n.type === 'package') {
      setShowPackageModal(true);
    } else if (n.type === 'lease' || (n.title && n.title.toLowerCase().includes('lease'))) {
      setActiveMenu('lease');
    } else if (n.type === 'community') {
      setActiveMenu('documents');
    }
  };

  const handleMarkSingleNotificationRead = (id: string, e?: any) => {
    if (e && e.stopPropagation) e.stopPropagation();
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  };

  const handleMarkAllNotificationsRead = () => {
    // PATCH /portal/tenant/notifications/all/read
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    Alert.alert('All Marked as Read ✓', 'All residency notifications have been marked as seen.');
  };

  const handleClearAllReadNotifications = () => {
    const unreadOnly = notifications.filter((n) => !n.read);
    const readCount = notifications.length - unreadOnly.length;
    if (readCount === 0) {
      Alert.alert('No Read Alerts', 'There are no read notifications to clear.');
      return;
    }
    setNotifications(unreadOnly);
    Alert.alert('Notifications Cleared 🗑️', `${readCount} archived notification(s) have been cleared.`);
  };

  const handleClearAllNotifications = () => {
    if (notifications.length === 0) {
      Alert.alert('No Alerts', 'Notification inbox is already empty.');
      return;
    }
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to remove all alerts from your residency notification center?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            // DELETE /portal/tenant/notifications
            setNotifications([]);
            Alert.alert('Notifications Cleared 🗑️', 'All residency alerts have been cleared.');
          },
        },
      ]
    );
  };

  const handleDeleteNotification = (id: string, e?: any) => {
    if (e && e.stopPropagation) e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleRestoreSampleNotifications = () => {
    setNotifications(INITIAL_NOTIFICATIONS);
    Alert.alert('Alerts Restored 🔔', 'Sample residency alerts have been reloaded.');
  };

  """
    content = content[:h_start] + new_notif_handlers + content[h_end:]
    print("Notification handlers updated successfully!")
else:
    print("WARNING: handlers markers not found!")

# 5. Add Critical Notification Banner to Dashboard (Requirement 7)
dash_banner_target = "        {/* 1. VISUAL MINI CHARTS CONTAINER (SAAS STYLE) */}"
dash_banner_replacement = """        {/* Critical Rent & Payment Notice Gradient Banner (Requirement 7) */}
        {!rentNoticeDismissed && (
          <View style={styles.criticalNoticeBannerCard}>
            <View style={styles.criticalNoticeBannerTop}>
              <View style={styles.criticalNoticeIconBox}>
                <Ionicons name="alert-circle" size={22} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.criticalNoticeTitle}>Monthly Rent Notice • Unit 202</Text>
                <Text style={styles.criticalNoticeSub}>
                  Your rent of $1,850.00 is due on Nov 1, 2026. Complete payment now to avoid late fee charges.
                </Text>
              </View>
            </View>

            <View style={styles.criticalNoticeBannerActions}>
              <TouchableOpacity
                style={styles.criticalNoticePayBtn}
                activeOpacity={0.85}
                onPress={handleOpenPayRent}
              >
                <Ionicons name="card-outline" size={14} color="#1765F5" />
                <Text style={styles.criticalNoticePayBtnText}>Pay Rent Now</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.criticalNoticeAlertsBtn}
                activeOpacity={0.8}
                onPress={() => setActiveMenu('notifications')}
              >
                <Text style={styles.criticalNoticeAlertsBtnText}>All Alerts</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.criticalNoticeDismissBtn}
                activeOpacity={0.8}
                onPress={() => setRentNoticeDismissed(true)}
              >
                <Text style={styles.criticalNoticeDismissBtnText}>Dismiss</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* 1. VISUAL MINI CHARTS CONTAINER (SAAS STYLE) */}"""

if dash_banner_target in content:
    content = content.replace(dash_banner_target, dash_banner_replacement, 1)
    print("Dashboard critical banner added successfully!")
else:
    print("WARNING: dash_banner_target not found!")

# 6. Replace renderNotificationsPage() with Mobile App Cards UI
notif_page_start_marker = "  // ==========================================================================\n  // PAGE 7: NOTIFICATIONS CENTER"
notif_page_end_marker = "  // ==========================================================================\n  // PAGE 8: RESIDENT PROFILE"

np_start = content.find(notif_page_start_marker)
np_end = content.find(notif_page_end_marker)

if np_start != -1 and np_end != -1:
    new_notif_page = """  // ==========================================================================
  // PAGE 7: NOTIFICATIONS CENTER (100% MOBILE APP UI)
  // ==========================================================================
  function renderNotificationsPage() {
    const tenantNotifs = notifications.filter(isNoticeForTenant);
    const unreadCount = tenantNotifs.filter((n) => !n.read).length;

    return (
      <View style={{ gap: 14 }}>
        {/* Welcome Back Card */}
        <View style={styles.welcomeGlassCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles.welcomeHomeIconWrap}>
              <Ionicons name="notifications" size={20} color="#1765F5" />
            </View>
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={styles.welcomeSub}>Welcome Back,</Text>
              <Text style={styles.welcomeName}>Tenant</Text>
              <Text style={styles.welcomeNote} numberOfLines={1}>
                Stay updated with your residency alerts and broadcasts.
              </Text>
            </View>
          </View>
        </View>

        {/* Header Card: Title, Description, and Mark All as Read button */}
        <View style={styles.notifPageHeaderCard}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.notifMainHeading}>Tenant Notifications</Text>
            <Text style={styles.notifMainSubHeading}>
              Stay updated with your lease, payments, maintenance and announcements.
            </Text>
          </View>
          {unreadCount > 0 && (
            <TouchableOpacity
              style={styles.notifMarkAllReadPrimaryBtn}
              activeOpacity={0.85}
              onPress={handleMarkAllNotificationsRead}
            >
              <Ionicons name="checkmark-done" size={15} color="#FFFFFF" />
              <Text style={styles.notifMarkAllReadPrimaryBtnText}>Mark All as Read</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Recent Activity Bar: Label, Count, Unread Badge, and Clear All */}
        <View style={styles.notifRecentActivityRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={styles.notifRecentActivityTitle}>Recent Activity</Text>
            <View style={styles.notifCountPill}>
              <Text style={styles.notifCountPillText}>{tenantNotifs.length}</Text>
            </View>
            {unreadCount > 0 && (
              <View style={styles.notifUnreadAlertPill}>
                <Text style={styles.notifUnreadAlertPillText}>{unreadCount} unread</Text>
              </View>
            )}
          </View>

          {tenantNotifs.length > 0 && (
            <TouchableOpacity
              style={styles.notifClearAllActionBtn}
              activeOpacity={0.75}
              onPress={handleClearAllNotifications}
            >
              <Ionicons name="trash-outline" size={14} color="#EF4444" />
              <Text style={styles.notifClearAllActionBtnText}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Notifications Body: Empty State or Mobile Notification Cards */}
        {tenantNotifs.length === 0 ? (
          <View style={styles.notifEmptyStateCard}>
            <View style={styles.notifEmptyBellIconWrapper}>
              <Ionicons name="notifications-off-outline" size={44} color="#94A3B8" />
            </View>
            <Text style={styles.notifEmptyTitle}>No Alerts – You're all caught up!</Text>
            <Text style={styles.notifEmptySubtitle}>
              You have no pending residency alerts, bills, or broadcasts.
            </Text>
            <TouchableOpacity
              style={styles.notifRestoreAlertsBtn}
              activeOpacity={0.85}
              onPress={handleRestoreSampleNotifications}
            >
              <Ionicons name="refresh" size={14} color="#FFFFFF" />
              <Text style={styles.notifRestoreAlertsBtnText}>Reload Alerts</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {tenantNotifs.map((n) => {
              const isUrgent = n.statusBadge === 'Urgent';
              const isWarning = n.statusBadge === 'Warning';
              const isSuccess = n.statusBadge === 'Success';

              const badgeColors = isUrgent
                ? { bg: '#FEF2F2', border: '#FECACA', text: '#DC2626', iconBg: '#FEE2E2', iconColor: '#EF4444' }
                : isWarning
                ? { bg: '#FFFBEB', border: '#FDE68A', text: '#D97706', iconBg: '#FEF3C7', iconColor: '#F59E0B' }
                : isSuccess
                ? { bg: '#F0FDF4', border: '#BBF7D0', text: '#16A34A', iconBg: '#DCFCE7', iconColor: '#16A34A' }
                : { bg: '#EFF6FF', border: '#BFDBFE', text: '#1765F5', iconBg: '#DBEAFE', iconColor: '#1765F5' };

              const iconName: keyof typeof Ionicons.glyphMap =
                n.type === 'rent'
                  ? 'cash-outline'
                  : n.type === 'package'
                  ? 'cube-outline'
                  : n.type === 'maintenance'
                  ? 'construct-outline'
                  : n.type === 'lease'
                  ? 'document-text-outline'
                  : 'megaphone-outline';

              const actionText =
                n.type === 'rent'
                  ? 'View Rent / Submit Payment →'
                  : n.type === 'maintenance'
                  ? 'Track Maintenance Dispatch →'
                  : n.type === 'package'
                  ? 'Open Smart Locker PIN →'
                  : n.type === 'lease'
                  ? 'Review Lease Agreement →'
                  : 'View Document Circular →';

              return (
                <TouchableOpacity
                  key={n.id}
                  style={[
                    styles.notifMobileCard,
                    !n.read && styles.notifMobileCardUnread,
                  ]}
                  activeOpacity={0.88}
                  onPress={() => handleNotificationTap(n)}
                >
                  {/* Left blue accent indicator if unread */}
                  {!n.read && <View style={styles.notifUnreadAccentBar} />}

                  <View style={{ flex: 1, padding: 14 }}>
                    {/* Top Row: Icon + Badge + Date/Time + Mark Read / Dismiss */}
                    <View style={styles.notifCardTopRow}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                        <View style={[styles.notifIconBadgeCircle, { backgroundColor: badgeColors.iconBg }]}>
                          <Ionicons name={iconName} size={16} color={badgeColors.iconColor} />
                        </View>
                        <View style={[styles.notifTypeStatusBadge, { backgroundColor: badgeColors.bg, borderColor: badgeColors.border }]}>
                          <Text style={[styles.notifTypeStatusBadgeText, { color: badgeColors.text }]}>
                            {n.statusBadge}
                          </Text>
                        </View>
                        <Text style={styles.notifTimestampText}>{n.time}</Text>
                      </View>

                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        {!n.read && (
                          <TouchableOpacity
                            style={styles.notifSingleMarkReadBtn}
                            activeOpacity={0.7}
                            onPress={(e) => handleMarkSingleNotificationRead(n.id, e)}
                          >
                            <Text style={styles.notifSingleMarkReadBtnText}>Mark Read</Text>
                          </TouchableOpacity>
                        )}
                        {!n.read && <View style={styles.notifUnreadBlueDot} />}
                        <TouchableOpacity
                          style={styles.notifDismissCardBtn}
                          activeOpacity={0.7}
                          onPress={(e) => handleDeleteNotification(n.id, e)}
                        >
                          <Ionicons name="close" size={16} color="#94A3B8" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Middle: Title & Message */}
                    <View style={{ marginTop: 8 }}>
                      <Text style={[styles.notifCardTitle, !n.read && styles.notifCardTitleUnread]}>
                        {n.title}
                      </Text>
                      <Text style={styles.notifCardBody}>
                        {n.body}
                      </Text>
                    </View>

                    {/* Bottom: Smart Navigation Action Link */}
                    <View style={styles.notifCardBottomActionRow}>
                      <Text style={styles.notifCardActionLinkText}>{actionText}</Text>
                      <Ionicons name="chevron-forward" size={13} color="#1765F5" />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>
    );
  }

  """
    content = content[:np_start] + new_notif_page + content[np_end:]
    print("renderNotificationsPage() updated successfully!")
else:
    print("WARNING: renderNotificationsPage markers not found!")

# 7. Add Styles
styles_to_add = """  // Mobile Notifications Screen Styles
  notifPageHeaderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  notifMainHeading: {
    fontSize: 20,
    fontWeight: '800',
    color: '#142544',
  },
  notifMainSubHeading: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  notifMarkAllReadPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  notifMarkAllReadPrimaryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  notifRecentActivityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  notifRecentActivityTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#142544',
  },
  notifCountPill: {
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  notifCountPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  notifUnreadAlertPill: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  notifUnreadAlertPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1765F5',
  },
  notifClearAllActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  notifClearAllActionBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#EF4444',
  },
  notifMobileCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    overflow: 'hidden',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  notifMobileCardUnread: {
    backgroundColor: '#FCFDFF',
    borderColor: '#CBDCF8',
  },
  notifUnreadAccentBar: {
    width: 4,
    backgroundColor: '#1765F5',
  },
  notifCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notifIconBadgeCircle: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifTypeStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  notifTypeStatusBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  notifTimestampText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  notifSingleMarkReadBtn: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    backgroundColor: '#EFF6FF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  notifSingleMarkReadBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  notifUnreadBlueDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1765F5',
  },
  notifDismissCardBtn: {
    padding: 3,
  },
  notifCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#142544',
  },
  notifCardTitleUnread: {
    fontWeight: '800',
    color: '#0F172A',
  },
  notifCardBody: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    marginTop: 3,
  },
  notifCardBottomActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  notifCardActionLinkText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  notifRestoreAlertsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 12,
  },
  notifRestoreAlertsBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },

  // Critical Notification Gradient Banner on Dashboard (Requirement 7)
  criticalNoticeBannerCard: {
    backgroundColor: '#1E3A8A',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    gap: 12,
  },
  criticalNoticeBannerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  criticalNoticeIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  criticalNoticeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  criticalNoticeSub: {
    fontSize: 11.5,
    color: '#DBEAFE',
    marginTop: 2,
    lineHeight: 16,
  },
  criticalNoticeBannerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  criticalNoticePayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  criticalNoticePayBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1765F5',
  },
  criticalNoticeAlertsBtn: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  criticalNoticeAlertsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  criticalNoticeDismissBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginLeft: 'auto',
  },
  criticalNoticeDismissBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
"""

last_brace_idx = content.rfind('});')
if last_brace_idx != -1:
    content = content[:last_brace_idx] + styles_to_add + content[last_brace_idx:]
    print("Styles added successfully!")
else:
    print("WARNING: closing brace not found for StyleSheet!")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("TenantPortal.tsx updated with all Notifications requirements!")

