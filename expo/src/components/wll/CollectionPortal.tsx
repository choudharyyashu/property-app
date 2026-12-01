import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  StyleSheet,
  Platform,
  useWindowDimensions,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppLanguage, roleStore, useCollectionMenu, CollectionPortalMenu } from '@/store/roleStore';
import { TenantInvoicesModule } from '@/components/wll/TenantInvoicesModule';
import { RentLedgerModule } from '@/components/wll/RentLedgerModule';
import { CollectionProfileModule } from '@/components/wll/CollectionProfileModule';
import { CollectionPaymentsModule } from '@/components/wll/CollectionPaymentsModule';
import { CollectionMoreDrawer } from '@/components/wll/CollectionMoreDrawer';
import { drawerStore } from '@/store/drawerStore';
import { paymentsStore } from '@/data/paymentsStore';
import { invoicesStore } from '@/data/invoicesStore';
import { apiFetch } from '@/config/api';
import { formatCurrency, useCurrency } from '@/store/currencyStore';

export interface OverdueAccount {
  id: string;
  tenantName: string;
  initials: string;
  unit: string;
  property: string;
  amount: number;
  daysPastDue: number;
  agingBracket: '1-30' | '31-60' | '60+';
  phone: string;
  lastContact: string;
  status: 'Grace Period' | 'Reminder Sent' | 'Demand Notice' | 'Legal Action';
  statusColor: string;
  statusBg: string;
  alertSent?: boolean;
}

export interface CashflowTransaction {
  id: string;
  date: string;
  type: 'Rent Payment' | 'Owner Payout' | 'Vendor Invoice';
  party: string;
  unitOrDesc: string;
  amount: number;
  direction: 'inflow' | 'outflow';
  status: 'Completed' | 'Pending';
}

const INITIAL_OVERDUE_ACCOUNTS: OverdueAccount[] = [
  {
    id: 'rj-1',
    tenantName: 'Robert Johnson',
    initials: 'RJ',
    unit: 'Unit 205',
    property: 'Sunset Villas',
    amount: 1450,
    daysPastDue: 12,
    agingBracket: '1-30',
    phone: '(512) 555-0145',
    lastContact: '1st notice call scheduled',
    status: 'Reminder Sent',
    statusColor: '#D97706',
    statusBg: '#FEF3C7',
    alertSent: false,
  },
  {
    id: 'ed-2',
    tenantName: 'Emily Davis',
    initials: 'ED',
    unit: 'Unit 104',
    property: 'Apex Heights',
    amount: 850,
    daysPastDue: 8,
    agingBracket: '1-30',
    phone: '(512) 555-0188',
    lastContact: 'Automated SMS sent on 1st',
    status: 'Grace Period',
    statusColor: '#2563EB',
    statusBg: '#EFF6FF',
    alertSent: false,
  },
  {
    id: 'ov-1',
    tenantName: 'Devon Brooks',
    initials: 'DB',
    unit: 'Suite 2B',
    property: 'Oakridge Residential',
    amount: 1500,
    daysPastDue: 18,
    agingBracket: '1-30',
    phone: '(512) 555-0193',
    lastContact: 'WhatsApp notice sent 2 days ago',
    status: 'Reminder Sent',
    statusColor: '#D97706',
    statusBg: '#FEF3C7',
    alertSent: false,
  },
  {
    id: 'ov-2',
    tenantName: 'Sarah Jenkins',
    initials: 'SJ',
    unit: 'Unit 404',
    property: 'Skyline Metro Lofts',
    amount: 2200,
    daysPastDue: 38,
    agingBracket: '31-60',
    phone: '(212) 555-0144',
    lastContact: 'Formal 3-Day notice delivered Oct 28',
    status: 'Demand Notice',
    statusColor: '#EA580C',
    statusBg: '#FFEDD5',
    alertSent: false,
  },
  {
    id: 'ov-3',
    tenantName: 'Carlos Ramirez',
    initials: 'CR',
    unit: 'Apt 12A',
    property: 'Sunset Gardens',
    amount: 1850,
    daysPastDue: 12,
    agingBracket: '1-30',
    phone: '(305) 555-0177',
    lastContact: 'SMS & Email invoice reminders active',
    status: 'Grace Period',
    statusColor: '#2563EB',
    statusBg: '#EFF6FF',
    alertSent: false,
  },
  {
    id: 'ov-4',
    tenantName: 'Robert Vance',
    initials: 'RV',
    unit: 'Penthouse 3',
    property: 'Bayview Luxury Lofts',
    amount: 4500,
    daysPastDue: 68,
    agingBracket: '60+',
    phone: '(415) 555-0182',
    lastContact: 'Escalated to legal attorney for eviction filing',
    status: 'Legal Action',
    statusColor: '#DC2626',
    statusBg: '#FEE2E2',
    alertSent: false,
  },
  {
    id: 'ov-6',
    tenantName: 'Marcus Cole',
    initials: 'MC',
    unit: 'Suite 5C',
    property: 'Skyline Metro Lofts',
    amount: 1450,
    daysPastDue: 45,
    agingBracket: '31-60',
    phone: '(212) 555-0163',
    lastContact: 'Promise to pay logged for Nov 5',
    status: 'Demand Notice',
    statusColor: '#EA580C',
    statusBg: '#FFEDD5',
    alertSent: false,
  },
];

const INITIAL_TRANSACTIONS: CashflowTransaction[] = [
  {
    id: 'tx-1',
    date: 'Nov 02, 2026',
    type: 'Rent Payment',
    party: 'Robert Johnson',
    unitOrDesc: 'Unit 205 • ACH Online',
    amount: 1200,
    direction: 'inflow',
    status: 'Completed',
  },
  {
    id: 'tx-2',
    date: 'Nov 01, 2026',
    type: 'Owner Payout',
    party: 'David Sterling (Owner)',
    unitOrDesc: 'Monthly Net Distribution',
    amount: 4500,
    direction: 'outflow',
    status: 'Completed',
  },
  {
    id: 'tx-3',
    date: 'Oct 30, 2026',
    type: 'Vendor Invoice',
    party: 'Rapid Plumbing Corp',
    unitOrDesc: 'WO-1045 Main Line Repair',
    amount: 750,
    direction: 'outflow',
    status: 'Completed',
  },
  {
    id: 'tx-4',
    date: 'Oct 29, 2026',
    type: 'Rent Payment',
    party: 'Emily Davis',
    unitOrDesc: 'Unit 104 • Online Portal',
    amount: 850,
    direction: 'inflow',
    status: 'Pending',
  },
  {
    id: 'tx-5',
    date: 'Oct 28, 2026',
    type: 'Owner Payout',
    party: 'Sarah Connor (Owner)',
    unitOrDesc: 'Apex Heights Distribution',
    amount: 900,
    direction: 'outflow',
    status: 'Completed',
  },
  {
    id: 'tx-6',
    date: 'Oct 25, 2026',
    type: 'Vendor Invoice',
    party: 'Apex HVAC Solutions',
    unitOrDesc: 'Seasonal Filter Replacements',
    amount: 420,
    direction: 'outflow',
    status: 'Completed',
  },
];

