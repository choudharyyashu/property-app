import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { OwnerPortalContent } from '../OwnerPortal';
import { StaffPortalContent } from '../StaffPortal';
import { TenantPortalContent } from '../TenantPortal';
import { TenantDashboardView } from '../TenantDashboard';

export { TenantDashboardView };

// ============================================================================
// DASHBOARD TYPES & DEFINITIONS (5 CORE APPLICATION DASHBOARDS)
// ============================================================================

export type DashboardCategory = 'role_based';

export type DashboardId =
  | 'super_admin'
  | 'property_manager'
  | 'owner'
  | 'tenant'
  | 'staff'
  | 'collection';

export interface DashboardMeta {
  id: DashboardId;
  category: DashboardCategory;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  badge: string;
  roleOrDept: string;
}

export const ALL_DASHBOARDS: DashboardMeta[] = [
  {
    id: 'collection',
    category: 'role_based',
    title: 'Collection Portal',
    subtitle: 'Overdue rent track, recovery analytics & notices',
    icon: 'wallet',
    color: '#DC2626',
    badge: 'Finance / Recovery',
    roleOrDept: 'Collection Portal',
  },
  {
    id: 'tenant',
    category: 'role_based',
    title: 'Tenant Smart Living',
    subtitle: 'Rent Countdown, Quick Pay, 3-Stage Repair & Passes',
    icon: 'person',
    color: '#06B6D4',
    badge: 'Resident',
    roleOrDept: 'Tenant',
  },
  {
    id: 'property_manager',
    category: 'role_based',
    title: 'Property Manager',
    subtitle: 'General Operations, Occupancy, Units & Cashflow',
    icon: 'business',
    color: '#3B82F6',
    badge: 'Operations',
    roleOrDept: 'PM',
  },
  {
    id: 'staff',
    category: 'role_based',
    title: 'Maintenance Staff Portal',
    subtitle: 'Assigned Work Orders, Start Job & Cost Log',
    icon: 'construct',
    color: '#F59E0B',
    badge: 'Field Tech',
    roleOrDept: 'Maintenance Staff',
  },
  {
    id: 'owner',
    category: 'role_based',
    title: 'Property Owner Portal',
    subtitle: 'Investor Health, Payouts, Net Profit & Statements',
    icon: 'home',
    color: '#10B981',
    badge: 'Investor',
    roleOrDept: 'Landlord / Owner',
  },
  {
    id: 'super_admin',
    category: 'role_based',
    title: 'Super Admin Portal',
    subtitle: 'SaaS Platform Owner, MRR/ARR, Multi-Tenant Orgs',
    icon: 'shield-checkmark',
    color: '#8B5CF6',
    badge: 'SaaS Platform',
    roleOrDept: 'Super Admin',
  },
];

// ============================================================================
// MAIN CONTAINER COMPONENT FOR ALL 5 DASHBOARDS
// ============================================================================

interface AllDashboardsProps {
  activeDashboard: DashboardId;
  onSelectDashboard: (id: DashboardId) => void;
  hideSwitcher?: boolean;
}

