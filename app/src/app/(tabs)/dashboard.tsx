import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  DashboardsHub,
  DashboardId,
  ALL_DASHBOARDS,
} from '@/components/wll/dashboards/AllDashboards';
import { useAppRole, useOwnerMenu, useStaffMenu, useTenantMenu, getAuthenticatedRoleSync } from '@/store/roleStore';
import { readPersistedSession } from '@/hooks/useRequireAuthRole';
import { drawerStore } from '@/store/drawerStore';
import { useCurrency } from '@/store/currencyStore';
import { apiFetch } from '@/config/api';
import { OwnerPortalContent } from '@/components/wll/OwnerPortal';
import { StaffPortalContent } from '@/components/wll/StaffPortal';
import { TenantPortalContent } from '@/components/wll/TenantPortal';
import { useProperties, useUnits } from '@/store/pmStore';
import {
  buildMonthlyCashflowSeries,
  buildRevenueGrowthSeries,
  countOpenMaintenanceRequests,
  getExpiringLeasesWithinDays,
  getTrailingSixMonthSlots,
} from '@/utils/dashboardMetrics';

// ============================================================================
// PART 2 DATA: PROPERTY MANAGER / COMPANY ADMIN (OPERATIONAL LEVEL)
// ============================================================================
interface DrilldownItem {
  id: string;
  title: string;
  subtitle: string;
  rightValue: string;
  status: string;
  statusColor: string;
}

