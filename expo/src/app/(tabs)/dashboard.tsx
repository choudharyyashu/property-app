import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  DashboardsHub,
  DashboardId,
  ALL_DASHBOARDS,
  TenantDashboardView,
} from '@/components/wll/dashboards/AllDashboards';
import { useAppRole, useOwnerMenu, useStaffMenu, useTenantMenu, roleStore } from '@/store/roleStore';
import { drawerStore } from '@/store/drawerStore';
import { useCurrency } from '@/store/currencyStore';
import { OwnerPortalContent } from '@/components/wll/OwnerPortal';
import { StaffPortalContent } from '@/components/wll/StaffPortal';
import { TenantPortalContent } from '@/components/wll/TenantPortal';
import { CollectionPortalContent } from '@/components/wll/CollectionPortal';
import { useProperties, useUnits, pmStore } from '@/store/pmStore';

// ============================================================================
// PART 1 DATA: SUPER ADMIN (SAAS PLATFORM LEVEL)
// ============================================================================
interface SaasCompanyRecord {
  id: string;
  name: string;
  legalEntity: string;
  code: string;
  contactName: string;
  email: string;
  phone: string;
  plan: 'Starter' | 'Pro' | 'Enterprise';
  mrr: string;
  propertiesCount: number;
  unitsCount: number;
  status: 'Active' | 'Suspended';
}

const INITIAL_SAAS_COMPANIES: SaasCompanyRecord[] = [
  {
    id: 'comp-1',
    name: 'Divine Real Estate Group',
    legalEntity: 'Divine Holdings LLC',
    code: 'WLL-DIV-01',
    contactName: 'divine User',
    email: 'admin@divinerealestate.com',
    phone: '(512) 555-0192',
    plan: 'Enterprise',
    mrr: '$499/mo',
    propertiesCount: 4,
    unitsCount: 42,
    status: 'Active',
  },
  {
    id: 'comp-2',
    name: 'Skyline Metro Properties',
    legalEntity: 'Skyline Metro Inc.',
    code: 'WLL-SKY-02',
    contactName: 'Marcus Vance',
    email: 'm.vance@skylinemetro.io',
    phone: '(212) 555-0148',
    plan: 'Pro',
    mrr: '$199/mo',
    propertiesCount: 2,
    unitsCount: 18,
    status: 'Active',
  },
  {
    id: 'comp-3',
    name: 'Oakridge Residential Mgmt',
    legalEntity: 'Oakridge Partners LP',
    code: 'WLL-OAK-03',
    contactName: 'Elena Rostova',
    email: 'elena@oakridgemgmt.com',
    phone: '(305) 555-0174',
    plan: 'Starter',
    mrr: '$79/mo',
    propertiesCount: 1,
    unitsCount: 6,
    status: 'Active',
  },
];

// ============================================================================
// PART 2 DATA: PROPERTY MANAGER / COMPANY ADMIN (OPERATIONAL LEVEL)
// ============================================================================
const HERO_METRICS = [
  {
    id: 'rev',
    label: 'MONTHLY REVENUE',
    value: '$4,000',
    badge: 'Active Lease Rent',
    badgeColor: '#10B981',
    icon: 'cash-outline',
    iconColor: '#10B981',
    drilldownKey: 'revenue',
  },
  {
    id: 'exp',
    label: 'EXPENSES',
    value: '$1,250',
    badge: 'Paid this month',
    badgeColor: '#64748B',
    icon: 'receipt-outline',
    iconColor: '#EF4444',
    drilldownKey: 'expenses',
  },
  {
    id: 'props',
    label: 'TOTAL PROPERTIES',
    value: '1',
    badge: 'Active Portfolio',
    badgeColor: '#3B82F6',
    icon: 'business-outline',
    iconColor: '#3B82F6',
    drilldownKey: 'properties',
  },
  {
    id: 'units',
    label: 'TOTAL UNITS',
    value: '2',
    badge: 'Across all assets',
    badgeColor: '#64748B',
    icon: 'home-outline',
    iconColor: '#38BDF8',
    drilldownKey: 'occupied',
  },
];

const INCOME_EXPENSE_DATA = [
  { month: 'May', income: 95000, expense: 38000 },
  { month: 'Jun', income: 80000, expense: 32000 },
  { month: 'Jul', income: 95000, expense: 38000 },
  { month: 'Aug', income: 80000, expense: 32000 },
  { month: 'Sep', income: 95000, expense: 38000 },
  { month: 'Oct', income: 80000, expense: 2000 },
];

const REVENUE_GROWTH_DATA = [
  { month: 'May', pct: 0.72 },
  { month: 'Jun', pct: 0.77 },
  { month: 'Jul', pct: 0.82 },
  { month: 'Aug', pct: 0.87 },
  { month: 'Sep', pct: 0.92 },
  { month: 'Oct', pct: 0.97 },
];

const OCCUPANCY_TREND_DATA = [
  { month: 'Jan', rate: 88 },
  { month: 'Feb', rate: 89 },
  { month: 'Mar', rate: 91 },
  { month: 'Apr', rate: 91 },
  { month: 'May', rate: 92 },
  { month: 'Jun', rate: 93 },
];

interface DrilldownItem {
  id: string;
  title: string;
  subtitle: string;
  rightValue: string;
  status: string;
  statusColor: string;
}

const DRILLDOWN_DATASETS: Record<
  string,
  { heading: string; sub: string; items: DrilldownItem[] }
