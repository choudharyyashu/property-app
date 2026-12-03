import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { drawerStore } from '@/store/drawerStore';
import { pmStore } from '@/store/pmStore';
import { apiFetch } from '@/config/api';
import { useActiveUserBadge } from '@/hooks/useActiveUserBadge';
import { formatCurrency, useCurrency } from '@/store/currencyStore';
import { exportCsvFile, exportExcelFile, exportTablePdfFile } from '@/utils/exportFile';

export interface ReportDefinition {
  id: string;
  title: string;
  detailSubtitle: string;
  description: string;
  iconType: 'ionicon' | 'percent';
  iconName?: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  iconBorder: string;
  totalIncome: string;
  totalExpenses: string;
  netProfit: string;
  revenues: { label: string; amount: string }[];
  expenses: { label: string; amount: string }[];
}

export const REPORTS_CATALOG: ReportDefinition[] = [
  {
    id: 'rent-roll',
    title: 'Rent Roll Report',
    detailSubtitle:
      'Detailed breakdown of active rents, security deposits, and unit vacancy status across properties.',
    description:
      'Detailed breakdown of active rents, security deposits, and unit vacancy status across properties.',
    iconType: 'ionicon',
    iconName: 'document-text-outline',
    iconColor: '#3B82F6',
    iconBg: 'rgba(59, 130, 246, 0.12)',
    iconBorder: 'rgba(59, 130, 246, 0.28)',
    totalIncome: '$8,000.00',
    totalExpenses: '$400.00',
    netProfit: '$7,600.00',
    revenues: [
      { label: 'Rental Revenue (Property 1 • Room1 & R2)', amount: '$8,000.00' },
    ],
    expenses: [
      { label: 'Property Maintenance & Repairs', amount: '$400.00' },
    ],
  },
  {
    id: 'occupancy',
    title: 'Occupancy Report',
    detailSubtitle:
      'Understand units performance, vacancies, and visual occupancy ratios across all buildings.',
    description:
      'Understand units performance, vacancies, and visual occupancy ratios across all buildings.',
    iconType: 'percent',
    iconColor: '#818CF8',
    iconBg: 'rgba(129, 140, 248, 0.12)',
    iconBorder: 'rgba(129, 140, 248, 0.28)',
    totalIncome: '$8,000.00',
    totalExpenses: '$400.00',
    netProfit: '$7,600.00',
    revenues: [{ label: 'Rental Revenue (100% Occupancy)', amount: '$8,000.00' }],
    expenses: [
      { label: 'Property Maintenance & Repairs', amount: '$400.00' },
    ],
  },
  {
    id: 'delinquency',
    title: 'Delinquency Report',
    detailSubtitle:
      'Identifies overdue balances, late days, outstanding values, and tenant contacts info.',
    description:
      'Identifies overdue balances, late days, outstanding values, and tenant contacts info.',
    iconType: 'ionicon',
    iconName: 'warning-outline',
    iconColor: '#EF4444',
    iconBg: 'rgba(239, 68, 68, 0.12)',
    iconBorder: 'rgba(239, 68, 68, 0.28)',
    totalIncome: '$8,000.00',
    totalExpenses: '$400.00',
    netProfit: '$7,600.00',
    revenues: [{ label: 'Rental Revenue', amount: '$8,000.00' }],
    expenses: [
      { label: 'Property Maintenance & Repairs', amount: '$400.00' },
    ],
  },
  {
    id: 'profit-loss',
    title: 'Profit & Loss Statement',
    detailSubtitle:
      'Attributed general ledger statement showing operating profits and overhead expenses.',
    description:
      'Attributed general ledger financial statement detailing rental income, expenses, and net profit.',
    iconType: 'ionicon',
    iconName: 'trending-up-outline',
    iconColor: '#10B981',
    iconBg: 'rgba(16, 185, 129, 0.12)',
    iconBorder: 'rgba(16, 185, 129, 0.28)',
    totalIncome: '$8,000.00',
    totalExpenses: '$400.00',
    netProfit: '$7,600.00',
    revenues: [{ label: 'Rental Revenue', amount: '$8,000.00' }],
    expenses: [
      { label: 'Property Maintenance & Repairs', amount: '$400.00' },
    ],
  },
  {
    id: 'maintenance-log',
    title: 'Maintenance Log Report',
    detailSubtitle:
      'Track maintenance requests, assigned vendors, technicians, completion rates, and actual costs.',
    description:
      'Track maintenance requests, assigned vendors, technicians, completion rates, and actual costs.',
    iconType: 'ionicon',
    iconName: 'construct-outline',
    iconColor: '#F97316',
    iconBg: 'rgba(249, 115, 22, 0.12)',
    iconBorder: 'rgba(249, 115, 22, 0.28)',
    totalIncome: '$8,000.00',
    totalExpenses: '$400.00',
    netProfit: '$7,600.00',
    revenues: [{ label: 'Rental Revenue', amount: '$8,000.00' }],
    expenses: [
      { label: 'Property Maintenance & Repairs', amount: '$400.00' },
    ],
  },
  {
    id: 'payment-history',
    title: 'Payment History Report',
    detailSubtitle:
      'Audit completed transactions, reference check numbers, payment methods, and statuses.',
    description:
      'Audit completed transactions, reference check numbers, payment methods, and statuses.',
    iconType: 'ionicon',
    iconName: 'card-outline',
    iconColor: '#14B8A6',
    iconBg: 'rgba(20, 184, 166, 0.12)',
    iconBorder: 'rgba(20, 184, 166, 0.28)',
    totalIncome: '$8,000.00',
    totalExpenses: '$400.00',
    netProfit: '$7,600.00',
    revenues: [{ label: 'Rental Revenue', amount: '$8,000.00' }],
    expenses: [
      { label: 'Property Maintenance & Repairs', amount: '$400.00' },
    ],
  },
];

interface ExportLogItem {
  id: string;
  reportName: string;
  format: 'CSV' | 'Excel' | 'PDF';
  timestamp: string;
  size: string;
}

const INITIAL_EXPORT_LOGS: ExportLogItem[] = [];

const PROPERTY_FILTER_OPTIONS = [
  'All Properties',
  'Property 1',
  'Oakridge Heights',
];
const UNIT_FILTER_OPTIONS = ['All Units', 'Room1', 'R2', 'Suite B / 204'];
const TENANT_FILTER_OPTIONS = [
  'All Tenants',
  'Divyansh Pal 2',
  'Marcus Vance',
  'Elena Rostova',
];

