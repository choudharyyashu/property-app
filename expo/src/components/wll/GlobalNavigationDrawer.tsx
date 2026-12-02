import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { drawerStore, useGlobalDrawer, useActiveDrawerMenu } from '@/store/drawerStore';
import { roleStore, useAppRole } from '@/store/roleStore';
import { usePermissions, RbacModule } from '@/store/permissionsStore';

interface SubMenuItemConfig {
  id: string;
  label: string;
  action: () => void;
}

interface MenuItemConfig {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  hasChevron?: boolean;
  badge?: string;
  action?: () => void;
  subItems?: SubMenuItemConfig[];
}

export function GlobalNavigationDrawer() {
  const { width } = useWindowDimensions();
  const drawerWidth = Math.min(320, Math.max(280, width * 0.82));
  const [isOpen] = useGlobalDrawer();
  const [activeMenu, setActiveMenu] = useActiveDrawerMenu();
  const [role] = useAppRole();
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const [drawerUserName, setDrawerUserName] = useState('User');
  const { hasPermission } = usePermissions();

  useEffect(() => {
    if (!isOpen) return;
    AsyncStorage.getItem('@whatslandlord_user')
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed?.fullName) setDrawerUserName(parsed.fullName);
      })
      .catch(() => {});
  }, [isOpen]);

  const DRAWER_TO_RBAC_MODULE: Record<string, RbacModule> = {
    Overview: 'Dashboard',
    'AI Assistant': 'AI Assistant',
    Properties: 'Properties',
    Tenants: 'Tenants',
    Owners: 'Owners (Owner Payouts)',
    Leasing: 'Leasing',
    Maintenance: 'Maintenance',
    Accounting: 'Accounting (Vendor Bills & Ledgers)',
    'Rent & Payments': 'Rent & Payments (Tenant Payments)',
    Communications: 'Communication',
    Documents: 'Documents',
    Reports: 'Reports',
    Notifications: 'Notifications',
  };

  const ROLE_ALLOWED_MENUS: Record<string, string[]> = {
    owner: ['Overview', 'Properties', 'Owners', 'Documents', 'Reports'],
    tenant: ['Overview', 'Rent & Payments', 'Maintenance', 'Documents', 'Communications'],
    staff: ['Overview', 'Maintenance', 'Properties'],
    collection: ['Overview', 'Accounting', 'Rent & Payments', 'Tenants', 'Reports'],
  };

  const canViewDrawerItem = (id: string) => {
    if (id === 'Settings') {
      return true;
    }
    if (id === 'Owners') {
      return role === 'owner';
    }
    if (id === 'Accounting') {
      return role === 'collection';
    }
    const allowedForRole = ROLE_ALLOWED_MENUS[role];
    if (allowedForRole && !allowedForRole.includes(id)) {
      return false;
    }
    const mod = DRAWER_TO_RBAC_MODULE[id];
    if (!mod) return true;
    return hasPermission(role, mod, 'VIEW');
  };

  const toggleSubmenu = (id: string) => {
    setExpandedMenu((prev) => (prev === id ? null : id));
  };

  const handleNavigation = (id: string, action: () => void) => {
    setActiveMenu(id);
    drawerStore.close();
    action();
  };

  const handleLogOut = () => {
    drawerStore.close();

    const doLogout = () => {
      roleStore.setRole('property_manager');
      router.replace('/(auth)/login' as any);
    };

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm('Are you sure you want to log out of WhatsLandlord?')) {
        doLogout();
      }
      return;
    }

    Alert.alert('Log Out', 'Are you sure you want to log out of WhatsLandlord?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: doLogout,
      },
    ]);
  };

  const menuItems: MenuItemConfig[] = [
    {
      id: 'Overview',
      label: 'Overview',
      icon: 'home-outline',
      action: () => {
        router.replace('/(tabs)/dashboard' as any);
      },
    },
    /* {
      id: 'AI Assistant',
      label: 'AI Assistant',
      icon: 'sparkles-outline',
      badge: 'PRO',
      action: () => {
        router.push('/ai-assistant' as any);
      },
    }, */
    {
      id: 'Properties',
      label: 'Properties',
      icon: 'business-outline',
      hasChevron: true,
      action: () => {
        router.replace('/(tabs)/properties' as any);
      },
      subItems: [
        {
          id: 'Properties - All',
          label: 'All Properties',
          action: () => {
            router.replace({
              pathname: '/(tabs)/properties',
              params: { subMenu: 'Properties' },
            } as any);
          },
        },
        {
          id: 'Properties - Units',
          label: 'Units',
          action: () => {
            router.replace({
              pathname: '/(tabs)/properties',
              params: { subMenu: 'Units' },
            } as any);
          },
        },
        {
          id: 'Properties - Drafts',
          label: 'Drafts',
          action: () => {
            router.replace({
              pathname: '/(tabs)/properties',
              params: { subMenu: 'Drafts' },
            } as any);
          },
        },
      ],
    },
    {
      id: 'Tenants',
      label: 'Tenants',
      icon: 'people-outline',
      hasChevron: true,
      action: () => {
        router.replace('/(tabs)/tenants' as any);
      },
      subItems: [
        {
          id: 'Tenants - Directory',
          label: 'Tenant Directory',
          action: () => {
            router.replace({
              pathname: '/(tabs)/tenants',
              params: { subMenu: 'Tenant Directory' },
            } as any);
          },
        },
        {
          id: 'Tenants - Documents',
          label: 'Tenant Documents',
          action: () => {
            router.replace({
              pathname: '/(tabs)/tenants',
              params: { subMenu: 'Tenant Documents' },
            } as any);
          },
        },
        {
          id: 'Tenants - Resident Portal',
          label: 'Resident Portal View',
          action: () => {
            router.replace({
              pathname: '/(tabs)/tenants',
              params: { subMenu: 'Resident Portal' },
            } as any);
          },
        },
      ],
    },
    {
      id: 'Owners',
      label: role === 'owner' ? 'My Payouts' : 'Owners',
      icon: 'person-circle-outline',
      action: () => {
        if (role === 'owner') {
          roleStore.setOwnerMenu('financials');
          router.replace('/(tabs)/dashboard?role=owner' as any);
        } else {
          router.replace('/(tabs)/dashboard' as any);
        }
      },
    },
    {
      id: 'Leasing',
      label: 'Leasing',
      icon: 'document-text-outline',
      hasChevron: true,
      action: () => {
        router.push('/leasing' as any);
      },
      subItems: [
        {
          id: 'Leasing - Leases',
          label: 'All Leases',
          action: () => {
            router.push({
              pathname: '/leasing',
              params: { tab: 'Leases' },
            } as any);
          },
        },
        {
          id: 'Leasing - Applications',
          label: 'Lease Applications',
          action: () => {
            router.push({
              pathname: '/leasing',
              params: { tab: 'Applications' },
            } as any);
          },
        },
        {
          id: 'Leasing - Leads',
          label: 'Leads Pipeline',
          action: () => {
            router.push({
              pathname: '/leasing',
              params: { tab: 'Leads' },
            } as any);
          },
        },
        {
          id: 'Leasing - Screening',
          label: 'Tenant Screening',
          action: () => {
            router.push({
              pathname: '/leasing',
              params: { tab: 'Tenant Screening' },
            } as any);
          },
        },
      ],
    },
    {
      id: 'Maintenance',
      label: 'Maintenance',
      icon: 'hammer-outline',
      hasChevron: true,
      action: () => {
        router.push('/maintenance' as any);
      },
      subItems: [
        {
          id: 'Maintenance - Dashboard',
          label: 'Maintenance Overview',
          action: () => {
            drawerStore.setActiveMenu('Maintenance - Dashboard');
            try { router.setParams({ subMenu: 'Dashboard' }); } catch (e) {}
            router.push({
              pathname: '/maintenance',
              params: { subMenu: 'Dashboard' },
            } as any);
          },
        },
        {
          id: 'Maintenance - Requests',
          label: 'Service Requests',
          action: () => {
            drawerStore.setActiveMenu('Maintenance - Requests');
            try { router.setParams({ subMenu: 'Service Requests' }); } catch (e) {}
            router.push({
              pathname: '/maintenance',
              params: { subMenu: 'Service Requests' },
            } as any);
          },
        },
        {
          id: 'Maintenance - Work Orders',
          label: 'Work Orders',
          action: () => {
            drawerStore.setActiveMenu('Maintenance - Work Orders');
            try { router.setParams({ subMenu: 'Work Orders' }); } catch (e) {}
            router.push({
              pathname: '/maintenance',
              params: { subMenu: 'Work Orders' },
            } as any);
          },
        },
        {
          id: 'Maintenance - Staff',
          label: 'Staff & Techs',
          action: () => {
            drawerStore.setActiveMenu('Maintenance - Staff');
            try { router.setParams({ subMenu: 'Maintenance Staff' }); } catch (e) {}
            router.push({
              pathname: '/maintenance',
              params: { subMenu: 'Maintenance Staff' },
            } as any);
          },
        },
      ],
    },
    {
      id: 'Accounting',
      label: 'Accounting',
      icon: 'calculator-outline',
      hasChevron: true,
      action: () => {
        router.replace('/collection-dashboard' as any);
      },
      subItems: [
        {
          id: 'Accounting - Overview',
          label: 'Payments Overview',
          action: () => {
            roleStore.setCollectionMenu('dashboard');
            router.replace('/collection-dashboard' as any);
          },
        },
        {
          id: 'Accounting - Invoices',
          label: 'Overdue Invoices',
          action: () => {
            roleStore.setCollectionMenu('invoices');
            router.push('/invoices' as any);
          },
        },
        {
          id: 'Accounting - Payments',
          label: 'Payment Receipts',
          action: () => {
            roleStore.setCollectionMenu('payments');
            router.push('/payments' as any);
          },
        },
        {
          id: 'Accounting - Ledger',
          label: 'Rent Ledger',
          action: () => {
            roleStore.setCollectionMenu('ledger');
            router.push('/rent-ledger' as any);
          },
        },
      ],
    },
    {
      id: 'Rent & Payments',
      label: 'Rent & Payments',
      icon: 'card-outline',
      hasChevron: true,
      action: () => {
        router.replace('/(tabs)/rent' as any);
      },
      subItems: [
        {
          id: 'Rent - Dashboard',
          label: 'Rent Dashboard',
          action: () => {
            router.replace({
              pathname: '/(tabs)/rent',
              params: { subMenu: 'Dashboard' },
            } as any);
          },
        },
        {
          id: 'Rent - Payments',
          label: 'Payment History',
          action: () => {
            router.replace({
              pathname: '/(tabs)/rent',
              params: { subMenu: 'Payments' },
            } as any);
          },
        },
        {
          id: 'Rent - Invoices',
          label: 'Invoices & Billing',
          action: () => {
            router.replace({
              pathname: '/(tabs)/rent',
              params: { subMenu: 'Invoices' },
            } as any);
          },
        },
        {
          id: 'Rent - Ledger',
          label: 'Rent Ledger',
          action: () => {
            router.replace({
              pathname: '/(tabs)/rent',
              params: { subMenu: 'Rent Ledger' },
            } as any);
          },
        },
      ],
    },
    {
      id: 'Communications',
      label: 'Communications',
      icon: 'chatbubble-ellipses-outline',
      action: () => {
        router.push('/communications' as any);
      },
    },
    {
      id: 'Documents',
      label: 'Documents',
      icon: 'folder-outline',
      action: () => {
        router.push('/documents' as any);
      },
    },
    {
      id: 'Reports',
      label: 'Reports',
      icon: 'bar-chart-outline',
      action: () => {
        router.push('/reports' as any);
      },
    },
  ];

  const bottomMenuItems: MenuItemConfig[] = [
    {
      id: 'Settings',
      label: 'Settings',
      icon: 'settings-outline',
      action: () => {
        router.push('/settings' as any);
      },
    },
  ];

  // Auto-expand active category submenu when drawer opens
  React.useEffect(() => {
    if (isOpen) {
      const match = menuItems.find(
        (item) => item.id === activeMenu || item.subItems?.some((s) => s.id === activeMenu)
      );
      if (match && match.subItems && match.subItems.length > 0) {
        setExpandedMenu(match.id);
      }
    }
  }, [isOpen, activeMenu]);

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="none"
      onRequestClose={() => drawerStore.close()}
    >
      <View style={styles.backdrop}>
        {/* Click outside to close */}
        <TouchableOpacity
          style={styles.backdropDismiss}
          activeOpacity={1}
          onPress={() => drawerStore.close()}
        />

        {/* Drawer Left Panel (Exact match to uploaded screenshot media_1793772701477_27ffd029.jpg) */}
        <View style={[styles.drawerCard, { width: drawerWidth }]}>
          {/* Top User Profile Header */}
          <View style={styles.userHeaderRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitial}>{(drawerUserName[0] || 'U').toUpperCase()}</Text>
            </View>

            <View style={styles.userInfoCol}>
              <Text style={styles.userName} numberOfLines={1}>
                {drawerUserName}
              </Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>
                  {role === 'tenant'
                    ? 'Tenant'
                    : role === 'super_admin'
                    ? 'Super Admin'
                    : role === 'admin'
                    ? 'Admin'
                    : role === 'staff'
                    ? 'Maintenance Staff'
                    : role === 'collection'
                    ? 'Collection Manager'
                    : role === 'owner'
                    ? 'Property Owner'
                    : 'Property Manager'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => drawerStore.close()}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Ionicons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Scrollable Navigation Items */}
          <ScrollView
            style={styles.menuScroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.menuScrollContent}
          >
            {/* Main Features */}
            {menuItems.filter((item) => canViewDrawerItem(item.id)).map((item) => {
              const hasSubmenu = Boolean(item.subItems && item.subItems.length > 0);
              const isExpanded = expandedMenu === item.id;
              const isSelected = activeMenu === item.id || (hasSubmenu && item.subItems?.some((s) => s.id === activeMenu));

              return (
                <View key={item.id}>
                  <TouchableOpacity
                    style={[styles.menuItem, isSelected && !hasSubmenu && styles.menuItemActive]}
                    onPress={() => {
                      if (hasSubmenu) {
                        toggleSubmenu(item.id);
                      } else if (item.action) {
                        handleNavigation(item.id, item.action);
                      }
                    }}
                    activeOpacity={0.75}
                  >
                    <Ionicons
                      name={item.icon}
                      size={20}
                      color={isSelected ? '#0284C7' : '#334155'}
                      style={styles.itemIcon}
                    />

                    <Text
                      style={[
                        styles.itemLabel,
                        isSelected && styles.itemLabelActive,
                      ]}
                    >
                      {item.label}
                    </Text>

                    {item.badge && (
                      <View style={styles.proBadge}>
                        <Text style={styles.proBadgeText}>✨ {item.badge}</Text>
                      </View>
                    )}

                    {hasSubmenu && !item.badge && (
                      <Ionicons
                        name={isExpanded ? 'chevron-down' : 'chevron-forward'}
                        size={17}
                        color="#94A3B8"
                      />
                    )}
                  </TouchableOpacity>

                  {/* Inline Accordion Submenu */}
                  {hasSubmenu && isExpanded && (
                    <View style={styles.submenuContainer}>
                      {item.subItems!.map((sub) => {
                        const isSubSelected = activeMenu === sub.id;
                        return (
                          <TouchableOpacity
                            key={sub.id}
                            style={[
                              styles.submenuItem,
                              isSubSelected && styles.submenuItemActive,
                            ]}
                            onPress={() => handleNavigation(sub.id, sub.action)}
                            activeOpacity={0.75}
                          >
                            <View
                              style={[
                                styles.submenuDot,
                                isSubSelected && styles.submenuDotActive,
                              ]}
                            />
                            <Text
                              style={[
                                styles.submenuLabel,
                                isSubSelected && styles.submenuLabelActive,
                              ]}
                            >
                              {sub.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>
              );
            })}

            {/* Divider */}
            <View style={styles.divider} />

            {/* Bottom Utilities */}
            {bottomMenuItems.filter((item) => canViewDrawerItem(item.id)).map((item) => {
              const isSelected = activeMenu === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.menuItem, isSelected && styles.menuItemActive]}
                  onPress={() => {
                    if (item.action) {
                      handleNavigation(item.id, item.action);
                    }
                  }}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name={item.icon}
                    size={20}
                    color={isSelected ? '#0284C7' : '#334155'}
                    style={styles.itemIcon}
                  />

                  <Text
                    style={[
                      styles.itemLabel,
                      isSelected && styles.itemLabelActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Bottom Log Out Button (Exact match: rounded red outlined pill) */}
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogOut}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={18} color="#EF4444" />
            <Text style={styles.logoutBtnText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    flexDirection: 'row',
  },
  backdropDismiss: {
    flex: 1,
  },
  drawerCard: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    maxWidth: 320,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? 52 : 36,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    shadowColor: '#000000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 25,
    display: 'flex',
    flexDirection: 'column',
  },
  userHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingBottom: 16,
    gap: 12,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E60EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1E60EB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarInitial: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  userInfoCol: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  userName: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  roleBadge: {
    backgroundColor: '#E0F2FE',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 7,
    alignSelf: 'flex-start',
    marginTop: 3,
  },
  roleBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#0369A1',
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuScroll: {
    flex: 1,
  },
  menuScrollContent: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9.5,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  menuItemActive: {
    backgroundColor: '#E0F7FE',
  },
  itemIcon: {
    marginRight: 14,
    width: 22,
  },
  itemLabel: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#0F172A',
    flex: 1,
  },
  itemLabelActive: {
    color: '#0284C7',
    fontWeight: '800',
  },
  proBadge: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  proBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#B45309',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
    marginHorizontal: 8,
  },
  logoutBtn: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutBtnText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '800',
  },
  submenuContainer: {
    marginLeft: 24,
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: '#BAE6FD',
    marginTop: 2,
    marginBottom: 6,
    gap: 3,
  },
  submenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7.5,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  submenuItemActive: {
    backgroundColor: '#EFF6FF',
  },
  submenuDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#94A3B8',
    marginRight: 10,
  },
  submenuDotActive: {
    backgroundColor: '#0284C7',
  },
  submenuLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    flex: 1,
  },
  submenuLabelActive: {
    color: '#0284C7',
    fontWeight: '800',
  },
});