> = {
  occupied: {
    heading: 'Occupied & Active Units (2)',
    sub: 'Real-time units with active leases and assigned residents',
    items: [
      {
        id: 'du-1',
        title: 'Room1 • Property 1',
        subtitle: 'Tenant: Divyansh Pal 2 • Floor 1 (1 Bed / 1 Bath)',
        rightValue: '$2,000/mo',
        status: 'Occupied',
        statusColor: '#10B981',
      },
      {
        id: 'du-2',
        title: 'R2 • Property 1',
        subtitle: 'Tenant: Marcus Vance • Floor 1 (2 Bed / 2 Bath)',
        rightValue: '$5,000/mo',
        status: 'Occupied',
        statusColor: '#10B981',
      },
    ],
  },
  vacant: {
    heading: 'Vacant Units (0)',
    sub: 'Units ready for marketing & immediate tenant onboarding',
    items: [],
  },
  properties: {
    heading: 'Active Portfolio Properties (1)',
    sub: 'Registered buildings & standalone housing assets',
    items: [
      {
        id: 'dp-1',
        title: 'Property 1 (Commercial)',
        subtitle: 'Indore, Indore, Mp • Default Building #1 • 2 Units',
        rightValue: '$7,000/mo',
        status: 'Active',
        statusColor: '#10B981',
      },
    ],
  },
  revenue: {
    heading: 'Monthly Revenue Breakdown ($4,000)',
    sub: 'Active lease rent collections & ledger receipts',
    items: [
      {
        id: 'dr-1',
        title: 'Room1 Rent Receipt • Divyansh Pal 2',
        subtitle: 'Property 1 • Paid via ACH Direct',
        rightValue: '$2,000',
        status: 'Cleared',
        statusColor: '#10B981',
      },
      {
        id: 'dr-2',
        title: 'R2 Commercial Suite • Marcus Vance',
        subtitle: 'Property 1 • Paid via Wire Transfer',
        rightValue: '$2,000',
        status: 'Cleared',
        statusColor: '#10B981',
      },
    ],
  },
  expenses: {
    heading: 'Monthly Operating Expenses ($1,250)',
    sub: 'Maintenance, vendor payouts & property overhead',
    items: [
      {
        id: 'de-1',
        title: 'HVAC Seasonal Servicing • Nassau Pro',
        subtitle: 'Property 1 • Preventive Maintenance',
        rightValue: '$400',
        status: 'Paid',
        statusColor: '#EF4444',
      },
      {
        id: 'de-2',
        title: 'Property Insurance & Municipal Utilities',
        subtitle: 'Property 1 • Monthly Operating Bill',
        rightValue: '$850',
        status: 'Paid',
        statusColor: '#EF4444',
      },
    ],
  },
  pending: {
    heading: 'Pending & Overdue Rent Invoices',
    sub: 'Send 1-click WhatsApp/Email reminders or record payment',
    items: [
      {
        id: 'dpend-1',
        title: 'INV-2026-104 • Suite 2B (Oakridge)',
        subtitle: 'Tenant: Devon Brooks • Grace Period: 5 Days',
        rightValue: '$1,500',
        status: 'Due Soon',
        statusColor: '#F59E0B',
      },
    ],
  },
  maintenance: {
    heading: 'Open Maintenance Work Orders',
    sub: 'High-priority repairs and vendor dispatch queue',
    items: [
      {
        id: 'dm-1',
        title: 'WO-809 • Kitchen Sink Pressure Check',
        subtitle: 'Property 1 (Room1) • Assigned: Apex Plumbing',
        rightValue: 'High Priority',
        status: 'In Progress',
        statusColor: '#38BDF8',
      },
    ],
  },
  expiring: {
    heading: 'Upcoming Lease Expirations (Next 60 Days)',
    sub: 'Send lease renewal offers or schedule move-out inspection',
    items: [
      {
        id: 'dexp-1',
        title: 'Room1 • Divyansh Pal 2',
        subtitle: 'Property 1 • Expires Dec 15, 2026 (48 days left)',
        rightValue: '$2,000/mo',
        status: 'Expiring Soon',
        statusColor: '#F59E0B',
      },
    ],
  },
};