export function DashboardsHub({
  activeDashboard,
  onSelectDashboard,
  hideSwitcher = false,
}: AllDashboardsProps) {
  const [modalVisible, setModalVisible] = useState(false);

  const currentMeta =
    ALL_DASHBOARDS.find((d) => d.id === activeDashboard) || ALL_DASHBOARDS[0];

  return (
    <View style={styles.container}>
      {/* Premium Dashboard Switcher Floating Bar */}
      {!hideSwitcher && (
        <View style={styles.switcherBar}>
          <View style={styles.switcherLeft}>
            <View
              style={[
                styles.roleDot,
                { backgroundColor: currentMeta.color },
              ]}
            />
            <View>
              <View style={styles.titleRow}>
                <Text style={styles.currentTitle}>{currentMeta.title}</Text>
                <View
                  style={[
                    styles.categoryPill,
                    {
                      backgroundColor: 'rgba(37, 99, 235, 0.08)',
                      borderColor: '#93C5FD',
                    },
                  ]}
                >
                  <Text style={[styles.categoryPillText, { color: '#2563EB' }]}>
                    Role Portal
                  </Text>
                </View>
              </View>
              <Text style={styles.currentSub}>{currentMeta.subtitle}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.changeDashboardBtn}
            activeOpacity={0.8}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="grid" size={14} color="#2563EB" />
            <Text style={styles.changeBtnText}>Switch (5)</Text>
            <Ionicons name="chevron-down" size={14} color="#94A3B8" />
          </TouchableOpacity>
        </View>
      )}

      {/* Render the Active Dashboard View */}
      {renderDashboardView(activeDashboard)}

      {/* Modal: 5 Dashboards Selector */}
      {!hideSwitcher && (
        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Choose Dashboard</Text>
                  <Text style={styles.modalSubtitle}>
                    5 Core Portals: Tenant, Manager, Staff, Owner, Super Admin
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={styles.modalCloseBtn}
                >
                  <Ionicons name="close" size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.modalList}
                showsVerticalScrollIndicator={false}
              >
                {ALL_DASHBOARDS.map((item) => {
                  const isSelected = item.id === activeDashboard;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.dashboardCardItem,
                        isSelected && styles.dashboardCardItemSelected,
                      ]}
                      activeOpacity={0.75}
                      onPress={() => {
                        onSelectDashboard(item.id);
                        setModalVisible(false);
                      }}
                    >
                      <View
                        style={[
                          styles.dashIconBox,
                          { backgroundColor: `${item.color}15` },
                        ]}
                      >
                        <Ionicons
                          name={item.icon}
                          size={22}
                          color={item.color}
                        />
                      </View>

                      <View style={styles.dashCardContent}>
                        <View style={styles.dashCardHeader}>
                          <Text style={styles.dashCardTitle}>{item.title}</Text>
                          <View
                            style={[
                              styles.roleBadge,
                              { backgroundColor: `${item.color}15` },
                            ]}
                          >
                            <Text
                              style={[
                                styles.roleBadgeText,
                                { color: item.color },
                              ]}
                            >
                              {item.badge}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.dashCardSub}>{item.subtitle}</Text>
                      </View>

                      {isSelected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color="#2563EB"
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

// ============================================================================
// VIEW SWITCHER FOR THE 5 INDIVIDUAL DASHBOARDS
// ============================================================================

export function renderDashboardView(id: DashboardId) {
  switch (id) {
    case 'tenant':
      return <TenantPortalContent initialMenu="dashboard" />;
    case 'owner':
      return <OwnerPortalContent initialMenu="dashboard" />;
    case 'staff':
      return <StaffPortalContent initialMenu="dashboard" />;
    case 'property_manager':
    case 'super_admin':
    default:
      return null;
  }
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  switcherBar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8EBF2',
    padding: 14,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  switcherLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  roleDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currentTitle: {
    color: '#172033',
    fontSize: 15,
    fontWeight: '800',
  },
  currentSub: {
    color: '#667085',
    fontSize: 11,
    marginTop: 2,
  },
  categoryPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
  },
  categoryPillText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  changeDashboardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  changeBtnText: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '700',
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    padding: 20,
    borderWidth: 1,
    borderColor: '#E8EBF2',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    color: '#172033',
    fontSize: 18,
    fontWeight: '800',
  },
  modalSubtitle: {
    color: '#667085',
    fontSize: 12,
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: '#F3F5F9',
  },
  modalList: {
    marginBottom: 20,
  },
  dashboardCardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E8EBF2',
  },
  dashboardCardItemSelected: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  dashIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  dashCardContent: {
    flex: 1,
  },
  dashCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginRight: 6,
  },
  dashCardTitle: {
    color: '#172033',
    fontSize: 14,
    fontWeight: '700',
  },
  dashCardSub: {
    color: '#667085',
    fontSize: 11,
    marginTop: 2,
  },
  roleBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
});