const CHART_MONTHS = [
  { m: 'Jun', inflow: 142000, outflow: 128000 },
  { m: 'Jul', inflow: 154000, outflow: 139000 },
  { m: 'Aug', inflow: 165000, outflow: 148000 },
  { m: 'Sep', inflow: 162000, outflow: 142000 },
  { m: 'Oct', inflow: 9500, outflow: 8400 },
  { m: 'Nov', inflow: 0, outflow: 0 },
];

export function CollectionPortalContent() {
  useCurrency();
  const [language, setLanguage] = useAppLanguage();
  const isES = language === 'ES';
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;

  const [activeMenu, setActiveMenu] = useCollectionMenu();
  const [activeBottomTab, setActiveBottomTab] = useState<'dashboard' | 'invoices' | 'payments' | 'ledger' | 'profile' | 'maintenance' | 'reports'>(
    (activeMenu as any) || 'dashboard'
  );

  useEffect(() => {
    if (activeMenu) {
      setActiveBottomTab(activeMenu as any);
    }
  }, [activeMenu]);
  const [showDrawer, setShowDrawer] = useState(false);

  // Data states
  const [accounts, setAccounts] = useState<OverdueAccount[]>(INITIAL_OVERDUE_ACCOUNTS);
  const [transactions, setTransactions] = useState<CashflowTransaction[]>(INITIAL_TRANSACTIONS);
  const [backendTotalCollected, setBackendTotalCollected] = useState<number | null>(null);

  const hydrateCollectionPortal = async () => {
    await Promise.all([
      invoicesStore.syncFromBackend(),
      paymentsStore.syncFromBackend(),
    ]);

    const invs = invoicesStore.getInvoices();
    const overdueList: OverdueAccount[] = invs
      .filter((inv) => inv.outstandingBalance > 0 && inv.status !== 'Paid')
      .map((inv) => {
        const parts = inv.tenantName.split(/\s+/).filter(Boolean);
        const initials =
          parts.length >= 2
            ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
            : inv.tenantName.slice(0, 2).toUpperCase();
        const bracket: '1-30' | '31-60' | '60+' =
          inv.daysOverdue > 60 ? '60+' : inv.daysOverdue > 30 ? '31-60' : '1-30';
        return {
          id: inv.id,
          tenantName: inv.tenantName,
          initials: initials || 'TN',
          unit: inv.unit,
          property: inv.propertyName,
          amount: inv.outstandingBalance,
          daysPastDue: inv.daysOverdue,
          agingBracket: bracket,
          phone: inv.tenantPhone || '',
          lastContact: `Due ${inv.dueDate}`,
          status: inv.daysOverdue > 30 ? 'Demand Notice' : inv.daysOverdue > 0 ? 'Reminder Sent' : 'Grace Period',
          statusColor: inv.daysOverdue > 30 ? '#EA580C' : inv.daysOverdue > 0 ? '#D97706' : '#2563EB',
          statusBg: inv.daysOverdue > 30 ? '#FFEDD5' : inv.daysOverdue > 0 ? '#FEF3C7' : '#EFF6FF',
          alertSent: false,
        };
      });
    if (overdueList.length > 0 || invs.length > 0) {
      setAccounts(overdueList);
    }

    const pays = paymentsStore.getPayments();
    if (pays.length > 0) {
      setTransactions(
        pays.map((p) => ({
          id: p.id,
          date: p.date,
          type: 'Rent Payment',
          party: p.tenantName,
          unitOrDesc: `${p.unit} • ${p.method}`,
          amount: p.amount,
          direction: 'inflow',
          status: p.status === 'Pending' ? 'Pending' : 'Completed',
        }))
      );
    }

    try {
      const dashRes = await apiFetch('/api/v1/billing/dashboard');
      if (dashRes.ok) {
        const dash = await dashRes.json();
        if (typeof dash?.collected === 'number') {
          setBackendTotalCollected(dash.collected);
        }
      }
    } catch {
      // Keep local summary
    }
  };

  useEffect(() => {
    void hydrateCollectionPortal();
  }, []);
  const [filterAging, setFilterAging] = useState<'all' | '1-30' | '31-60' | '60+'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<OverdueAccount | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [recordAmount, setRecordAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'ACH' | 'Card' | 'Cash / Money Order'>('ACH');

  // Interactive feedback & refresh states
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedChartPoint, setSelectedChartPoint] = useState<typeof CHART_MONTHS[0] | null>(CHART_MONTHS[2]); // Aug by default
  const spinValue = useRef(new Animated.Value(0)).current;

  // Filtered accounts
  const filteredAccounts = accounts.filter((acc) => {
    if (filterAging !== 'all' && acc.agingBracket !== filterAging) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      acc.tenantName.toLowerCase().includes(q) ||
      acc.unit.toLowerCase().includes(q) ||
      acc.property.toLowerCase().includes(q)
    );
  });

  const totalOverdue = accounts.reduce((sum, a) => sum + a.amount, 0);

  // Dynamic KPI calculations from authoritative records
  const totalCollections =
    backendTotalCollected !== null
      ? backendTotalCollected
      : paymentsStore.getPayments().reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalOwnerPayouts = transactions
    .filter((t) => t.type === 'Owner Payout')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalMaintenanceExpenses = transactions
    .filter((t) => t.type === 'Vendor Invoice')
    .reduce((sum, t) => sum + t.amount, 0);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const handleRefreshLedger = async () => {
    setIsRefreshing(true);
    spinValue.setValue(0);
    Animated.timing(spinValue, {
      toValue: 1,
      duration: 650,
      useNativeDriver: true,
    }).start();

    await hydrateCollectionPortal();
    setIsRefreshing(false);
    showToast(isES ? 'Métricas de flujo y cobros actualizadas.' : 'Cashflow & ledger metrics updated.');
  };

  const handleSendReminder = (acc: OverdueAccount) => {
    setAccounts((prev) =>
      prev.map((a) => (a.id === acc.id ? { ...a, alertSent: true } : a))
    );

    const alertTitle = isES ? 'Aviso de Cobranza Despachado' : 'Rent Notice Dispatched';
    const alertMsg = isES
      ? `Aviso oficial de alquiler vencido y recordatorio de WhatsApp enviados a ${acc.tenantName} (${acc.unit}) por ${formatCurrency(acc.amount)}.`
      : `Official overdue rent notice & WhatsApp alert dispatched to ${acc.tenantName} (${acc.unit}) for ${formatCurrency(acc.amount)}.`;

    if (Platform.OS === 'web') {
      showToast(alertMsg);
    } else {
      Alert.alert(alertTitle, alertMsg);
    }
  };

  const handleOpenPayment = (acc: OverdueAccount) => {
    setSelectedAccount(acc);
    setRecordAmount(acc.amount.toString());
    setShowPaymentModal(true);
  };

  const handleConfirmPayment = async () => {
    if (!selectedAccount) return;
    const paidVal = parseFloat(recordAmount) || selectedAccount.amount;

    const matchingInv = invoicesStore.getInvoiceById(selectedAccount.id);
    if (matchingInv) {
      const res = await invoicesStore.recordPaymentRemote(matchingInv, paidVal, paymentMethod);
      if (!res.success) {
        Alert.alert('Payment Failed', res.message);
        return;
      }
      await hydrateCollectionPortal();
    } else {
      setAccounts((prev) => prev.filter((a) => a.id !== selectedAccount.id));
      const newTx: CashflowTransaction = {
        id: `tx-${Date.now()}`,
        date: 'Just Now',
        type: 'Rent Payment',
        party: selectedAccount.tenantName,
        unitOrDesc: `${selectedAccount.unit} • ${paymentMethod}`,
        amount: paidVal,
        direction: 'inflow',
        status: 'Completed',
      };
      setTransactions((prev) => [newTx, ...prev]);
    }

    setShowPaymentModal(false);
    const successMsg = isES
      ? `Pago de ${formatCurrency(paidVal)} registrado para ${selectedAccount.tenantName}.`
      : `Recorded ${formatCurrency(paidVal)} collection payment for ${selectedAccount.tenantName}.`;

    if (Platform.OS === 'web') {
      showToast(successMsg);
    } else {
      Alert.alert(isES ? 'Pago Registrado' : 'Payment Cleared', successMsg);
    }
    setSelectedAccount(null);
  };

  const handleSignOut = () => {
    if (Platform.OS === 'web') {
      roleStore.setRole('property_manager');
      router.replace('/(auth)/login' as any);
    } else {
      Alert.alert(
        isES ? 'Cerrar Sesión' : 'Sign Out',
        isES ? '¿Desea salir del portal de cobranzas?' : 'Are you sure you want to sign out?',
        [
          { text: isES ? 'Cancelar' : 'Cancel', style: 'cancel' },
          {
            text: isES ? 'Cerrar Sesión' : 'Sign Out',
            style: 'destructive',
            onPress: () => {
              roleStore.setRole('property_manager');
              router.replace('/(auth)/login' as any);
            },
          },
        ]
      );
    }
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Top Delinquent follow-up items
  const followUpTenants = accounts.slice(0, 2);

  return (
    <View style={styles.root}>
      {/* Sky Ambient Background */}
      <View style={styles.bgSky} pointerEvents="none" />

      {/* Toast Notification Banner */}
      {toastMessage && (
        <View style={styles.toastContainer}>
          <Ionicons name="checkmark-circle" size={17} color="#FFFFFF" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      {/* Layout Wrapper: Clean App Layout (No Sidebar) */}
      <View style={styles.layoutRow}>
        {/* MAIN BODY AREA */}
        <View style={styles.mainContainer}>
          {/* HEADER BAR (Native Mobile Header with Master Menu Trigger) */}
          {(activeBottomTab === 'dashboard' || activeBottomTab === 'maintenance' || activeBottomTab === 'reports') && (
          <View style={styles.mobileHeaderBar}>
            {/* Left: Menu Trigger + Brand Icon + Title */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TouchableOpacity
                onPress={() => drawerStore.open('Accounting')}
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="menu" size={22} color="#1677F9" />
              </TouchableOpacity>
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
          </View>
          )}

          {/* SCROLLABLE DASHBOARD VIEW */}
          <ScrollView
            style={styles.mainScroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* PAGE TITLE & REFRESH ROW */}
            {(activeBottomTab === 'dashboard' || activeBottomTab === 'maintenance' || activeBottomTab === 'reports') && (
            <View style={styles.titleRow}>
              <View style={styles.titleTextCol}>
                <Text style={styles.pageMainTitle}>Cashflow & Collections</Text>
                <Text style={styles.pageSubTitle}>
                  Monitor tenant rent receipts, owner distribution payouts, and vendor repair payments.
                </Text>
              </View>

              {/* Refresh Ledger Button */}
              <TouchableOpacity
                style={styles.refreshBtn}
                onPress={handleRefreshLedger}
                activeOpacity={0.75}
              >
                <Animated.View style={{ transform: [{ rotate: spin }] }}>
                  <Ionicons name="refresh-outline" size={16} color="#2163EB" />
                </Animated.View>
                <Text style={styles.refreshBtnText}>
                  {isRefreshing ? (isES ? 'Cargando...' : 'Refreshing...') : 'Refresh'}
                </Text>
              </TouchableOpacity>
            </View>
            )}

            {/* ======================================================== */}
            {/* TAB: DASHBOARD (MAIN OVERVIEW SCREEN) */}
            {/* ======================================================== */}
            {activeBottomTab === 'dashboard' && (
              <>
                {/* 4 FINANCIAL KPI CARDS (2x2 GRID) */}
                <View style={styles.kpiGrid}>
                  {/* Card 1: TENANT COLLECTIONS */}
                  <TouchableOpacity
                    style={[styles.kpiCard, styles.cardShadow]}
                    activeOpacity={0.75}
                    onPress={() => {
                      setActiveBottomTab('payments');
                      setActiveMenu('payments');
                    }}
                  >
                    <View style={styles.kpiHeaderRow}>
                      <View style={styles.kpiIconSquare}>
                        <Ionicons name="person" size={16} color="#2163EB" />
                      </View>
                      <View style={styles.kpiChevronCircle}>
                        <Ionicons name="chevron-forward" size={13} color="#2163EB" />
                      </View>
                    </View>
                    <Text style={styles.kpiLabel}>TENANT COLLECTIONS</Text>
                    <Text style={styles.kpiValue}>{formatCurrency(totalCollections)}</Text>
                    <View style={styles.kpiFooterRow}>
                      <View style={styles.kpiTrendGreenPill}>
                        <Ionicons name="arrow-up" size={11} color="#16A34A" />
                        <Text style={styles.kpiTrendGreenText}>+12.4%</Text>
                      </View>
                      <Text style={styles.kpiSubtext}>Tap to view receipts</Text>
                    </View>
                  </TouchableOpacity>

                  {/* Card 2: TENANT OVERDUE BALANCE */}
                  <TouchableOpacity
                    style={[styles.kpiCard, styles.cardShadow]}
                    activeOpacity={0.75}
                    onPress={() => {
                      setActiveBottomTab('invoices');
                      setActiveMenu('invoices');
                    }}
                  >
                    <View style={styles.kpiHeaderRow}>
                      <View style={styles.kpiIconSquare}>
                        <Ionicons name="card" size={16} color="#2163EB" />
                      </View>
                      <View style={styles.kpiChevronCircle}>
                        <Ionicons name="chevron-forward" size={13} color="#2163EB" />
                      </View>
                    </View>
                    <Text style={styles.kpiLabel}>TENANT OVERDUE BALANCE</Text>
                    <Text style={styles.kpiValue}>${totalOverdue === 0 ? '0' : totalOverdue.toLocaleString()}</Text>
                    <View style={styles.kpiFooterRow}>
                      <View style={styles.kpiTrendRedPill}>
                        <Ionicons name="arrow-down" size={11} color="#DC2626" />
                        <Text style={styles.kpiTrendRedText}>-8.5%</Text>
                      </View>
                      <Text style={styles.kpiSubtext}>Tap to inspect invoices</Text>
                    </View>
                  </TouchableOpacity>

                  {/* Card 3: OWNER PAYOUTS */}
                  <TouchableOpacity
                    style={[styles.kpiCard, styles.cardShadow]}
                    activeOpacity={0.75}
                    onPress={() => {
                      setActiveBottomTab('ledger');
                      setActiveMenu('ledger');
                    }}
                  >
                    <View style={styles.kpiHeaderRow}>
                      <View style={styles.kpiIconSquare}>
                        <Ionicons name="business" size={16} color="#2163EB" />
                      </View>
                      <View style={styles.kpiChevronCircle}>
                        <Ionicons name="chevron-forward" size={13} color="#2163EB" />
                      </View>
                    </View>
                    <Text style={styles.kpiLabel}>OWNER PAYOUTS</Text>
                    <Text style={styles.kpiValue}>{formatCurrency(totalOwnerPayouts)}</Text>
                    <Text style={styles.kpiBottomNote}>Tap to audit payouts ledger</Text>
                  </TouchableOpacity>

                  {/* Card 4: MAINTENANCE EXPENSES */}
                  <TouchableOpacity
                    style={[styles.kpiCard, styles.cardShadow]}
                    activeOpacity={0.75}
                    onPress={() => {
                      setActiveBottomTab('maintenance');
                      setActiveMenu('maintenance');
                    }}
                  >
                    <View style={styles.kpiHeaderRow}>
                      <View style={styles.kpiIconSquare}>
                        <Ionicons name="build" size={16} color="#2163EB" />
                      </View>
                      <View style={styles.kpiChevronCircle}>
                        <Ionicons name="chevron-forward" size={13} color="#2163EB" />
                      </View>
                    </View>
                    <Text style={styles.kpiLabel}>MAINTENANCE EXPENSES</Text>
                    <Text style={styles.kpiValue}>{formatCurrency(totalMaintenanceExpenses)}</Text>
                    <Text style={styles.kpiBottomNote}>Tap to view vendor work orders</Text>
                  </TouchableOpacity>
                </View>

                {/* ======================================================== */}
                {/* CASHFLOW INFLOW VS OUTFLOW GLOWING CHART */}
                {/* ======================================================== */}
                <View style={[styles.chartCard, styles.cardShadow]}>
                  {/* Chart Title & Subtitle */}
                  <View style={styles.chartHeader}>
                    <View style={styles.chartTitleRow}>
                      <Ionicons name="trending-up" size={18} color="#2163EB" />
                      <Text style={styles.chartTitle}>Cashflow Inflow vs Outflow</Text>
                    </View>
                    <Text style={styles.chartSubtitle}>
                      Comparison of monthly rent collected vs payouts and expenses
                    </Text>
                  </View>

                  {/* Legend Row */}
                  <View style={styles.chartLegendRow}>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: '#0284C7' }]} />
                      <Text style={styles.legendText}>Inflow (Rent)</Text>
                    </View>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: '#1E3A8A' }]} />
                      <Text style={styles.legendText}>Outflow (Payouts)</Text>
                    </View>
                  </View>

                  {/* SVG Chart Graphic */}
                  <View style={styles.chartGraphicContainer}>
                    {/* Y-Axis Labels */}
                    <View style={styles.yAxisLabelsCol}>
                      <Text style={styles.axisLabel}>200k</Text>
                      <Text style={styles.axisLabel}>150k</Text>
                      <Text style={styles.axisLabel}>100k</Text>
                      <Text style={styles.axisLabel}>50k</Text>
                      <Text style={styles.axisLabel}>0</Text>
                    </View>

                    {/* Chart Plot Area */}
                    <View style={styles.plotArea}>
                      {/* Horizontal Gridlines */}
                      <View style={[styles.gridLine, { top: '0%' }]} />
                      <View style={[styles.gridLine, { top: '25%' }]} />
                      <View style={[styles.gridLine, { top: '50%' }]} />
                      <View style={[styles.gridLine, { top: '75%' }]} />
                      <View style={[styles.gridLine, { top: '100%' }]} />

                      {/* Web SVG Curve Rendering */}
                      {Platform.OS === 'web' ? (
                        <svg
                          viewBox="0 0 340 140"
                          style={{
                            width: '100%',
                            height: 140,
                            overflow: 'visible',
                            position: 'absolute',
                            left: 0,
                            top: 0,
                          }}
                        >
                          <defs>
                            <linearGradient id="inflowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#0284C7" stopOpacity="0.32" />
                              <stop offset="70%" stopColor="#38BDF8" stopOpacity="0.10" />
                              <stop offset="100%" stopColor="#EFF6FF" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>

                          {/* Area Fill Under Inflow Curve */}
                          <path
                            d="M 15 42 C 60 38, 120 32, 170 30 C 220 28, 250 32, 275 60 C 295 105, 310 135, 330 138 L 330 140 L 15 140 Z"
                            fill="url(#inflowGrad)"
                          />

                          {/* Outflow Curve (Dark Navy) */}
                          <path
                            d="M 15 54 C 60 50, 120 44, 170 42 C 220 40, 250 48, 275 75 C 295 115, 310 138, 330 140"
                            fill="none"
                            stroke="#1E3A8A"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />

                          {/* Inflow Curve (Bright Blue / Cyan) */}
                          <path
                            d="M 15 42 C 60 38, 120 32, 170 30 C 220 28, 250 32, 275 60 C 295 105, 310 135, 330 138"
                            fill="none"
                            stroke="#0284C7"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                          />

                          {/* Data Points on Inflow Curve */}
                          <circle cx="15" cy="42" r="3.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1.5" />
                          <circle cx="78" cy="37" r="3.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1.5" />
                          <circle cx="142" cy="31" r="3.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1.5" />
                          <circle cx="205" cy="30" r="3.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1.5" />
                          <circle cx="268" cy="132" r="3.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1.5" />
                          <circle cx="330" cy="138" r="3.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1.5" />

                          {/* Data Points on Outflow Curve */}
                          <circle cx="15" cy="54" r="3" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1.5" />
                          <circle cx="78" cy="48" r="3" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1.5" />
                          <circle cx="142" cy="43" r="3" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1.5" />
                          <circle cx="205" cy="42" r="3" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1.5" />
                          <circle cx="268" cy="135" r="3" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1.5" />
                          <circle cx="330" cy="140" r="3" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1.5" />
                        </svg>
                      ) : (
                        /* Native Android/iOS View-Based Curve Simulation */
                        <View style={styles.nativeChartFallback}>
                          {CHART_MONTHS.map((pt, idx) => {
                            const inflowHeight = (pt.inflow / 200000) * 120;
                            const outflowHeight = (pt.outflow / 200000) * 120;
                            return (
                              <TouchableOpacity
                                key={pt.m}
                                style={styles.nativeChartCol}
                                onPress={() => setSelectedChartPoint(pt)}
                                activeOpacity={0.7}
                              >
                                <View style={styles.nativeBarsWrap}>
                                  <View style={[styles.nativeBarInflow, { height: Math.max(inflowHeight, 4) }]} />
                                  <View style={[styles.nativeBarOutflow, { height: Math.max(outflowHeight, 4) }]} />
                                </View>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      )}
                    </View>
                  </View>

                  {/* X-Axis Month Labels */}
                  <View style={styles.xAxisRow}>
                    {CHART_MONTHS.map((item) => (
                      <TouchableOpacity
                        key={item.m}
                        style={styles.xMonthLabelBtn}
                        onPress={() => setSelectedChartPoint(item)}
                      >
                        <Text
                          style={[
                            styles.xMonthLabel,
                            selectedChartPoint?.m === item.m && styles.xMonthLabelActive,
                          ]}
                        >
                          {item.m}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Dynamic Tooltip / Inspect Details */}
                  {selectedChartPoint && (
                    <View style={styles.chartInspectPill}>
                      <Text style={styles.inspectPillText}>
                        <Text style={{ fontWeight: '800', color: '#1E293B' }}>{selectedChartPoint.m}:</Text>{' '}
                        Inflow: <Text style={{ color: '#0284C7', fontWeight: '800' }}>{formatCurrency(selectedChartPoint.inflow)}</Text>{' '}
                        • Outflow: <Text style={{ color: '#1E3A8A', fontWeight: '800' }}>{formatCurrency(selectedChartPoint.outflow)}</Text>
                      </Text>
                    </View>
                  )}
                </View>

                {/* ======================================================== */}
                {/* FOLLOW-UP REQUIRED CARD (DELINQUENT TENANTS) */}
                {/* ======================================================== */}
                <View style={[styles.followUpCard, styles.cardShadow]}>
                  {/* Card Header */}
                  <View style={styles.followUpHeader}>
                    <View style={styles.followUpTitleRow}>
                      <Ionicons name="calendar-outline" size={18} color="#2163EB" />
                      <Text style={styles.followUpTitle}>Follow-Up Required</Text>
                    </View>
                    <Text style={styles.followUpSubtitle}>
                      Tenants with outstanding balances requiring contact
                    </Text>
                  </View>

                  {/* Tenant List */}
                  {followUpTenants.map((tenant, idx) => (
                    <React.Fragment key={tenant.id}>
                      {idx > 0 && <View style={styles.followUpDivider} />}
                      <View style={styles.followUpRow}>
                        {/* Avatar Circle */}
                        <View style={styles.tenantAvatarCircle}>
                          <Text style={styles.tenantAvatarText}>{tenant.initials}</Text>
                        </View>

                        {/* Tenant Name and Late Tag */}
                        <View style={styles.tenantInfoCol}>
                          <Text style={styles.tenantNameText}>{tenant.tenantName}</Text>
                          <Text style={styles.unitLateText}>
                            {tenant.unit} • <Text style={styles.daysLateRed}>{tenant.daysPastDue} days late</Text>
                          </Text>
                        </View>

                        {/* Right Amount & Send Alert Button */}
                        <View style={styles.tenantActionCol}>
                          <Text style={styles.overdueAmountRed}>{formatCurrency(tenant.amount)}</Text>
                          <TouchableOpacity
                            style={[
                              styles.sendAlertBtn,
                              tenant.alertSent && styles.sendAlertBtnSuccess,
                            ]}
                            onPress={() => handleSendReminder(tenant)}
                            activeOpacity={0.75}
                          >
                            <Ionicons
                              name={tenant.alertSent ? 'checkmark-circle' : 'mail-outline'}
                              size={13}
                              color={tenant.alertSent ? '#16A34A' : '#2163EB'}
                            />
                            <Text
                              style={[
                                styles.sendAlertBtnText,
                                tenant.alertSent && styles.sendAlertBtnTextSuccess,
                              ]}
                            >
                              {tenant.alertSent ? 'Alert Sent' : 'Send Alert'}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </React.Fragment>
                  ))}
                </View>

                {/* ======================================================== */}
                {/* RECENT CASHFLOW TRANSACTIONS AUDIT LEDGER */}
                {/* ======================================================== */}
                <View style={[styles.auditLedgerCard, styles.cardShadow]}>
                  <View style={styles.ledgerHeaderRow}>
                    <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                      <Text style={styles.ledgerTitle}>Recent Cashflow & Transactions</Text>
                      <Text style={styles.ledgerSubtitle}>
                        Audit trail of latest tenant rent deposits and vendor payments
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setActiveBottomTab('invoices')}
                      activeOpacity={0.7}
                      style={{ flexShrink: 0 }}
                    >
                      <Text style={styles.viewAllInvoicesLink}>View All</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.transactionsList}>
                    {transactions.slice(0, 4).map((tx, idx) => (
                      <View key={tx.id} style={styles.transactionItem}>
                        <View style={styles.txIconSquare}>
                          <Ionicons
                            name={
                              tx.type === 'Rent Payment'
                                ? 'arrow-down-circle'
                                : tx.type === 'Owner Payout'
                                ? 'business'
                                : 'build'
                            }
                            size={16}
                            color={tx.direction === 'inflow' ? '#16A34A' : '#DC2626'}
                          />
                        </View>

                        <View style={styles.txDetailsCol}>
                          <Text style={styles.txPartyText}>{tx.party}</Text>
                          <Text style={styles.txSubText}>
                            {tx.unitOrDesc} • <Text style={{ color: '#94A3B8' }}>{tx.date}</Text>
                          </Text>
                        </View>

                        <View style={styles.txAmountCol}>
                          <Text
                            style={[
                              styles.txAmountText,
                              { color: tx.direction === 'inflow' ? '#16A34A' : '#DC2626' },
                            ]}
                          >
                            {tx.direction === 'inflow' ? '+' : '-'}${tx.amount.toLocaleString()}
                          </Text>
                          <View
                            style={[
                              styles.txStatusPill,
                              tx.status === 'Completed'
                                ? styles.txStatusPillDone
                                : styles.txStatusPillPending,
                            ]}
                          >
                            <Text
                              style={[
                                styles.txStatusPillText,
                                tx.status === 'Completed'
                                  ? styles.txStatusTextDone
                                  : styles.txStatusTextPending,
                              ]}
                            >
                              {tx.status}
                            </Text>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              </>
            )}

            {/* ======================================================== */}
            {/* TAB: INVOICES (FULL MOBILE INVOICES MODULE) */}
            {/* ======================================================== */}
            {activeBottomTab === 'invoices' && (
              <TenantInvoicesModule
                onNavigateTab={(tab) => {
                  if (tab === 'dashboard') {
                    setActiveBottomTab('dashboard');
                    setActiveMenu('dashboard');
                  } else if (tab === 'ledger') {
                    setActiveBottomTab('ledger');
                    setActiveMenu('ledger');
                  } else if (tab === 'payments') {
                    setActiveBottomTab('payments');
                    setActiveMenu('payments');
                  } else if (tab === 'profile') {
                    setActiveBottomTab('profile');
                    setActiveMenu('profile');
                  }
                }}
                onOpenMore={() => setShowDrawer(true)}
              />
            )}

            {/* ======================================================== */}
            {/* TAB: PAYMENTS (FULL MOBILE PAYMENTS MODULE) */}
            {/* ======================================================== */}
            {activeBottomTab === 'payments' && (
              <CollectionPaymentsModule
                onNavigateTab={(tab) => {
                  if (tab === 'dashboard') {
                    setActiveBottomTab('dashboard');
                    setActiveMenu('dashboard');
                  } else if (tab === 'invoices') {
                    setActiveBottomTab('invoices');
                    setActiveMenu('invoices');
                  } else if (tab === 'ledger') {
                    setActiveBottomTab('ledger');
                    setActiveMenu('ledger');
                  } else if (tab === 'profile') {
                    setActiveBottomTab('profile');
                    setActiveMenu('profile');
                  }
                }}
                onOpenMore={() => setShowDrawer(true)}
              />
            )}

            {/* ======================================================== */}
            {/* TAB: LEDGER (FULL MOBILE RENT LEDGER MODULE) */}
            {/* ======================================================== */}
            {activeBottomTab === 'ledger' && (
              <RentLedgerModule
                onNavigateTab={(tab) => {
                  if (tab === 'dashboard') {
                    setActiveBottomTab('dashboard');
                    setActiveMenu('dashboard');
                  } else if (tab === 'invoices') {
                    setActiveBottomTab('invoices');
                    setActiveMenu('invoices');
                  } else if (tab === 'payments') {
                    setActiveBottomTab('payments');
                    setActiveMenu('payments');
                  } else if (tab === 'profile') {
                    setActiveBottomTab('profile');
                    setActiveMenu('profile');
                  }
                }}
                onOpenMore={() => setShowDrawer(true)}
              />
            )}

            {/* ======================================================== */}
            {/* TAB: PROFILE (FULL MOBILE PROFILE & SECURITY MODULE) */}
            {/* ======================================================== */}
            {activeBottomTab === 'profile' && (
              <CollectionProfileModule
                onNavigateTab={(tab) => {
                  if (tab === 'dashboard') {
                    setActiveBottomTab('dashboard');
                    setActiveMenu('dashboard');
                  } else if (tab === 'invoices') {
                    setActiveBottomTab('invoices');
                    setActiveMenu('invoices');
                  } else if (tab === 'payments') {
                    setActiveBottomTab('payments');
                    setActiveMenu('payments');
                  } else if (tab === 'ledger') {
                    setActiveBottomTab('ledger');
                    setActiveMenu('ledger');
                  }
                }}
                onOpenMore={() => setShowDrawer(true)}
              />
            )}

            {/* ======================================================== */}
            {/* TAB: MAINTENANCE (VENDOR EXPENSES) */}
            {/* ======================================================== */}
            {activeBottomTab === 'maintenance' && (
              <View style={styles.maintenanceTabWrap}>
                <View style={[styles.maintSummaryCard, styles.cardShadow]}>
                  <View style={styles.maintSummaryTop}>
                    <Ionicons name="build" size={20} color="#2163EB" />
                    <Text style={styles.maintSummaryTitle}>Vendor Maintenance Invoices</Text>
                  </View>
                  <Text style={styles.maintSummarySubtitle}>
                    All contractor and repair payments dispatched for property work orders.
                  </Text>
                </View>

                {[
                  { id: 'v-1', vendor: 'Rapid Plumbing Corp', work: 'WO-1045 Main Line Repair', cost: '$750', status: 'Paid', date: 'Oct 30, 2026' },
                  { id: 'v-2', vendor: 'Apex HVAC Solutions', work: 'WO-1042 Seasonal Filter Service', cost: '$420', status: 'Paid', date: 'Oct 25, 2026' },
                  { id: 'v-3', vendor: 'Elite Electricians LLC', work: 'WO-1039 Breaker Box Upgrade', cost: '$680', status: 'Pending Approval', date: 'Oct 22, 2026' },
                ].map((item) => (
                  <View key={item.id} style={[styles.vendorInvoiceCard, styles.cardShadow]}>
                    <View style={styles.vendorTopRow}>
                      <Text style={styles.vendorName}>{item.vendor}</Text>
                      <Text style={styles.vendorCost}>{item.cost}</Text>
                    </View>
                    <Text style={styles.vendorWork}>{item.work}</Text>
                    <View style={styles.vendorBottomRow}>
                      <Text style={styles.vendorDate}>{item.date}</Text>
                      <View style={[styles.vendorStatusBadge, item.status === 'Paid' ? styles.vendorStatusPaid : styles.vendorStatusPending]}>
                        <Text style={[styles.vendorStatusText, item.status === 'Paid' ? styles.vendorStatusTextPaid : styles.vendorStatusTextPending]}>
                          {item.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* ======================================================== */}
            {/* TAB: REPORTS (FINANCIAL ANALYTICS) */}
            {/* ======================================================== */}
            {activeBottomTab === 'reports' && (
              <View style={styles.reportsTabWrap}>
                <View style={[styles.agingCard, styles.cardShadow]}>
                  <Text style={styles.agingTitle}>DELINQUENCY AGING BREAKDOWN</Text>
                  <View style={styles.agingRow}>
                    <View style={styles.agingBox}>
                      <Text style={styles.agingBracket}>1 - 30 DAYS</Text>
                      <Text style={[styles.agingAmount, { color: '#2563EB' }]}>$7,200</Text>
                      <Text style={styles.agingCount}>4 Units (Grace)</Text>
                    </View>
                    <View style={styles.agingDivider} />
                    <View style={styles.agingBox}>
                      <Text style={styles.agingBracket}>31 - 60 DAYS</Text>
                      <Text style={[styles.agingAmount, { color: '#EA580C' }]}>$4,800</Text>
                      <Text style={styles.agingCount}>3 Units (Demands)</Text>
                    </View>
                    <View style={styles.agingDivider} />
                    <View style={styles.agingBox}>
                      <Text style={styles.agingBracket}>60+ DAYS</Text>
                      <Text style={[styles.agingAmount, { color: '#DC2626' }]}>$2,250</Text>
                      <Text style={styles.agingCount}>1 Unit (Eviction)</Text>
                    </View>
                  </View>
                </View>

                <View style={[styles.recoveryKpiCard, styles.cardShadow]}>
                  <View style={styles.recoveryTop}>
                    <Ionicons name="pie-chart" size={20} color="#059669" />
                    <Text style={styles.recoveryTitle}>Collection Recovery SLA</Text>
                  </View>
                  <Text style={styles.recoveryVal}>94.2%</Text>
                  <Text style={styles.recoverySub}>Target SLA: 92.0% • 12 accounts recovered this month</Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* ======================================================== */}
          {/* MOBILE BOTTOM NAVIGATION BAR (MATCHING SCREENSHOT) */}
          {/* ======================================================== */}
          {activeBottomTab !== 'invoices' &&
            activeBottomTab !== 'payments' &&
            activeBottomTab !== 'ledger' &&
            activeBottomTab !== 'profile' && (
              <View style={styles.bottomTabBar}>
                {/* Tab 1: Dashboard */}
                <TouchableOpacity
                  style={[
                    styles.tabItem,
                    activeBottomTab === 'dashboard' && styles.tabItemActivePill,
                  ]}
                  onPress={() => {
                    setActiveBottomTab('dashboard');
                    setActiveMenu('dashboard');
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="home"
                    size={18}
                    color={activeBottomTab === 'dashboard' ? '#1677F9' : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.tabLabel,
                      activeBottomTab === 'dashboard' && styles.tabLabelActive,
                    ]}
                  >
                    Dashboard
                  </Text>
                </TouchableOpacity>

                {/* Tab 2: Invoices */}
                <TouchableOpacity
                  style={styles.tabItem}
                  onPress={() => {
                    setActiveBottomTab('invoices');
                    setActiveMenu('invoices');
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="document-text-outline"
                    size={18}
                    color="#64748B"
                  />
                  <Text style={styles.tabLabel}>Invoices</Text>
                </TouchableOpacity>

                {/* Tab 3: Payments */}
                <TouchableOpacity
                  style={styles.tabItem}
                  onPress={() => {
                    setActiveBottomTab('payments');
                    setActiveMenu('payments');
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="card-outline"
                    size={18}
                    color="#64748B"
                  />
                  <Text style={styles.tabLabel}>Payments</Text>
                </TouchableOpacity>

                {/* Tab 4: Ledger */}
                <TouchableOpacity
                  style={styles.tabItem}
                  onPress={() => {
                    setActiveBottomTab('ledger');
                    setActiveMenu('ledger');
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="book-outline"
                    size={18}
                    color="#64748B"
                  />
                  <Text style={styles.tabLabel}>Ledger</Text>
                </TouchableOpacity>

                {/* Tab 5: More */}
                <TouchableOpacity
                  style={styles.tabItem}
                  onPress={() => setShowDrawer(true)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="ellipsis-horizontal"
                    size={20}
                    color="#64748B"
                  />
                  <Text style={styles.tabLabel}>{isES ? 'Más' : 'More'}</Text>
                </TouchableOpacity>
              </View>
            )}
        </View>
      </View>

      {/* ======================================================== */}
      {/* RECORD PAYMENT MODAL */}
      {/* ======================================================== */}
      {showPaymentModal && selectedAccount && (
        <Modal visible={true} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, styles.cardShadow]}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>Record Collection Payment</Text>
                  <Text style={styles.modalSub}>
                    {selectedAccount.tenantName} • {selectedAccount.unit}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              <View style={styles.modalInputGroup}>
                <Text style={styles.modalInputLabel}>AMOUNT COLLECTED ($)</Text>
                <TextInput
                  style={styles.modalTextInput}
                  value={recordAmount}
                  onChangeText={setRecordAmount}
                  keyboardType="numeric"
                  placeholder="0.00"
                />
              </View>

              <View style={styles.modalInputGroup}>
                <Text style={styles.modalInputLabel}>PAYMENT METHOD</Text>
                <View style={styles.methodRow}>
                  {(['ACH', 'Card', 'Cash / Money Order'] as const).map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[
                        styles.methodPill,
                        paymentMethod === m && styles.methodPillActive,
                      ]}
                      onPress={() => setPaymentMethod(m)}
                    >
                      <Text
                        style={[
                          styles.methodText,
                          paymentMethod === m && styles.methodTextActive,
                        ]}
                      >
                        {m}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                style={styles.confirmPayBtn}
                onPress={handleConfirmPayment}
                activeOpacity={0.8}
              >
                <Ionicons name="checkmark-circle" size={17} color="#FFFFFF" />
                <Text style={styles.confirmPayText}>Confirm & Clear Arrears</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* ======================================================== */}
      {/* MOBILE MORE MENU DRAWER */}
      {/* ======================================================== */}
      <CollectionMoreDrawer
        visible={showDrawer}
        onClose={() => setShowDrawer(false)}
        activeMenu={activeMenu as any}
        onSelectMenu={(menu) => {
          setActiveMenu(menu);
          setActiveBottomTab(menu);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
  bgSky: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 280,
    backgroundColor: '#DBEAFE',
    opacity: 0.45,
  },
  toastContainer: {
    position: 'absolute',
    top: 14,
    left: 20,
    right: 20,
    zIndex: 999,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
    flex: 1,
  },
  layoutRow: {
    flex: 1,
    flexDirection: 'row',
  },
  desktopSidebar: {
    width: 260,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: '#DCE7F5',
    padding: 20,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  sidebarBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 24,
  },
  brandIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#2163EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarBrandTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  sidebarBrandBadge: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#2163EB',
    letterSpacing: 0.5,
  },
  sidebarNavList: {
    gap: 6,
    flex: 1,
  },
  sidebarNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  sidebarNavItemActive: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  sidebarNavText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  sidebarNavTextActive: {
    color: '#2163EB',
    fontWeight: '700',
  },
  sidebarFooter: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 16,
    gap: 10,
  },
  sidebarLangBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  sidebarLangText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#2163EB',
  },
  sidebarSignOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  sidebarSignOutText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
  mainContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  headerBrandIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE7F5',
  },
  hamburgerBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBrandText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2163EB',
    letterSpacing: -0.3,
  },
  headerRightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bellBtn: {
    position: 'relative',
    padding: 2,
  },
  bellBadge: {
    position: 'absolute',
    top: -2,
    right: -4,
    backgroundColor: '#DC2626',
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  bellBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  avatarCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#2163EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainScroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  titleTextCol: {
    flex: 1,
  },
  pageMainTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.4,
  },
  pageSubTitle: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 3,
    lineHeight: 18,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: 2,
  },
  refreshBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2163EB',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  kpiCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  kpiHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  kpiIconSquare: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiChevronCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#1E293B',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  kpiFooterRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  kpiTrendGreenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 5,
  },
  kpiTrendGreenText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#16A34A',
  },
  kpiTrendRedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 5,
  },
  kpiTrendRedText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#DC2626',
  },
  kpiSubtext: {
    fontSize: 10,
    color: '#64748B',
    flex: 1,
  },
  kpiBottomNote: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 6,
    fontWeight: '500',
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  chartHeader: {
    marginBottom: 10,
  },
  chartTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  chartSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  chartLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  chartGraphicContainer: {
    flexDirection: 'row',
    height: 140,
    position: 'relative',
    marginBottom: 6,
  },
  yAxisLabelsCol: {
    width: 34,
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  axisLabel: {
    fontSize: 9.5,
    color: '#94A3B8',
    fontWeight: '600',
  },
  plotArea: {
    flex: 1,
    position: 'relative',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  nativeChartFallback: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingBottom: 2,
  },
  nativeChartCol: {
    alignItems: 'center',
    flex: 1,
  },
  nativeBarsWrap: {
    flexDirection: 'row',
    gap: 3,
    alignItems: 'flex-end',
  },
  nativeBarInflow: {
    width: 8,
    backgroundColor: '#0284C7',
    borderRadius: 3,
  },
  nativeBarOutflow: {
    width: 8,
    backgroundColor: '#1E3A8A',
    borderRadius: 3,
  },
  xAxisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 36,
    paddingRight: 6,
    marginTop: 4,
  },
  xMonthLabelBtn: {
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  xMonthLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  xMonthLabelActive: {
    color: '#2163EB',
    fontWeight: '800',
  },
  chartInspectPill: {
    marginTop: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 10,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  inspectPillText: {
    fontSize: 11,
    color: '#475569',
  },
  followUpCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  followUpHeader: {
    marginBottom: 14,
  },
  followUpTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  followUpTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  followUpSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  followUpDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  followUpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tenantAvatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tenantAvatarText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#2163EB',
  },
  tenantInfoCol: {
    flex: 1,
  },
  tenantNameText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  unitLateText: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  daysLateRed: {
    color: '#DC2626',
    fontWeight: '700',
  },
  tenantActionCol: {
    alignItems: 'flex-end',
  },
  overdueAmountRed: {
    fontSize: 15,
    fontWeight: '900',
    color: '#DC2626',
    marginBottom: 3,
  },
  sendAlertBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sendAlertBtnSuccess: {
    opacity: 0.9,
  },
  sendAlertBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2163EB',
  },
  sendAlertBtnTextSuccess: {
    color: '#16A34A',
  },
  auditLedgerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  ledgerHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 14,
  },
  ledgerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  ledgerSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  viewAllInvoicesLink: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2163EB',
  },
  transactionsList: {
    gap: 12,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  txIconSquare: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txDetailsCol: {
    flex: 1,
  },
  txPartyText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  txSubText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  txAmountCol: {
    alignItems: 'flex-end',
  },
  txAmountText: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  txStatusPill: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
    marginTop: 2,
  },
  txStatusPillDone: {
    backgroundColor: '#DCFCE7',
  },
  txStatusPillPending: {
    backgroundColor: '#FEF3C7',
  },
  txStatusPillText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  txStatusTextDone: {
    color: '#16A34A',
  },
  txStatusTextPending: {
    color: '#D97706',
  },
  bottomTabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#DCE7F5',
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 22 : 10,
    paddingHorizontal: 4,
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  tabItemActivePill: {},
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  tabLabelActive: {
    color: '#2163EB',
    fontWeight: '800',
  },
  invoicesTabContainer: {
    gap: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#172B4D',
    padding: 0,
  },
  chipsScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 4,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7F5',
  },
  filterChipActive: {
    backgroundColor: '#2163EB',
    borderColor: '#2163EB',
  },
  filterChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#172B4D',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  sectionHeaderTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.6,
    marginTop: 4,
  },
  invoiceAccountCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    padding: 14,
  },
  invoiceCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  invoiceTenantName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0F172A',
  },
  invoiceUnitProp: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 1,
  },
  invoiceStatusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  invoiceStatusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  invoiceBalanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  invoiceBalanceLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#64748B',
  },
  invoiceBalanceAmount: {
    fontSize: 15,
    fontWeight: '900',
    color: '#DC2626',
    marginTop: 1,
  },
  invoiceDaysBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  invoiceDaysText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#DC2626',
  },
  invoiceActionBtnsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  whatsappNoticeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 8,
    paddingVertical: 8,
  },
  whatsappNoticeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#059669',
  },
  recordPayBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#2163EB',
    borderRadius: 8,
    paddingVertical: 8,
  },
  recordPayBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  maintenanceTabWrap: {
    gap: 12,
  },
  maintSummaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE7F5',
  },
  maintSummaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  maintSummaryTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  maintSummarySubtitle: {
    fontSize: 11.5,
    color: '#64748B',
  },
  vendorInvoiceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DCE7F5',
  },
  vendorTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vendorName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0F172A',
  },
  vendorCost: {
    fontSize: 14,
    fontWeight: '900',
    color: '#DC2626',
  },
  vendorWork: {
    fontSize: 11.5,
    color: '#64748B',
    marginVertical: 4,
  },
  vendorBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  vendorDate: {
    fontSize: 10.5,
    color: '#94A3B8',
  },
  vendorStatusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  vendorStatusPaid: {
    backgroundColor: '#DCFCE7',
  },
  vendorStatusPending: {
    backgroundColor: '#FEF3C7',
  },
  vendorStatusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  vendorStatusTextPaid: {
    color: '#16A34A',
  },
  vendorStatusTextPending: {
    color: '#D97706',
  },
  reportsTabWrap: {
    gap: 12,
  },
  agingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE7F5',
  },
  agingTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#172B4D',
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  agingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  agingBox: {
    flex: 1,
    alignItems: 'center',
  },
  agingDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#E2E8F0',
  },
  agingBracket: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
  },
  agingAmount: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  agingCount: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 1,
  },
  recoveryKpiCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE7F5',
  },
  recoveryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  recoveryTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  recoveryVal: {
    fontSize: 24,
    fontWeight: '900',
    color: '#059669',
    marginTop: 4,
  },
  recoverySub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#DCE7F5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#172B4D',
  },
  modalSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  modalInputGroup: {
    marginBottom: 12,
  },
  modalInputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
  },
  modalTextInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE7F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    fontWeight: '700',
    color: '#172B4D',
  },
  methodRow: {
    flexDirection: 'row',
    gap: 6,
  },
  methodPill: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  methodPillActive: {
    backgroundColor: '#2163EB',
    borderColor: '#2163EB',
  },
  methodText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
  },
  methodTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  confirmPayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#059669',
    borderRadius: 10,
    paddingVertical: 11,
    marginTop: 10,
  },
  confirmPayText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  drawerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    flexDirection: 'row',
  },
  drawerDismissArea: {
    flex: 1,
  },
  drawerContent: {
    width: 280,
    backgroundColor: '#FFFFFF',
    padding: 20,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  drawerBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  drawerAvatarBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#2163EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerBrandName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  drawerRoleTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2163EB',
  },
  drawerNavList: {
    gap: 8,
    flex: 1,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  drawerItemActive: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  drawerItemText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  drawerItemTextActive: {
    color: '#2163EB',
    fontWeight: '700',
  },
  drawerLangSection: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 12,
    marginBottom: 10,
  },
  drawerLangBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  drawerLangText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2163EB',
  },
  drawerSignOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  drawerSignOutText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
  cardShadow: {
    shadowColor: '#142B55',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
});