function PropertyManagerDashboardView({
  activeDashboard,
  setActiveDashboard,
}: {
  activeDashboard: DashboardId;
  setActiveDashboard: (d: DashboardId) => void;
}) {
  const dashboardRole =
    activeDashboard === 'super_admin' ? 'superadmin' : 'manager';

  // Part 2 (Property Manager) States
  const { formatCurrency } = useCurrency();
  const [propertiesList] = useProperties();
  const [unitsList] = useUnits();
  const [selectedMonth, setSelectedMonth] = useState('Jun');
  const [activeTrendTab, setActiveTrendTab] = useState<'revenue' | 'occupancy'>(
    'revenue'
  );
  const [activeDrilldownKey, setActiveDrilldownKey] = useState<string | null>(
    null
  );
  const [drilldownSearch, setDrilldownSearch] = useState('');

  // Part 1 (Super Admin) States
  const [companiesList, setCompaniesList] = useState<SaasCompanyRecord[]>(
    INITIAL_SAAS_COMPANIES
  );
  const [showAddCompanyModal, setShowAddCompanyModal] = useState(false);
  const [newCompName, setNewCompName] = useState('');
  const [newCompEntity, setNewCompEntity] = useState('');
  const [newCompCode, setNewCompCode] = useState('');
  const [newCompAdminName, setNewCompAdminName] = useState('');
  const [newCompEmail, setNewCompEmail] = useState('');
  const [newCompPassword, setNewCompPassword] = useState('12345678');
  const [newCompPhone, setNewCompPhone] = useState('');
  const [newCompPlan, setNewCompPlan] = useState<
    'Starter' | 'Pro' | 'Enterprise'
  >('Pro');

  const handleCreateCompany = () => {
    const cName = newCompName.trim() || 'Horizon Estates LLC';
    const cEntity = newCompEntity.trim() || `${cName} Holdings`;
    const cCode =
      newCompCode.trim() ||
      `WLL-${cName.slice(0, 3).toUpperCase()}-0${companiesList.length + 1}`;
    const cAdmin = newCompAdminName.trim() || 'Alex Morgan';
    const cEmail = newCompEmail.trim() || 'admin@horizonestates.com';
    const cPhone = newCompPhone.trim() || '(415) 555-0188';
    const mrrMap = {
      Starter: '$79/mo',
      Pro: '$199/mo',
      Enterprise: '$499/mo',
    };

    const created: SaasCompanyRecord = {
      id: `comp-${Date.now()}`,
      name: cName,
      legalEntity: cEntity,
      code: cCode,
      contactName: cAdmin,
      email: cEmail,
      phone: cPhone,
      plan: newCompPlan,
      mrr: mrrMap[newCompPlan],
      propertiesCount: 1,
      unitsCount: 10,
      status: 'Active',
    };

    setCompaniesList((prev) => [created, ...prev]);
    setNewCompName('');
    setNewCompEntity('');
    setNewCompCode('');
    setNewCompAdminName('');
    setNewCompEmail('');
    setNewCompPhone('');
    setShowAddCompanyModal(false);

    Alert.alert(
      'Client Company Onboarded',
      `✓ Organization "${cName}" (${cCode}) created\n✓ Property Manager login auto-created for ${cEmail}\n✓ ${newCompPlan} Plan (${mrrMap[newCompPlan]}) invoice generated.`
    );
  };

  const toggleCompanyStatus = (id: string) => {
    setCompaniesList((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: c.status === 'Active' ? 'Suspended' : 'Active' }
          : c
      )
    );
  };

  const handleCascadeDeleteCompany = (comp: SaasCompanyRecord) => {
    setCompaniesList((prev) => prev.filter((c) => c.id !== comp.id));
    Alert.alert(
      'Cascaded Cleanup Complete',
      `Deleted "${comp.name}" along with its linked properties, units, leases, and tenant records.`
    );
  };

  const activePropertiesCount = propertiesList.filter((p) => p.status !== 'Draft').length;
  const totalUnitsCount = unitsList.length;
  const occupiedUnitsCount = unitsList.filter((u) => u.status === 'Occupied').length;
  const vacantUnitsCount = unitsList.filter((u) => u.status === 'Vacant').length;
  const occupancyRate = totalUnitsCount > 0 ? Math.round((occupiedUnitsCount / totalUnitsCount) * 100) : 0;

  const totalMonthlyRevenue = propertiesList.reduce((acc, p) => {
    const revNum = parseFloat(String(p.revenue || p.monthlyRevenue || 0).replace(/[^0-9.]/g, '')) || 0;
    return acc + revNum;
  }, 0);
  const formattedRevenue = formatCurrency(totalMonthlyRevenue);
  const estimatedExpenses = formatCurrency(Math.round(totalMonthlyRevenue * 0.25));

  const heroMetrics = [
    {
      id: 'rev',
      label: 'MONTHLY REVENUE',
      value: formattedRevenue,
      badge: 'Active Lease Rent',
      badgeColor: '#10B981',
      icon: 'cash-outline',
      iconColor: '#10B981',
      drilldownKey: 'revenue',
    },
    {
      id: 'exp',
      label: 'EXPENSES',
      value: estimatedExpenses,
      badge: 'Estimated operating',
      badgeColor: '#64748B',
      icon: 'receipt-outline',
      iconColor: '#EF4444',
      drilldownKey: 'expenses',
    },
    {
      id: 'props',
      label: 'TOTAL PROPERTIES',
      value: String(activePropertiesCount),
      badge: `${activePropertiesCount} Active Assets`,
      badgeColor: '#3B82F6',
      icon: 'business-outline',
      iconColor: '#3B82F6',
      drilldownKey: 'properties',
    },
    {
      id: 'units',
      label: 'TOTAL UNITS',
      value: String(totalUnitsCount),
      badge: `${totalUnitsCount} Registered`,
      badgeColor: '#64748B',
      icon: 'home-outline',
      iconColor: '#38BDF8',
      drilldownKey: 'occupied',
    },
  ];

  const dynamicDrilldownDatasets: Record<string, { heading: string; sub: string; items: DrilldownItem[] }> = {
    ...DRILLDOWN_DATASETS,
    properties: {
      heading: `Active Portfolio Properties (${activePropertiesCount})`,
      sub: 'Registered buildings & standalone housing assets',
      items: propertiesList.map((p) => ({
        id: p.id,
        title: `${p.name} (${p.type || 'Residential'})`,
        subtitle: `${p.address} • ${p.units || 1} Units`,
        rightValue: p.revenue || '$4,000/mo',
        status: p.status || 'Active',
        statusColor: p.status === 'Active' ? '#10B981' : '#64748B',
      })),
    },
    occupied: {
      heading: `Total Units (${totalUnitsCount})`,
      sub: 'Real-time units across all managed properties',
      items: unitsList.map((u) => ({
        id: u.id,
        title: `Unit ${u.unitNumber} • ${u.property}`,
        subtitle: `Resident: ${u.tenant || 'Vacant'} • Floor ${u.floor || '1'} (${u.beds || '2'} Bed / ${u.baths || '2'} Bath)`,
        rightValue: u.rent || '$1,500/mo',
        status: u.status || 'Occupied',
        statusColor: u.status === 'Occupied' ? '#10B981' : '#64748B',
      })),
    },
  };

  const currentDrilldown = activeDrilldownKey
    ? dynamicDrilldownDatasets[activeDrilldownKey] || DRILLDOWN_DATASETS[activeDrilldownKey]
    : null;

  const filteredDrilldownItems =
    currentDrilldown?.items.filter((item) => {
      const q = drilldownSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
      );
    }) || [];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      {/* ================================================================
          SIMPLE, CLEAN PREMIUM HEADER + ROLE MODE SWITCHER
          ================================================================ */}
      <View style={styles.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            onPress={() => drawerStore.open('Overview')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="menu" size={24} color="#102A5C" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerBrand}>WhatsLandlord</Text>
            <Text style={styles.headerSub}>
              {ALL_DASHBOARDS.find((d) => d.id === activeDashboard)?.title || 'Property Manager'}
            </Text>
          </View>
        </View>

        <View style={styles.topHeaderRight}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => router.push('/notifications' as any)}
          >
            <Ionicons name="notifications-outline" size={15} color="#64748B" />
            <View style={styles.notifDot} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.userProfileBtn}
            onPress={() => router.push('/profile' as any)}
            activeOpacity={0.85}
          >
            <View style={styles.userAvatarCircle}>
              <Ionicons name="person" size={11} color="#1765F5" />
            </View>
            <Text style={styles.userNameText}>
              {(() => {
                const label = ALL_DASHBOARDS.find((d) => d.id === activeDashboard)?.roleOrDept;
                return label === 'Property Manager' ? 'PM' : (label || 'PM');
              })()}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 14 Specialized Dashboards (Switcher hidden, controlled from Login Role) */}
        <DashboardsHub
          activeDashboard={activeDashboard}
          onSelectDashboard={setActiveDashboard}
          hideSwitcher={true}
        />

        {activeDashboard === 'super_admin' ? (
          /* ================================================================
             PART 1: SUPER ADMIN DASHBOARD (SAAS PLATFORM FLOW)
             ================================================================ */
          <>
            {/* 1. SaaS Platform KPI Cards (GET /superadmin/stats) */}
            <View style={styles.metricsGrid}>
              <View style={styles.metricCard}>
                <View style={styles.metricTop}>
                  <Text style={styles.metricLabel}>ACTIVE COMPANIES</Text>
                  <View style={styles.metricIconBox}>
                    <Ionicons
                      name="business-outline"
                      size={15}
                      color="#3B82F6"
                    />
                  </View>
                </View>
                <Text style={styles.metricValue}>
                  {companiesList.filter((c) => c.status === 'Active').length}
                </Text>
                <Text style={[styles.metricBadge, { color: '#10B981' }]}>
                  {companiesList.length} Total Orgs
                </Text>
              </View>

              <View style={styles.metricCard}>
                <View style={styles.metricTop}>
                  <Text style={styles.metricLabel}>ACTIVE USERS</Text>
                  <View style={styles.metricIconBox}>
                    <Ionicons name="people-outline" size={15} color="#38BDF8" />
                  </View>
                </View>
                <Text style={styles.metricValue}>148</Text>
                <Text style={[styles.metricBadge, { color: '#94A3B8' }]}>
                  Managers, Owners & Tenants
                </Text>
              </View>

              <View style={styles.metricCard}>
                <View style={styles.metricTop}>
                  <Text style={styles.metricLabel}>MRR (SAAS REVENUE)</Text>
                  <View style={styles.metricIconBox}>
                    <Ionicons
                      name="trending-up-outline"
                      size={15}
                      color="#10B981"
                    />
                  </View>
                </View>
                <Text style={styles.metricValue}>$14,850</Text>
                <Text style={[styles.metricBadge, { color: '#10B981' }]}>
                  ↗ 98.5% Paid Retention
                </Text>
              </View>

              <View style={styles.metricCard}>
                <View style={styles.metricTop}>
                  <Text style={styles.metricLabel}>STORAGE USED</Text>
                  <View style={styles.metricIconBox}>
                    <Ionicons name="cloud-outline" size={15} color="#A78BFA" />
                  </View>
                </View>
                <Text style={styles.metricValue}>48.5 GB</Text>
                <Text style={[styles.metricBadge, { color: '#94A3B8' }]}>
                  DB & Cloudinary Vault
                </Text>
              </View>
            </View>

            {/* 2. Analytics: MRR Growth & Subscription Plan Distribution */}
            <View style={styles.premiumCard}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.cardTitle}>
                    MRR Growth & Plan Distribution
                  </Text>
                  <Text style={styles.cardSub}>
                    Previous billing cycle vs Current month ARR breakdown
                  </Text>
                </View>
                <View style={styles.greenPill}>
                  <Text style={styles.greenPillText}>ARR $178.2K</Text>
                </View>
              </View>

              {/* MRR Comparison Bars */}
              <View style={{ gap: 10, marginTop: 14, marginBottom: 16 }}>
                <View>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      marginBottom: 5,
                    }}
                  >
                    <Text style={{ color: '#94A3B8', fontSize: 11.5 }}>
                      Previous Billing Cycle MRR
                    </Text>
                    <Text
                      style={{
                        color: '#CBD5E1',
                        fontSize: 12,
                        fontWeight: '700',
                      }}
                    >
                      $12,400
                    </Text>
                  </View>
                  <View
                    style={{
                      height: 8,
                      backgroundColor: '#DCE6F5',
                      borderRadius: 4,
                      overflow: 'hidden',
                    }}
                  >
                    <View
                      style={{
                        width: '76%',
                        height: '100%',
                        backgroundColor: '#64748B',
                        borderRadius: 4,
                      }}
                    />
                  </View>
                </View>

                <View>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      marginBottom: 5,
                    }}
                  >
                    <Text style={{ color: '#1E293B', fontSize: 11.5 }}>
                      Current Month Active MRR
                    </Text>
                    <Text
                      style={{
                        color: '#10B981',
                        fontSize: 12,
                        fontWeight: '800',
                      }}
                    >
                      $14,850 (+19.7%)
                    </Text>
                  </View>
                  <View
                    style={{
                      height: 8,
                      backgroundColor: '#DCE6F5',
                      borderRadius: 4,
                      overflow: 'hidden',
                    }}
                  >
                    <View
                      style={{
                        width: '92%',
                        height: '100%',
                        backgroundColor: '#10B981',
                        borderRadius: 4,
                      }}
                    />
                  </View>
                </View>
              </View>

              {/* Subscription Plan Distribution Pills (Pro 60%, Enterprise 25%, Starter 15%) */}
              <View style={styles.quickStatsRow}>
                <View style={[styles.quickStatCard, { marginBottom: 0 }]}>
                  <Text style={[styles.quickStatVal, { color: '#3B82F6' }]}>
                    60%
                  </Text>
                  <Text style={styles.quickStatLabel}>Pro Plan</Text>
                  <Text style={styles.quickStatSub}>$199/mo tier</Text>
                </View>
                <View style={[styles.quickStatCard, { marginBottom: 0 }]}>
                  <Text style={[styles.quickStatVal, { color: '#10B981' }]}>
                    25%
                  </Text>
                  <Text style={styles.quickStatLabel}>Enterprise</Text>
                  <Text style={styles.quickStatSub}>$499/mo tier</Text>
                </View>
                <View style={[styles.quickStatCard, { marginBottom: 0 }]}>
                  <Text style={[styles.quickStatVal, { color: '#F59E0B' }]}>
                    15%
                  </Text>
                  <Text style={styles.quickStatLabel}>Starter</Text>
                  <Text style={styles.quickStatSub}>$79/mo tier</Text>
                </View>
              </View>
            </View>

            {/* 3. Company Directory & Client Onboarding (GET /superadmin/companies) */}
            <View style={styles.premiumCard}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.cardTitle}>Company Directory</Text>
                  <Text style={styles.cardSub}>
                    Onboard client organizations, toggle status or cascade
                    delete
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.addCompanyBtn}
                  activeOpacity={0.85}
                  onPress={() => setShowAddCompanyModal(true)}
                >
                  <Ionicons name="add" size={15} color="#FFFFFF" />
                  <Text style={styles.addCompanyBtnText}>Add Company</Text>
                </TouchableOpacity>
              </View>

              <View style={{ gap: 12, marginTop: 14 }}>
                {companiesList.map((comp) => {
                  const isActive = comp.status === 'Active';
                  return (
                    <View key={comp.id} style={styles.companyRowCard}>
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                        }}
                      >
                        <View style={{ flex: 1, paddingRight: 8 }}>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: 8,
                              flexWrap: 'wrap',
                            }}
                          >
                            <Text style={styles.companyTitleText}>
                              {comp.name}
                            </Text>
                            <View style={styles.companyCodeBadge}>
                              <Text style={styles.companyCodeText}>
                                {comp.code}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.companySubText}>
                            {comp.contactName} • {comp.email}
                          </Text>
                          <Text style={styles.companySubText}>
                            {comp.propertiesCount} Properties •{' '}
                            {comp.unitsCount} Units •{' '}
                            <Text
                              style={{ color: '#60A5FA', fontWeight: '700' }}
                            >
                              {comp.plan} ({comp.mrr})
                            </Text>
                          </Text>
                        </View>

                        {/* Instant Status Toggle: Active <-> Suspended */}
                        <TouchableOpacity
                          onPress={() => toggleCompanyStatus(comp.id)}
                          style={[
                            styles.statusToggleBadge,
                            {
                              backgroundColor: isActive
                                ? 'rgba(16, 185, 129, 0.14)'
                                : 'rgba(239, 68, 68, 0.14)',
                              borderColor: isActive ? '#10B981' : '#EF4444',
                            },
                          ]}
                        >
                          <Text
                            style={{
                              color: isActive ? '#10B981' : '#EF4444',
                              fontSize: 10.5,
                              fontWeight: '800',
                            }}
                          >
                            {comp.status}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <View style={styles.companyActionsFooter}>
                        <TouchableOpacity
                          onPress={() => toggleCompanyStatus(comp.id)}
                          style={styles.companySmallBtn}
                        >
                          <Ionicons
                            name={
                              isActive
                                ? 'pause-circle-outline'
                                : 'play-circle-outline'
                            }
                            size={14}
                            color={isActive ? '#F59E0B' : '#10B981'}
                          />
                          <Text
                            style={{
                              color: isActive ? '#F59E0B' : '#10B981',
                              fontSize: 11,
                              fontWeight: '700',
                            }}
                          >
                            {isActive ? 'Suspend Access' : 'Reactivate'}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => handleCascadeDeleteCompany(comp)}
                          style={styles.companySmallBtn}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={14}
                            color="#EF4444"
                          />
                          <Text
                            style={{
                              color: '#EF4444',
                              fontSize: 11,
                              fontWeight: '700',
                            }}
                          >
                            Cascade Delete
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* 4. SuperAdmin Platform Maintenance Analytics & Field Staff (/platform-users) */}
            <View style={styles.premiumCard}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.cardTitle}>Platform Maintenance & Crew Hub</Text>
                  <Text style={styles.cardSub}>
                    Cross-company technician oversight, instant suspension & dispatch metrics
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.addCompanyBtn, { backgroundColor: '#1765F5' }]}
                  activeOpacity={0.85}
                  onPress={() =>
                    router.push({
                      pathname: '/maintenance' as any,
                      params: { subMenu: 'Maintenance Staff' },
                    })
                  }
                >
                  <Ionicons name="people" size={14} color="#FFFFFF" />
                  <Text style={[styles.addCompanyBtnText, { color: '#FFFFFF' }]}>
                    Platform Staff
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.quickStatsRow}>
                <View style={[styles.quickStatCard, { marginBottom: 0 }]}>
                  <Text style={[styles.quickStatVal, { color: '#10B981' }]}>384</Text>
                  <Text style={styles.quickStatLabel}>Resolved Jobs</Text>
                  <Text style={styles.quickStatSub}>Across all 3 orgs</Text>
                </View>
                <View style={[styles.quickStatCard, { marginBottom: 0 }]}>
                  <Text style={[styles.quickStatVal, { color: '#3B82F6' }]}>3.2d</Text>
                  <Text style={styles.quickStatLabel}>Avg Resolution</Text>
                  <Text style={styles.quickStatSub}>2.4h on Emergency</Text>
                </View>
                <View style={[styles.quickStatCard, { marginBottom: 0 }]}>
                  <Text style={[styles.quickStatVal, { color: '#F59E0B' }]}>98.4%</Text>
                  <Text style={styles.quickStatLabel}>Satisfaction</Text>
                  <Text style={styles.quickStatSub}>5-star tenant rating</Text>
                </View>
              </View>

              <View style={{ marginTop: 12 }}>
                <TouchableOpacity
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#F8FAFC',
                    borderWidth: 1,
                    borderColor: '#DCE6F5',
                    borderRadius: 10,
                    padding: 12,
                  }}
                  activeOpacity={0.8}
                  onPress={() =>
                    router.push({
                      pathname: '/maintenance' as any,
                      params: { subMenu: 'Dashboard' },
                    })
                  }
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 18,
                        backgroundColor: '#EFF6FF',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name="construct" size={18} color="#1765F5" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: '#1E293B' }}>
                        Enterprise Maintenance Operations Console
                      </Text>
                      <Text style={{ fontSize: 11, color: '#64748B' }}>
                        Open Requests (1,508) • Work Orders (168) • NYC DOB Violations
                      </Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            </View>
          </>
        ) : activeDashboard === 'property_manager' ? (
          /* ================================================================
             PART 2: PROPERTY MANAGER / COMPANY ADMIN DASHBOARD (OPERATIONAL)
             ================================================================ */
          <>
            {/* 1. OCCUPANCY RATE — CLEAN GRAPHICAL DONUT CARD (Tap to Drilldown) */}
            <View style={styles.premiumCard}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Occupancy Rate</Text>
                <View style={styles.greenPill}>
                  <Text style={styles.greenPillText}>↗ +4.2%</Text>
                </View>
              </View>

              <View style={styles.donutRow}>
                <TouchableOpacity
                  style={styles.donutRing}
                  activeOpacity={0.85}
                  onPress={() => {
                    setDrilldownSearch('');
                    setActiveDrilldownKey('occupied');
                  }}
                >
                  <Text style={styles.donutValue}>{totalUnitsCount > 0 ? `${occupancyRate}%` : '0%'}</Text>
                  <Text style={styles.donutSub}>Occupied</Text>
                </TouchableOpacity>

                <View style={styles.donutLegend}>
                  <TouchableOpacity
                    style={styles.legendItem}
                    activeOpacity={0.8}
                    onPress={() => {
                      setDrilldownSearch('');
                      setActiveDrilldownKey('occupied');
                    }}
                  >
                    <View
                      style={[styles.legendDot, { backgroundColor: '#3B82F6' }]}
                    />
                    <View>
                      <Text style={styles.legendLabel}>Occupied Units</Text>
                      <Text style={styles.legendValue}>
                        {occupiedUnitsCount} Units{' '}
                        <Text style={styles.legendMuted}>
                          • Tap to inspect
                        </Text>
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.legendItem}
                    activeOpacity={0.8}
                    onPress={() => {
                      setDrilldownSearch('');
                      setActiveDrilldownKey('vacant');
                    }}
                  >
                    <View
                      style={[styles.legendDot, { backgroundColor: '#F43F85' }]}
                    />
                    <View>
                      <Text style={styles.legendLabel}>Vacant Units</Text>
                      <Text style={styles.legendValue}>
                        {vacantUnitsCount} Units{' '}
                        <Text style={styles.legendMuted}>
                          • Ready for listing
                        </Text>
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* 2. SIMPLE 2x2 KEY METRICS GRID (Tap any card for Interactive Drilldown Modal) */}
            <View style={styles.metricsGrid}>
              {heroMetrics.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.metricCard}
                  activeOpacity={0.85}
                  onPress={() => {
                    setDrilldownSearch('');
                    setActiveDrilldownKey(item.drilldownKey);
                  }}
                >
                  <View style={styles.metricTop}>
                    <Text style={styles.metricLabel}>{item.label}</Text>
                    <View style={styles.metricIconBox}>
                      <Ionicons
                        name={item.icon as any}
                        size={15}
                        color={item.iconColor}
                      />
                    </View>
                  </View>
                  <Text style={styles.metricValue}>{item.value}</Text>
                  <Text
                    style={[styles.metricBadge, { color: item.badgeColor }]}
                  >
                    {item.badge}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* 3. INCOME VS EXPENSES — CLEAN BAR GRAPH CARD */}
            <View style={styles.premiumCard}>
              <View style={styles.cardHeaderRow}>
                <View>
                  <Text style={styles.cardTitle}>Income vs Expenses</Text>
                  <Text style={styles.cardSub}>
                    Tap any month to view details
                  </Text>
                </View>

                <View style={styles.inlineLegendRow}>
                  <View style={styles.inlineLegendItem}>
                    <View
                      style={[styles.smallDot, { backgroundColor: '#10B981' }]}
                    />
                    <Text
                      style={[styles.smallLegendText, { color: '#10B981' }]}
                    >
                      Income
                    </Text>
                  </View>
                  <View style={styles.inlineLegendItem}>
                    <View
                      style={[styles.smallDot, { backgroundColor: '#EF4444' }]}
                    />
                    <Text
                      style={[styles.smallLegendText, { color: '#EF4444' }]}
                    >
                      Expenses
                    </Text>
                  </View>
                </View>
              </View>

              {INCOME_EXPENSE_DATA.map((d) =>
                d.month === selectedMonth ? (
                  <View key={d.month} style={styles.selectedMonthBanner}>
                    <View style={styles.selectedMonthTitleWrap}>
                      <Ionicons name="calendar-outline" size={13} color="#1765F5" />
                      <Text style={styles.selectedMonthTitle}>
                        {d.month} Summary
                      </Text>
                    </View>
                    <View style={styles.selectedMonthValues}>
                      <View style={styles.selectedStatBadge}>
                        <View style={[styles.microDot, { backgroundColor: '#10B981' }]} />
                        <Text style={styles.selectedIncomeText}>
                          Income: {formatCurrency(d.income)}
                        </Text>
                      </View>
                      <View style={styles.selectedStatBadge}>
                        <View style={[styles.microDot, { backgroundColor: '#EF4444' }]} />
                        <Text style={styles.selectedExpenseText}>
                          Expenses: {formatCurrency(d.expense)}
                        </Text>
                      </View>
                    </View>
                  </View>
                ) : null
              )}

              <View style={styles.barChartWrap}>
                {INCOME_EXPENSE_DATA.map((item) => {
                  const incHeight = Math.round((item.income / 100000) * 120);
                  const expHeight = Math.max(
                    4,
                    Math.round((item.expense / 100000) * 120)
                  );
                  const active = selectedMonth === item.month;

                  return (
                    <TouchableOpacity
                      key={item.month}
                      style={[styles.barCol, active && styles.barColActive]}
                      activeOpacity={0.8}
                      onPress={() => setSelectedMonth(item.month)}
                    >
                      <View style={styles.barPairTrack}>
                        <View
                          style={[styles.greenBar, { height: incHeight }]}
                        />
                        <View style={[styles.redBar, { height: expHeight }]} />
                      </View>
                      <Text
                        style={[
                          styles.barMonthText,
                          active && { color: '#1765F5', fontWeight: '800' },
                        ]}
                      >
                        {item.month}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* 4. REVENUE GROWTH & OCCUPANCY TREND */}
            <View style={styles.premiumCard}>
              <View style={styles.segmentedBar}>
                <TouchableOpacity
                  style={[
                    styles.segmentBtn,
                    activeTrendTab === 'revenue' && styles.segmentBtnActive,
                  ]}
                  onPress={() => setActiveTrendTab('revenue')}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      activeTrendTab === 'revenue' && styles.segmentTextActive,
                    ]}
                  >
                    Revenue Growth
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.segmentBtn,
                    activeTrendTab === 'occupancy' && styles.segmentBtnActive,
                  ]}
                  onPress={() => setActiveTrendTab('occupancy')}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      activeTrendTab === 'occupancy' &&
                        styles.segmentTextActive,
                    ]}
                  >
                    Occupancy Trend
                  </Text>
                </TouchableOpacity>
              </View>

              {activeTrendTab === 'revenue' ? (
                <View style={{ marginTop: 16 }}>
                  <View style={styles.trendInfoRow}>
                    <Text style={styles.cardSub}>
                      Gross rent collected (May – Oct)
                    </Text>
                    <Text style={styles.cyanHighlightText}>$135,000</Text>
                  </View>

                  <View style={styles.areaBarsRow}>
                    {REVENUE_GROWTH_DATA.map((pt) => (
                      <View key={pt.month} style={styles.areaCol}>
                        <View style={styles.areaTrack}>
                          <View
                            style={[
                              styles.areaFill,
                              { height: Math.round(pt.pct * 115) },
                            ]}
                          >
                            <View style={styles.areaTopLine} />
                          </View>
                        </View>
                        <Text style={styles.barMonthText}>{pt.month}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : (
                <View style={{ marginTop: 16 }}>
                  <View style={styles.trendInfoRow}>
                    <Text style={styles.cardSub}>
                      Portfolio occupancy rate (Jan – Jun)
                    </Text>
                    <Text style={styles.purpleHighlightText}>93%</Text>
                  </View>

                  <View style={styles.areaBarsRow}>
                    {OCCUPANCY_TREND_DATA.map((pt) => {
                      const h = Math.round(((pt.rate - 60) / 40) * 115);
                      return (
                        <View key={pt.month} style={styles.areaCol}>
                          <View style={styles.areaTrack}>
                            <View style={[styles.purpleStem, { height: h }]} />
                            <View
                              style={[styles.purpleDot, { bottom: h - 5 }]}
                            />
                          </View>
                          <Text style={styles.barMonthText}>{pt.month}</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              )}
            </View>

            {/* 5. 3-PILL OPERATIONAL SUMMARY (Tap any pill for Deep-Dive Modal) */}
            <View style={styles.quickStatsRow}>
              <TouchableOpacity
                style={styles.quickStatCard}
                activeOpacity={0.85}
                onPress={() => {
                  setDrilldownSearch('');
                  setActiveDrilldownKey('pending');
                }}
              >
                <Text style={[styles.quickStatVal, { color: '#10B981' }]}>
                  $0
                </Text>
                <Text style={styles.quickStatLabel} numberOfLines={1}>
                  Pending Rent
                </Text>
                <Text style={styles.quickStatSub}>Tap to audit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickStatCard}
                activeOpacity={0.85}
                onPress={() => {
                  setDrilldownSearch('');
                  setActiveDrilldownKey('maintenance');
                }}
              >
                <Text style={[styles.quickStatVal, { color: '#38BDF8' }]}>
                  1
                </Text>
                <Text style={styles.quickStatLabel} numberOfLines={1}>
                  Open Maintenance
                </Text>
                <Text style={styles.quickStatSub}>Active orders</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickStatCard}
                activeOpacity={0.85}
                onPress={() => {
                  setDrilldownSearch('');
                  setActiveDrilldownKey('expiring');
                }}
              >
                <Text style={[styles.quickStatVal, { color: '#F59E0B' }]}>
                  1
                </Text>
                <Text style={styles.quickStatLabel} numberOfLines={1}>
                  Expiring Soon
                </Text>
                <Text style={styles.quickStatSub}>Next 60 days</Text>
              </TouchableOpacity>
            </View>

            {/* 6. RESIDENT PORTAL ADOPTION & QUICK OPERATIONAL ACTIONS */}
            <View style={styles.premiumCard}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.cardTitle}>
                    Resident Portal & Autopay Adoption
                  </Text>
                  <Text style={styles.cardSub}>
                    Mobile app activation & recurring rent autopay status
                  </Text>
                </View>
                <View style={styles.greenPill}>
                  <Text style={styles.greenPillText}>92% Active</Text>
                </View>
              </View>

              <View
                style={{
                  height: 8,
                  backgroundColor: '#DCE6F5',
                  borderRadius: 4,
                  marginTop: 12,
                  marginBottom: 14,
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    width: '92%',
                    height: '100%',
                    backgroundColor: '#3B82F6',
                    borderRadius: 4,
                  }}
                />
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <TouchableOpacity
                  style={styles.opQuickBtn}
                  onPress={() =>
                    Alert.alert(
                      'WhatsApp & Email Reminder Sent',
                      'Automated rent reminder dispatched to pending tenants.'
                    )
                  }
                >
                  <Ionicons
                    name="logo-whatsapp"
                    size={13}
                    color="#10B981"
                  />
                  <Text style={styles.opQuickBtnText}>Send Rent Reminder</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.opQuickBtn}
                  onPress={() => router.push('/maintenance' as any)}
                >
                  <Ionicons
                    name="construct-outline"
                    size={13}
                    color="#38BDF8"
                  />
                  <Text style={styles.opQuickBtnText}>Dispatch Vendor</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.opQuickBtn}
                  onPress={() =>
                    Alert.alert(
                      'Lease Renewal Offer Dispatched',
                      '1-Year renewal notice sent to Divyansh Pal 2 (Room1).'
                    )
                  }
                >
                  <Ionicons
                    name="document-text-outline"
                    size={13}
                    color="#F59E0B"
                  />
                  <Text style={styles.opQuickBtnText}>Send Renewal Notice</Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        ) : null}
      </ScrollView>

      {/* ================================================================
          INTERACTIVE KPI DRILLDOWN MODAL (Deep-Dive Search on Any Card Tap)
          ================================================================ */}
      <Modal
        visible={!!activeDrilldownKey}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveDrilldownKey(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.modalTitle}>
                  {currentDrilldown?.heading}
                </Text>
                <Text style={styles.modalSubtitle}>
                  {currentDrilldown?.sub}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setActiveDrilldownKey(null)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {/* Search Input Inside Drilldown Modal */}
            <View style={styles.modalSearchBox}>
              <Ionicons name="search-outline" size={15} color="#64748B" />
              <TextInput
                value={drilldownSearch}
                onChangeText={setDrilldownSearch}
                placeholder="Search unit #, resident, or property..."
                placeholderTextColor="#64748B"
                style={styles.modalSearchText}
              />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ maxHeight: 320 }}
            >
              {filteredDrilldownItems.length === 0 ? (
                <View style={{ paddingVertical: 28, alignItems: 'center' }}>
                  <Text style={{ color: '#64748B', fontSize: 12.5 }}>
                    No matching records in this view.
                  </Text>
                </View>
              ) : (
                filteredDrilldownItems.map((it) => (
                  <View key={it.id} style={styles.drilldownItemRow}>
                    <View style={{ flex: 1, paddingRight: 8 }}>
                      <Text style={styles.drilldownItemTitle}>{it.title}</Text>
                      <Text style={styles.drilldownItemSub}>{it.subtitle}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.drilldownItemRightVal}>
                        {it.rightValue}
                      </Text>
                      <Text
                        style={{
                          color: it.statusColor,
                          fontSize: 10,
                          fontWeight: '800',
                          marginTop: 2,
                        }}
                      >
                        {it.status}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>

            {/* Drilldown Quick Actions */}
            <View style={{ marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#E2E8F0', flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
              {activeDrilldownKey === 'properties' && (
                <TouchableOpacity
                  style={{ backgroundColor: '#2563EB', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 }}
                  onPress={() => {
                    setActiveDrilldownKey(null);
                    router.push('/(tabs)/properties' as any);
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>Manage Properties →</Text>
                </TouchableOpacity>
              )}
              {activeDrilldownKey === 'occupied' && (
                <TouchableOpacity
                  style={{ backgroundColor: '#0284C7', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 }}
                  onPress={() => {
                    setActiveDrilldownKey(null);
                    router.push({ pathname: '/(tabs)/properties', params: { subMenu: 'Units' } } as any);
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>Manage Units →</Text>
                </TouchableOpacity>
              )}
              {activeDrilldownKey === 'revenue' && (
                <TouchableOpacity
                  style={{ backgroundColor: '#10B981', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 }}
                  onPress={() => {
                    setActiveDrilldownKey(null);
                    router.push('/(tabs)/rent' as any);
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>View Rent Ledger →</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* ================================================================
          SUPER ADMIN: + ADD COMPANY MODAL (Client Onboarding)
          ================================================================ */}
      <Modal
        visible={showAddCompanyModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddCompanyModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalTitle}>Onboard Client Company</Text>
                <Text style={styles.modalSubtitle}>
                  Creates Org + Property Manager Login + SaaS Subscription
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowAddCompanyModal(false)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ maxHeight: 420 }}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.inputLabel}>COMPANY NAME *</Text>
              <TextInput
                value={newCompName}
                onChangeText={setNewCompName}
                placeholder="e.g. Horizon Estates LLC"
                placeholderTextColor="#64748B"
                style={styles.modalInput}
              />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>LEGAL ENTITY NAME</Text>
                  <TextInput
                    value={newCompEntity}
                    onChangeText={setNewCompEntity}
                    placeholder="Horizon Holdings Inc"
                    placeholderTextColor="#64748B"
                    style={styles.modalInput}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>COMPANY CODE</Text>
                  <TextInput
                    value={newCompCode}
                    onChangeText={setNewCompCode}
                    placeholder="WLL-HOR-04"
                    placeholderTextColor="#64748B"
                    style={styles.modalInput}
                  />
                </View>
              </View>

              <Text style={styles.inputLabel}>ADMIN CONTACT NAME *</Text>
              <TextInput
                value={newCompAdminName}
                onChangeText={setNewCompAdminName}
                placeholder="e.g. Alex Morgan"
                placeholderTextColor="#64748B"
                style={styles.modalInput}
              />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>ADMIN EMAIL *</Text>
                  <TextInput
                    value={newCompEmail}
                    onChangeText={setNewCompEmail}
                    placeholder="admin@company.com"
                    placeholderTextColor="#64748B"
                    autoCapitalize="none"
                    style={styles.modalInput}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>PHONE</Text>
                  <TextInput
                    value={newCompPhone}
                    onChangeText={setNewCompPhone}
                    placeholder="(415) 555-0188"
                    placeholderTextColor="#64748B"
                    style={styles.modalInput}
                  />
                </View>
              </View>

              <Text style={styles.inputLabel}>INITIAL PASSWORD</Text>
              <TextInput
                value={newCompPassword}
                onChangeText={setNewCompPassword}
                placeholder="••••••••"
                placeholderTextColor="#64748B"
                style={styles.modalInput}
              />

              <Text style={styles.inputLabel}>SELECT SAAS PLAN</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
                {(['Starter', 'Pro', 'Enterprise'] as const).map((pl) => {
                  const selected = newCompPlan === pl;
                  return (
                    <TouchableOpacity
                      key={pl}
                      onPress={() => setNewCompPlan(pl)}
                      style={{
                        flex: 1,
                        paddingVertical: 9,
                        borderRadius: 8,
                        alignItems: 'center',
                        backgroundColor: selected ? '#1765F5' : '#F8FAFF',
                        borderWidth: 1,
                        borderColor: selected ? '#1765F5' : '#DCE6F5',
                      }}
                    >
                      <Text
                        style={{
                          color: selected ? '#FFFFFF' : '#64748B',
                          fontSize: 11.5,
                          fontWeight: '800',
                        }}
                      >
                        {pl}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'flex-end',
                gap: 10,
                marginTop: 8,
              }}
            >
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowAddCompanyModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.addCompanyBtn}
                onPress={handleCreateCompany}
              >
                <Text style={styles.addCompanyBtnText}>Create Company</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default function DashboardScreen() {
  const [role, setRole] = useAppRole();
  const params = useLocalSearchParams<{ role?: string }>();
  const [activeDashboard, setActiveDashboard] = useState<DashboardId>(
    (params.role === 'admin' ? 'property_manager' : (params.role as DashboardId)) ||
      (role === 'admin' ? 'property_manager' : (role as DashboardId)) ||
      'owner'
  );

  const [ownerMenu] = useOwnerMenu();
  const [staffMenu] = useStaffMenu();
  const [tenantMenu] = useTenantMenu();

  useEffect(() => {
    if (params.role) {
      const resolvedDashboard: DashboardId =
        params.role === 'admin' ? 'property_manager' : (params.role as DashboardId);
      setActiveDashboard(resolvedDashboard);
      setRole(params.role as any);
    }
  }, [params.role, setRole]);

  if (activeDashboard === 'owner' || role === 'owner') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="dark" />
        <OwnerPortalContent initialMenu={ownerMenu} />
      </SafeAreaView>
    );
  }

  if (activeDashboard === 'staff' || role === 'staff') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="dark" />
        <StaffPortalContent initialMenu={staffMenu} />
      </SafeAreaView>
    );
  }

  if (activeDashboard === 'collection' || role === 'collection') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="dark" />
        <CollectionPortalContent />
      </SafeAreaView>
    );
  }

  if (activeDashboard === 'tenant' || role === 'tenant') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="dark" />
        <TenantPortalContent initialMenu={tenantMenu} />
      </SafeAreaView>
    );
  }

  return (
    <PropertyManagerDashboardView
      activeDashboard={activeDashboard}
      setActiveDashboard={setActiveDashboard}
    />
  );
}



const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  headerBrand: {
    color: '#142544',
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  headerSub: {
    color: '#64748B',
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 1,
  },
  topHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleSwitchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 999,
  },
  roleSwitchPillSuper: {
    backgroundColor: '#FEF6E7',
    borderColor: '#FBD89C',
  },
  roleSwitchText: {
    color: '#1765F5',
    fontSize: 10.5,
    fontWeight: '800',
  },
  headerIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  notifDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#1765F5',
  },
  userProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 8,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  userAvatarCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userNameText: {
    color: '#142544',
    fontSize: 11,
    fontWeight: '800',
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  premiumCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 18,
    marginBottom: 16,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    color: '#142544',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  cardSub: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  greenPill: {
    backgroundColor: '#E8F7F0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  greenPillText: {
    color: '#16A36A',
    fontSize: 11,
    fontWeight: '800',
  },
  donutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    gap: 18,
  },
  donutRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 12,
    borderColor: '#1765F5',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutValue: {
    color: '#142544',
    fontSize: 22,
    fontWeight: '900',
  },
  donutSub: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 1,
  },
  donutLegend: {
    flex: 1,
    gap: 14,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
  },
  legendValue: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 1,
  },
  legendMuted: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '500',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  metricCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 15,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  metricTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  metricLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
    flex: 1,
  },
  metricIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    color: '#142544',
    fontSize: 23,
    fontWeight: '900',
    marginBottom: 4,
  },
  metricBadge: {
    fontSize: 11,
    fontWeight: '700',
  },
  inlineLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inlineLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  smallDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  smallLegendText: {
    fontSize: 11,
    fontWeight: '700',
  },
  selectedMonthBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    rowGap: 8,
    columnGap: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  selectedMonthTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  selectedMonthTitle: {
    color: '#334155',
    fontSize: 11.5,
    fontWeight: '700',
  },
  selectedMonthValues: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  selectedStatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  microDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  selectedIncomeText: {
    color: '#15803D',
    fontSize: 11,
    fontWeight: '700',
  },
  selectedExpenseText: {
    color: '#DC2626',
    fontSize: 11,
    fontWeight: '700',
  },
  barChartWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 155,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#DCE6F5',
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
    borderRadius: 10,
  },
  barColActive: {
    backgroundColor: 'rgba(82, 103, 223, 0.08)',
  },
  barPairTrack: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    height: 120,
  },
  greenBar: {
    width: 11,
    backgroundColor: '#16A36A',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  redBar: {
    width: 11,
    backgroundColor: '#DC5353',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  barMonthText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
  },
  segmentedBar: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFF',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentText: {
    color: '#64748B',
    fontSize: 12.5,
    fontWeight: '700',
  },
  segmentTextActive: {
    color: '#142544',
    fontWeight: '800',
  },
  trendInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  cyanHighlightText: {
    color: '#0284C7',
    fontSize: 16,
    fontWeight: '900',
  },
  purpleHighlightText: {
    color: '#7C3AED',
    fontSize: 16,
    fontWeight: '900',
  },
  areaBarsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 135,
  },
  areaCol: {
    flex: 1,
    alignItems: 'center',
  },
  areaTrack: {
    width: '72%',
    height: 115,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  areaFill: {
    width: '100%',
    backgroundColor: 'rgba(2, 132, 199, 0.15)',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    overflow: 'hidden',
  },
  areaTopLine: {
    height: 3,
    backgroundColor: '#0284C7',
    width: '100%',
  },
  purpleStem: {
    width: 4,
    backgroundColor: 'rgba(124, 58, 237, 0.25)',
    borderRadius: 2,
  },
  purpleDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#7C3AED',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  quickStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  quickStatCard: {
    flex: 1,
    minWidth: 95,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  quickStatVal: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 3,
  },
  quickStatLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
  },
  quickStatSub: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 2,
  },
  opQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 9,
  },
  opQuickBtnText: {
    color: '#142544',
    fontSize: 11.5,
    fontWeight: '700',
  },
  // Super Admin Company Directory Styles
  addCompanyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#1765F5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
  },
  addCompanyBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  companyRowCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 13,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  companyTitleText: {
    color: '#142544',
    fontSize: 14,
    fontWeight: '800',
  },
  companyCodeBadge: {
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  companyCodeText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
  },
  companySubText: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 3,
  },
  statusToggleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  companyActionsFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 14,
    marginTop: 10,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: '#DCE6F5',
  },
  companySmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 18,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: {
    color: '#142544',
    fontSize: 16,
    fontWeight: '800',
  },
  modalSubtitle: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 2,
  },
  modalSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 8,
    marginBottom: 12,
  },
  modalSearchText: {
    color: '#142544',
    fontSize: 12,
    flex: 1,
    paddingVertical: 0,
  },
  drilldownItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  drilldownItemTitle: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '700',
  },
  drilldownItemSub: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  drilldownItemRightVal: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '800',
  },
  inputLabel: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '800',
    marginBottom: 5,
    letterSpacing: 0.4,
  },
  modalInput: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 9,
    color: '#142544',
    fontSize: 12.5,
    marginBottom: 11,
  },
  modalCancelBtn: {
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 9,
  },
  modalCancelText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
  },
});