function PropertyManagerDashboardView({
  activeDashboard,
  setActiveDashboard,
}: {
  activeDashboard: DashboardId;
  setActiveDashboard: (d: DashboardId) => void;
}) {
  // Part 2 (Property Manager) States
  const { formatCurrency } = useCurrency();
  const [storePropertiesList] = useProperties();
  const [storeUnitsList] = useUnits();
  const [liveProperties, setLiveProperties] = useState<any[] | null>(null);
  const [liveUnits, setLiveUnits] = useState<any[] | null>(null);
  const [billingDashboard, setBillingDashboard] = useState<{
    totalBilled: number;
    totalCollected: number;
    pendingAmount: number;
    overdueAmount: number;
    outstandingAmount: number;
  } | null>(null);
  const [liveInvoices, setLiveInvoices] = useState<any[]>([]);
  const [livePayments, setLivePayments] = useState<any[]>([]);
  const [liveExpenses, setLiveExpenses] = useState<any[]>([]);
  const [liveMaintenance, setLiveMaintenance] = useState<any[]>([]);
  const [liveLeases, setLiveLeases] = useState<any[]>([]);
  const [monthlyRentData, setMonthlyRentData] = useState<{
    contractualMonthlyRent: number;
    rentCollected: number;
    outstandingRent: number;
    activeLeases?: {
      id: string;
      tenantName: string;
      propertyName: string;
      unitNumber: string;
      monthlyRent: number;
      status: string;
      startDate: string;
      endDate: string;
    }[];
    records: {
      id: string;
      tenantName: string;
      unitNumber: string;
      propertyName: string;
      rentAmount: number;
      paymentAmount: number;
      paidDate: string;
      method: string;
      status: string;
    }[];
  } | null>(null);
  const [monthlyExpensesData, setMonthlyExpensesData] = useState<{
    totalMonthlyExpenses: number;
    expenseCount: number;
    byCategory: Record<string, number>;
    records: {
      id: string;
      category: string;
      propertyName: string;
      vendor: string;
      description: string;
      amount: number;
      expenseDate: string;
      status: string;
    }[];
  } | null>(null);
  const [superAdminStats, setSuperAdminStats] = useState<{
    activeCompanies: number;
    totalCompanies: number;
    activeUsers: number;
    totalProperties: number;
    totalUnits?: number;
    occupiedUnits?: number;
    totalManagers: number;
    totalOwners: number;
    totalTenants: number;
    openMaintenance?: number;
    pendingInvoicesCount?: number;
    mrr: number;
    arr: number;
    totalCollected?: number;
    roleCounts?: {
      superAdmins: number;
      managers: number;
      owners: number;
      tenants: number;
      staff: number;
    };
    ownerPortfolios?: {
      ownerId: string;
      fullName: string;
      email: string;
      companyId: string | null;
      status: string;
      propertiesCount: number;
      assignedManagersCount: number;
      tenantsCount: number;
    }[];
    recentProperties?: {
      id: string;
      name: string;
      city: string;
      status: string;
      unitCount: number;
    }[];
    planDistribution?: { proPct: number; enterprisePct: number; starterPct: number };
  } | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [propResult, saResult] = await Promise.allSettled([
          apiFetch('/api/v1/properties'),
          activeDashboard === 'super_admin'
            ? apiFetch('/api/v1/billing/superadmin-summary')
            : Promise.resolve(new Response(null, { status: 204 })),
        ]);

        if (propResult.status === 'fulfilled' && propResult.value.ok && active) {
          const data = await propResult.value.json();
          if (Array.isArray(data) && active) {
            const mappedProps = data.map((p: any) => {
              const rawUnits = Array.isArray(p.unitsList)
                ? p.unitsList
                : Array.isArray(p.units)
                  ? p.units
                  : [];
              const unitRev = rawUnits.reduce(
                (s: number, u: any) => s + Number(u.rentAmount ?? u.monthlyRent ?? 0),
                0,
              );
              const rev = Number(p.monthlyRevenue ?? unitRev ?? 0);
              return {
                id: p.id,
                name: p.name,
                address: p.address || '',
                revenue: rev,
                monthlyRevenue: rev,
              };
            });
            const mappedUnits: any[] = [];
            data.forEach((p: any) => {
              const rawUnits = Array.isArray(p.unitsList)
                ? p.unitsList
                : Array.isArray(p.units)
                  ? p.units
                  : [];
              rawUnits.forEach((u: any) => {
                mappedUnits.push({
                  id: u.id,
                  unitNumber: u.unitNumber,
                  property: p.name,
                  status:
                    String(u.status || '').toUpperCase() === 'OCCUPIED' || u.status === 'Occupied'
                      ? 'Occupied'
                      : 'Vacant',
                  rent: Number(u.rentAmount ?? u.monthlyRent ?? 0),
                });
              });
            });
            setLiveProperties(mappedProps);
            setLiveUnits(mappedUnits);
          }
        }

        if (activeDashboard === 'super_admin' && saResult.status === 'fulfilled' && saResult.value.ok && active) {
          const saData = await saResult.value.json();
          if (saData && typeof saData.activeUsers === 'number') {
            setSuperAdminStats(saData);
          }
        }
      } catch {
        // Keep pmStore fallback if offline
      }
    })();
    return () => {
      active = false;
    };
  }, [activeDashboard]);

  const propertiesList = liveProperties !== null ? liveProperties : storePropertiesList;
  const unitsList = liveUnits !== null ? liveUnits : storeUnitsList;
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const slots = getTrailingSixMonthSlots();
    return slots[slots.length - 1]?.month || 'Dec';
  });
  const [activeTrendTab, setActiveTrendTab] = useState<'revenue' | 'occupancy'>(
    'revenue'
  );
  const [activeDrilldownKey, setActiveDrilldownKey] = useState<string | null>(
    null
  );
  const [drilldownSearch, setDrilldownSearch] = useState('');

  useEffect(() => {
    if (activeDashboard === 'super_admin') return;
    let active = true;
    (async () => {
      try {
        const [rentRes, expRes, dashRes, invRes, payRes, expListRes, maintRes, leaseRes] =
          await Promise.allSettled([
            apiFetch('/api/v1/billing/monthly-rent'),
            apiFetch('/api/v1/billing/monthly-expenses'),
            apiFetch('/api/v1/billing/dashboard'),
            apiFetch('/api/v1/invoices'),
            apiFetch('/api/v1/payments'),
            apiFetch('/api/v1/expenses'),
            apiFetch('/api/v1/maintenance'),
            apiFetch('/api/v1/leases'),
          ]);
        if (!active) return;

        if (rentRes.status === 'fulfilled' && rentRes.value.ok) {
          const data = await rentRes.value.json();
          if (data && typeof data.contractualMonthlyRent === 'number') {
            setMonthlyRentData(data);
          }
        }
        if (expRes.status === 'fulfilled' && expRes.value.ok) {
          const expData = await expRes.value.json();
          if (expData && typeof expData.totalMonthlyExpenses === 'number') {
            setMonthlyExpensesData(expData);
          }
        }
        if (dashRes.status === 'fulfilled' && dashRes.value.ok) {
          const dData = await dashRes.value.json();
          if (dData && typeof dData.totalCollected === 'number') {
            setBillingDashboard(dData);
          }
        }
        if (invRes.status === 'fulfilled' && invRes.value.ok) {
          const rows = await invRes.value.json();
          if (Array.isArray(rows)) setLiveInvoices(rows);
        }
        if (payRes.status === 'fulfilled' && payRes.value.ok) {
          const rows = await payRes.value.json();
          if (Array.isArray(rows)) setLivePayments(rows);
        }
        if (expListRes.status === 'fulfilled' && expListRes.value.ok) {
          const expBody = await expListRes.value.json();
          const rows = Array.isArray(expBody?.items)
            ? expBody.items
            : Array.isArray(expBody)
              ? expBody
              : [];
          setLiveExpenses(rows);
        }
        if (maintRes.status === 'fulfilled' && maintRes.value.ok) {
          const rows = await maintRes.value.json();
          if (Array.isArray(rows)) setLiveMaintenance(rows);
        }
        if (leaseRes.status === 'fulfilled' && leaseRes.value.ok) {
          const rows = await leaseRes.value.json();
          if (Array.isArray(rows)) setLiveLeases(rows);
        }
      } catch {
        // Keep empty state when offline
      }
    })();
    return () => {
      active = false;
    };
  }, [activeDashboard]);

  const cashflowSeries = buildMonthlyCashflowSeries(livePayments, liveExpenses);
  const revenueGrowthSeries = buildRevenueGrowthSeries(cashflowSeries);
  const maxCashflowValue = cashflowSeries.reduce(
    (m, pt) => Math.max(m, pt.income, pt.expense),
    0,
  );
  const totalSixMonthIncome = cashflowSeries.reduce((s, pt) => s + pt.income, 0);

  const pendingRentAmount = billingDashboard
    ? Number(billingDashboard.pendingAmount || 0) + Number(billingDashboard.overdueAmount || 0)
    : Number(monthlyRentData?.outstandingRent || 0);
  const openMaintenanceList = liveMaintenance.filter((r) => {
    const st = String(r.status || '').toUpperCase();
    return st !== 'RESOLVED' && st !== 'COMPLETED' && st !== 'CLOSED' && st !== 'CANCELLED';
  });
  const openMaintenanceCount = countOpenMaintenanceRequests(liveMaintenance);
  const expiringLeasesList = getExpiringLeasesWithinDays(liveLeases, 60);
  const pendingInvoicesList = liveInvoices.filter((inv) => {
    const st = String(inv.status || '').toUpperCase();
    return st === 'PENDING' || st === 'OVERDUE';
  });

  const activePropertiesCount = propertiesList.filter((p) => p.status !== 'Draft').length;
  const totalUnitsCount = unitsList.length;
  const occupiedUnitsCount = unitsList.filter((u) => u.status === 'Occupied').length;
  const vacantUnitsCount = unitsList.filter((u) => u.status === 'Vacant').length;
  const occupancyRate = totalUnitsCount > 0 ? Math.round((occupiedUnitsCount / totalUnitsCount) * 100) : 0;

  const totalMonthlyRevenue = monthlyRentData ? monthlyRentData.contractualMonthlyRent : 0;
  const formattedRevenue = formatCurrency(totalMonthlyRevenue);
  const estimatedExpenses = formatCurrency(monthlyExpensesData ? monthlyExpensesData.totalMonthlyExpenses : 0);

  const heroMetrics = [
    {
      id: 'rev',
      label: 'MONTHLY RENT',
      value: formattedRevenue,
      badge: 'From active leases',
      badgeColor: '#10B981',
      icon: 'cash-outline',
      iconColor: '#10B981',
      drilldownKey: 'revenue',
    },
    {
      id: 'exp',
      label: 'MONTHLY EXPENSES',
      value: estimatedExpenses,
      badge: 'Maintenance & bills',
      badgeColor: '#64748B',
      icon: 'receipt-outline',
      iconColor: '#EF4444',
      drilldownKey: 'expenses',
    },
    {
      id: 'props',
      label: 'PROPERTIES',
      value: String(activePropertiesCount),
      badge: `${activePropertiesCount} Active`,
      badgeColor: '#3B82F6',
      icon: 'business-outline',
      iconColor: '#3B82F6',
      drilldownKey: 'properties',
    },
    {
      id: 'units',
      label: 'UNITS',
      value: String(totalUnitsCount),
      badge: `${occupiedUnitsCount} Rented • ${vacantUnitsCount} Empty`,
      badgeColor: '#64748B',
      icon: 'home-outline',
      iconColor: '#38BDF8',
      drilldownKey: 'occupied',
    },
  ];

  const dynamicDrilldownDatasets: Record<string, { heading: string; sub: string; items: DrilldownItem[] }> = {
    properties: {
      heading: `Active Portfolio Properties (${activePropertiesCount})`,
      sub: 'Registered buildings & standalone housing assets',
      items: propertiesList.map((p) => ({
        id: p.id,
        title: `${p.name} (${p.type || 'Residential'})`,
        subtitle: `${p.address || 'Address on file'} • ${p.units ?? 0} Units`,
        rightValue: formatCurrency(Number(p.monthlyRevenue ?? p.revenue ?? 0)),
        status: p.status || 'Active',
        statusColor: p.status === 'Active' ? '#10B981' : '#64748B',
      })),
    },
    occupied: {
      heading: `Occupied Units (${occupiedUnitsCount})`,
      sub: 'Units currently leased to residents',
      items: unitsList
        .filter((u) => u.status === 'Occupied')
        .map((u) => ({
          id: u.id,
          title: `Unit ${u.unitNumber} • ${u.property}`,
          subtitle: `Resident: ${u.tenant || 'Occupied'}`,
          rightValue: formatCurrency(Number(u.rent || 0)),
          status: u.status || 'Occupied',
          statusColor: '#10B981',
        })),
    },
    vacant: {
      heading: `Vacant Units (${vacantUnitsCount})`,
      sub: 'Available units ready for leasing',
      items: unitsList
        .filter((u) => u.status !== 'Occupied')
        .map((u) => ({
          id: u.id,
          title: `Unit ${u.unitNumber} • ${u.property}`,
          subtitle: 'Available for leasing',
          rightValue: formatCurrency(Number(u.rent || 0)),
          status: u.status || 'Vacant',
          statusColor: '#64748B',
        })),
    },
    revenue: {
      heading: `Monthly Revenue Breakdown (${formatCurrency(monthlyRentData?.contractualMonthlyRent ?? 0)})`,
      sub: `Contractual: ${formatCurrency(monthlyRentData?.contractualMonthlyRent ?? 0)} • Collected: ${formatCurrency(monthlyRentData?.rentCollected ?? 0)} • Outstanding: ${formatCurrency(monthlyRentData?.outstandingRent ?? 0)}`,
      items: [
        ...(monthlyRentData?.activeLeases || []).map((l) => ({
          id: `lease-${l.id}`,
          title: `Unit ${l.unitNumber} • ${l.tenantName}`,
          subtitle: `${l.propertyName} • Active Lease (${l.startDate} to ${l.endDate})`,
          rightValue: formatCurrency(l.monthlyRent),
          status: l.status,
          statusColor: '#2563EB',
        })),
        ...(monthlyRentData?.records || []).map((rec) => ({
          id: `pay-${rec.id}`,
          title: `Unit ${rec.unitNumber} • ${rec.tenantName}`,
          subtitle: `${rec.propertyName} • Paid via ${rec.method} (${rec.paidDate})`,
          rightValue: formatCurrency(rec.paymentAmount),
          status: rec.status,
          statusColor: rec.status === 'PAID' ? '#10B981' : '#F59E0B',
        })),
      ],
    },
    expenses: {
      heading: `Monthly Operating Expenses (${formatCurrency(monthlyExpensesData?.totalMonthlyExpenses ?? 0)})`,
      sub: Object.keys(monthlyExpensesData?.byCategory || {}).length > 0
        ? Object.entries(monthlyExpensesData?.byCategory || {})
            .map(([cat, amt]) => `${cat}: ${formatCurrency(amt)}`)
            .join(' • ')
        : 'Recorded operating and maintenance expenses',
      items: (monthlyExpensesData?.records || []).map((exp) => ({
        id: exp.id,
        title: `${exp.description} • ${exp.vendor}`,
        subtitle: `${exp.propertyName} • ${exp.category} (${exp.expenseDate})`,
        rightValue: formatCurrency(exp.amount),
        status: exp.status,
        statusColor: '#10B981',
      })),
    },
    pending: {
      heading: `Pending & Overdue Invoices (${pendingInvoicesList.length})`,
      sub: 'Live unpaid invoices from billing ledger',
      items: pendingInvoicesList.map((inv) => ({
        id: inv.id,
        title: `${inv.invoiceNo} • ${inv.propertyName} (${inv.unitNumber})`,
        subtitle: `Tenant: ${inv.tenantName} • Due ${inv.dueDate}`,
        rightValue: formatCurrency(Number(inv.balanceDue ?? inv.amount ?? 0)),
        status: String(inv.status || 'PENDING'),
        statusColor: String(inv.status || '').toUpperCase() === 'OVERDUE' ? '#EF4444' : '#F59E0B',
      })),
    },
    maintenance: {
      heading: `Open Maintenance Requests (${openMaintenanceCount})`,
      sub: 'Active repair tickets from maintenance queue',
      items: openMaintenanceList.map((m) => ({
        id: m.id,
        title: `${m.title}`,
        subtitle: `${m.propertyName || 'Property'} • ${m.category || 'General'} (${m.reportedDate || ''})`,
        rightValue: String(m.priority || 'MEDIUM'),
        status: String(m.status || 'OPEN'),
        statusColor: '#38BDF8',
      })),
    },
    expiring: {
      heading: `Upcoming Lease Expirations (${expiringLeasesList.length})`,
      sub: 'Active leases ending within the next 60 days',
      items: expiringLeasesList.map((l) => ({
        id: l.id,
        title: `Unit ${l.unitNumber} • ${l.tenantName}`,
        subtitle: `${l.propertyName} • Ends ${l.endDate} (${l.daysLeft} days left)`,
        rightValue: formatCurrency(Number(l.monthlyRent || 0)),
        status: 'Expiring Soon',
        statusColor: '#F59E0B',
      })),
    },
  };

  const currentDrilldown = activeDrilldownKey
    ? dynamicDrilldownDatasets[activeDrilldownKey] || null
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
                  <Text style={styles.metricLabel}>TOTAL PROPERTIES</Text>
                  <View style={styles.metricIconBox}>
                    <Ionicons
                      name="business-outline"
                      size={15}
                      color="#3B82F6"
                    />
                  </View>
                </View>
                <Text style={styles.metricValue}>
                  {superAdminStats ? superAdminStats.totalProperties : 0}
                </Text>
                <Text style={[styles.metricBadge, { color: '#10B981' }]}>
                  Registered properties
                </Text>
              </View>

              <View style={styles.metricCard}>
                <View style={styles.metricTop}>
                  <Text style={styles.metricLabel}>TOTAL MANAGERS</Text>
                  <View style={styles.metricIconBox}>
                    <Ionicons name="briefcase-outline" size={15} color="#38BDF8" />
                  </View>
                </View>
                <Text style={styles.metricValue}>{superAdminStats ? superAdminStats.totalManagers : 0}</Text>
                <Text style={[styles.metricBadge, { color: '#94A3B8' }]}>
                  Property managers
                </Text>
              </View>

              <View style={styles.metricCard}>
                <View style={styles.metricTop}>
                  <Text style={styles.metricLabel}>TOTAL OWNERS</Text>
                  <View style={styles.metricIconBox}>
                    <Ionicons name="person-circle-outline" size={15} color="#8B5CF6" />
                  </View>
                </View>
                <Text style={styles.metricValue}>{superAdminStats ? superAdminStats.totalOwners : 0}</Text>
                <Text style={[styles.metricBadge, { color: '#94A3B8' }]}>
                  Property owners
                </Text>
              </View>

              <View style={styles.metricCard}>
                <View style={styles.metricTop}>
                  <Text style={styles.metricLabel}>TOTAL TENANTS</Text>
                  <View style={styles.metricIconBox}>
                    <Ionicons name="people-outline" size={15} color="#10B981" />
                  </View>
                </View>
                <Text style={styles.metricValue}>{superAdminStats ? superAdminStats.totalTenants : 0}</Text>
                <Text style={[styles.metricBadge, { color: '#10B981' }]}>
                  Active & registered
                </Text>
              </View>

              {/* STORAGE USED card removed per request */}
            </View>

            {/* 2. Platform Operations & Revenue Summary */}
            <View style={styles.premiumCard}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Platform Operations & Revenue</Text>
                <View style={styles.greenPill}>
                  <Text style={styles.greenPillText}>Live DB</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                <View style={{ flex: 1, minWidth: 140, backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E2E8F0' }}>
                  <Text style={{ fontSize: 10.5, color: '#64748B', fontFamily: 'Nohemi-Medium' }}>ACTIVE COMPANIES</Text>
                  <Text style={{ fontSize: 20, color: '#0F172A', fontFamily: 'Nohemi-Bold', marginTop: 4 }}>
                    {superAdminStats?.activeCompanies ?? 0} / {superAdminStats?.totalCompanies ?? 0}
                  </Text>
                </View>
                <View style={{ flex: 1, minWidth: 140, backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E2E8F0' }}>
                  <Text style={{ fontSize: 10.5, color: '#64748B', fontFamily: 'Nohemi-Medium' }}>UNIT OCCUPANCY</Text>
                  <Text style={{ fontSize: 20, color: '#2563EB', fontFamily: 'Nohemi-Bold', marginTop: 4 }}>
                    {superAdminStats?.occupiedUnits ?? 0} / {superAdminStats?.totalUnits ?? 0}
                  </Text>
                </View>
                <View style={{ flex: 1, minWidth: 140, backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E2E8F0' }}>
                  <Text style={{ fontSize: 10.5, color: '#64748B', fontFamily: 'Nohemi-Medium' }}>MONTHLY RENT (MRR)</Text>
                  <Text
                    style={{ fontSize: 20, color: '#059669', fontFamily: 'Nohemi-Bold', marginTop: 4 }}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                  >
                    {formatCurrency(superAdminStats?.mrr ?? 0)}
                  </Text>
                </View>
                <View style={{ flex: 1, minWidth: 140, backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E2E8F0' }}>
                  <Text style={{ fontSize: 10.5, color: '#64748B', fontFamily: 'Nohemi-Medium' }}>TOTAL COLLECTED</Text>
                  <Text
                    style={{ fontSize: 20, color: '#059669', fontFamily: 'Nohemi-Bold', marginTop: 4 }}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                  >
                    {formatCurrency(superAdminStats?.totalCollected ?? 0)}
                  </Text>
                </View>
                <View style={{ flex: 1, minWidth: 140, backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E2E8F0' }}>
                  <Text style={{ fontSize: 10.5, color: '#64748B', fontFamily: 'Nohemi-Medium' }}>OPEN MAINTENANCE</Text>
                  <Text style={{ fontSize: 20, color: '#D97706', fontFamily: 'Nohemi-Bold', marginTop: 4 }}>
                    {superAdminStats?.openMaintenance ?? 0}
                  </Text>
                </View>
                <View style={{ flex: 1, minWidth: 140, backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E2E8F0' }}>
                  <Text style={{ fontSize: 10.5, color: '#64748B', fontFamily: 'Nohemi-Medium' }}>PENDING INVOICES</Text>
                  <Text style={{ fontSize: 20, color: '#DC2626', fontFamily: 'Nohemi-Bold', marginTop: 4 }}>
                    {superAdminStats?.pendingInvoicesCount ?? 0}
                  </Text>
                </View>
              </View>
            </View>

            {/* 3. System Accounts Breakdown */}
            <View style={styles.premiumCard}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>System Accounts Breakdown ({superAdminStats?.activeUsers ?? 0} Active)</Text>
                <TouchableOpacity onPress={() => router.push('/owners' as any)}>
                  <Text style={{ fontSize: 12.5, color: '#2563EB', fontFamily: 'Nohemi-SemiBold' }}>Manage Owners →</Text>
                </TouchableOpacity>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {[
                  { label: 'Super Admins', count: superAdminStats?.roleCounts?.superAdmins ?? 0, color: '#7C3AED', bg: '#F5F3FF' },
                  { label: 'Owners', count: superAdminStats?.roleCounts?.owners ?? 0, color: '#059669', bg: '#ECFDF5' },
                  { label: 'Property Managers', count: superAdminStats?.roleCounts?.managers ?? 0, color: '#2563EB', bg: '#EFF6FF' },
                  { label: 'Tenants', count: superAdminStats?.roleCounts?.tenants ?? 0, color: '#0284C7', bg: '#F0F9FF' },
                  { label: 'Maintenance Staff', count: superAdminStats?.roleCounts?.staff ?? 0, color: '#D97706', bg: '#FFFBEB' },
                ].map((item) => (
                  <View key={item.label} style={{ flex: 1, minWidth: 130, backgroundColor: item.bg, borderRadius: 12, padding: 12 }}>
                    <Text style={{ fontSize: 11, color: '#475569', fontFamily: 'Nohemi-Medium' }}>{item.label}</Text>
                    <Text style={{ fontSize: 20, color: item.color, fontFamily: 'Nohemi-Bold', marginTop: 4 }}>{item.count}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* 4. Registered Properties & Quick Admin Actions */}
            <View style={styles.premiumCard}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>
                  Owner Portfolios ({superAdminStats?.ownerPortfolios?.length ?? 0})
                </Text>
              </View>
              {(superAdminStats?.ownerPortfolios?.length ?? 0) === 0 ? (
                <Text style={{ fontSize: 12.5, color: '#64748B', paddingVertical: 8 }}>
                  No owner accounts registered yet.
                </Text>
              ) : (
                <View style={{ gap: 8 }}>
                  {superAdminStats?.ownerPortfolios?.map((owner) => (
                    <View
                      key={owner.ownerId}
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingVertical: 8,
                        borderBottomWidth: 1,
                        borderBottomColor: '#F1F5F9',
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 13.5, color: '#0F172A', fontFamily: 'Nohemi-SemiBold' }}>
                          {owner.fullName}
                        </Text>
                        <Text style={{ fontSize: 11.5, color: '#64748B' }}>
                          {owner.email} • {owner.propertiesCount} Properties • {owner.assignedManagersCount} PMs • {owner.tenantsCount} Tenants
                        </Text>
                      </View>
                      <View
                        style={{
                          backgroundColor: owner.status === 'Active' ? '#ECFDF5' : '#FEF3C7',
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                          borderRadius: 999,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            color: owner.status === 'Active' ? '#059669' : '#B45309',
                            fontFamily: 'Nohemi-SemiBold',
                          }}
                        >
                          {owner.status}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.premiumCard}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Recent Properties & Portfolios</Text>
              </View>
              {(superAdminStats?.recentProperties?.length ?? 0) === 0 ? (
                <Text style={{ fontSize: 12.5, color: '#64748B', paddingVertical: 8 }}>
                  No properties registered across owner portfolios yet.
                </Text>
              ) : (
                <View style={{ gap: 8, marginBottom: 12 }}>
                  {superAdminStats?.recentProperties?.map((prop) => (
                    <View
                      key={prop.id}
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingVertical: 8,
                        borderBottomWidth: 1,
                        borderBottomColor: '#F1F5F9',
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 13.5, color: '#0F172A', fontFamily: 'Nohemi-SemiBold' }}>{prop.name}</Text>
                        <Text style={{ fontSize: 11.5, color: '#64748B' }}>{prop.city} • {prop.unitCount} Units</Text>
                      </View>
                      <View style={{ backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
                        <Text style={{ fontSize: 11, color: '#2563EB', fontFamily: 'Nohemi-SemiBold' }}>{prop.status}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                {[
                  { label: 'Users & Roles', icon: 'people-outline', route: '/settings' },
                ].map((act) => (
                  <TouchableOpacity
                    key={act.label}
                    onPress={() => router.push(act.route as any)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      backgroundColor: '#EFF6FF',
                      borderWidth: 1,
                      borderColor: '#BFDBFE',
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 10,
                    }}
                  >
                    <Ionicons name={act.icon as any} size={15} color="#2563EB" />
                    <Text style={{ fontSize: 12.5, color: '#1E40AF', fontFamily: 'Nohemi-SemiBold' }}>{act.label}</Text>
                  </TouchableOpacity>
                ))}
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
                  <Text style={styles.greenPillText}>{occupiedUnitsCount}/{totalUnitsCount} Units</Text>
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

              {cashflowSeries.map((d) =>
                d.month === selectedMonth ? (
                  <View key={d.key} style={styles.selectedMonthBanner}>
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
                {cashflowSeries.map((item) => {
                  const scale = maxCashflowValue > 0 ? maxCashflowValue : 1;
                  const incHeight = maxCashflowValue > 0 ? Math.max(4, Math.round((item.income / scale) * 120)) : 4;
                  const expHeight = maxCashflowValue > 0 ? Math.max(4, Math.round((item.expense / scale) * 120)) : 4;
                  const active = selectedMonth === item.month;

                  return (
                    <TouchableOpacity
                      key={item.key}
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
              {maxCashflowValue === 0 && (
                <Text style={[styles.cardSub, { textAlign: 'center', marginTop: 8 }]}>
                  No payment or expense transactions recorded in the last 6 months.
                </Text>
              )}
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
                      Rent collected (Trailing 6 months)
                    </Text>
                    <Text style={styles.cyanHighlightText}>
                      {formatCurrency(totalSixMonthIncome)}
                    </Text>
                  </View>

                  <View style={styles.areaBarsRow}>
                    {revenueGrowthSeries.map((pt) => (
                      <View key={pt.key} style={styles.areaCol}>
                        <View style={styles.areaTrack}>
                          <View
                            style={[
                              styles.areaFill,
                              { height: Math.max(4, Math.round(pt.pct * 115)) },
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
                      Current unit occupancy ({occupiedUnitsCount} of {totalUnitsCount} units)
                    </Text>
                    <Text style={styles.purpleHighlightText}>{occupancyRate}%</Text>
                  </View>

                  <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                    <Text style={styles.cardSub}>
                      Historical monthly occupancy trend is unavailable without snapshot history.
                    </Text>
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
                  {formatCurrency(pendingRentAmount)}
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
                  {openMaintenanceCount}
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
                  {expiringLeasesList.length}
                </Text>
                <Text style={styles.quickStatLabel} numberOfLines={1}>
                  Expiring Soon
                </Text>
                <Text style={styles.quickStatSub}>Next 60 days</Text>
              </TouchableOpacity>
            </View>

            {/* 6. PORTFOLIO LEASE COVERAGE & QUICK OPERATIONAL ACTIONS */}
            <View style={styles.premiumCard}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.cardTitle}>
                    Leased Unit Coverage & Quick Actions
                  </Text>
                  <Text style={styles.cardSub}>
                    {occupiedUnitsCount} of {totalUnitsCount} units leased ({occupancyRate}%)
                  </Text>
                </View>
                <View style={styles.greenPill}>
                  <Text style={styles.greenPillText}>{occupancyRate}% Leased</Text>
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
                    width: `${Math.max(0, Math.min(100, occupancyRate))}%`,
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
                  onPress={() => router.push('/communications' as any)}
                >
                  <Ionicons
                    name="chatbubbles-outline"
                    size={13}
                    color="#10B981"
                  />
                  <Text style={styles.opQuickBtnText}>Message Residents</Text>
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
                  onPress={() => router.push('/leasing' as any)}
                >
                  <Ionicons
                    name="document-text-outline"
                    size={13}
                    color="#F59E0B"
                  />
                  <Text style={styles.opQuickBtnText}>Manage Renewals</Text>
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
    </SafeAreaView>
  );
}

export default function DashboardScreen() {
  const [role, setRole] = useAppRole();
  const authRole = getAuthenticatedRoleSync();
  const [authState, setAuthState] = useState<'checking' | 'authenticated' | 'unauthenticated'>('checking');
  const [activeDashboard, setActiveDashboard] = useState<DashboardId>(
    (authRole as DashboardId) || (role as DashboardId) || 'owner'
  );

  const [ownerMenu] = useOwnerMenu();
  const [staffMenu] = useStaffMenu();
  const [tenantMenu] = useTenantMenu();

  useEffect(() => {
    let active = true;
    (async () => {
      const session = await readPersistedSession();
      if (!active) return;
      if (session.authenticated && session.role) {
        const lockedDashboard: DashboardId = session.role as DashboardId;
        setActiveDashboard(lockedDashboard);
        if (role !== session.role) {
          setRole(session.role);
        }
        setAuthState('authenticated');
        return;
      }
      setAuthState('unauthenticated');
    })();
    return () => {
      active = false;
    };
  }, [role, setRole]);

  if (authState === 'checking') {
    return (
      <SafeAreaView style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]} edges={['top']}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#1765F5" />
      </SafeAreaView>
    );
  }

  if (authState === 'unauthenticated') {
    return <Redirect href={'/(auth)/login' as any} />;
  }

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
    minWidth: 44,
    minHeight: 44,
    borderRadius: 10,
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
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    color: '#142544',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
    flexShrink: 1,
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
