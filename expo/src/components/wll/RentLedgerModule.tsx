import React, { useState, useMemo, useEffect } from 'react';
import { apiFetch } from '@/config/api';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Platform,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { drawerStore } from '@/store/drawerStore';
import { useRouter } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import {
  ledgerStore,
  LedgerEntry,
  LedgerTransactionType,
  TenantStatementData,
} from '@/data/ledgerStore';
import { roleStore, useAppLanguage } from '@/store/roleStore';
import { CollectionMoreDrawer } from '@/components/wll/CollectionMoreDrawer';
import { formatCurrency, useCurrency } from '@/store/currencyStore';
import { exportCsvFile, exportExcelFile } from '@/utils/exportFile';

interface RentLedgerModuleProps {
  onNavigateTab?: (tab: 'dashboard' | 'invoices' | 'payments' | 'ledger' | 'profile') => void;
  onOpenMore?: () => void;
}

export function RentLedgerModule({ onNavigateTab, onOpenMore }: RentLedgerModuleProps) {
  useCurrency();
  const router = useRouter();
  const [language] = useAppLanguage();
  const isES = language === 'ES';
  const { width } = useWindowDimensions();

  // More drawer state
  const [showMoreDrawer, setShowMoreDrawer] = useState(false);

  const handleOpenMore = () => {
    if (onOpenMore) {
      onOpenMore();
    } else {
      setShowMoreDrawer(true);
    }
  };

  // Ledger state
  const [entries, setEntries] = useState<LedgerEntry[]>(ledgerStore.getEntries());

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch('/api/v1/billing/audit-ledger');
        if (!active || !res.ok) return;
        const rows = (await res.json()) as Array<Record<string, any>>;
        if (Array.isArray(rows)) {
          setEntries(
            rows.map((r) => ({
              id: r.id,
              date: String(r.date || '').split('T')[0],
              type: r.type === 'CREDIT' ? 'Payment' : 'Charge',
              tenant: r.tenantName || 'Resident',
              property: 'Property',
              unit: 'Unit',
              description: r.description || '',
              reference: r.reference || '',
              debit: Number(r.debit || 0),
              credit: Number(r.credit || 0),
              balance: 0,
              status: r.status || 'POSTED',
            })) as unknown as LedgerEntry[],
          );
        }
      } catch {
        // Keep initial state when offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProperty, setSelectedProperty] = useState('All Properties');
  const [selectedType, setSelectedType] = useState<'All' | LedgerTransactionType>('All');
  const [showPropertyDropdown, setShowPropertyDropdown] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showColumnsModal, setShowColumnsModal] = useState(false);

  // Column visibility state
  const [visibleColumns, setVisibleColumns] = useState({
    date: true,
    tenant: true,
    type: true,
    debit: true,
    credit: true,
    balance: true,
  });

  // Modal states
  const [showStatementModal, setShowStatementModal] = useState(false);
  const [statementData, setStatementData] = useState<TenantStatementData | null>(null);

  const [showEditPaymentModal, setShowEditPaymentModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState<LedgerEntry | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editMethod, setEditMethod] = useState('ACH');
  const [editRef, setEditRef] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    return ledgerStore.subscribe((updated) => {
      setEntries(updated);
    });
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Real database calculation of summary cards
  const summary = useMemo(() => {
    return ledgerStore.calculateSummary();
  }, [entries]);

  // Filtered transactions
  const filteredEntries = useMemo(() => {
    return entries.filter((item) => {
      // Property filter
      if (selectedProperty !== 'All Properties' && item.property !== selectedProperty) {
        return false;
      }
      // Type filter
      if (selectedType !== 'All' && item.type !== selectedType) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = item.tenantName.toLowerCase().includes(q);
        const matchesUnit = item.unit.toLowerCase().includes(q);
        const matchesRef = item.refNumber.toLowerCase().includes(q);
        const matchesDesc = item.description.toLowerCase().includes(q);
        if (!matchesName && !matchesUnit && !matchesRef && !matchesDesc) {
          return false;
        }
      }
      return true;
    });
  }, [entries, selectedProperty, selectedType, searchQuery]);

  // Reset filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedProperty('All Properties');
    setSelectedType('All');
    showToast('Filters cleared to default view.');
  };

  // Open statement modal
  const handleViewStatement = (tenantName: string) => {
    const data = ledgerStore.getStatement(tenantName);
    setStatementData(data);
    setShowStatementModal(true);
  };

  // Open edit payment modal
  const handleOpenEditPayment = (entry: LedgerEntry) => {
    if (!entry.isEditable) {
      Alert.alert(
        'Locked Transaction',
        'This transaction was settled via an automated gateway and cannot be modified.'
      );
      return;
    }
    setEditingEntry(entry);
    setEditAmount(entry.credit.toString());
    setEditDate(entry.date);
    setEditMethod(entry.paymentMethod);
    setEditRef(entry.refNumber);
    setEditNotes(entry.notes || '');
    setShowEditPaymentModal(true);
  };

  // Save payment changes
  const handleSavePaymentEdit = () => {
    if (!editingEntry) return;
    const amountVal = parseFloat(editAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid payment amount greater than $0.');
      return;
    }
    if (!editRef.trim()) {
      Alert.alert('Missing Reference', 'Please enter a reference or receipt number.');
      return;
    }

    const res = ledgerStore.updatePayment(editingEntry.id, {
      credit: amountVal,
      date: editDate.trim() || editingEntry.date,
      paymentMethod: editMethod,
      refNumber: editRef.trim(),
      notes: editNotes.trim(),
    });

    if (res.success) {
      setShowEditPaymentModal(false);
      showToast(res.message);
    } else {
      Alert.alert('Edit Error', res.message);
    }
  };

  // Export PDF functionality
  const handleExportPdf = async () => {
    try {
      const rowsHtml = filteredEntries
        .map(
          (entry) => `
        <tr>
          <td>${entry.date}</td>
          <td><strong>${entry.tenantName}</strong><br><small style="color:#64748B;">${entry.property} (${entry.unit})</small></td>
          <td><span class="badge ${entry.type === 'Payment' ? 'badge-pay' : entry.type === 'Late Fee' ? 'badge-fee' : 'badge-rent'}">${entry.type}</span></td>
          <td>${entry.description}</td>
          <td class="text-right ${entry.debit > 0 ? 'text-danger font-bold' : ''}">${entry.debit > 0 ? `${formatCurrency(entry.debit)}` : '-'}</td>
          <td class="text-right ${entry.credit > 0 ? 'text-success font-bold' : ''}">${entry.credit > 0 ? `${formatCurrency(entry.credit)}` : '-'}</td>
          <td class="text-right ${entry.runningBalance === 0 ? 'text-success font-bold' : 'text-danger font-bold'}">${formatCurrency(entry.runningBalance)}</td>
        </tr>
      `
        )
        .join('');

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
            body { padding: 30px; color: #102A5C; background: #fff; font-size: 12px; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1677F9; padding-bottom: 15px; margin-bottom: 20px; }
            .title { font-size: 24px; font-weight: 800; color: #1677F9; }
            .sub { color: #64748B; font-size: 13px; margin-top: 4px; }
            .kpis { display: flex; gap: 15px; margin-bottom: 25px; }
            .kpi-card { flex: 1; border: 1px solid #D9EAFE; border-radius: 8px; padding: 12px; background: #F8FBFF; }
            .kpi-label { font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 700; }
            .kpi-val { font-size: 18px; font-weight: 800; margin-top: 4px; }
            .text-success { color: #16A34A; }
            .text-danger { color: #EF4444; }
            .font-bold { font-weight: 700; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th { background: #EFF6FF; color: #102A5C; text-align: left; padding: 8px 10px; font-size: 11px; border-bottom: 2px solid #D9EAFE; text-transform: uppercase; }
            td { padding: 10px; border-bottom: 1px solid #E2E8F0; vertical-align: top; }
            .text-right { text-align: right; }
            .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 10px; font-weight: 700; }
            .badge-pay { background: #DCFCE7; color: #16A34A; }
            .badge-rent { background: #EFF6FF; color: #1677F9; }
            .badge-fee { background: #FEE2E2; color: #EF4444; }
            .footer { margin-top: 35px; border-top: 1px solid #E2E8F0; padding-top: 12px; font-size: 10px; color: #94A3B8; display: flex; justify-content: space-between; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="title">WhatsLandlord</div>
              <div class="sub">Official Rent Ledger & Running Balance Audit</div>
            </div>
            <div style="text-align: right;">
              <div style="font-weight: 700; font-size: 13px;">As of ${new Date().toLocaleDateString()}</div>
              <div style="color: #64748B; font-size: 11px;">Property: ${selectedProperty}</div>
            </div>
          </div>

          <div class="kpis">
            <div class="kpi-card">
              <div class="kpi-label">Total Invoiced</div>
              <div class="kpi-val">${formatCurrency(summary.totalInvoiced)}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Total Paid</div>
              <div class="kpi-val text-success">${formatCurrency(summary.totalPaid)}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Outstanding</div>
              <div class="kpi-val text-danger">${formatCurrency(summary.outstanding)}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Late Fees</div>
              <div class="kpi-val">${formatCurrency(summary.lateFees)}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Tenant / Unit</th>
                <th>Type</th>
                <th>Description</th>
                <th class="text-right">Debit ($)</th>
                <th class="text-right">Credit ($)</th>
                <th class="text-right">Balance ($)</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="footer">
            <span>Generated securely by WhatsLandlord Portfolio Management Cloud</span>
            <span>Page 1 of 1 • Certified Financial Audit Trail</span>
          </div>
        </body>
        </html>
      `;

      if (Platform.OS === 'web') {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(html);
          printWindow.document.close();
          printWindow.print();
        } else {
          Alert.alert('Popup Blocked', 'Please allow popups to print/export the Rent Ledger.');
        }
      } else {
        const { uri } = await Print.printToFileAsync({ html });
        await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
      }
      showToast('Rent Ledger PDF exported successfully!');
    } catch (err: any) {
      Alert.alert('Export Failed', err?.message || 'Could not generate PDF.');
    }
  };

  // Export Statement PDF
  const handleExportStatementPdf = async () => {
    if (!statementData) return;
    try {
      const itemsHtml = statementData.entries
        .map(
          (e) => `
        <tr>
          <td>${e.date}</td>
          <td><strong>${e.title}</strong><br><small style="color:#64748B;">${e.description}</small></td>
          <td class="text-right ${e.debit > 0 ? 'text-danger font-bold' : ''}">${e.debit > 0 ? `${formatCurrency(e.debit)}` : '-'}</td>
          <td class="text-right ${e.credit > 0 ? 'text-success font-bold' : ''}">${e.credit > 0 ? `${formatCurrency(e.credit)}` : '-'}</td>
          <td class="text-right font-bold">${formatCurrency(e.runningBalance)}</td>
        </tr>
      `
        )
        .join('');

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
            body { padding: 35px; color: #102A5C; background: #fff; font-size: 12px; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #1677F9; padding-bottom: 15px; margin-bottom: 20px; }
            .brand { font-size: 24px; font-weight: 800; color: #1677F9; }
            .tenant-box { background: #F8FBFF; border: 1px solid #D9EAFE; border-radius: 8px; padding: 16px; margin-bottom: 20px; display: flex; justify-content: space-between; }
            .kpis { display: flex; gap: 15px; margin-bottom: 20px; }
            .kpi { flex: 1; border: 1px solid #D9EAFE; border-radius: 6px; padding: 10px; background: #FFF; text-align: center; }
            .kpi-lbl { font-size: 10px; text-transform: uppercase; color: #64748B; }
            .kpi-val { font-size: 16px; font-weight: 800; margin-top: 4px; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th { background: #EFF6FF; color: #102A5C; text-align: left; padding: 8px; font-size: 11px; border-bottom: 2px solid #D9EAFE; }
            td { padding: 8px; border-bottom: 1px solid #E2E8F0; }
            .text-right { text-align: right; }
            .text-success { color: #16A34A; }
            .text-danger { color: #EF4444; }
            .font-bold { font-weight: 700; }
            .badge-ai { background: #DCFCE7; color: #16A34A; padding: 4px 10px; border-radius: 12px; font-weight: 700; font-size: 11px; display: inline-block; margin-top: 5px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="brand">WhatsLandlord</div>
              <div style="color: #64748B;">Tenant Financial Statement</div>
            </div>
            <div style="text-align: right;">
              <div style="font-weight: 700;">Date: ${new Date().toLocaleDateString()}</div>
              <div style="color: #64748B;">Account: ${statementData.tenantName}</div>
            </div>
          </div>

          <div class="tenant-box">
            <div>
              <div style="font-size: 16px; font-weight: 800; color: #102A5C;">${statementData.tenantName}</div>
              <div style="color: #64748B; margin-top: 3px;">${statementData.property} • ${statementData.unit}</div>
              <div style="color: #64748B; margin-top: 3px;">Lease: ${statementData.leasePeriod}</div>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 11px; color: #64748B;">AI Reliability Score:</div>
              <div class="badge-ai">✓ ${statementData.reliabilityScore}</div>
            </div>
          </div>

          <div class="kpis">
            <div class="kpi">
              <div class="kpi-lbl">Total Charges</div>
              <div class="kpi-val">${formatCurrency(statementData.totalCharged)}</div>
            </div>
            <div class="kpi">
              <div class="kpi-lbl">Total Paid</div>
              <div class="kpi-val text-success">${formatCurrency(statementData.totalPaid)}</div>
            </div>
            <div class="kpi">
              <div class="kpi-lbl">Current Balance Due</div>
              <div class="kpi-val ${statementData.balanceDue > 0 ? 'text-danger' : 'text-success'}">${formatCurrency(statementData.balanceDue)}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Transaction Details</th>
                <th class="text-right">Debit ($)</th>
                <th class="text-right">Credit ($)</th>
                <th class="text-right">Balance ($)</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>
        </body>
        </html>
      `;

      if (Platform.OS === 'web') {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(html);
          printWindow.document.close();
          printWindow.print();
        }
      } else {
        const { uri } = await Print.printToFileAsync({ html });
        await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
      }
      showToast(`Statement PDF downloaded for ${statementData.tenantName}!`);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Could not print statement.');
    }
  };

  // Bottom navigation tab click
  const handleTabPress = (tab: 'dashboard' | 'invoices' | 'payments' | 'ledger' | 'profile') => {
    if (tab === 'dashboard') {
      if (onNavigateTab) onNavigateTab('dashboard');
      else router.push('/collection-dashboard');
    } else if (tab === 'invoices') {
      if (onNavigateTab) onNavigateTab('invoices');
      else router.push('/invoices');
    } else if (tab === 'payments') {
      if (onNavigateTab) onNavigateTab('payments');
      else router.push('/payments');
    } else if (tab === 'ledger') {
      // already on ledger
    } else if (tab === 'profile') {
      if (onNavigateTab) onNavigateTab('profile');
      else router.push('/profile' as any);
    }
  };

  const handleExportExcel = async () => {
    const headers = ['Date', 'Tenant', 'Property', 'Unit', 'Type', 'Description', 'Debit', 'Credit', 'Balance'];
    const rows = filteredEntries.map((e) => [
      e.date,
      e.tenantName,
      e.property,
      e.unit,
      e.type,
      e.description,
      e.debit,
      e.credit,
      e.runningBalance,
    ]);
    await exportExcelFile('rent_ledger', 'Rent Ledger Report', headers, rows);
  };

  const handleExportCsv = async () => {
    const headers = ['Date', 'Tenant', 'Property', 'Unit', 'Type', 'Description', 'Debit', 'Credit', 'Balance'];
    const rows = filteredEntries.map((e) => [
      e.date,
      e.tenantName,
      e.property,
      e.unit,
      e.type,
      e.description,
      e.debit,
      e.credit,
      e.runningBalance,
    ]);
    await exportCsvFile('rent_ledger.csv', headers, rows);
  };

  const handleExportStatementExcel = async () => {
    if (!statementData) return;
    const headers = ['Date', 'Title', 'Description', 'Debit', 'Credit', 'Balance'];
    const rows = statementData.entries.map((e) => [
      e.date,
      e.title,
      e.description,
      e.debit,
      e.credit,
      e.runningBalance,
    ]);
    await exportExcelFile(
      `statement_${statementData.tenantName.replace(/\s+/g, '_')}`,
      `Tenant Statement - ${statementData.tenantName}`,
      headers,
      rows,
    );
  };

  return (
    <View style={styles.container}>
      {/* Toast Notification */}
      {toastMessage && (
        <View style={styles.toastContainer}>
          <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ======================================================== */}
        {/* 1. TOP HEADER (NO SIDEBAR / CLEAN MOBILE BRANDING) */}
        {/* ======================================================== */}
        <View style={styles.topHeader}>
          {/* Left: Brand Icon & Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity
              onPress={() => drawerStore.open('Rent & Payments')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="menu" size={22} color="#102A5C" />
            </TouchableOpacity>
            <View style={styles.headerBrandIconBox}>
              <Ionicons name="shield-checkmark" size={17} color="#FFFFFF" />
            </View>
            <Text style={styles.logoText}>WhatsLandlord</Text>
          </View>

          {/* Right Icons: Notification bell with badge 11 & Profile avatar */}
          <View style={styles.headerRightGroup}>
            <TouchableOpacity
              style={styles.notificationBtn}
              onPress={() => router.push('/notifications' as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={20} color="#102A5C" />
              <View style={styles.badge11}>
                <Text style={styles.badge11Text}>11</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={() => handleTabPress('profile')}
              activeOpacity={0.7}
            >
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ======================================================== */}
        {/* 2. TITLE & EXPORT PDF BUTTON                             */}
        {/* ======================================================== */}
        <View style={styles.titleSection}>
          <View style={styles.titleLeft}>
            <Text style={styles.pageTitle}>{isES ? 'Libro Mayor de Rentas' : 'Rent Ledger'}</Text>
            <Text style={styles.pageSubtitle}>
              {isES
                ? 'Rastree cargos de inquilinos, pagos y saldos acumulados'
                : 'Track tenant charges, payments and running balances'}
            </Text>
          </View>

          <View style={styles.exportToolbarGroup}>
            <TouchableOpacity
              style={styles.exportPdfBtn}
              onPress={handleExportPdf}
              activeOpacity={0.8}
            >
              <Ionicons name="download-outline" size={15} color="#FFFFFF" style={{ marginRight: 5 }} />
              <Text style={styles.exportPdfText}>{isES ? 'PDF' : 'Export PDF'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.exportPdfBtn, styles.exportExcelBtn]}
              onPress={handleExportExcel}
              activeOpacity={0.8}
            >
              <Ionicons name="grid-outline" size={15} color="#FFFFFF" style={{ marginRight: 5 }} />
              <Text style={styles.exportPdfText}>{isES ? 'Excel' : 'Export Excel'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.exportPdfBtn, styles.exportCsvBtn]}
              onPress={handleExportCsv}
              activeOpacity={0.8}
            >
              <Ionicons name="document-text-outline" size={15} color="#FFFFFF" style={{ marginRight: 5 }} />
              <Text style={styles.exportPdfText}>{isES ? 'CSV' : 'Export CSV'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ======================================================== */}
        {/* 3. 4 FINANCIAL SUMMARY KPI CARDS (MATCHING SCREENSHOT)    */}
        {/* ======================================================== */}
        <View style={styles.summaryGrid}>
          {/* Card 1: Total Invoiced ($8,250) */}
          <View style={[styles.summaryCard, styles.cardShadow]}>
            <View style={[styles.kpiIconBox, { backgroundColor: '#E0F2FE' }]}>
              <Ionicons name="document-text" size={18} color="#0284C7" />
            </View>
            <Text style={styles.kpiLabel}>{isES ? 'Total Facturado' : 'Total Invoiced'}</Text>
            <Text style={styles.kpiAmount}>{formatCurrency(summary.totalInvoiced)}</Text>
          </View>

          {/* Card 2: Total Paid ($6,750) */}
          <View style={[styles.summaryCard, styles.cardShadow]}>
            <View style={[styles.kpiIconBox, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
            </View>
            <Text style={styles.kpiLabel}>{isES ? 'Total Pagado' : 'Total Paid'}</Text>
            <Text style={[styles.kpiAmount, { color: '#16A34A' }]}>
              {formatCurrency(summary.totalPaid)}
            </Text>
          </View>

          {/* Card 3: Outstanding ($1,500) */}
          <View style={[styles.summaryCard, styles.cardShadow]}>
            <View style={[styles.kpiIconBox, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="time" size={18} color="#D97706" />
            </View>
            <Text style={styles.kpiLabel}>{isES ? 'Pendiente' : 'Outstanding'}</Text>
            <Text style={[styles.kpiAmount, { color: '#EF4444' }]}>
              {formatCurrency(summary.outstanding)}
            </Text>
          </View>

          {/* Card 4: Late Fees ($250) */}
          <View style={[styles.summaryCard, styles.cardShadow]}>
            <View style={[styles.kpiIconBox, { backgroundColor: '#EDE9FE' }]}>
              <Ionicons name="pricetag" size={16} color="#7C3AED" />
            </View>
            <Text style={styles.kpiLabel}>{isES ? 'Cargos Mora' : 'Late Fees'}</Text>
            <Text style={styles.kpiAmount}>{formatCurrency(summary.lateFees)}</Text>
          </View>
        </View>

        {/* ======================================================== */}
        {/* 4. SEARCH BAR                                            */}
        {/* ======================================================== */}
        <View style={[styles.searchCard, styles.cardShadow]}>
          <Ionicons name="search-outline" size={18} color="#64748B" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={isES ? 'Buscar en libro por nombre de inquilino...' : 'Search ledger by tenant name...'}
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* ======================================================== */}
        {/* 5. FILTER ROW & COLUMNS SELECTOR                         */}
        {/* ======================================================== */}
        <View style={styles.filterRow}>
          {/* Properties Dropdown Button */}
          <TouchableOpacity
            style={[styles.filterPill, showPropertyDropdown && styles.filterPillActive]}
            onPress={() => {
              setShowPropertyDropdown(!showPropertyDropdown);
              setShowTypeDropdown(false);
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="home-outline" size={16} color="#102A5C" style={{ marginRight: 6 }} />
            <Text style={styles.filterPillText}>{selectedProperty}</Text>
            <Ionicons
              name={showPropertyDropdown ? 'chevron-up' : 'chevron-down'}
              size={14}
              color="#64748B"
              style={{ marginLeft: 6 }}
            />
          </TouchableOpacity>

          {/* Transaction Type Dropdown Button */}
          <TouchableOpacity
            style={[styles.filterPill, showTypeDropdown && styles.filterPillActive]}
            onPress={() => {
              setShowTypeDropdown(!showTypeDropdown);
              setShowPropertyDropdown(false);
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="filter-outline" size={16} color="#102A5C" style={{ marginRight: 6 }} />
            <Text style={styles.filterPillText}>
              {selectedType === 'All' ? 'All Types' : selectedType}
            </Text>
            <Ionicons
              name={showTypeDropdown ? 'chevron-up' : 'chevron-down'}
              size={14}
              color="#64748B"
              style={{ marginLeft: 6 }}
            />
          </TouchableOpacity>

          {/* Reset button */}
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={handleResetFilters}
            activeOpacity={0.7}
            accessibilityLabel="Reset Filters"
          >
            <Ionicons name="refresh-outline" size={18} color="#1677F9" />
          </TouchableOpacity>
        </View>

        {/* Properties Dropdown Menu */}
        {showPropertyDropdown && (
          <View style={[styles.dropdownMenu, styles.cardShadow]}>
            {ledgerStore.getProperties().map((prop) => (
              <TouchableOpacity
                key={prop}
                style={[styles.dropdownItem, selectedProperty === prop && styles.dropdownItemActive]}
                onPress={() => {
                  setSelectedProperty(prop);
                  setShowPropertyDropdown(false);
                }}
              >
                <Text
                  style={[
                    styles.dropdownItemText,
                    selectedProperty === prop && styles.dropdownItemTextActive,
                  ]}
                >
                  {prop}
                </Text>
                {selectedProperty === prop && (
                  <Ionicons name="checkmark" size={16} color="#1677F9" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Types Dropdown Menu */}
        {showTypeDropdown && (
          <View style={[styles.dropdownMenu, styles.cardShadow]}>
            {(['All', 'Payment', 'Rent Charge', 'Late Fee'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.dropdownItem, selectedType === t && styles.dropdownItemActive]}
                onPress={() => {
                  setSelectedType(t);
                  setShowTypeDropdown(false);
                }}
              >
                <Text
                  style={[
                    styles.dropdownItemText,
                    selectedType === t && styles.dropdownItemTextActive,
                  ]}
                >
                  {t === 'All' ? 'All Types' : t}
                </Text>
                {selectedType === t && (
                  <Ionicons name="checkmark" size={16} color="#1677F9" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Columns Pill Row (Right Aligned) */}
        <View style={styles.columnsRow}>
          <TouchableOpacity
            style={styles.columnsBtn}
            onPress={() => setShowColumnsModal(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="reorder-three-outline" size={16} color="#102A5C" style={{ marginRight: 6 }} />
            <Text style={styles.columnsBtnText}>{isES ? 'Columnas' : 'Columns'}</Text>
            <Ionicons name="chevron-down" size={14} color="#64748B" style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        </View>

        {/* ======================================================== */}
        {/* 6. TRANSACTION LEDGER CARDS LIST                         */}
        {/* ======================================================== */}
        {filteredEntries.length === 0 ? (
          <View style={[styles.emptyCard, styles.cardShadow]}>
            <Ionicons name="document-text-outline" size={48} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No matching ledger entries</Text>
            <Text style={styles.emptySubtitle}>
              Try adjusting your search criteria or resetting filters to show all transactions.
            </Text>
            <TouchableOpacity style={styles.emptyResetBtn} onPress={handleResetFilters}>
              <Text style={styles.emptyResetBtnText}>Reset Filters</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredEntries.map((item) => {
            const isPayment = item.type === 'Payment';
            const isLateFee = item.type === 'Late Fee';
            const isRentCharge = item.type === 'Rent Charge';

            return (
              <View key={item.id} style={[styles.ledgerCard, styles.cardShadow]}>
                {/* Top Row: Date & 98% On-time Badge */}
                <View style={styles.cardTopRow}>
                  <View style={styles.dateBox}>
                    <Ionicons name="calendar-outline" size={14} color="#1677F9" style={{ marginRight: 5 }} />
                    <Text style={styles.dateText}>{item.date}</Text>
                  </View>

                  <View style={styles.onTimeBadge}>
                    <Ionicons name="checkmark-circle" size={12} color="#16A34A" style={{ marginRight: 4 }} />
                    <Text style={styles.onTimeText}>{item.onTimeRate}</Text>
                  </View>
                </View>

                {/* Main Middle Row: 3 Columns (Left Details, Middle Title/Desc, Right Debit/Credit/Balance) */}
                <View style={styles.cardMainRow}>
                  {/* Left Column: Tenant & Unit Info */}
                  <View style={styles.cardLeftCol}>
                    <View style={styles.infoLine}>
                      <Ionicons name="person-outline" size={13} color="#1677F9" style={{ marginRight: 5 }} />
                      <Text style={styles.tenantNameText} numberOfLines={1}>
                        {item.tenantName}
                      </Text>
                    </View>

                    <View style={styles.infoLine}>
                      <Ionicons name="home-outline" size={13} color="#64748B" style={{ marginRight: 5 }} />
                      <Text style={styles.propertyUnitText} numberOfLines={1}>
                        {item.property} ({item.unit})
                      </Text>
                    </View>

                    {/* Tag pill */}
                    <View
                      style={[
                        styles.typePill,
                        isPayment
                          ? styles.typePillPay
                          : isLateFee
                          ? styles.typePillFee
                          : styles.typePillRent,
                      ]}
                    >
                      <Ionicons
                        name={isPayment ? 'card-outline' : isLateFee ? 'pricetag-outline' : 'home-outline'}
                        size={12}
                        color={isPayment ? '#1677F9' : isLateFee ? '#B45309' : '#1677F9'}
                        style={{ marginRight: 4 }}
                      />
                      <Text
                        style={[
                          styles.typePillText,
                          isPayment
                            ? styles.typePillTextPay
                            : isLateFee
                            ? styles.typePillTextFee
                            : styles.typePillTextRent,
                        ]}
                      >
                        {item.type}
                      </Text>
                    </View>
                  </View>

                  {/* Middle Column: Title & Description */}
                  <View style={styles.cardMidCol}>
                    <Text style={styles.transactionTitle}>{item.title}</Text>
                    <Text style={styles.transactionDesc}>{item.description}</Text>
                  </View>

                  {/* Right Column: Debit, Credit & Running Balance */}
                  <View style={styles.cardRightCol}>
                    <View style={styles.amountHeaderRow}>
                      <Text style={styles.amountColHeader}>Debit</Text>
                      <Text style={styles.amountColHeader}>Credit</Text>
                    </View>

                    <View style={styles.amountValueRow}>
                      <Text
                        style={[
                          styles.amountValText,
                          item.debit > 0 ? styles.amountValDebit : styles.amountValDash,
                        ]}
                      >
                        {item.debit > 0 ? `${formatCurrency(item.debit)}` : '-'}
                      </Text>

                      <Text
                        style={[
                          styles.amountValText,
                          item.credit > 0 ? styles.amountValCredit : styles.amountValDash,
                        ]}
                      >
                        {item.credit > 0 ? `${formatCurrency(item.credit)}` : '-'}
                      </Text>
                    </View>

                    {/* Balance Pill */}
                    <View
                      style={[
                        styles.balancePill,
                        item.runningBalance === 0 ? styles.balancePillZero : styles.balancePillDue,
                      ]}
                    >
                      <Text
                        style={[
                          styles.balancePillText,
                          item.runningBalance === 0
                            ? styles.balancePillTextZero
                            : styles.balancePillTextDue,
                        ]}
                      >
                        Balance: {formatCurrency(item.runningBalance)}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Bottom Actions Row: Displayed on Card 2 (Divyansh Pal) and configurable */}
                {(item.isEditable || item.tenantName === 'Divyansh Pal') && (
                  <View style={styles.cardActionsRow}>
                    <TouchableOpacity
                      style={styles.actionBtnOutline}
                      onPress={() => handleViewStatement(item.tenantName)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="eye-outline" size={15} color="#1677F9" style={{ marginRight: 6 }} />
                      <Text style={styles.actionBtnOutlineText}>
                        {isES ? 'Ver Estado' : 'View Statement'}
                      </Text>
                    </TouchableOpacity>

                    {item.isEditable && (
                      <TouchableOpacity
                        style={styles.actionBtnSolid}
                        onPress={() => handleOpenEditPayment(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="pencil" size={14} color="#FFFFFF" style={{ marginRight: 6 }} />
                        <Text style={styles.actionBtnSolidText}>
                          {isES ? 'Editar Pago' : 'Edit Payment'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            );
          })
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ======================================================== */}
      {/* 7. FIXED BOTTOM NAVIGATION BAR                           */}
      {/* ======================================================== */}
      <View style={styles.bottomNavContainer}>
        {/* Tab 1: Dashboard */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabPress('dashboard')}
          activeOpacity={0.8}
        >
          <Ionicons name="home-outline" size={20} color="#64748B" />
          <Text style={styles.tabLabel}>{isES ? 'Tablero' : 'Dashboard'}</Text>
        </TouchableOpacity>

        {/* Tab 2: Invoices */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabPress('invoices')}
          activeOpacity={0.8}
        >
          <Ionicons name="document-text-outline" size={20} color="#64748B" />
          <Text style={styles.tabLabel}>{isES ? 'Facturas' : 'Invoices'}</Text>
        </TouchableOpacity>

        {/* Tab 3: Payments */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabPress('payments')}
          activeOpacity={0.8}
        >
          <Ionicons name="card-outline" size={20} color="#64748B" />
          <Text style={styles.tabLabel}>{isES ? 'Pagos' : 'Payments'}</Text>
        </TouchableOpacity>

        {/* Tab 4: Ledger (ACTIVE PILL) */}
        <TouchableOpacity
          style={[styles.tabItem, styles.tabItemActive]}
          onPress={() => handleTabPress('ledger')}
          activeOpacity={0.8}
        >
          <View style={styles.activePillIcon}>
            <Ionicons name="book" size={18} color="#FFFFFF" />
          </View>
          <Text style={[styles.tabLabel, styles.tabLabelActive]}>
            {isES ? 'Libro' : 'Ledger'}
          </Text>
        </TouchableOpacity>

        {/* Tab 5: More */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={handleOpenMore}
          activeOpacity={0.8}
        >
          <Ionicons name="ellipsis-horizontal" size={20} color="#64748B" />
          <Text style={styles.tabLabel}>{isES ? 'Más' : 'More'}</Text>
        </TouchableOpacity>
      </View>

      {/* ======================================================== */}
      {/* MODAL: TENANT STATEMENT VIEW                             */}
      {/* ======================================================== */}
      {statementData && (
        <Modal
          visible={showStatementModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowStatementModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.statementModalCard}>
              {/* Header */}
              <View style={styles.modalHeaderRow}>
                <View>
                  <Text style={styles.modalTitle}>Tenant Statement</Text>
                  <Text style={styles.modalSubtitle}>Official Account Balance & Payment History</Text>
                </View>
                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setShowStatementModal(false)}
                >
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
                {/* Tenant Banner */}
                <View style={styles.statementTenantBox}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.statementTenantName}>{statementData.tenantName}</Text>
                    <Text style={styles.statementTenantDetails}>
                      {statementData.property} • {statementData.unit}
                    </Text>
                    <Text style={styles.statementTenantEmail}>{statementData.email}</Text>
                  </View>
                  <View style={styles.reliabilityBadge}>
                    <Text style={styles.reliabilityText}>AI Payment Health</Text>
                    <Text style={styles.reliabilityScore}>✓ {statementData.reliabilityScore}</Text>
                  </View>
                </View>

                {/* Financial Summary 3 Cards */}
                <View style={styles.statementKpiRow}>
                  <View style={styles.statementKpiBox}>
                    <Text style={styles.statementKpiLabel}>Total Charged</Text>
                    <Text style={styles.statementKpiVal}>{formatCurrency(statementData.totalCharged)}</Text>
                  </View>
                  <View style={styles.statementKpiBox}>
                    <Text style={styles.statementKpiLabel}>Total Paid</Text>
                    <Text style={[styles.statementKpiVal, { color: '#16A34A' }]}>
                      {formatCurrency(statementData.totalPaid)}
                    </Text>
                  </View>
                  <View style={styles.statementKpiBox}>
                    <Text style={styles.statementKpiLabel}>Balance Due</Text>
                    <Text
                      style={[
                        styles.statementKpiVal,
                        { color: statementData.balanceDue > 0 ? '#EF4444' : '#16A34A' },
                      ]}
                    >
                      {formatCurrency(statementData.balanceDue)}
                    </Text>
                  </View>
                </View>

                {/* Itemized Table */}
                <Text style={styles.sectionHeaderTitle}>Itemized Ledger History</Text>
                {statementData.entries.map((item, idx) => (
                  <View key={idx} style={styles.statementItemRow}>
                    <View style={{ flex: 1.5 }}>
                      <Text style={styles.statementItemDate}>{item.date}</Text>
                      <Text style={styles.statementItemTitle}>{item.title}</Text>
                      <Text style={styles.statementItemDesc}>{item.description}</Text>
                    </View>
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                      <Text
                        style={[
                          styles.statementAmount,
                          item.credit > 0 ? { color: '#16A34A' } : { color: '#EF4444' },
                        ]}
                      >
                        {item.credit > 0 ? `+${formatCurrency(item.credit)}` : `-${formatCurrency(item.debit)}`}
                      </Text>
                      <Text style={styles.statementRunningBal}>
                        Bal: {formatCurrency(item.runningBalance)}
                      </Text>
                    </View>
                  </View>
                ))}
              </ScrollView>

              {/* Action Buttons */}
              <View style={[styles.modalActionButtonsRow, { flexWrap: 'wrap' }]}>
                <TouchableOpacity
                  style={styles.modalSecondaryBtn}
                  onPress={handleExportStatementPdf}
                >
                  <Ionicons name="download-outline" size={15} color="#1677F9" style={{ marginRight: 6 }} />
                  <Text style={styles.modalSecondaryBtnText}>Download PDF</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalSecondaryBtn, { borderColor: '#A7F3D0', backgroundColor: '#ECFDF5' }]}
                  onPress={handleExportStatementExcel}
                >
                  <Ionicons name="grid-outline" size={15} color="#059669" style={{ marginRight: 6 }} />
                  <Text style={[styles.modalSecondaryBtnText, { color: '#059669' }]}>Export Excel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalPrimaryBtn}
                  onPress={() => {
                    setShowStatementModal(false);
                    handleTabPress('invoices');
                  }}
                >
                  <Ionicons name="document-text-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.modalPrimaryBtnText}>Review Invoices</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ======================================================== */}
      {/* MODAL: EDIT PAYMENT                                      */}
      {/* ======================================================== */}
      {editingEntry && (
        <Modal
          visible={showEditPaymentModal}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setShowEditPaymentModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.editModalCard}>
              <View style={styles.modalHeaderRow}>
                <View>
                  <Text style={styles.modalTitle}>Edit Payment Transaction</Text>
                  <Text style={styles.modalSubtitle}>Adjust manual payment & recalculate balances</Text>
                </View>
                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setShowEditPaymentModal(false)}
                >
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Form fields */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Tenant Name</Text>
                <TextInput
                  style={[styles.formInput, { backgroundColor: '#F1F5F9', color: '#64748B' }]}
                  value={editingEntry.tenantName}
                  editable={false}
                />
              </View>

              <View style={styles.formRowTwo}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.formLabel}>Payment Amount ($)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editAmount}
                    onChangeText={setEditAmount}
                    keyboardType="numeric"
                    placeholder="1000"
                  />
                </View>

                <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.formLabel}>Payment Date</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editDate}
                    onChangeText={setEditDate}
                    placeholder="YYYY-MM-DD"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Payment Method</Text>
                <View style={styles.methodPillRow}>
                  {(['ACH', 'Cash', 'Check', 'Wire'] as const).map((method) => (
                    <TouchableOpacity
                      key={method}
                      style={[
                        styles.methodPill,
                        editMethod === method && styles.methodPillActive,
                      ]}
                      onPress={() => setEditMethod(method)}
                    >
                      <Text
                        style={[
                          styles.methodPillText,
                          editMethod === method && styles.methodPillTextActive,
                        ]}
                      >
                        {method}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Reference / Receipt Number</Text>
                <TextInput
                  style={styles.formInput}
                  value={editRef}
                  onChangeText={setEditRef}
                  placeholder="RCP-640837-ZTR"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Notes & Internal Memo</Text>
                <TextInput
                  style={[styles.formInput, { height: 60 }]}
                  value={editNotes}
                  onChangeText={setEditNotes}
                  placeholder="Reason for adjustment..."
                  multiline
                />
              </View>

              <View style={styles.auditWarningBox}>
                <Ionicons name="information-circle-outline" size={18} color="#0284C7" />
                <Text style={styles.auditWarningText}>
                  Saving will recalculate tenant running balances and update financial KPI cards.
                </Text>
              </View>

              <View style={styles.modalActionButtonsRow}>
                <TouchableOpacity
                  style={styles.modalSecondaryBtn}
                  onPress={() => setShowEditPaymentModal(false)}
                >
                  <Text style={styles.modalSecondaryBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalPrimaryBtn}
                  onPress={handleSavePaymentEdit}
                >
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.modalPrimaryBtnText}>Save & Recalculate</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ======================================================== */}
      {/* MODAL: COLUMNS TOGGLE                                    */}
      {/* ======================================================== */}
      <Modal
        visible={showColumnsModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowColumnsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.columnsModalCard}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Visible Columns</Text>
              <TouchableOpacity onPress={() => setShowColumnsModal(false)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {Object.entries(visibleColumns).map(([key, val]) => (
              <TouchableOpacity
                key={key}
                style={styles.columnToggleItem}
                onPress={() =>
                  setVisibleColumns((prev) => ({
                    ...prev,
                    [key as keyof typeof prev]: !prev[key as keyof typeof prev],
                  }))
                }
              >
                <Text style={styles.columnToggleLabel}>
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </Text>
                <Ionicons
                  name={val ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={val ? '#1677F9' : '#94A3B8'}
                />
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.modalPrimaryBtn, { marginTop: 16 }]}
              onPress={() => {
                setShowColumnsModal(false);
                showToast('Column configuration saved.');
              }}
            >
              <Text style={styles.modalPrimaryBtnText}>Apply Settings</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      {/* MORE MENU DRAWER */}
      <CollectionMoreDrawer
        visible={showMoreDrawer}
        onClose={() => setShowMoreDrawer(false)}
        activeMenu="ledger"
        onSelectMenu={(tab) => handleTabPress(tab)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAF5FF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  cardShadow: {
    ...Platform.select({
      ios: {
        shadowColor: '#102A5C',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: '0 2px 10px rgba(16, 42, 92, 0.06)',
      },
    }),
  },

  /* 1. Top Header */
  headerBrandIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    marginBottom: 12,
  },
  hamburgerBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E1EFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1677F9',
    letterSpacing: -0.3,
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  notificationBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    position: 'relative',
  },
  badge11: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  badge11Text: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  avatarBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  /* 2. Title Section */
  titleSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  titleLeft: {
    flex: 1,
    minWidth: 180,
    paddingRight: 10,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#102A5C',
    letterSpacing: -0.4,
  },
  pageSubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 3,
    lineHeight: 17,
  },
  exportToolbarGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  exportPdfBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1677F9',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  exportExcelBtn: {
    backgroundColor: '#059669',
  },
  exportCsvBtn: {
    backgroundColor: '#475569',
  },
  exportPdfText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  /* 3. 4 KPI Financial Cards */
  summaryGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2EEF9',
  },
  kpiIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 4,
  },
  kpiAmount: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#102A5C',
    textAlign: 'center',
  },

  /* 4. Search Bar */
  searchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#102A5C',
    padding: 0,
  },

  /* 5. Filters Row */
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    position: 'relative',
    zIndex: 10,
  },
  filterPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#DCE6F2',
  },
  filterPillActive: {
    borderColor: '#1677F9',
    backgroundColor: '#EFF6FF',
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#102A5C',
  },
  resetBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Dropdown Menus */
  dropdownMenu: {
    position: 'absolute',
    top: 260,
    left: 16,
    right: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    zIndex: 50,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F1F5F9',
  },
  dropdownItemActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownItemText: {
    fontSize: 13,
    color: '#102A5C',
  },
  dropdownItemTextActive: {
    color: '#1677F9',
    fontWeight: '700',
  },

  /* Columns Row */
  columnsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 12,
  },
  columnsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#DCE6F2',
  },
  columnsBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#102A5C',
  },

  /* 6. Transaction Ledger Cards */
  ledgerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5EDF6',
    marginBottom: 12,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 0.8,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 8,
    marginBottom: 10,
  },
  dateBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#102A5C',
  },
  onTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  onTimeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A',
  },

  /* Main Row Columns */
  cardMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardLeftCol: {
    flex: 1.2,
    paddingRight: 6,
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  tenantNameText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#102A5C',
  },
  propertyUnitText: {
    fontSize: 11,
    color: '#64748B',
  },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 6,
  },
  typePillPay: {
    backgroundColor: '#EFF6FF',
  },
  typePillRent: {
    backgroundColor: '#EFF6FF',
  },
  typePillFee: {
    backgroundColor: '#FEF3C7',
  },
  typePillText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  typePillTextPay: {
    color: '#1677F9',
  },
  typePillTextRent: {
    color: '#1677F9',
  },
  typePillTextFee: {
    color: '#B45309',
  },

  cardMidCol: {
    flex: 1.5,
    paddingHorizontal: 6,
  },
  transactionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#102A5C',
    marginBottom: 2,
  },
  transactionDesc: {
    fontSize: 10.5,
    color: '#64748B',
    lineHeight: 14,
  },

  cardRightCol: {
    flex: 1.2,
    alignItems: 'flex-end',
    paddingLeft: 4,
  },
  amountHeaderRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 2,
  },
  amountColHeader: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  amountValueRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 6,
  },
  amountValText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  amountValDebit: {
    color: '#EF4444',
  },
  amountValCredit: {
    color: '#16A34A',
  },
  amountValDash: {
    color: '#94A3B8',
  },
  balancePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: 'flex-end',
  },
  balancePillZero: {
    backgroundColor: '#DCFCE7',
  },
  balancePillDue: {
    backgroundColor: '#FEE2E2',
  },
  balancePillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  balancePillTextZero: {
    color: '#16A34A',
  },
  balancePillTextDue: {
    color: '#EF4444',
  },

  /* Bottom Actions */
  cardActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 0.8,
    borderTopColor: '#F1F5F9',
  },
  actionBtnOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  actionBtnOutlineText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1677F9',
  },
  actionBtnSolid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1677F9',
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  actionBtnSolidText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* Empty state */
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2EEF9',
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#102A5C',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  emptyResetBtn: {
    backgroundColor: '#1677F9',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 10,
    marginTop: 16,
  },
  emptyResetBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },

  /* 7. Bottom Navigation Bar */
  bottomNavContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#D9EAFE',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    ...Platform.select({
      ios: {
        shadowColor: '#102A5C',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 -3px 12px rgba(16, 42, 92, 0.07)',
      },
    }),
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  tabItemActive: {
    alignItems: 'center',
  },
  activePillIcon: {
    width: 38,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#1677F9',
    fontWeight: '800',
  },

  /* Modals Common */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(16, 42, 92, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#102A5C',
  },
  modalSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  modalActionButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 18,
  },
  modalSecondaryBtn: {
    flex: 1,
    minWidth: 90,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    paddingVertical: 10,
  },
  modalSecondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1677F9',
  },
  modalPrimaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1677F9',
    borderRadius: 10,
    paddingVertical: 10,
  },
  modalPrimaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* Statement Modal */
  statementModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    width: '100%',
    maxWidth: 500,
    padding: 18,
    ...Platform.select({
      ios: {
        shadowColor: '#102A5C',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  statementTenantBox: {
    flexDirection: 'row',
    backgroundColor: '#F8FBFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D9EAFE',
    padding: 12,
    marginBottom: 12,
  },
  statementTenantName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#102A5C',
  },
  statementTenantDetails: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  statementTenantEmail: {
    fontSize: 11,
    color: '#1677F9',
    marginTop: 2,
  },
  reliabilityBadge: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  reliabilityText: {
    fontSize: 9.5,
    color: '#64748B',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  reliabilityScore: {
    fontSize: 12,
    fontWeight: '800',
    color: '#16A34A',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 3,
  },
  statementKpiRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  statementKpiBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statementKpiLabel: {
    fontSize: 9.5,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  statementKpiVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#102A5C',
    marginTop: 2,
  },
  sectionHeaderTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#102A5C',
    marginBottom: 8,
    marginTop: 4,
  },
  statementItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 0.8,
    borderBottomColor: '#F1F5F9',
  },
  statementItemDate: {
    fontSize: 10.5,
    color: '#64748B',
  },
  statementItemTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#102A5C',
  },
  statementItemDesc: {
    fontSize: 10.5,
    color: '#64748B',
  },
  statementAmount: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  statementRunningBal: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 2,
  },

  /* Edit Payment Modal */
  editModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    width: '100%',
    maxWidth: 480,
    padding: 20,
  },
  formGroup: {
    marginBottom: 12,
  },
  formRowTwo: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  formLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#102A5C',
    marginBottom: 5,
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#102A5C',
  },
  methodPillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  methodPill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  methodPillActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1677F9',
  },
  methodPillText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748B',
  },
  methodPillTextActive: {
    color: '#1677F9',
    fontWeight: '800',
  },
  auditWarningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    marginTop: 4,
    gap: 8,
  },
  auditWarningText: {
    flex: 1,
    fontSize: 11,
    color: '#0369A1',
    lineHeight: 15,
  },

  /* Columns Toggle Modal */
  columnsModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: '100%',
    maxWidth: 360,
    padding: 18,
  },
  columnToggleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 0.8,
    borderBottomColor: '#F1F5F9',
  },
  columnToggleLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#102A5C',
  },

  /* Toast Notification */
  toastContainer: {
    position: 'absolute',
    top: 14,
    left: 20,
    right: 20,
    backgroundColor: '#102A5C',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 999,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
  },
});