export function ReportsModuleContent() {
  useCurrency();
  const [selectedReport, setSelectedReport] =
    useState<ReportDefinition | null>(null);
  const [liveUnits, setLiveUnits] = useState<any[] | null>(null);
  const [liveTenants, setLiveTenants] = useState<any[] | null>(null);
  const [livePayments, setLivePayments] = useState<any[] | null>(null);
  const [liveMaintenance, setLiveMaintenance] = useState<any[] | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [propRes, tenRes, payRes, maintRes] = await Promise.all([
          apiFetch('/api/v1/properties'),
          apiFetch('/api/v1/tenants'),
          apiFetch('/api/v1/payments'),
          apiFetch('/api/v1/maintenance'),
        ]);
        if (!active) return;

        if (propRes.ok) {
          const props = await propRes.json();
          if (Array.isArray(props)) {
            const units: any[] = [];
            props.forEach((p: any) => {
              const rawUnits = Array.isArray(p.unitsList)
                ? p.unitsList
                : Array.isArray(p.units)
                  ? p.units
                  : [];
              rawUnits.forEach((u: any) => {
                units.push({
                  id: u.id,
                  unitNumber: u.unitNumber || 'Unit',
                  property: p.name || 'Property',
                  tenant: u.tenant && u.tenant !== 'Available' ? u.tenant : u.leases?.[0]?.tenant?.name || '',
                  status: String(u.status || '').toUpperCase() === 'OCCUPIED' || u.status === 'Occupied' ? 'Occupied' : 'Vacant',
                  rent: Number(u.rentAmount ?? u.monthlyRent ?? 0),
                });
              });
            });
            setLiveUnits(units);
          }
        }

        if (tenRes.ok) {
          const tens = await tenRes.json();
          if (Array.isArray(tens)) {
            setLiveTenants(
              tens.map((t: any) => ({
                id: t.id,
                name: t.fullName || t.name || 'Tenant',
                property: t.property || 'Property',
                unit: t.unit || 'Unit',
                balanceDue: Number(t.balanceDue ?? t.balance ?? 0),
              })),
            );
          }
        }

        if (payRes.ok) {
          const pays = await payRes.json();
          if (Array.isArray(pays)) {
            setLivePayments(
              pays.map((p: any) => ({
                id: p.id,
                tenantName: p.tenantName || 'Resident',
                propertyName: p.propertyName || 'Portfolio',
                unitNumber: p.unitNumber || 'Unit',
                amount: Number(p.amount || 0),
                method: p.method || 'ACH',
                date: p.paidDate || '',
                status: p.status || 'PAID',
              })),
            );
          }
        }

        if (maintRes.ok) {
          const maints = await maintRes.json();
          if (Array.isArray(maints)) {
            setLiveMaintenance(
              maints.map((m: any) => ({
                id: m.id,
                title: m.title || 'Maintenance Request',
                propertyName: m.propertyName || m.property?.name || 'Property',
                unitNumber: m.unitNumber || m.unit?.unitNumber || 'Unit',
                category: m.category || 'General',
                priority: m.priority || 'MEDIUM',
                status: m.status || 'OPEN',
                estimatedCost: Number(m.estimatedCost || 0),
              })),
            );
          }
        }
      } catch {
        // Keep local fallback if offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Filter states for Generated Report View (Matches Images 3 & 4)
  const [filterProperty, setFilterProperty] = useState('All Properties');
  const [filterUnit, setFilterUnit] = useState('All Units');
  const [filterTenant, setFilterTenant] = useState('All Tenants');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [openDropdown, setOpenDropdown] = useState<
    'property' | 'unit' | 'tenant' | null
  >(null);

  // Export History Logs Modal State
  const [exportLogs, setExportLogs] =
    useState<ExportLogItem[]>(INITIAL_EXPORT_LOGS);
  const [showExportHistoryModal, setShowExportHistoryModal] = useState(false);

  const handleResetFilters = () => {
    setFilterProperty('All Properties');
    setFilterUnit('All Units');
    setFilterTenant('All Tenants');
    setStartDate('');
    setEndDate('');
    setSearchQuery('');
    setOpenDropdown(null);
  };

  const handleExportReport = async (format: 'CSV' | 'Excel' | 'PDF') => {
    const rTitle = selectedReport?.title || 'Financial Report';
    const slug = rTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_');

    let headers: string[] = ['Category', 'Amount'];
    let rows: Array<Array<unknown>> = [];

    if (selectedReport?.id === 'rent_payments' || selectedReport?.id === 'payment-history') {
      headers = ['Tenant', 'Property', 'Unit', 'Amount', 'Method', 'Date', 'Status'];
      rows = (livePayments || []).map((p: any) => [
        p.tenantName,
        p.propertyName,
        p.unitNumber,
        formatCurrency(p.amount),
        p.method,
        p.date,
        p.status,
      ]);
    } else if (selectedReport?.id === 'maintenance' || selectedReport?.id === 'maintenance-log') {
      headers = ['Title', 'Property', 'Unit', 'Category', 'Priority', 'Status', 'Estimated Cost'];
      rows = (liveMaintenance || []).map((m: any) => [
        m.title,
        m.propertyName,
        m.unitNumber,
        m.category,
        m.priority,
        m.status,
        formatCurrency(m.estimatedCost),
      ]);
    } else if (selectedReport?.id === 'delinquency') {
      headers = ['Tenant', 'Property', 'Unit', 'Balance Due'];
      rows = (liveTenants || [])
        .filter((t: any) => Number(t.balanceDue || 0) > 0)
        .map((t: any) => [t.name, t.property, t.unit, formatCurrency(t.balanceDue)]);
    } else if (selectedReport?.id === 'occupancy' || selectedReport?.id === 'rent_roll' || selectedReport?.id === 'rent-roll') {
      headers = ['Property', 'Unit', 'Tenant', 'Status', 'Monthly Rent'];
      rows = (liveUnits || []).map((u: any) => [
        u.property,
        u.unitNumber,
        u.tenant || 'Vacant',
        u.status,
        formatCurrency(u.rent),
      ]);
    } else if (selectedReport) {
      headers = ['Type', 'Item', 'Amount'];
      rows = [
        ...selectedReport.revenues.map((r) => ['Revenue', r.label, r.amount]),
        ...selectedReport.expenses.map((e) => ['Expense', e.label, e.amount]),
      ];
    }

    let ok = false;
    if (format === 'CSV') {
      ok = await exportCsvFile(`${slug}.csv`, headers, rows);
    } else if (format === 'Excel') {
      ok = await exportExcelFile(slug, rTitle, headers, rows);
    } else {
      ok = await exportTablePdfFile(`${slug}.pdf`, rTitle, `${filterProperty} • ${filterUnit}`, headers, rows);
    }

    if (ok) {
      const newLog: ExportLogItem = {
        id: `exp-${Date.now()}`,
        reportName: rTitle,
        format,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        size: `${Math.max(1, rows.length)} rows`,
      };
      setExportLogs((prev) => [newLog, ...prev]);
    }
  };

  if (selectedReport) {
    // ========================================================================
    // GENERATED REPORT DETAIL VIEW (EXACT MATCH TO IMAGES 3 & 4)
    // ========================================================================
    const allUnits = liveUnits !== null ? liveUnits : pmStore.getUnits();
    const allTenants = liveTenants !== null ? liveTenants : pmStore.getTenants();

    const filteredUnits = allUnits.filter((u) => {
      const matchProp = filterProperty === 'All Properties' || u.property === filterProperty;
      const matchUnit = filterUnit === 'All Units' || u.unitNumber === filterUnit;
      const matchTenant = filterTenant === 'All Tenants' || u.tenant === filterTenant;
      const matchSearch =
        !searchQuery.trim() ||
        u.unitNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.property.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.tenant && u.tenant.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchProp && matchUnit && matchTenant && matchSearch;
    });

    const totalUnitsCount = allUnits.length;
    const occupiedUnitsCount = allUnits.filter(
      (u) => u.status === 'Occupied' || (u.tenant && u.tenant.trim() !== '')
    ).length;
    const vacantUnitsCount = Math.max(0, totalUnitsCount - occupiedUnitsCount);
    const occupancyPercentage =
      totalUnitsCount > 0 ? Math.round((occupiedUnitsCount / totalUnitsCount) * 100) : 100;

    const delinquentTenants = allTenants.filter(
      (t) => t.balanceDue && t.balanceDue > 0
    );

    const filteredMaintenance = (liveMaintenance || []).filter((m) => {
      const matchSearch =
        !searchQuery.trim() ||
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.propertyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.unitNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSearch;
    });

    const filteredPayments = (livePayments || []).filter((p) => {
      const matchSearch =
        !searchQuery.trim() ||
        p.tenantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.propertyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.unitNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.method && p.method.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchSearch;
    });

    const filteredRevenues = selectedReport.revenues.filter(
      (item) =>
        !searchQuery.trim() ||
        item.label.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        item.amount.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

    const filteredExpenses = selectedReport.expenses.filter(
      (item) =>
        !searchQuery.trim() ||
        item.label.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        item.amount.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

    return (
      <View>
        {/* Top Back Header: < Profit & Loss Statement */}
        <View style={styles.detailHeaderWrap}>
          <TouchableOpacity
            style={styles.backChevronBtn}
            activeOpacity={0.8}
            onPress={() => {
              setSelectedReport(null);
              setOpenDropdown(null);
            }}
          >
            <Ionicons name="chevron-back" size={20} color="#94A3B8" />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={styles.pageMainTitle}>{selectedReport.title}</Text>
            <Text style={styles.pageSubtitle}>
              {selectedReport.detailSubtitle}
            </Text>
          </View>
        </View>

        <View style={styles.headerDividerLine} />

        {/* Main Report Card Container */}
        <View style={styles.reportDetailMainCard}>
          {/* 1. Export Options Row: 📥 Export Options: [CSV] [Excel] [PDF] */}
          <View style={styles.exportOptionsRow}>
            <View style={styles.exportLabelLeft}>
              <Ionicons name="download-outline" size={15} color="#94A3B8" />
              <Text style={styles.exportOptionsLabelText}>Export Options:</Text>
            </View>

            <View style={styles.exportButtonsGroup}>
              <TouchableOpacity
                style={styles.exportPillBtn}
                activeOpacity={0.85}
                onPress={() => handleExportReport('CSV')}
              >
                <Ionicons
                  name="document-text-outline"
                  size={13}
                  color="#3B82F6"
                />
                <Text style={styles.exportPillBtnText}>CSV</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.exportPillBtn}
                activeOpacity={0.85}
                onPress={() => handleExportReport('Excel')}
              >
                <Ionicons name="grid-outline" size={13} color="#10B981" />
                <Text style={styles.exportPillBtnText}>Excel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.exportPillBtn}
                activeOpacity={0.85}
                onPress={() => handleExportReport('PDF')}
              >
                <Ionicons name="document-outline" size={13} color="#EF4444" />
                <Text style={styles.exportPillBtnText}>PDF</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 2. Filter Panel Box (Property, Unit, Tenant, Start Date, End Date, Search, Unfilter) */}
          <View style={styles.filterPanelBox}>
            {/* Row 1: Property & Unit */}
            <View style={styles.twoColFilterRow}>
              <View style={styles.filterFieldCol}>
                <Text style={styles.filterFieldLabel}>Property</Text>
                <TouchableOpacity
                  style={[
                    styles.filterSelectBox,
                    openDropdown === 'property' &&
                      styles.filterSelectBoxFocused,
                  ]}
                  activeOpacity={0.85}
                  onPress={() =>
                    setOpenDropdown(
                      openDropdown === 'property' ? null : 'property'
                    )
                  }
                >
                  <Text style={styles.filterSelectText} numberOfLines={1}>
                    {filterProperty}
                  </Text>
                  <Ionicons name="chevron-down" size={14} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <View style={styles.filterFieldCol}>
                <Text style={styles.filterFieldLabel}>Unit</Text>
                <TouchableOpacity
                  style={[
                    styles.filterSelectBox,
                    openDropdown === 'unit' && styles.filterSelectBoxFocused,
                  ]}
                  activeOpacity={0.85}
                  onPress={() =>
                    setOpenDropdown(openDropdown === 'unit' ? null : 'unit')
                  }
                >
                  <Text style={styles.filterSelectText} numberOfLines={1}>
                    {filterUnit}
                  </Text>
                  <Ionicons name="chevron-down" size={14} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            </View>

            {openDropdown === 'property' && (
              <View style={styles.dropdownOptionsCard}>
                {PROPERTY_FILTER_OPTIONS.map((opt) => {
                  const selected = filterProperty === opt;
                  return (
                    <TouchableOpacity
                      key={opt}
                      style={[
                        styles.dropdownOptionItem,
                        selected && styles.dropdownOptionItemSelected,
                      ]}
                      onPress={() => {
                        setFilterProperty(opt);
                        setOpenDropdown(null);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownOptionLabel,
                          selected && styles.dropdownOptionLabelSelected,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {openDropdown === 'unit' && (
              <View style={styles.dropdownOptionsCard}>
                {UNIT_FILTER_OPTIONS.map((opt) => {
                  const selected = filterUnit === opt;
                  return (
                    <TouchableOpacity
                      key={opt}
                      style={[
                        styles.dropdownOptionItem,
                        selected && styles.dropdownOptionItemSelected,
                      ]}
                      onPress={() => {
                        setFilterUnit(opt);
                        setOpenDropdown(null);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownOptionLabel,
                          selected && styles.dropdownOptionLabelSelected,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Row 2: Tenant & Start Date */}
            <View style={styles.twoColFilterRow}>
              <View style={styles.filterFieldCol}>
                <Text style={styles.filterFieldLabel}>Tenant</Text>
                <TouchableOpacity
                  style={[
                    styles.filterSelectBox,
                    openDropdown === 'tenant' && styles.filterSelectBoxFocused,
                  ]}
                  activeOpacity={0.85}
                  onPress={() =>
                    setOpenDropdown(openDropdown === 'tenant' ? null : 'tenant')
                  }
                >
                  <Text style={styles.filterSelectText} numberOfLines={1}>
                    {filterTenant}
                  </Text>
                  <Ionicons name="chevron-down" size={14} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <View style={styles.filterFieldCol}>
                <Text style={styles.filterFieldLabel}>Start Date</Text>
                <View style={styles.filterDateInputBox}>
                  <TextInput
                    value={startDate}
                    onChangeText={setStartDate}
                    placeholder="dd-mm-yyyy"
                    placeholderTextColor="#94A3B8"
                    style={styles.filterDateInputText}
                  />
                  <Ionicons name="calendar-outline" size={14} color="#64748B" />
                </View>
              </View>
            </View>

            {openDropdown === 'tenant' && (
              <View style={styles.dropdownOptionsCard}>
                {TENANT_FILTER_OPTIONS.map((opt) => {
                  const selected = filterTenant === opt;
                  return (
                    <TouchableOpacity
                      key={opt}
                      style={[
                        styles.dropdownOptionItem,
                        selected && styles.dropdownOptionItemSelected,
                      ]}
                      onPress={() => {
                        setFilterTenant(opt);
                        setOpenDropdown(null);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownOptionLabel,
                          selected && styles.dropdownOptionLabelSelected,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Row 3: End Date & Search */}
            <View style={styles.twoColFilterRow}>
              <View style={styles.filterFieldCol}>
                <Text style={styles.filterFieldLabel}>End Date</Text>
                <View style={styles.filterDateInputBox}>
                  <TextInput
                    value={endDate}
                    onChangeText={setEndDate}
                    placeholder="dd-mm-yyyy"
                    placeholderTextColor="#94A3B8"
                    style={styles.filterDateInputText}
                  />
                  <Ionicons name="calendar-outline" size={14} color="#64748B" />
                </View>
              </View>

              <View style={styles.filterFieldCol}>
                <Text style={styles.filterFieldLabel}>Search</Text>
                <View style={styles.filterDateInputBox}>
                  <TextInput
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder="Search..."
                    placeholderTextColor="#64748B"
                    style={styles.filterDateInputText}
                  />
                </View>
              </View>
            </View>

            {/* Row 4: Unfilter Button */}
            <TouchableOpacity
              style={styles.unfilterFullBtn}
              activeOpacity={0.85}
              onPress={handleResetFilters}
            >
              <Ionicons name="funnel-outline" size={14} color="#CBD5E1" />
              <Text style={styles.unfilterFullBtnText}>Unfilter</Text>
            </TouchableOpacity>
          </View>

          {/* 3. REPORT-SPECIFIC KPI STACK & CONTENT LAYOUT */}
          {selectedReport.id === 'rent-roll' ? (
            <View>
              {/* Rent Roll KPI Stack */}
              <View style={styles.kpiCardsStack}>
                <View style={styles.kpiIncomeCard}>
                  <View>
                    <Text style={styles.kpiIncomeLabel}>TOTAL RENTAL INCOME</Text>
                    <Text style={styles.kpiIncomeValue}>{selectedReport.totalIncome}</Text>
                  </View>
                  <View style={styles.kpiIncomeIconBox}>
                    <Ionicons name="trending-up-outline" size={20} color="#34D399" />
                  </View>
                </View>

                <View style={styles.kpiExpenseCard}>
                  <View>
                    <Text style={styles.kpiExpenseLabel}>TOTAL EXPENSES</Text>
                    <Text style={styles.kpiExpenseValue}>{selectedReport.totalExpenses}</Text>
                  </View>
                  <View style={styles.kpiExpenseIconBox}>
                    <Ionicons name="trending-down-outline" size={20} color="#F87171" />
                  </View>
                </View>

                <View style={styles.kpiNetProfitCard}>
                  <View>
                    <Text style={styles.kpiNetProfitLabel}>NET PROFIT</Text>
                    <Text style={styles.kpiNetProfitValue}>{selectedReport.netProfit}</Text>
                  </View>
                  <View style={styles.kpiNetProfitIconBox}>
                    <Text style={styles.kpiDollarSymbol}>$</Text>
                  </View>
                </View>
              </View>

              {/* Unit-Wise Rental Details Section */}
              <View style={{ marginTop: 14 }}>
                <Text style={styles.breakdownSectionTitle}>Unit-wise Rental Details (Rent Roll)</Text>
                <View style={styles.breakdownHeaderDivider} />

                {filteredUnits.length === 0 ? (
                  <View style={styles.repEmptyBox}>
                    <Ionicons name="home-outline" size={32} color="#94A3B8" />
                    <Text style={styles.repEmptyTitle}>No Units Found</Text>
                    <Text style={styles.repEmptyText}>No units match your search or filter criteria.</Text>
                  </View>
                ) : (
                  filteredUnits.map((u) => {
                    const isOccupied = u.status === 'Occupied' || (u.tenant && u.tenant.trim() !== '');
                    return (
                      <View key={u.id} style={styles.repItemCard}>
                        <View style={styles.repItemHeader}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.repItemTitle}>
                              Unit {u.unitNumber} • {u.property}
                            </Text>
                            <Text style={styles.repItemSub}>
                              Resident: <Text style={{ fontWeight: '700', color: '#0F172A' }}>{u.tenant || 'Vacant / Unleased'}</Text>
                            </Text>
                          </View>
                          <View style={isOccupied ? styles.repBadgeSuccess : styles.repBadgeWarning}>
                            <Text style={isOccupied ? styles.repBadgeSuccessText : styles.repBadgeWarningText}>
                              {isOccupied ? 'Occupied' : 'Vacant'}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.repItemMetaRow}>
                          <View>
                            <Text style={{ fontSize: 11, color: '#64748B' }}>MONTHLY RENT</Text>
                            <Text style={{ fontSize: 13, fontWeight: '800', color: '#10B981' }}>
                              ${u.rent ? Number(u.rent).toLocaleString() : '2,000'}/mo
                            </Text>
                          </View>
                          <View>
                            <Text style={{ fontSize: 11, color: '#64748B' }}>SECURITY DEPOSIT</Text>
                            <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>
                              ${u.rent ? Number(u.rent).toLocaleString() : '2,000'}
                            </Text>
                          </View>
                          <View style={{ alignItems: 'flex-end' }}>
                            <Text style={{ fontSize: 11, color: '#64748B' }}>LEASE PERIOD</Text>
                            <Text style={{ fontSize: 12, fontWeight: '600', color: '#334155' }}>
                              {u.leaseStart || '2026-10-01'} to {u.leaseEnd || '2027-09-30'}
                            </Text>
                          </View>
                        </View>
                      </View>
                    );
                  })
                )}
              </View>
            </View>
          ) : selectedReport.id === 'occupancy' ? (
            <View>
              {/* Occupancy 4-KPI Grid */}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                <View style={[styles.kpiIncomeCard, { width: '48%', marginVertical: 0 }]}>
                  <View>
                    <Text style={styles.kpiIncomeLabel}>TOTAL UNITS</Text>
                    <Text style={styles.kpiIncomeValue}>{totalUnitsCount}</Text>
                  </View>
                  <View style={styles.kpiIncomeIconBox}>
                    <Ionicons name="home-outline" size={18} color="#34D399" />
                  </View>
                </View>

                <View style={[styles.kpiIncomeCard, { width: '48%', marginVertical: 0 }]}>
                  <View>
                    <Text style={styles.kpiIncomeLabel}>OCCUPIED UNITS</Text>
                    <Text style={styles.kpiIncomeValue}>{occupiedUnitsCount}</Text>
                  </View>
                  <View style={styles.kpiIncomeIconBox}>
                    <Ionicons name="checkmark-circle-outline" size={18} color="#34D399" />
                  </View>
                </View>

                <View style={[styles.kpiExpenseCard, { width: '48%', marginVertical: 0 }]}>
                  <View>
                    <Text style={styles.kpiExpenseLabel}>VACANT UNITS</Text>
                    <Text style={styles.kpiExpenseValue}>{vacantUnitsCount}</Text>
                  </View>
                  <View style={styles.kpiExpenseIconBox}>
                    <Ionicons name="alert-circle-outline" size={18} color="#F87171" />
                  </View>
                </View>

                <View style={[styles.kpiNetProfitCard, { width: '48%', marginVertical: 0 }]}>
                  <View>
                    <Text style={styles.kpiNetProfitLabel}>OCCUPANCY RATE</Text>
                    <Text style={styles.kpiNetProfitValue}>{occupancyPercentage}%</Text>
                  </View>
                  <View style={styles.kpiNetProfitIconBox}>
                    <Text style={styles.kpiDollarSymbol}>%</Text>
                  </View>
                </View>
              </View>

              {/* Units Occupancy List */}
              <View style={{ marginTop: 10 }}>
                <Text style={styles.breakdownSectionTitle}>Portfolio Occupancy & Vacancy Breakdown</Text>
                <View style={styles.breakdownHeaderDivider} />

                {filteredUnits.map((u) => {
                  const isOccupied = u.status === 'Occupied' || (u.tenant && u.tenant.trim() !== '');
                  return (
                    <View key={u.id} style={styles.repItemCard}>
                      <View style={styles.repItemHeader}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.repItemTitle}>
                            Unit {u.unitNumber} • {u.property}
                          </Text>
                          <Text style={styles.repItemSub}>
                            {u.beds || '1'} Beds • {u.baths || '1'} Baths • {u.sqft || '750'} sqft
                          </Text>
                        </View>
                        <View style={isOccupied ? styles.repBadgeSuccess : styles.repBadgeWarning}>
                          <Text style={isOccupied ? styles.repBadgeSuccessText : styles.repBadgeWarningText}>
                            {isOccupied ? 'Occupied' : 'Vacant'}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.repItemMetaRow}>
                        <View>
                          <Text style={{ fontSize: 11, color: '#64748B' }}>CURRENT RESIDENT</Text>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>
                            {u.tenant || 'Unassigned / Available'}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={{ fontSize: 11, color: '#64748B' }}>LEASE EXPIRATION</Text>
                          <Text style={{ fontSize: 12, fontWeight: '600', color: '#334155' }}>
                            {u.leaseEnd || 'Ongoing Month-to-Month'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          ) : selectedReport.id === 'delinquency' ? (
            <View>
              {/* Delinquency KPI Stack */}
              <View style={styles.kpiCardsStack}>
                <View style={styles.kpiIncomeCard}>
                  <View>
                    <Text style={styles.kpiIncomeLabel}>TOTAL COLLECTIONS</Text>
                    <Text style={styles.kpiIncomeValue}>{selectedReport.totalIncome}</Text>
                  </View>
                  <View style={styles.kpiIncomeIconBox}>
                    <Ionicons name="shield-checkmark-outline" size={20} color="#34D399" />
                  </View>
                </View>

                <View style={styles.kpiExpenseCard}>
                  <View>
                    <Text style={styles.kpiExpenseLabel}>DELINQUENT ACCOUNTS</Text>
                    <Text style={styles.kpiExpenseValue}>{delinquentTenants.length}</Text>
                  </View>
                  <View style={styles.kpiExpenseIconBox}>
                    <Ionicons name="warning-outline" size={20} color="#F87171" />
                  </View>
                </View>

                <View style={styles.kpiNetProfitCard}>
                  <View>
                    <Text style={styles.kpiNetProfitLabel}>ON-TIME RATE</Text>
                    <Text style={styles.kpiNetProfitValue}>100%</Text>
                  </View>
                  <View style={styles.kpiNetProfitIconBox}>
                    <Text style={styles.kpiDollarSymbol}>%</Text>
                  </View>
                </View>
              </View>

              {/* Arrears Breakdown */}
              <View style={{ marginTop: 14 }}>
                <Text style={styles.breakdownSectionTitle}>Tenant Arrears & Overdue Balances</Text>
                <View style={styles.breakdownHeaderDivider} />

                {delinquentTenants.length === 0 ? (
                  <View style={styles.repEmptyBox}>
                    <Ionicons name="checkmark-circle-outline" size={40} color="#10B981" />
                    <Text style={styles.repEmptyTitle}>All Accounts in Good Standing</Text>
                    <Text style={styles.repEmptyText}>
                      No overdue balances or delinquent tenant accounts were identified across active portfolios.
                    </Text>
                  </View>
                ) : (
                  delinquentTenants.map((t) => (
                    <View key={t.id} style={styles.repItemCard}>
                      <View style={styles.repItemHeader}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.repItemTitle}>{t.fullName}</Text>
                          <Text style={styles.repItemSub}>{t.property} • Unit {t.unitNumber}</Text>
                        </View>
                        <View style={styles.repBadgeDanger}>
                          <Text style={styles.repBadgeDangerText}>Past Due</Text>
                        </View>
                      </View>
                      <View style={styles.repItemMetaRow}>
                        <View>
                          <Text style={{ fontSize: 11, color: '#64748B' }}>OVERDUE AMOUNT</Text>
                          <Text style={{ fontSize: 13, fontWeight: '800', color: '#EF4444' }}>${t.balanceDue}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={{ fontSize: 11, color: '#64748B' }}>CONTACT</Text>
                          <Text style={{ fontSize: 12, fontWeight: '600', color: '#334155' }}>{t.phone || t.email}</Text>
                        </View>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </View>
          ) : selectedReport.id === 'maintenance-log' ? (
            <View>
              {/* Maintenance KPI Stack */}
              <View style={styles.kpiCardsStack}>
                <View style={styles.kpiIncomeCard}>
                  <View>
                    <Text style={styles.kpiIncomeLabel}>TOTAL WORK ORDERS</Text>
                    <Text style={styles.kpiIncomeValue}>{filteredMaintenance.length}</Text>
                  </View>
                  <View style={styles.kpiIncomeIconBox}>
                    <Ionicons name="construct-outline" size={20} color="#34D399" />
                  </View>
                </View>

                <View style={styles.kpiExpenseCard}>
                  <View>
                    <Text style={styles.kpiExpenseLabel}>IN PROGRESS</Text>
                    <Text style={styles.kpiExpenseValue}>
                      {filteredMaintenance.filter((m) => m.status === 'In Progress').length}
                    </Text>
                  </View>
                  <View style={styles.kpiExpenseIconBox}>
                    <Ionicons name="time-outline" size={20} color="#F87171" />
                  </View>
                </View>

                <View style={styles.kpiNetProfitCard}>
                  <View>
                    <Text style={styles.kpiNetProfitLabel}>RESOLVED</Text>
                    <Text style={styles.kpiNetProfitValue}>
                      {filteredMaintenance.filter((m) => m.status !== 'In Progress').length}
                    </Text>
                  </View>
                  <View style={styles.kpiNetProfitIconBox}>
                    <Ionicons name="checkmark-done-outline" size={20} color="#60A5FA" />
                  </View>
                </View>
              </View>

              {/* Maintenance Work Orders List */}
              <View style={{ marginTop: 14 }}>
                <Text style={styles.breakdownSectionTitle}>Property Maintenance & Repairs Log</Text>
                <View style={styles.breakdownHeaderDivider} />

                {filteredMaintenance.map((m) => (
                  <View key={m.id} style={styles.repItemCard}>
                    <View style={styles.repItemHeader}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.repItemTitle}>{m.title}</Text>
                        <Text style={styles.repItemSub}>
                          {m.propertyName} • {m.unitNumber} • Reported: {m.reportedDate}
                        </Text>
                      </View>
                      <View style={m.status === 'In Progress' ? styles.repBadgeWarning : styles.repBadgeSuccess}>
                        <Text style={m.status === 'In Progress' ? styles.repBadgeWarningText : styles.repBadgeSuccessText}>
                          {m.status}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.repItemMetaRow}>
                      <View>
                        <Text style={{ fontSize: 11, color: '#64748B' }}>CATEGORY & PRIORITY</Text>
                        <Text style={{ fontSize: 12.5, fontWeight: '700', color: '#0F172A' }}>
                          {m.category} • <Text style={{ color: m.priority === 'Urgent' ? '#EF4444' : '#F97316' }}>{m.priority}</Text>
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ fontSize: 11, color: '#64748B' }}>ESTIMATED COST</Text>
                        <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A' }}>
                          ${m.estimatedCost || 150}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ) : selectedReport.id === 'payment-history' ? (
            <View>
              {/* Payment History KPI Stack */}
              <View style={styles.kpiCardsStack}>
                <View style={styles.kpiIncomeCard}>
                  <View>
                    <Text style={styles.kpiIncomeLabel}>TOTAL COLLECTED</Text>
                    <Text style={styles.kpiIncomeValue}>{selectedReport.totalIncome}</Text>
                  </View>
                  <View style={styles.kpiIncomeIconBox}>
                    <Ionicons name="card-outline" size={20} color="#34D399" />
                  </View>
                </View>

                <View style={styles.kpiExpenseCard}>
                  <View>
                    <Text style={styles.kpiExpenseLabel}>TRANSACTIONS</Text>
                    <Text style={styles.kpiExpenseValue}>{filteredPayments.length}</Text>
                  </View>
                  <View style={styles.kpiExpenseIconBox}>
                    <Ionicons name="receipt-outline" size={20} color="#F87171" />
                  </View>
                </View>

                <View style={styles.kpiNetProfitCard}>
                  <View>
                    <Text style={styles.kpiNetProfitLabel}>COLLECTION STATUS</Text>
                    <Text style={styles.kpiNetProfitValue}>Verified</Text>
                  </View>
                  <View style={styles.kpiNetProfitIconBox}>
                    <Ionicons name="shield-checkmark-outline" size={20} color="#60A5FA" />
                  </View>
                </View>
              </View>

              {/* Payments Log List */}
              <View style={{ marginTop: 14 }}>
                <Text style={styles.breakdownSectionTitle}>Payment Collection & Receipts Audit</Text>
                <View style={styles.breakdownHeaderDivider} />

                {filteredPayments.map((p) => (
                  <View key={p.id} style={styles.repItemCard}>
                    <View style={styles.repItemHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.repItemTitle}>{p.tenantName}</Text>
                        <Text style={styles.repItemSub}>
                          {p.propertyName} • {p.unitNumber} • {p.paidDate}
                        </Text>
                      </View>
                      <View style={styles.repBadgeSuccess}>
                        <Text style={styles.repBadgeSuccessText}>{p.status}</Text>
                      </View>
                    </View>

                    <View style={styles.repItemMetaRow}>
                      <View>
                        <Text style={{ fontSize: 11, color: '#64748B' }}>PAYMENT METHOD</Text>
                        <Text style={{ fontSize: 12.5, fontWeight: '700', color: '#0F172A' }}>{p.method}</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ fontSize: 11, color: '#64748B' }}>AMOUNT RECEIVED</Text>
                        <Text style={{ fontSize: 13.5, fontWeight: '800', color: '#10B981' }}>
                          {formatCurrency(p.amount)}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <View>
              {/* Default / Profit & Loss Statement (Exact P&L Breakdown) */}
              <View style={styles.kpiCardsStack}>
                <View style={styles.kpiIncomeCard}>
                  <View>
                    <Text style={styles.kpiIncomeLabel}>TOTAL INCOME</Text>
                    <Text style={styles.kpiIncomeValue}>{selectedReport.totalIncome}</Text>
                  </View>
                  <View style={styles.kpiIncomeIconBox}>
                    <Ionicons name="trending-up-outline" size={20} color="#34D399" />
                  </View>
                </View>

                <View style={styles.kpiExpenseCard}>
                  <View>
                    <Text style={styles.kpiExpenseLabel}>TOTAL EXPENSES</Text>
                    <Text style={styles.kpiExpenseValue}>{selectedReport.totalExpenses}</Text>
                  </View>
                  <View style={styles.kpiExpenseIconBox}>
                    <Ionicons name="trending-down-outline" size={20} color="#F87171" />
                  </View>
                </View>

                <View style={styles.kpiNetProfitCard}>
                  <View>
                    <Text style={styles.kpiNetProfitLabel}>NET PROFIT</Text>
                    <Text style={styles.kpiNetProfitValue}>{selectedReport.netProfit}</Text>
                  </View>
                  <View style={styles.kpiNetProfitIconBox}>
                    <Text style={styles.kpiDollarSymbol}>$</Text>
                  </View>
                </View>
              </View>

              {/* Revenues & Operating Expenses Breakdown */}
              <View style={styles.breakdownGridWrap}>
                <View style={styles.breakdownSectionCol}>
                  <Text style={styles.breakdownSectionTitle}>Revenues</Text>
                  <View style={styles.breakdownHeaderDivider} />

                  {filteredRevenues.map((rev, idx) => (
                    <TouchableOpacity
                      key={`rev-${idx}`}
                      style={styles.breakdownLineCard}
                      activeOpacity={0.85}
                      onPress={() =>
                        Alert.alert(
                          rev.label,
                          `Attributed Revenue: ${rev.amount}\nProperty Filter: ${filterProperty}\nUnit Filter: ${filterUnit}`
                        )
                      }
                    >
                      <Text style={styles.breakdownLineLabel}>{rev.label}</Text>
                      <Text style={styles.breakdownLineAmountGreen}>{rev.amount}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.breakdownSectionCol}>
                  <Text style={styles.breakdownSectionTitle}>Operating Expenses</Text>
                  <View style={styles.breakdownHeaderDivider} />

                  {filteredExpenses.map((exp, idx) => (
                    <TouchableOpacity
                      key={`exp-${idx}`}
                      style={styles.breakdownLineCard}
                      activeOpacity={0.85}
                      onPress={() =>
                        Alert.alert(
                          exp.label,
                          `Attributed Expense: ${exp.amount}\nProperty Filter: ${filterProperty}\nUnit Filter: ${filterUnit}`
                        )
                      }
                    >
                      <Text style={styles.breakdownLineLabel}>{exp.label}</Text>
                      <Text style={styles.breakdownLineAmountRed}>{exp.amount}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          )}
        </View>
      </View>
    );
  }

  // ==========================================================================
  // MAIN REPORTS HUB (6 REPORT CARDS + REPORTING EXPORT & AUDIT CENTER)
  // EXACT MATCH TO IMAGES 1 & 2
  // ==========================================================================
  return (
    <View>
      {/* Page Title & Subtitle */}
      <View style={styles.hubHeaderWrap}>
        <Text style={styles.pageMainTitle}>Reports</Text>
        <Text style={styles.pageSubtitle}>
          Run, audit, and export multi-tenant property reports.
        </Text>
      </View>

      {/* 6 Report Cards Grid */}
      <View style={styles.reportsGridContainer}>
        {REPORTS_CATALOG.map((rep) => (
          <TouchableOpacity
            key={rep.id}
            style={styles.reportCatalogCard}
            activeOpacity={0.88}
            onPress={() => setSelectedReport(rep)}
          >
            {/* Top Colored Icon Box */}
            <View
              style={[
                styles.reportIconSquare,
                {
                  backgroundColor: rep.iconBg,
                  borderColor: rep.iconBorder,
                },
              ]}
            >
              {rep.iconType === 'percent' ? (
                <Text
                  style={[styles.percentSymbolIcon, { color: rep.iconColor }]}
                >
                  %
                </Text>
              ) : (
                <Ionicons
                  name={rep.iconName || 'document-text-outline'}
                  size={20}
                  color={rep.iconColor}
                />
              )}
            </View>

            {/* Card Title */}
            <Text style={styles.reportCardTitle}>{rep.title}</Text>

            {/* Card Description */}
            <Text style={styles.reportCardDesc}>{rep.description}</Text>

            {/* Generate Report → Link */}
            <TouchableOpacity
              style={styles.generateReportBtnRow}
              activeOpacity={0.8}
              onPress={() => setSelectedReport(rep)}
            >
              <Text style={styles.generateReportLinkText}>Generate Report</Text>
              <Ionicons name="arrow-forward" size={14} color="#60A5FA" />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </View>

      {/* Reporting Export & Audit Center Banner Card (Matches Image 2) */}
      <View style={styles.auditCenterCard}>
        <View style={styles.auditCenterHeaderRow}>
          <Ionicons name="shield-outline" size={18} color="#6366F1" />
          <Text style={styles.auditCenterTitle}>
            Reporting Export & Audit Center
          </Text>
        </View>

        <View style={styles.auditCenterDivider} />

        <Text style={styles.auditCenterBodyText}>
          Large datasets exceeding local export limits are compiled in the
          background to ensure fast dashboard rendering. All export jobs are
          isolated by company access logs and stored securely for audit
          references.
        </Text>

        <TouchableOpacity
          style={styles.viewExportHistoryBtn}
          activeOpacity={0.85}
          onPress={() => setShowExportHistoryModal(true)}
        >
          <Ionicons name="time-outline" size={15} color="#60A5FA" />
          <Text style={styles.viewExportHistoryText}>
            View Export History Logs
          </Text>
        </TouchableOpacity>
      </View>

      {/* Export History Logs Modal */}
      <Modal
        visible={showExportHistoryModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowExportHistoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="time-outline" size={18} color="#60A5FA" />
                <Text style={styles.modalTitle}>Export History Logs</Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowExportHistoryModal(false)}
              >
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ maxHeight: 360 }}
            >
              {exportLogs.map((log) => (
                <View key={log.id} style={styles.exportLogRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.exportLogTitle}>{log.reportName}</Text>
                    <Text style={styles.exportLogMeta}>
                      {log.format} • {log.size} • {log.timestamp}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.exportLogDownloadBtn}
                    onPress={() =>
                      Alert.alert(
                        'Audit File Downloaded',
                        `Downloaded ${log.reportName} (${log.format} • ${log.size}).`
                      )
                    }
                  >
                    <Ionicons
                      name="download-outline"
                      size={14}
                      color="#3B82F6"
                    />
                    <Text style={styles.exportLogDownloadText}>Download</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function ReportsScreen() {
  const { displayName, roleLabel } = useActiveUserBadge();
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      {/* Top Enterprise Header */}
      <View style={styles.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            style={styles.backToMenuBtn}
            onPress={() => router.back()}
            activeOpacity={0.85}
          >
            <Ionicons name="arrow-back" size={16} color="#142544" />
            <Text style={styles.backToMenuText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.brandTitle}>Reports</Text>
        </View>

        <TouchableOpacity
          style={styles.userBadge}
          onPress={() => router.push('/profile' as any)}
          activeOpacity={0.85}
        >
          <View style={styles.userIconCircle}>
            <Ionicons name="person-outline" size={14} color="#1765F5" />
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
        <ReportsModuleContent />
      </ScrollView>
    </SafeAreaView>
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
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  brandTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#142544',
    letterSpacing: -0.4,
  },
  backToMenuBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFF',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  backToMenuText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '700',
  },
  userBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#F8FAFF',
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
    borderColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#142544',
  },
  userRole: {
    fontSize: 8.5,
    color: '#64748B',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 36,
  },
  hubHeaderWrap: {
    marginBottom: 16,
  },
  pageMainTitle: {
    color: '#142544',
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  pageSubtitle: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 4,
    lineHeight: 17,
  },
  reportsGridContainer: {
    gap: 14,
  },
  reportCatalogCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 18,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  reportIconSquare: {
    width: 42,
    height: 42,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  percentSymbolIcon: {
    fontSize: 18,
    fontWeight: '800',
  },
  reportCardTitle: {
    color: '#142544',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  reportCardDesc: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 16,
  },
  generateReportBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  generateReportLinkText: {
    color: '#1765F5',
    fontSize: 12.5,
    fontWeight: '700',
  },
  auditCenterCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 18,
    marginTop: 18,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  auditCenterHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  auditCenterTitle: {
    color: '#142544',
    fontSize: 14,
    fontWeight: '800',
  },
  auditCenterDivider: {
    height: 1,
    backgroundColor: '#DCE6F5',
    marginVertical: 14,
  },
  auditCenterBodyText: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 14,
  },
  viewExportHistoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  viewExportHistoryText: {
    color: '#1765F5',
    fontSize: 12.5,
    fontWeight: '700',
  },
  // Detail View Styles (Images 3 & 4)
  detailHeaderWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  backChevronBtn: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerDividerLine: {
    height: 1,
    backgroundColor: '#DCE6F5',
    marginBottom: 16,
  },
  reportDetailMainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 15,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  exportOptionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  exportLabelLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  exportOptionsLabelText: {
    color: '#64748B',
    fontSize: 12.5,
    fontWeight: '600',
  },
  exportButtonsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  exportPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  exportPillBtnText: {
    color: '#142544',
    fontSize: 11.5,
    fontWeight: '700',
  },
  filterPanelBox: {
    backgroundColor: '#F8FAFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 13,
    marginBottom: 16,
  },
  twoColFilterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  filterFieldCol: {
    flex: 1,
    minWidth: 120,
  },
  filterFieldLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
  },
  filterSelectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  filterSelectBoxFocused: {
    borderColor: '#1765F5',
  },
  filterSelectText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    marginRight: 4,
  },
  filterDateInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  filterDateInputText: {
    color: '#142544',
    fontSize: 12,
    flex: 1,
    paddingVertical: 0,
  },
  unfilterFullBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingVertical: 9,
    marginTop: 2,
  },
  unfilterFullBtnText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '700',
  },
  dropdownOptionsCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  dropdownOptionItem: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  dropdownOptionItemSelected: {
    backgroundColor: '#1765F5',
  },
  dropdownOptionLabel: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '600',
  },
  dropdownOptionLabelSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  kpiCardsStack: {
    gap: 12,
    marginBottom: 20,
  },
  kpiIncomeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  kpiIncomeLabel: {
    color: '#059669',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginBottom: 5,
  },
  kpiIncomeValue: {
    color: '#047857',
    fontSize: 22,
    fontWeight: '900',
  },
  kpiIncomeIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiExpenseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  kpiExpenseLabel: {
    color: '#DC2626',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginBottom: 5,
  },
  kpiExpenseValue: {
    color: '#B91C1C',
    fontSize: 22,
    fontWeight: '900',
  },
  kpiExpenseIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiNetProfitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  kpiNetProfitLabel: {
    color: '#1765F5',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginBottom: 5,
  },
  kpiNetProfitValue: {
    color: '#1E40AF',
    fontSize: 22,
    fontWeight: '900',
  },
  kpiNetProfitIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiDollarSymbol: {
    color: '#1765F5',
    fontSize: 18,
    fontWeight: '800',
  },
  breakdownGridWrap: {
    gap: 18,
  },
  breakdownSectionCol: {
    flex: 1,
  },
  breakdownSectionTitle: {
    color: '#142544',
    fontSize: 13.5,
    fontWeight: '800',
  },
  breakdownHeaderDivider: {
    height: 1,
    backgroundColor: '#DCE6F5',
    marginTop: 8,
    marginBottom: 12,
  },
  breakdownLineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 8,
  },
  breakdownLineLabel: {
    color: '#142544',
    fontSize: 12.5,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  breakdownLineAmountGreen: {
    color: '#059669',
    fontSize: 13,
    fontWeight: '800',
  },
  breakdownLineAmountRed: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '800',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 37, 68, 0.45)',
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
    shadowRadius: 16,
    elevation: 6,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    color: '#142544',
    fontSize: 16,
    fontWeight: '800',
  },
  exportLogRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  exportLogTitle: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '700',
  },
  exportLogMeta: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  exportLogDownloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  exportLogDownloadText: {
    color: '#1765F5',
    fontSize: 11,
    fontWeight: '700',
  },
  repItemCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 10,
  },
  repItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  repItemTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  repItemSub: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  repItemMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6',
  },
  repBadgeSuccess: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  repBadgeSuccessText: {
    color: '#16A34A',
    fontSize: 11,
    fontWeight: '700',
  },
  repBadgeWarning: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  repBadgeWarningText: {
    color: '#D97706',
    fontSize: 11,
    fontWeight: '700',
  },
  repBadgeDanger: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  repBadgeDangerText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '700',
  },
  repBadgeInfo: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  repBadgeInfoText: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '700',
  },
  repEmptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 8,
  },
  repEmptyTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 8,
  },
  repEmptyText: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
});
