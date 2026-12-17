import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { drawerStore } from '@/store/drawerStore';
import { apiFetch } from '@/config/api';
import { useActiveUserBadge } from '@/hooks/useActiveUserBadge';
import { AuthRouteGate } from '@/components/wll/AuthRouteGate';
import { ROUTE_ALLOWED_ROLES } from '@/utils/accessControl';

export interface NotificationAlertItem {
  id: string;
  title: string;
  moduleTag: string;
  moduleFilterValue: string;
  description: string;
  time: string;
  read: boolean;
  iconName: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  route?: string;
}

const INITIAL_NOTIFICATIONS_FEED: NotificationAlertItem[] = [];

const MODULE_DROPDOWN_OPTIONS = [
  'All Modules',
  'Properties',
  'Leasing',
  'Tenants',
  'Owners',
  'Rent & Payments',
  'Accounting',
  'Maintenance',
  'Reports',
  'Communication',
];

export function NotificationsModuleContent() {
  const [alertsList, setAlertsList] = useState<NotificationAlertItem[]>(
    INITIAL_NOTIFICATIONS_FEED
  );

  const loadNotificationsFromApi = async () => {
    try {
      const res = await apiFetch('/api/v1/notifications');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.items) && data.items.length > 0) {
          setAlertsList(
            data.items.map((n: any) => ({
              id: n.id,
              title: n.title,
              moduleTag: String(n.type || 'SYSTEM').toUpperCase(),
              moduleFilterValue: n.type || 'Properties',
              description: n.message,
              time: String(n.createdAt || '').slice(11, 16) || 'Now',
              read: Boolean(n.read),
              iconName: 'notifications-outline',
              iconColor: '#1765F5',
              route: n.actionRoute || undefined,
            })),
          );
        }
      }
    } catch {
      // Keep local fallback when offline/unauthenticated
    }
  };

  useEffect(() => {
    loadNotificationsFromApi();
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Unread' | 'Read'>(
    'All'
  );
  const [moduleFilter, setModuleFilter] = useState<string>('All Modules');
  const [moduleDropdownOpen, setModuleDropdownOpen] = useState(false);

  const totalCount = alertsList.length;
  const unreadCount = alertsList.filter((a) => !a.read).length;
  const readCount = alertsList.filter((a) => a.read).length;

  const filteredAlerts = alertsList.filter((item) => {
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Unread' && !item.read) ||
      (statusFilter === 'Read' && item.read);

    const matchesModule =
      moduleFilter === 'All Modules' ||
      item.moduleFilterValue.toLowerCase() === moduleFilter.toLowerCase();

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.moduleTag.toLowerCase().includes(q);

    return matchesStatus && matchesModule && matchesSearch;
  });

  const handleRefresh = async () => {
    await loadNotificationsFromApi();
    Alert.alert(
      'Notifications Refreshed',
      'System alerts and role-based activity feeds are up to date.'
    );
  };

  const handleMarkAllRead = async () => {
    setAlertsList((prev) => prev.map((a) => ({ ...a, read: true })));
    try {
      await apiFetch('/api/v1/notifications/read-all', { method: 'PATCH' });
    } catch {
      // Ignore if offline
    }
    Alert.alert('Marked All Read', 'All notifications have been marked as read.');
  };

  const handleClearAll = () => {
    setAlertsList([]);
    Alert.alert('Cleared All', 'All notifications have been cleared.');
  };

  const handleToggleItemRead = async (id: string) => {
    const target = alertsList.find((a) => a.id === id);
    const nextRead = target ? !target.read : true;
    setAlertsList((prev) =>
      prev.map((a) => (a.id === id ? { ...a, read: nextRead } : a))
    );
    if (nextRead) {
      try {
        await apiFetch(`/api/v1/notifications/${id}/read`, { method: 'PATCH' });
      } catch {
        // Keep optimistic UI state if backend is temporarily unreachable
      }
    }
  };

  const handleDeleteItem = (id: string) => {
    setAlertsList((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <View>
      {/* ================================================================
          1. HEADER ROW: Notifications Center + [Refresh] [Mark All Read] [Clear All]
          ================================================================ */}
      <View style={styles.headerBlock}>
        <View style={styles.headerTitleCol}>
          <Text style={styles.pageMainTitle}>Notifications Center</Text>
          <Text style={styles.pageSubtitle}>
            Manage system alerts, unread notifications, and role-based activity
            feeds.
          </Text>
        </View>

        <View style={styles.headerActionsRow}>
          <TouchableOpacity
            style={styles.refreshBtn}
            activeOpacity={0.85}
            onPress={handleRefresh}
          >
            <Ionicons name="refresh-outline" size={14} color="#182230" />
            <Text style={styles.refreshBtnText}>Refresh</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.markAllReadBtn, unreadCount === 0 && { opacity: 0.4 }]}
            activeOpacity={0.85}
            disabled={unreadCount === 0}
            onPress={handleMarkAllRead}
          >
            <Ionicons name="checkmark-outline" size={14} color="#3B82F6" />
            <Text style={styles.markAllReadBtnText}>Mark All Read</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.clearAllBtn}
            activeOpacity={0.85}
            onPress={handleClearAll}
          >
            <Ionicons name="trash-outline" size={14} color="#EF4444" />
            <Text style={styles.clearAllBtnText}>Clear All</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.headerShortDivider} />

      {/* ================================================================
          2. THREE KPI SUMMARY CARDS (TOTAL ALERTS, UNREAD ALERTS, READ ALERTS)
          ================================================================ */}
      <View style={styles.kpiRowContainer}>
        {/* Card 1: TOTAL ALERTS */}
        <TouchableOpacity
          style={styles.kpiCard}
          activeOpacity={0.85}
          onPress={() => setStatusFilter('All')}
        >
          <View style={styles.kpiTopRow}>
            <Text style={styles.kpiTotalLabel}>TOTAL ALERTS</Text>
            <Ionicons name="notifications-outline" size={15} color="#94A3B8" />
          </View>
          <Text style={styles.kpiWhiteNumber}>{totalCount}</Text>
          <Text style={styles.kpiItalicSub}>
            Visible notifications for your role
          </Text>
        </TouchableOpacity>

        {/* Card 2: UNREAD ALERTS */}
        <TouchableOpacity
          style={styles.kpiCard}
          activeOpacity={0.85}
          onPress={() => setStatusFilter('Unread')}
        >
          <View style={styles.kpiTopRow}>
            <Text style={styles.kpiUnreadLabel}>UNREAD ALERTS</Text>
          </View>
          <Text style={styles.kpiRedNumber}>{unreadCount}</Text>
          <Text style={styles.kpiItalicSub}>
            Requires your review or action
          </Text>
        </TouchableOpacity>

        {/* Card 3: READ ALERTS */}
        <TouchableOpacity
          style={styles.kpiCard}
          activeOpacity={0.85}
          onPress={() => setStatusFilter('Read')}
        >
          <View style={styles.kpiTopRow}>
            <Text style={styles.kpiReadLabel}>READ ALERTS</Text>
            <Ionicons
              name="checkmark-circle-outline"
              size={15}
              color="#10B981"
            />
          </View>
          <Text style={styles.kpiWhiteNumber}>{readCount}</Text>
          <Text style={styles.kpiItalicSub}>Archived notifications</Text>
        </TouchableOpacity>
      </View>

      {/* ================================================================
          3. SEARCH BAR, ALL/UNREAD/READ TABS & ALL MODULES DROPDOWN
          ================================================================ */}
      <View style={styles.filterBarCard}>
        {/* Search Input */}
        <View style={styles.searchInputBox}>
          <Ionicons name="search-outline" size={15} color="#64748B" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search notifications by keyword..."
            placeholderTextColor="#64748B"
            style={styles.searchInputText}
          />
        </View>

        {/* Controls Row: [All (1) | Unread (0) | Read (1)] + [All Modules ▾] */}
        <View style={styles.controlsBottomRow}>
          <View style={styles.statusTabsGroup}>
            {(['All', 'Unread', 'Read'] as const).map((tab) => {
              const active = statusFilter === tab;
              const count =
                tab === 'All'
                  ? totalCount
                  : tab === 'Unread'
                  ? unreadCount
                  : readCount;
              return (
                <TouchableOpacity
                  key={tab}
                  style={[
                    styles.statusTabPill,
                    active && styles.statusTabPillActive,
                  ]}
                  activeOpacity={0.85}
                  onPress={() => setStatusFilter(tab)}
                >
                  <Text
                    style={[
                      styles.statusTabText,
                      active && styles.statusTabTextActive,
                    ]}
                  >
                    {tab}
                  </Text>
                  <Text
                    style={[
                      styles.statusTabCountText,
                      active && styles.statusTabTextActive,
                    ]}
                  >
                    ({count})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[
              styles.moduleSelectBox,
              moduleDropdownOpen && styles.moduleSelectBoxFocused,
            ]}
            activeOpacity={0.85}
            onPress={() => setModuleDropdownOpen((prev) => !prev)}
          >
            <Text style={styles.moduleSelectText} numberOfLines={1}>
              {moduleFilter}
            </Text>
            <Ionicons
              name={moduleDropdownOpen ? 'chevron-up' : 'chevron-down'}
              size={14}
              color="#94A3B8"
            />
          </TouchableOpacity>
        </View>

        {/* All Modules Dropdown Menu (Exact 10 options from Image 1) */}
        {moduleDropdownOpen && (
          <View style={styles.moduleDropdownMenu}>
            {MODULE_DROPDOWN_OPTIONS.map((opt) => {
              const selected = moduleFilter === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.moduleDropdownRow,
                    selected && styles.moduleDropdownRowSelected,
                  ]}
                  onPress={() => {
                    setModuleFilter(opt);
                    setModuleDropdownOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.moduleDropdownText,
                      selected && styles.moduleDropdownTextSelected,
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      {/* ================================================================
          4. NOTIFICATIONS FEED LIST (EXACT MATCH TO IMAGES 1 & 2)
          ================================================================ */}
      <View style={styles.feedListStack}>
        {filteredAlerts.length === 0 ? (
          <View style={styles.emptyFeedCard}>
            <Ionicons
              name="notifications-off-outline"
              size={24}
              color="#64748B"
            />
            <Text style={styles.emptyFeedText}>
              No notifications match your current filter.
            </Text>
          </View>
        ) : (
          filteredAlerts.map((item) => (
            <View
              key={item.id}
              style={[
                styles.notificationItemCard,
                !item.read && styles.notificationItemCardUnread,
              ]}
            >
              {/* Left Icon Box */}
              <View style={styles.notifLeftIconBox}>
                <Ionicons
                  name={item.iconName}
                  size={17}
                  color={item.iconColor}
                />
              </View>

              {/* Center Details */}
              <View style={styles.notifCenterContent}>
                <View style={styles.notifTitleBadgeRow}>
                  <Text style={styles.notifTitleBold}>{item.title}</Text>
                  <View style={styles.notifModulePill}>
                    <Text style={styles.notifModulePillText}>
                      {item.moduleTag}
                    </Text>
                  </View>
                </View>

                <Text style={styles.notifDescText}>{item.description}</Text>

                <View style={styles.notifMetaBottomRow}>
                  <View style={styles.notifTimeWrap}>
                    <Ionicons name="time-outline" size={12} color="#64748B" />
                    <Text style={styles.notifTimeText}>{item.time}</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.viewDetailsLinkWrap}
                    activeOpacity={0.8}
                    onPress={() => {
                      if (item.route) {
                        router.push(item.route as any);
                      } else {
                        Alert.alert(item.title, item.description);
                      }
                    }}
                  >
                    <Text style={styles.viewDetailsLinkText}>View details</Text>
                    <Ionicons name="open-outline" size={11} color="#3B82F6" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Right Action Icons: ✓ (Mark Read) & 🗑️ (Delete) — Matches Image 2 */}
              <View style={styles.notifRightActions}>
                <TouchableOpacity
                  onPress={() => handleToggleItemRead(item.id)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons
                    name="checkmark-outline"
                    size={16}
                    color={item.read ? '#64748B' : '#10B981'}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleDeleteItem(item.id)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="trash-outline" size={15} color="#64748B" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

function NotificationsScreenContent() {
  const { displayName, roleLabel } = useActiveUserBadge();
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      {/* Top Soft White Light Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.backToMenuBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={16} color="#182230" />
          <Text style={styles.backToMenuText}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.brandTitle}>WhatsLandlord</Text>

        <TouchableOpacity
          style={styles.userBadge}
          onPress={() => router.push('/profile' as any)}
          activeOpacity={0.85}
        >
          <View style={styles.userIconCircle}>
            <Ionicons name="person-outline" size={14} color="#3978E5" />
          </View>
          <View>
            <Text style={styles.userName}>{displayName}</Text>
            <Text style={styles.userRole}>{roleLabel}</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <NotificationsModuleContent />
      </ScrollView>
    </SafeAreaView>
  );
}

export default function NotificationsScreen() {
  return (
    <AuthRouteGate allowedRoles={ROUTE_ALLOWED_ROLES['/notifications']}>
      <NotificationsScreenContent />
    </AuthRouteGate>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F8FC',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E6EAF0',
  },
  brandTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#182230',
    letterSpacing: -0.4,
  },
  backToMenuBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  backToMenuText: {
    color: '#182230',
    fontSize: 12,
    fontWeight: '700',
  },
  userBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  userIconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#3978E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#182230',
  },
  userRole: {
    fontSize: 8.5,
    color: '#64748B',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  headerBlock: {
    gap: 12,
  },
  headerTitleCol: {
    paddingRight: 4,
  },
  pageMainTitle: {
    color: '#182230',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  pageSubtitle: {
    color: '#64748B',
    fontSize: 12.5,
    marginTop: 4,
    lineHeight: 18,
  },
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6EAF0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  refreshBtnText: {
    color: '#182230',
    fontSize: 11.5,
    fontWeight: '700',
  },
  markAllReadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  markAllReadBtnText: {
    color: '#1765F5',
    fontSize: 11.5,
    fontWeight: '700',
  },
  clearAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  clearAllBtnText: {
    color: '#EF4444',
    fontSize: 11.5,
    fontWeight: '700',
  },
  headerShortDivider: {
    height: 1,
    backgroundColor: '#E6EAF0',
    marginVertical: 14,
  },
  kpiRowContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  kpiCard: {
    flex: 1,
    minWidth: 100,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6EAF0',
    padding: 13,
    shadowColor: '#101828',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  kpiTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  kpiTotalLabel: {
    color: '#64748B',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  kpiUnreadLabel: {
    color: '#EF4444',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  kpiReadLabel: {
    color: '#10B981',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  kpiWhiteNumber: {
    color: '#182230',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  kpiRedNumber: {
    color: '#EF4444',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  kpiItalicSub: {
    color: '#64748B',
    fontSize: 10,
    fontStyle: 'italic',
  },
  filterBarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6EAF0',
    padding: 12,
    marginBottom: 14,
    gap: 10,
    shadowColor: '#101828',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  searchInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E6EAF0',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  searchInputText: {
    color: '#182230',
    fontSize: 12.5,
    flex: 1,
    paddingVertical: 0,
  },
  controlsBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  statusTabsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    padding: 3,
    gap: 4,
  },
  statusTabPill: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  statusTabPillActive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  statusTabText: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '700',
  },
  statusTabCountText: {
    color: '#94A3B8',
    fontSize: 9.5,
    fontWeight: '700',
  },
  statusTabTextActive: {
    color: '#182230',
    fontWeight: '800',
  },
  moduleSelectBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E6EAF0',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  moduleSelectBoxFocused: {
    borderColor: '#3978E5',
  },
  moduleSelectText: {
    color: '#182230',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
    marginRight: 6,
  },
  moduleDropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6EAF0',
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  moduleDropdownRow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  moduleDropdownRowSelected: {
    backgroundColor: '#3978E5',
  },
  moduleDropdownText: {
    color: '#182230',
    fontSize: 12,
    fontWeight: '600',
  },
  moduleDropdownTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  feedListStack: {
    gap: 10,
  },
  emptyFeedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6EAF0',
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyFeedText: {
    color: '#64748B',
    fontSize: 12.5,
    fontWeight: '500',
  },
  notificationItemCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6EAF0',
    padding: 15,
    gap: 12,
    shadowColor: '#101828',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  notificationItemCardUnread: {
    borderColor: '#BFDBFE',
    backgroundColor: '#FAFBFD',
  },
  notifLeftIconBox: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifCenterContent: {
    flex: 1,
  },
  notifTitleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  notifTitleBold: {
    color: '#182230',
    fontSize: 13.5,
    fontWeight: '800',
  },
  notifModulePill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  notifModulePillText: {
    color: '#1765F5',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  notifDescText: {
    color: '#64748B',
    fontSize: 12,
    marginBottom: 8,
    lineHeight: 17,
  },
  notifMetaBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notifTimeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  notifTimeText: {
    color: '#94A3B8',
    fontSize: 11,
  },
  viewDetailsLinkWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewDetailsLinkText: {
    color: '#3978E5',
    fontSize: 11,
    fontWeight: '700',
  },
  notifRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 2,
  },
});
