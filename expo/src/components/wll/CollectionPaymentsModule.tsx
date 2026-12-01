import React, { useState, useEffect, useMemo } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { drawerStore } from '@/store/drawerStore';
import { useRouter } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import {
  paymentsStore,
  PaymentRecord,
  PaymentMethod,
  PaymentStatus,
} from '@/data/paymentsStore';
import { invoicesStore, RESIDENTS_DIRECTORY } from '@/data/invoicesStore';
import { roleStore, useAppLanguage } from '@/store/roleStore';
import { CollectionMoreDrawer } from '@/components/wll/CollectionMoreDrawer';
import { formatCurrency, useCurrency } from '@/store/currencyStore';

interface CollectionPaymentsModuleProps {
  onNavigateTab?: (tab: 'dashboard' | 'invoices' | 'payments' | 'ledger' | 'profile') => void;
  onOpenMore?: () => void;
}

export function CollectionPaymentsModule({ onNavigateTab, onOpenMore }: CollectionPaymentsModuleProps) {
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

  // Responsive device flags
  const isDesktop = width >= 1024;
  const isTablet = width >= 768 && width < 1024;
  const isSmallMobile = width < 375;

  // Payments state
  const [payments, setPayments] = useState<PaymentRecord[]>(paymentsStore.getPayments());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProperty, setSelectedProperty] = useState('All Properties');
  const [selectedStatus, setSelectedStatus] = useState<'All' | PaymentStatus>('All');
  const [selectedMethod, setSelectedMethod] = useState<'All' | PaymentMethod>('All');
  const [showPropertyDropdown, setShowPropertyDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showMethodDropdown, setShowMethodDropdown] = useState(false);

  // Modals state
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);

  // Record payment form state
  const [formTenantId, setFormTenantId] = useState(RESIDENTS_DIRECTORY[0]?.id || '');
  const [formAmount, setFormAmount] = useState('');
  const [formMethod, setFormMethod] = useState<PaymentMethod>('ACH');
  const [formNotes, setFormNotes] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);

  // Edit payment form state
  const [editAmount, setEditAmount] = useState('');
  const [editMethod, setEditMethod] = useState<PaymentMethod>('ACH');
  const [editDate, setEditDate] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    void paymentsStore.syncFromBackend();
    void invoicesStore.syncFromBackend();
    return paymentsStore.subscribe((updated) => {
      setPayments(updated);
      if (selectedPayment) {
        const fresh = updated.find((p) => p.id === selectedPayment.id);
        if (fresh) setSelectedPayment(fresh);
      }
    });
  }, [selectedPayment]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Real-time summary calculation
  const summary = useMemo(() => {
    return paymentsStore.calculateSummary();
  }, [payments]);

  // Filtered payments list
  const filteredPayments = useMemo(() => {
    return payments.filter((item) => {
      if (selectedProperty !== 'All Properties' && item.property !== selectedProperty) {
        return false;
      }
      if (selectedStatus !== 'All' && item.status !== selectedStatus) {
        return false;
      }
      if (selectedMethod !== 'All' && item.method !== selectedMethod) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = item.tenantName.toLowerCase().includes(q);
        const matchesRef = item.receiptNumber.toLowerCase().includes(q);
        const matchesUnit = item.unit.toLowerCase().includes(q);
        if (!matchesName && !matchesRef && !matchesUnit) return false;
      }
      return true;
    });
  }, [payments, selectedProperty, selectedStatus, selectedMethod, searchQuery]);

  // Reset filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedProperty('All Properties');
    setSelectedStatus('All');
    setSelectedMethod('All');
    showToast('Payment filters reset.');
  };

  // Open Receipt Modal
  const handleViewReceipt = (payment: PaymentRecord) => {
    setSelectedPayment(payment);
    setShowReceiptModal(true);
  };

  // Open Edit Payment Modal
  const handleOpenEdit = (payment: PaymentRecord) => {
    if (!payment.isManual) {
      Alert.alert(
        'Locked Transaction',
        'Automated gateway transactions (Stripe/Plaid) cannot be edited directly.'
      );
      return;
    }
    setSelectedPayment(payment);
    setEditAmount(payment.amount.toString());
    setEditMethod(payment.method);
    setEditDate(payment.formattedDate);
    setEditNotes(payment.notes || '');
    setShowEditModal(true);
  };

  // Save new payment
  const handleSaveNewPayment = async () => {
    const val = parseFloat(formAmount);
    if (isNaN(val) || val <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than $0.');
      return;
    }

    const resident = RESIDENTS_DIRECTORY.find((r) => r.id === formTenantId) || RESIDENTS_DIRECTORY[0];
    if (!resident) {
      Alert.alert('Select Resident', 'No resident found. Please add a tenant/lease first.');
      return;
    }

    const res = await paymentsStore.recordPaymentRemote({
      tenantId: resident.id,
      tenantName: resident.name,
      property: resident.propertyName,
      unit: resident.unit,
      amount: val,
      date: formDate,
      method: formMethod,
      invoiceNumber: 'INV-MANUAL',
      notes: formNotes,
    });

    if (res.success) {
      setShowRecordModal(false);
      setFormAmount('');
      setFormNotes('');
      showToast(res.message);
    } else {
      Alert.alert('Error', res.message);
    }
  };

  // Save edited payment
  const handleSaveEditPayment = () => {
    if (!selectedPayment) return;
    const val = parseFloat(editAmount);
    if (isNaN(val) || val <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid payment amount.');
      return;
    }

    const res = paymentsStore.updatePayment(selectedPayment.id, {
      amount: val,
      date: editDate,
      method: editMethod,
      notes: editNotes,
    });

    if (res.success) {
      setShowEditModal(false);
      showToast(res.message);
    } else {
      Alert.alert('Update Failed', res.message);
    }
  };

  // Print/Download Receipt PDF
  const handlePrintReceiptPdf = async () => {
    if (!selectedPayment) return;
    try {
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
            body { padding: 40px; color: #102A5C; background: #fff; font-size: 13px; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #1677F9; padding-bottom: 15px; margin-bottom: 25px; }
            .brand { font-size: 26px; font-weight: 800; color: #1677F9; }
            .receipt-badge { background: #DCFCE7; color: #16A34A; padding: 6px 14px; border-radius: 12px; font-weight: 800; font-size: 12px; display: inline-block; }
            .box { background: #F8FBFF; border: 1px solid #D9EAFE; border-radius: 10px; padding: 16px; margin-bottom: 20px; }
            .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E2E8F0; }
            .row:last-child { border-bottom: none; }
            .lbl { color: #64748B; font-size: 12px; }
            .val { font-weight: 700; color: #102A5C; }
            .total-box { background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 10px; padding: 18px; text-align: center; margin-top: 25px; }
            .total-lbl { font-size: 12px; text-transform: uppercase; color: #64748B; font-weight: 700; }
            .total-amt { font-size: 28px; font-weight: 800; color: #16A34A; margin-top: 4px; }
            .footer { margin-top: 40px; border-top: 1px solid #E2E8F0; padding-top: 12px; font-size: 10px; color: #94A3B8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="brand">WhatsLandlord</div>
              <div style="color: #64748B; margin-top: 2px;">Official Rent Payment Receipt</div>
            </div>
            <div style="text-align: right;">
              <div class="receipt-badge">✓ PAYMENT COMPLETED</div>
              <div style="color: #64748B; margin-top: 6px; font-size: 11px;">Ref: ${selectedPayment.receiptNumber}</div>
            </div>
          </div>

          <div class="box">
            <div class="row"><span class="lbl">Tenant Name:</span><span class="val">${selectedPayment.tenantName}</span></div>
            <div class="row"><span class="lbl">Property & Unit:</span><span class="val">${selectedPayment.property} (${selectedPayment.unit})</span></div>
            <div class="row"><span class="lbl">Payment Date:</span><span class="val">${selectedPayment.date}</span></div>
            <div class="row"><span class="lbl">Payment Method:</span><span class="val">${selectedPayment.method}</span></div>
            <div class="row"><span class="lbl">Invoice Number:</span><span class="val">${selectedPayment.invoiceNumber || 'Standard Lease'}</span></div>
            <div class="row"><span class="lbl">Processed By:</span><span class="val">${selectedPayment.recordedBy || 'System'}</span></div>
          </div>

          <div class="total-box">
            <div class="total-lbl">Total Amount Received</div>
            <div class="total-amt">${formatCurrency(selectedPayment.amount)}</div>
          </div>

          <div class="footer">
            Certified Payment Receipt • Generated securely by WhatsLandlord Portfolio Management Cloud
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
        }
      } else {
        const { uri } = await Print.printToFileAsync({ html });
        await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
      }
      showToast('Payment receipt generated successfully!');
    } catch (err: any) {
      Alert.alert('Print Error', err?.message || 'Could not export receipt.');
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
      // current
    } else if (tab === 'ledger') {
      if (onNavigateTab) onNavigateTab('ledger');
      else router.push('/rent-ledger');
    } else if (tab === 'profile') {
      if (onNavigateTab) onNavigateTab('profile');
      else router.push('/profile' as any);
    }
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
        contentContainerStyle={[styles.scrollContent, isDesktop && styles.scrollContentDesktop]}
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
        {/* 2. TITLE & ACTION BUTTON                                 */}
        {/* ======================================================== */}
        <View style={[styles.titleSection, isDesktop && styles.titleSectionDesktop]}>
          <View style={styles.titleLeft}>
            <Text style={styles.pageTitle}>{isES ? 'Historial de Pagos' : 'Payment History'}</Text>
            <Text style={styles.pageSubtitle}>
              {isES
                ? 'Monitoree transacciones de cobro de rentas, transferencias ACH y recibos'
                : 'Audit rent collections, gateway settlements, and official payment receipts.'}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.recordPaymentBtn}
            onPress={() => setShowRecordModal(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.recordPaymentBtnText}>
              {isES ? 'Registrar Pago' : 'Record Payment'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ======================================================== */}
        {/* 3. 4 SUMMARY KPI CARDS (ADAPTIVE GRID)                   */}
        {/* ======================================================== */}
        <View style={[styles.summaryGrid, isDesktop && styles.summaryGridDesktop]}>
          {/* Card 1: Total Collected */}
          <View style={[styles.summaryCard, styles.cardShadow]}>
            <View style={[styles.kpiIconBox, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="wallet-outline" size={18} color="#16A34A" />
            </View>
            <Text style={styles.kpiLabel}>{isES ? 'Total Recaudado' : 'Total Collected'}</Text>
            <Text style={[styles.kpiAmount, { color: '#16A34A' }]}>
              {formatCurrency(summary.totalCollected)}
            </Text>
          </View>

          {/* Card 2: Pending Approvals */}
          <View style={[styles.summaryCard, styles.cardShadow]}>
            <View style={[styles.kpiIconBox, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="time-outline" size={18} color="#D97706" />
            </View>
            <Text style={styles.kpiLabel}>{isES ? 'Pendientes' : 'Pending Approvals'}</Text>
            <Text style={[styles.kpiAmount, { color: '#D97706' }]}>
              {formatCurrency(summary.pendingApprovals)}
            </Text>
          </View>

          {/* Card 3: ACH Settled */}
          <View style={[styles.summaryCard, styles.cardShadow]}>
            <View style={[styles.kpiIconBox, { backgroundColor: '#E0F2FE' }]}>
              <Ionicons name="card-outline" size={18} color="#0284C7" />
            </View>
            <Text style={styles.kpiLabel}>{isES ? 'Liquidado ACH' : 'ACH Settled'}</Text>
            <Text style={styles.kpiAmount}>{formatCurrency(summary.achSettled)}</Text>
          </View>

          {/* Card 4: Cash / Wire */}
          <View style={[styles.summaryCard, styles.cardShadow]}>
            <View style={[styles.kpiIconBox, { backgroundColor: '#EDE9FE' }]}>
              <Ionicons name="cash-outline" size={18} color="#7C3AED" />
            </View>
            <Text style={styles.kpiLabel}>{isES ? 'Efectivo / Wire' : 'Cash & Wire'}</Text>
            <Text style={styles.kpiAmount}>{formatCurrency(summary.cashWire)}</Text>
          </View>
        </View>

        {/* ======================================================== */}
        {/* 4. SEARCH & MULTI-FILTERS                                */}
        {/* ======================================================== */}
        <View style={[styles.searchFilterRow, isDesktop && styles.searchFilterRowDesktop]}>
          {/* Search Box */}
          <View style={[styles.searchCard, styles.cardShadow]}>
            <Ionicons name="search-outline" size={18} color="#64748B" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder={isES ? 'Buscar por inquilino o recibo...' : 'Search by tenant, receipt #...'}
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

          {/* Filter Pills */}
          <View style={styles.filterPillsContainer}>
            {/* Properties Dropdown */}
            <TouchableOpacity
              style={[styles.filterPill, showPropertyDropdown && styles.filterPillActive]}
              onPress={() => {
                setShowPropertyDropdown(!showPropertyDropdown);
                setShowStatusDropdown(false);
                setShowMethodDropdown(false);
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="business-outline" size={14} color="#102A5C" style={{ marginRight: 4 }} />
              <Text style={styles.filterPillText}>{selectedProperty}</Text>
              <Ionicons name="chevron-down" size={12} color="#64748B" style={{ marginLeft: 4 }} />
            </TouchableOpacity>

            {/* Status Dropdown */}
            <TouchableOpacity
              style={[styles.filterPill, showStatusDropdown && styles.filterPillActive]}
              onPress={() => {
                setShowStatusDropdown(!showStatusDropdown);
                setShowPropertyDropdown(false);
                setShowMethodDropdown(false);
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="filter-outline" size={14} color="#102A5C" style={{ marginRight: 4 }} />
              <Text style={styles.filterPillText}>{selectedStatus === 'All' ? 'All Statuses' : selectedStatus}</Text>
              <Ionicons name="chevron-down" size={12} color="#64748B" style={{ marginLeft: 4 }} />
            </TouchableOpacity>

            {/* Method Dropdown */}
            <TouchableOpacity
              style={[styles.filterPill, showMethodDropdown && styles.filterPillActive]}
              onPress={() => {
                setShowMethodDropdown(!showMethodDropdown);
                setShowPropertyDropdown(false);
                setShowStatusDropdown(false);
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="card-outline" size={14} color="#102A5C" style={{ marginRight: 4 }} />
              <Text style={styles.filterPillText}>{selectedMethod === 'All' ? 'All Methods' : selectedMethod}</Text>
              <Ionicons name="chevron-down" size={12} color="#64748B" style={{ marginLeft: 4 }} />
            </TouchableOpacity>

            {/* Reset */}
            <TouchableOpacity style={styles.resetBtn} onPress={handleResetFilters} activeOpacity={0.7}>
              <Ionicons name="refresh-outline" size={18} color="#1677F9" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Dropdown menus overlays */}
        {showPropertyDropdown && (
          <View style={[styles.dropdownMenu, styles.cardShadow]}>
            {paymentsStore.getProperties().map((prop) => (
              <TouchableOpacity
                key={prop}
                style={[styles.dropdownItem, selectedProperty === prop && styles.dropdownItemActive]}
                onPress={() => {
                  setSelectedProperty(prop);
                  setShowPropertyDropdown(false);
                }}
              >
                <Text style={[styles.dropdownItemText, selectedProperty === prop && styles.dropdownItemTextActive]}>
                  {prop}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {showStatusDropdown && (
          <View style={[styles.dropdownMenu, styles.cardShadow]}>
            {(['All', 'Completed', 'Pending', 'Failed'] as const).map((st) => (
              <TouchableOpacity
                key={st}
                style={[styles.dropdownItem, selectedStatus === st && styles.dropdownItemActive]}
                onPress={() => {
                  setSelectedStatus(st);
                  setShowStatusDropdown(false);
                }}
              >
                <Text style={[styles.dropdownItemText, selectedStatus === st && styles.dropdownItemTextActive]}>
                  {st === 'All' ? 'All Statuses' : st}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {showMethodDropdown && (
          <View style={[styles.dropdownMenu, styles.cardShadow]}>
            {(['All', 'ACH', 'Credit Card', 'Cash', 'Wire'] as const).map((m) => (
              <TouchableOpacity
                key={m}
                style={[styles.dropdownItem, selectedMethod === m && styles.dropdownItemActive]}
                onPress={() => {
                  setSelectedMethod(m);
                  setShowMethodDropdown(false);
                }}
              >
                <Text style={[styles.dropdownItemText, selectedMethod === m && styles.dropdownItemTextActive]}>
                  {m === 'All' ? 'All Methods' : m}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ======================================================== */}
        {/* 5. PAYMENTS LIST: DESKTOP TABLE vs MOBILE/TABLET CARDS   */}
        {/* ======================================================== */}
        {filteredPayments.length === 0 ? (
          <View style={[styles.emptyCard, styles.cardShadow]}>
            <Ionicons name="card-outline" size={44} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No payments found</Text>
            <Text style={styles.emptySub}>Adjust your search query or reset filter pills to view records.</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={handleResetFilters}>
              <Text style={styles.emptyBtnText}>Reset Filters</Text>
            </TouchableOpacity>
          </View>
        ) : isDesktop ? (
          /* Desktop Data Table */
          <View style={[styles.desktopTableCard, styles.cardShadow]}>
            <View style={styles.desktopTableHeader}>
              <Text style={[styles.desktopTh, { flex: 1.2 }]}>Receipt #</Text>
              <Text style={[styles.desktopTh, { flex: 1.5 }]}>Tenant & Unit</Text>
              <Text style={[styles.desktopTh, { flex: 1.2 }]}>Date</Text>
              <Text style={[styles.desktopTh, { flex: 1.2 }]}>Method</Text>
              <Text style={[styles.desktopTh, { flex: 1.2 }]}>Amount</Text>
              <Text style={[styles.desktopTh, { flex: 1.1 }]}>Status</Text>
              <Text style={[styles.desktopTh, { flex: 1.5, textAlign: 'right' }]}>Actions</Text>
            </View>

            {filteredPayments.map((item) => (
              <View key={item.id} style={styles.desktopTableRow}>
                <View style={{ flex: 1.2 }}>
                  <Text style={styles.desktopReceiptNum}>{item.receiptNumber}</Text>
                  <Text style={styles.desktopInvoiceNum}>{item.invoiceNumber || 'Manual'}</Text>
                </View>

                <View style={{ flex: 1.5 }}>
                  <Text style={styles.desktopTenantName}>{item.tenantName}</Text>
                  <Text style={styles.desktopTenantUnit}>{item.property} ({item.unit})</Text>
                </View>

                <View style={{ flex: 1.2 }}>
                  <Text style={styles.desktopDateText}>{item.date}</Text>
                </View>

                <View style={{ flex: 1.2 }}>
                  <View style={styles.methodTagPill}>
                    <Ionicons name="card-outline" size={11} color="#1677F9" style={{ marginRight: 4 }} />
                    <Text style={styles.methodTagText}>{item.method}</Text>
                  </View>
                </View>

                <View style={{ flex: 1.2 }}>
                  <Text style={styles.desktopAmountText}>{formatCurrency(item.amount)}</Text>
                </View>

                <View style={{ flex: 1.1 }}>
                  <View
                    style={[
                      styles.statusBadgePill,
                      item.status === 'Completed' ? styles.statusBadgeCompleted : styles.statusBadgePending,
                    ]}
                  >
                    <Ionicons
                      name={item.status === 'Completed' ? 'checkmark-circle' : 'time'}
                      size={11}
                      color={item.status === 'Completed' ? '#16A34A' : '#D97706'}
                      style={{ marginRight: 3 }}
                    />
                    <Text
                      style={[
                        styles.statusBadgeText,
                        item.status === 'Completed' ? styles.statusBadgeTextCompleted : styles.statusBadgeTextPending,
                      ]}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>

                <View style={{ flex: 1.5, flexDirection: 'row', justifyContent: 'flex-end', gap: 6 }}>
                  <TouchableOpacity
                    style={styles.desktopActionBtnOutline}
                    onPress={() => handleViewReceipt(item)}
                  >
                    <Ionicons name="document-text-outline" size={12} color="#1677F9" style={{ marginRight: 4 }} />
                    <Text style={styles.desktopActionBtnOutlineText}>Receipt</Text>
                  </TouchableOpacity>

                  {item.isManual && (
                    <TouchableOpacity
                      style={styles.desktopActionBtnSolid}
                      onPress={() => handleOpenEdit(item)}
                    >
                      <Ionicons name="pencil" size={11} color="#FFFFFF" style={{ marginRight: 4 }} />
                      <Text style={styles.desktopActionBtnSolidText}>Edit</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        ) : (
          /* Mobile / Tablet Cards Grid */
          <View style={[styles.mobileCardsGrid, isTablet && styles.mobileCardsGridTablet]}>
            {filteredPayments.map((item) => (
              <View key={item.id} style={[styles.paymentCard, isTablet && styles.paymentCardTablet, styles.cardShadow]}>
                {/* Top Row: Date & Status Badge */}
                <View style={styles.cardTopRow}>
                  <View style={styles.cardDateWrap}>
                    <Ionicons name="calendar-outline" size={13} color="#1677F9" style={{ marginRight: 5 }} />
                    <Text style={styles.cardDateText}>{item.date}</Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadgePill,
                      item.status === 'Completed' ? styles.statusBadgeCompleted : styles.statusBadgePending,
                    ]}
                  >
                    <Ionicons
                      name={item.status === 'Completed' ? 'checkmark-circle' : 'time'}
                      size={11}
                      color={item.status === 'Completed' ? '#16A34A' : '#D97706'}
                      style={{ marginRight: 3 }}
                    />
                    <Text
                      style={[
                        styles.statusBadgeText,
                        item.status === 'Completed' ? styles.statusBadgeTextCompleted : styles.statusBadgeTextPending,
                      ]}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>

                {/* Middle Info */}
                <View style={styles.cardMiddleRow}>
                  <View style={{ flex: 1.2 }}>
                    <Text style={styles.cardTenantName}>{item.tenantName}</Text>
                    <Text style={styles.cardPropertyUnit}>{item.property} ({item.unit})</Text>
                    <Text style={styles.cardReceiptNumber}>{item.receiptNumber}</Text>
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.cardAmountText}>{formatCurrency(item.amount)}</Text>
                    <View style={styles.methodTagPill}>
                      <Ionicons name="card-outline" size={11} color="#1677F9" style={{ marginRight: 3 }} />
                      <Text style={styles.methodTagText}>{item.method}</Text>
                    </View>
                  </View>
                </View>

                {/* Bottom Actions */}
                <View style={styles.cardBottomActionsRow}>
                  <TouchableOpacity
                    style={styles.cardBtnOutline}
                    onPress={() => handleViewReceipt(item)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="receipt-outline" size={13} color="#1677F9" style={{ marginRight: 4 }} />
                    <Text style={styles.cardBtnOutlineText}>
                      {isES ? 'Ver Recibo' : 'View Receipt'}
                    </Text>
                  </TouchableOpacity>

                  {item.isManual && (
                    <TouchableOpacity
                      style={styles.cardBtnSolid}
                      onPress={() => handleOpenEdit(item)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="pencil" size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
                      <Text style={styles.cardBtnSolidText}>
                        {isES ? 'Editar' : 'Edit Payment'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ======================================================== */}
      {/* 6. FIXED BOTTOM NAVIGATION BAR                           */}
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

        {/* Tab 3: Payments (ACTIVE ROYAL BLUE PILL) */}
        <TouchableOpacity
          style={[styles.tabItem, styles.tabItemActive]}
          onPress={() => handleTabPress('payments')}
          activeOpacity={0.8}
        >
          <View style={styles.activePillIcon}>
            <Ionicons name="card" size={17} color="#FFFFFF" />
          </View>
          <Text style={[styles.tabLabel, styles.tabLabelActive]}>
            {isES ? 'Pagos' : 'Payments'}
          </Text>
        </TouchableOpacity>

        {/* Tab 4: Ledger */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabPress('ledger')}
          activeOpacity={0.8}
        >
          <Ionicons name="book-outline" size={20} color="#64748B" />
          <Text style={styles.tabLabel}>{isES ? 'Libro' : 'Ledger'}</Text>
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
      {/* MODAL: RECORD PAYMENT                                    */}
      {/* ======================================================== */}
      <Modal
        visible={showRecordModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowRecordModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalTitle}>{isES ? 'Registrar Pago' : 'Record New Payment'}</Text>
                <Text style={styles.modalSubtitle}>
                  {isES ? 'Cree un recibo oficial de cobro' : 'Post manual payment & generate official receipt'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowRecordModal(false)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={false}>
              {/* Tenant Selection */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Select Tenant Resident</Text>
                <View style={styles.pickerBox}>
                  {RESIDENTS_DIRECTORY.map((res) => (
                    <TouchableOpacity
                      key={res.id}
                      style={[styles.pickerItem, formTenantId === res.id && styles.pickerItemActive]}
                      onPress={() => setFormTenantId(res.id)}
                    >
                      <Text style={[styles.pickerItemText, formTenantId === res.id && styles.pickerItemTextActive]}>
                        {res.name} ({res.propertyAndUnit})
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Amount & Date */}
              <View style={styles.formRowTwo}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.formLabel}>Payment Amount ($)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formAmount}
                    onChangeText={setFormAmount}
                    keyboardType="numeric"
                    placeholder="1200"
                  />
                </View>

                <View style={[styles.formGroup, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.formLabel}>Date</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formDate}
                    onChangeText={setFormDate}
                    placeholder="YYYY-MM-DD"
                  />
                </View>
              </View>

              {/* Payment Method */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Payment Method</Text>
                <View style={styles.methodSelectRow}>
                  {(['ACH', 'Credit Card', 'Cash', 'Wire'] as const).map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.methodSelectPill, formMethod === m && styles.methodSelectPillActive]}
                      onPress={() => setFormMethod(m)}
                    >
                      <Text style={[styles.methodSelectText, formMethod === m && styles.methodSelectTextActive]}>
                        {m}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Notes */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Internal Notes & Memo</Text>
                <TextInput
                  style={[styles.formInput, { height: 60 }]}
                  value={formNotes}
                  onChangeText={setFormNotes}
                  placeholder="Memo, check # or bank wire reference..."
                  multiline
                />
              </View>
            </ScrollView>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowRecordModal(false)}>
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleSaveNewPayment}>
                <Ionicons name="checkmark" size={16} color="#FFFFFF" style={{ marginRight: 5 }} />
                <Text style={styles.modalSubmitBtnText}>Post & Issue Receipt</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ======================================================== */}
      {/* MODAL: VIEW RECEIPT DETAILS                              */}
      {/* ======================================================== */}
      {selectedPayment && (
        <Modal
          visible={showReceiptModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowReceiptModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.receiptCard}>
              <View style={styles.receiptTopHeader}>
                <View>
                  <Text style={styles.receiptBrand}>WhatsLandlord</Text>
                  <Text style={styles.receiptSub}>Official Payment Receipt</Text>
                </View>
                <TouchableOpacity onPress={() => setShowReceiptModal(false)}>
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              <View style={styles.receiptAmountBox}>
                <Text style={styles.receiptAmountLabel}>Amount Received</Text>
                <Text style={styles.receiptAmountVal}>{formatCurrency(selectedPayment.amount)}</Text>
                <View style={styles.receiptStatusPill}>
                  <Ionicons name="checkmark-circle" size={12} color="#16A34A" style={{ marginRight: 4 }} />
                  <Text style={styles.receiptStatusText}>PAYMENT COMPLETED</Text>
                </View>
              </View>

              <View style={styles.receiptDetailList}>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLbl}>Receipt #</Text>
                  <Text style={styles.receiptVal}>{selectedPayment.receiptNumber}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLbl}>Tenant</Text>
                  <Text style={styles.receiptVal}>{selectedPayment.tenantName}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLbl}>Unit / Property</Text>
                  <Text style={styles.receiptVal}>{selectedPayment.property} ({selectedPayment.unit})</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLbl}>Payment Date</Text>
                  <Text style={styles.receiptVal}>{selectedPayment.date}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLbl}>Method</Text>
                  <Text style={styles.receiptVal}>{selectedPayment.method}</Text>
                </View>
                <View style={[styles.receiptRow, { borderBottomWidth: 0 }]}>
                  <Text style={styles.receiptLbl}>Recorded By</Text>
                  <Text style={styles.receiptVal}>{selectedPayment.recordedBy || 'System'}</Text>
                </View>
              </View>

              <View style={styles.modalActionsRow}>
                <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowReceiptModal(false)}>
                  <Text style={styles.modalCancelBtnText}>Close</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.modalSubmitBtn} onPress={handlePrintReceiptPdf}>
                  <Ionicons name="download-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.modalSubmitBtnText}>Download PDF</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ======================================================== */}
      {/* MODAL: EDIT MANUAL PAYMENT                               */}
      {/* ======================================================== */}
      {selectedPayment && (
        <Modal
          visible={showEditModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowEditModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeaderRow}>
                <View>
                  <Text style={styles.modalTitle}>Edit Payment Record</Text>
                  <Text style={styles.modalSubtitle}>Adjust manual payment details and amounts</Text>
                </View>
                <TouchableOpacity onPress={() => setShowEditModal(false)}>
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Tenant Name</Text>
                <TextInput
                  style={[styles.formInput, { backgroundColor: '#F1F5F9', color: '#64748B' }]}
                  value={selectedPayment.tenantName}
                  editable={false}
                />
              </View>

              <View style={styles.formRowTwo}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.formLabel}>Amount ($)</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editAmount}
                    onChangeText={setEditAmount}
                    keyboardType="numeric"
                  />
                </View>

                <View style={[styles.formGroup, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.formLabel}>Date</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editDate}
                    onChangeText={setEditDate}
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Method</Text>
                <View style={styles.methodSelectRow}>
                  {(['ACH', 'Credit Card', 'Cash', 'Wire'] as const).map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.methodSelectPill, editMethod === m && styles.methodSelectPillActive]}
                      onPress={() => setEditMethod(m)}
                    >
                      <Text style={[styles.methodSelectText, editMethod === m && styles.methodSelectTextActive]}>
                        {m}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Notes</Text>
                <TextInput
                  style={[styles.formInput, { height: 60 }]}
                  value={editNotes}
                  onChangeText={setEditNotes}
                  multiline
                />
              </View>

              <View style={styles.modalActionsRow}>
                <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowEditModal(false)}>
                  <Text style={styles.modalCancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleSaveEditPayment}>
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" style={{ marginRight: 5 }} />
                  <Text style={styles.modalSubmitBtnText}>Save Changes</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
      {/* MORE MENU DRAWER */}
      <CollectionMoreDrawer
        visible={showMoreDrawer}
        onClose={() => setShowMoreDrawer(false)}
        activeMenu="payments"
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
  scrollContentDesktop: {
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: 28,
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
        boxShadow: '0 2px 10px rgba(16, 42, 92, 0.05)',
      },
    }),
  },

  /* 1. Header */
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
    marginBottom: 10,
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
    fontSize: 22,
    fontWeight: '800',
    color: '#1677F9',
    letterSpacing: -0.4,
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
    marginBottom: 14,
  },
  titleSectionDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleLeft: {
    flex: 1,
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
  },
  recordPaymentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1677F9',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  recordPaymentBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  /* 3. 4 Summary Cards */
  summaryGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  summaryGridDesktop: {
    gap: 16,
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

  /* 4. Search & Filters */
  searchFilterRow: {
    marginBottom: 12,
  },
  searchFilterRowDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    marginBottom: 8,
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
  filterPillsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  filterPillActive: {
    borderColor: '#1677F9',
    backgroundColor: '#EFF6FF',
  },
  filterPillText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#102A5C',
  },
  resetBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Dropdown Menus */
  dropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    paddingVertical: 4,
    marginBottom: 10,
    zIndex: 99,
  },
  dropdownItem: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F1F5F9',
  },
  dropdownItemActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownItemText: {
    fontSize: 12.5,
    color: '#102A5C',
  },
  dropdownItemTextActive: {
    color: '#1677F9',
    fontWeight: '700',
  },

  /* 5. Mobile Cards Grid */
  mobileCardsGrid: {
    gap: 10,
  },
  mobileCardsGridTablet: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  paymentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5EDF6',
  },
  paymentCardTablet: {
    width: '48.5%',
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
    paddingBottom: 8,
    marginBottom: 10,
  },
  cardDateWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardDateText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#102A5C',
  },
  statusBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusBadgeCompleted: {
    backgroundColor: '#DCFCE7',
  },
  statusBadgePending: {
    backgroundColor: '#FEF3C7',
  },
  statusBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  statusBadgeTextCompleted: {
    color: '#16A34A',
  },
  statusBadgeTextPending: {
    color: '#D97706',
  },
  cardMiddleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTenantName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#102A5C',
    marginBottom: 2,
  },
  cardPropertyUnit: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  cardReceiptNumber: {
    fontSize: 10.5,
    color: '#1677F9',
    fontWeight: '600',
  },
  cardAmountText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#16A34A',
    marginBottom: 4,
  },
  methodTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  methodTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1677F9',
  },
  cardBottomActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  cardBtnOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  cardBtnOutlineText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1677F9',
  },
  cardBtnSolid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1677F9',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  cardBtnSolidText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* Desktop Data Table */
  desktopTableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D9EAFE',
    overflow: 'hidden',
  },
  desktopTableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#D9EAFE',
  },
  desktopTh: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#102A5C',
    textTransform: 'uppercase',
  },
  desktopTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  desktopReceiptNum: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#102A5C',
  },
  desktopInvoiceNum: {
    fontSize: 10.5,
    color: '#64748B',
  },
  desktopTenantName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#102A5C',
  },
  desktopTenantUnit: {
    fontSize: 11,
    color: '#64748B',
  },
  desktopDateText: {
    fontSize: 12,
    color: '#102A5C',
  },
  desktopAmountText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#16A34A',
  },
  desktopActionBtnOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  desktopActionBtnOutlineText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1677F9',
  },
  desktopActionBtnSolid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1677F9',
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  desktopActionBtnSolidText: {
    fontSize: 11,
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
    marginTop: 10,
  },
  emptySub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },
  emptyBtn: {
    backgroundColor: '#1677F9',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 12,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  /* 6. Bottom Navigation Bar */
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
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    width: '100%',
    maxWidth: 480,
    padding: 18,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#102A5C',
  },
  modalSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  formGroup: {
    marginBottom: 10,
  },
  formRowTwo: {
    flexDirection: 'row',
  },
  formLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#102A5C',
    marginBottom: 4,
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12.5,
    color: '#102A5C',
  },
  pickerBox: {
    gap: 6,
  },
  pickerItem: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2EEF9',
    backgroundColor: '#F8FBFF',
  },
  pickerItemActive: {
    borderColor: '#1677F9',
    backgroundColor: '#EFF6FF',
  },
  pickerItemText: {
    fontSize: 12,
    color: '#102A5C',
  },
  pickerItemTextActive: {
    color: '#1677F9',
    fontWeight: '700',
  },
  methodSelectRow: {
    flexDirection: 'row',
    gap: 6,
  },
  methodSelectPill: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  methodSelectPillActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1677F9',
  },
  methodSelectText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  methodSelectTextActive: {
    color: '#1677F9',
    fontWeight: '800',
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  modalCancelBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1677F9',
  },
  modalSubmitBtn: {
    flex: 1.4,
    flexDirection: 'row',
    backgroundColor: '#1677F9',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSubmitBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* Receipt Modal */
  receiptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    width: '100%',
    maxWidth: 460,
    padding: 18,
  },
  receiptTopHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 2,
    borderBottomColor: '#1677F9',
    paddingBottom: 10,
    marginBottom: 12,
  },
  receiptBrand: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1677F9',
  },
  receiptSub: {
    fontSize: 11,
    color: '#64748B',
  },
  receiptAmountBox: {
    backgroundColor: '#F8FBFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D9EAFE',
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  receiptAmountLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  receiptAmountVal: {
    fontSize: 24,
    fontWeight: '800',
    color: '#16A34A',
    marginVertical: 4,
  },
  receiptStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  receiptStatusText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#16A34A',
  },
  receiptDetailList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2EEF9',
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  receiptLbl: {
    fontSize: 11.5,
    color: '#64748B',
  },
  receiptVal: {
    fontSize: 12,
    fontWeight: '700',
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
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
  },
});

