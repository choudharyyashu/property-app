import React, { useState, useEffect, useMemo } from 'react';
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
  ActivityIndicator,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { drawerStore } from '@/store/drawerStore';
import { router } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import {
  invoicesStore,
  TenantInvoice,
  InvoiceStatus,
  RESIDENTS_DIRECTORY,
  ResidentProfile,
} from '@/data/invoicesStore';
import { roleStore, useAppLanguage } from '@/store/roleStore';
import { CollectionMoreDrawer } from '@/components/wll/CollectionMoreDrawer';
import { formatCurrency, useCurrency } from '@/store/currencyStore';

interface TenantInvoicesModuleProps {
  onNavigateTab?: (tab: 'dashboard' | 'invoices' | 'payments' | 'ledger' | 'profile') => void;
  onOpenMore?: () => void;
}

export function TenantInvoicesModule({ onNavigateTab, onOpenMore }: TenantInvoicesModuleProps) {
  useCurrency();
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

  // Navigation sub-views: 'list' | 'create' | 'details'
  const [currentView, setCurrentView] = useState<'list' | 'create' | 'details'>('list');
  const [selectedInvoice, setSelectedInvoice] = useState<TenantInvoice | null>(null);

  // Invoices list state
  const [invoices, setInvoices] = useState<TenantInvoice[]>(invoicesStore.getInvoices());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | InvoiceStatus>('All');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

  // Modals state
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiInvoice, setAiInvoice] = useState<TenantInvoice | null>(null);
  const [aiTone, setAiTone] = useState<'friendly' | 'urgent'>('friendly');
  const [aiNoticeText, setAiNoticeText] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TenantInvoice | null>(null);

  const [showRecordPaymentModal, setShowRecordPaymentModal] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<'ACH' | 'Card' | 'Cash / Money Order'>('ACH');

  // Create Invoice Form State
  const [selectedResident, setSelectedResident] = useState<ResidentProfile | null>(null);
  const [showResidentPicker, setShowResidentPicker] = useState(false);
  const [formDueDate, setFormDueDate] = useState('02-11-2026');
  const [lineItems, setLineItems] = useState<{ id: string; description: string; amount: string }[]>([
    { id: '1', description: 'Rent Charge', amount: '100' },
    { id: '2', description: 'Utility Charge', amount: '100' },
  ]);
  const [invoiceNotes, setInvoiceNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Toast feedback state
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    void invoicesStore.syncFromBackend();
    return invoicesStore.subscribe((updated) => {
      setInvoices(updated);
      if (selectedInvoice) {
        const fresh = updated.find((i) => i.id === selectedInvoice.id);
        if (fresh) setSelectedInvoice(fresh);
      }
    });
  }, [selectedInvoice]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
    }, 2800);
  };

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (statusFilter !== 'All' && inv.status !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        inv.tenantName.toLowerCase().includes(q) ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.propertyName.toLowerCase().includes(q) ||
        inv.unit.toLowerCase().includes(q)
      );
    });
  }, [invoices, statusFilter, searchQuery]);

  // Calculations for Create Invoice
  const subtotal = useMemo(() => {
    return lineItems.reduce((sum, item) => {
      const val = parseFloat(item.amount) || 0;
      return sum + Math.max(0, val);
    }, 0);
  }, [lineItems]);

  const totalAmount = subtotal;

  // Handler: Select Resident and auto-populate
  const handleSelectResident = (res: ResidentProfile) => {
    setSelectedResident(res);
    setShowResidentPicker(false);
    // Auto-populate default Rent Charge with tenant's monthly rent
    setLineItems([
      { id: '1', description: 'Rent Charge', amount: String(res.monthlyRent) },
    ]);
    showToast(`Loaded ${res.name} • ${res.propertyAndUnit} (${formatCurrency(res.monthlyRent)}/mo)`);
  };

  // Handler: Add line item
  const handleAddLineItem = () => {
    setLineItems((prev) => [
      ...prev,
      { id: String(Date.now()), description: '', amount: '' },
    ]);
  };

  // Handler: Remove line item
  const handleRemoveLineItem = (id: string) => {
    if (lineItems.length === 1) {
      showToast('At least one line item is required.');
      return;
    }
    setLineItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Handler: Update line item field
  const handleUpdateLineItem = (id: string, field: 'description' | 'amount', value: string) => {
    setLineItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  // Handler: Save & Send Invoice
  const handleSaveAndSend = () => {
    if (!selectedResident) {
      Alert.alert('Required Field', 'Please select a tenant before saving the invoice.');
      return;
    }

    const validItems = lineItems.filter(
      (item) => item.description.trim() && parseFloat(item.amount) > 0
    );

    if (validItems.length === 0) {
      Alert.alert('Invalid Line Items', 'Please add at least one charge description with an amount greater than $0.');
      return;
    }

    setIsSubmitting(true);
    invoicesStore
      .createInvoiceRemote({
        tenant: selectedResident,
        dueDate: formDueDate,
        formattedDueDate: formDueDate,
        lineItems: validItems.map((li) => ({
          description: li.description.trim(),
          amount: parseFloat(li.amount) || 0,
        })),
        notes: invoiceNotes.trim(),
      })
      .then((res) => {
        setIsSubmitting(false);
        if (!res.success || !res.invoice) {
          Alert.alert('Error', res.message || 'Could not create invoice.');
          return;
        }
        showToast(`Invoice ${res.invoice.invoiceNumber} created and sent to ${selectedResident.name}!`);
        setCurrentView('list');
        setSelectedResident(null);
        setInvoiceNotes('');
      });
  };

  // Handler: Open AI Notice Modal
  const handleOpenAiNotice = (inv: TenantInvoice) => {
    setAiInvoice(inv);
    setAiTone(inv.status === 'Overdue' ? 'urgent' : 'friendly');
    generateAiNoticeText(inv, inv.status === 'Overdue' ? 'urgent' : 'friendly');
    setShowAiModal(true);
  };

  // Generate Notice Text
  const generateAiNoticeText = (inv: TenantInvoice, tone: 'friendly' | 'urgent') => {
    setIsGeneratingAi(true);
    setTimeout(() => {
      if (tone === 'friendly') {
        setAiNoticeText(
          `Dear ${inv.tenantName},\n\nWe hope you are having a wonderful week. This is a gentle reminder that your rent payment of ${formatCurrency(inv.outstandingBalance)} for ${inv.unit} - ${inv.propertyName} was due on ${inv.dueDate}.\n\nWe understand that life gets busy! Please take a quick moment to complete your payment through your tenant portal to keep your account current.\n\nSecure Online Payment: https://whatslandlord.com/pay/${inv.invoiceNumber}\n\nIf you have already sent this payment, kindly disregard this notice. Thank you for being a valued resident!`
        );
      } else {
        setAiNoticeText(
          `OFFICIAL OVERDUE NOTICE: DEMAND FOR RENT\n\nTo: ${inv.tenantName}\nPremises: ${inv.unit} - ${inv.propertyName}\nInvoice: ${inv.invoiceNumber}\nOutstanding Balance: ${formatCurrency(inv.outstandingBalance)}\nDelinquency Period: ${inv.daysOverdue > 0 ? `${inv.daysOverdue} Days Past Due` : 'Overdue'}\n\nBe advised that your rent payment due on ${inv.dueDate} has not been received. Pursuant to your lease agreement, failure to remit the full balance within 48 hours may result in applicable late penalties, formal legal proceedings, or loss of portal privileges.\n\nRemit Immediate Payment: https://whatslandlord.com/pay/${inv.invoiceNumber}\n\nContact the management office immediately if you have any questions.`
        );
      }
      setIsGeneratingAi(false);
    }, 300);
  };

  // Handler: Send AI Notice
  const handleSendAiNotice = () => {
    if (!aiInvoice) return;
    invoicesStore.logAiNoticeSent(aiInvoice.id);
    setShowAiModal(false);
    showToast(`Official AI ${aiTone === 'urgent' ? 'Urgent Notice' : 'Reminder'} sent to ${aiInvoice.tenantName}!`);
  };

  // Handler: Delete Invoice
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await invoicesStore.deleteInvoiceRemote(deleteTarget.id);
    setShowDeleteModal(false);
    if (!res.success) {
      Alert.alert('Accounting Restriction', res.message);
    } else {
      showToast(res.message);
      if (currentView === 'details') {
        setCurrentView('list');
      }
    }
    setDeleteTarget(null);
  };

  // Handler: Generate & Download / Share PDF Invoice
  const handleGeneratePdf = async (inv: TenantInvoice) => {
    try {
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
            body { padding: 40px; color: #102A5C; background: #FFFFFF; font-size: 13px; line-height: 1.5; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #D9EAFE; padding-bottom: 20px; margin-bottom: 24px; }
            .brand-title { font-size: 24px; font-weight: 800; color: #1677F9; letter-spacing: -0.5px; }
            .brand-sub { font-size: 10px; font-weight: 800; color: #64748B; text-transform: uppercase; letter-spacing: 0.8px; margin-top: 2px; }
            .inv-badge { display: inline-block; padding: 6px 14px; background: #EAF5FF; border: 1.5px solid #1677F9; border-radius: 8px; color: #1677F9; font-weight: 800; font-size: 14px; text-transform: uppercase; text-align: right; }
            .info-grid { display: flex; justify-content: space-between; margin-bottom: 24px; background: #F8FAFC; border: 1px solid #D9EAFE; border-radius: 12px; padding: 16px; }
            .info-col { flex: 1; }
            .info-label { font-size: 10px; font-weight: 800; color: #64748B; text-transform: uppercase; margin-bottom: 4px; }
            .info-val { font-size: 14px; font-weight: 800; color: #102A5C; }
            .info-sub { font-size: 12px; color: #64748B; margin-top: 2px; }
            table { width: 100%; border-collapse: collapse; margin-top: 14px; margin-bottom: 20px; }
            th { background: #EAF5FF; color: #102A5C; font-size: 11px; font-weight: 800; text-transform: uppercase; text-align: left; padding: 10px 12px; border-bottom: 2px solid #D9EAFE; }
            td { padding: 12px; border-bottom: 1px solid #E2E8F0; font-size: 13px; }
            .text-right { text-align: right; }
            .total-box { margin-left: auto; width: 280px; background: #EAF5FF; border: 1.5px solid #D9EAFE; border-radius: 12px; padding: 14px; margin-bottom: 24px; }
            .total-row { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; color: #64748B; margin-bottom: 6px; }
            .total-row-main { display: flex; justify-content: space-between; font-size: 18px; font-weight: 900; color: #1677F9; border-top: 1.5px solid #BFDBFE; padding-top: 8px; margin-top: 6px; }
            .balance-row { display: flex; justify-content: space-between; font-size: 14px; font-weight: 800; color: ${inv.outstandingBalance > 0 ? '#EF4444' : '#16A34A'}; margin-top: 6px; }
            .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #E2E8F0; font-size: 11px; color: #94A3B8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="brand-title">WhatsLandlord</div>
              <div class="brand-sub">Property Management & Collections</div>
            </div>
            <div class="inv-badge">${inv.invoiceNumber}</div>
          </div>

          <div class="info-grid">
            <div class="info-col">
              <div class="info-label">Billed To</div>
              <div class="info-val">${inv.tenantName}</div>
              <div class="info-sub">${inv.unit} • ${inv.propertyName}</div>
              <div class="info-sub">${inv.tenantPhone}</div>
            </div>
            <div class="info-col" style="text-align: right;">
              <div class="info-label">Due Date</div>
              <div class="info-val" style="color: #1677F9;">${inv.dueDate}</div>
              <div class="info-sub">Status: <b>${inv.status}</b></div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th class="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${inv.lineItems
                .map(
                  (li) => `
                <tr>
                  <td><b>${li.description}</b></td>
                  <td class="text-right"><b>${formatCurrency(li.amount)}</b></td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>

          <div class="total-box">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>${formatCurrency(inv.amountDue)}</span>
            </div>
            <div class="total-row-main">
              <span>Total Amount:</span>
              <span>${formatCurrency(inv.amountDue)}</span>
            </div>
            <div class="balance-row">
              <span>Outstanding:</span>
              <span>${formatCurrency(inv.outstandingBalance)}</span>
            </div>
          </div>

          ${
            inv.notes
              ? `<div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:8px; padding:12px; margin-bottom:20px;">
                  <b style="font-size:11px; text-transform:uppercase; color:#64748B;">Notes & Instructions:</b>
                  <p style="margin-top:4px; font-size:12px; color:#102A5C;">${inv.notes}</p>
                </div>`
              : ''
          }

          <div class="footer">
            Thank you for being a valued resident with WhatsLandlord. To pay securely online, visit https://whatslandlord.com/pay/${inv.invoiceNumber}
          </div>
        </body>
        </html>
      `;

      if (Platform.OS === 'web') {
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${inv.invoiceNumber}_Statement.html`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(`Downloaded printable PDF statement for ${inv.invoiceNumber}`);
      } else {
        const { uri } = await Print.printToFileAsync({ html: htmlContent });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri);
        } else {
          Alert.alert('PDF Generated', `Invoice PDF generated at: ${uri}`);
        }
      }
    } catch (err: any) {
      Alert.alert('PDF Error', err?.message || 'Could not generate PDF statement.');
    }
  };

  // Handler: Send SMS Reminder
  const handleSendSms = (inv: TenantInvoice) => {
    const text = `Hi ${inv.tenantName}, gentle reminder that your WhatsLandlord invoice ${inv.invoiceNumber} for ${formatCurrency(inv.outstandingBalance)} is due on ${inv.dueDate}. Pay securely: https://whatslandlord.com/pay/${inv.invoiceNumber}`;
    if (Platform.OS === 'web') {
      showToast(`SMS preview: "${text}"`);
    } else {
      Share.share({ message: text });
    }
  };

  // Handler: Send WhatsApp Reminder
  const handleSendWhatsApp = (inv: TenantInvoice) => {
    const text = `*WhatsLandlord Invoice Reminder*\n\nHello ${inv.tenantName},\nThis is a formal reminder regarding invoice *${inv.invoiceNumber}* for *${inv.unit}*.\nAmount Due: *${formatCurrency(inv.outstandingBalance)}*\nDue Date: *${inv.dueDate}*\n\nPlease submit payment securely via your resident portal:\nhttps://whatslandlord.com/pay/${inv.invoiceNumber}`;
    if (Platform.OS === 'web') {
      showToast(`WhatsApp notice ready to dispatch to ${inv.tenantPhone}`);
    } else {
      Share.share({ message: text });
    }
  };

  // Handler: Record Payment
  const handleOpenRecordPayment = (inv: TenantInvoice) => {
    setSelectedInvoice(inv);
    setPayAmount(String(inv.outstandingBalance));
    setShowRecordPaymentModal(true);
  };

  const handleConfirmRecordPayment = async () => {
    if (!selectedInvoice) return;
    const val = parseFloat(payAmount) || selectedInvoice.outstandingBalance;
    if (val <= 0) {
      Alert.alert('Invalid Amount', 'Payment amount must be greater than $0.');
      return;
    }

    const res = await invoicesStore.recordPaymentRemote(selectedInvoice, val, payMethod);
    setShowRecordPaymentModal(false);
    if (!res.success) {
      Alert.alert('Payment Error', res.message);
    } else {
      showToast(res.message);
    }
  };

  // Bottom navigation tab click
  const handleTabPress = (tab: 'dashboard' | 'invoices' | 'payments' | 'ledger' | 'profile') => {
    if (tab === 'invoices') {
      setCurrentView('list');
    } else if (onNavigateTab) {
      onNavigateTab(tab);
    } else if (tab === 'dashboard') {
      router.replace('/collection-dashboard');
    } else if (tab === 'payments') {
      router.push('/payments');
    } else if (tab === 'ledger') {
      router.push('/rent-ledger');
    } else if (tab === 'profile') {
      router.push('/profile' as any);
    }
  };

  return (
    <View style={styles.root}>
      {/* Ambient Ice Blue Top Blur */}
      <View style={styles.bgAmbient} pointerEvents="none" />

      {/* Toast Notification */}
      {toastMsg && (
        <View style={styles.toastBanner}>
          <Ionicons name="checkmark-circle" size={17} color="#FFFFFF" />
          <Text style={styles.toastText}>{toastMsg}</Text>
        </View>
      )}

      {/* ======================================================== */}
      {/* 1. TOP HEADER (CLEAN BRAND + ACTIONS - NO SIDEBAR) */}
      {/* ======================================================== */}
      <View style={styles.topHeader}>
        {/* Left: Brand or Back Arrow */}
        {currentView === 'list' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity
              onPress={() => drawerStore.open('Accounting')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="menu" size={22} color="#102A5C" />
            </TouchableOpacity>
            <View style={styles.headerBrandIconBox}>
              <Ionicons name="shield-checkmark" size={17} color="#FFFFFF" />
            </View>
            <Text style={styles.headerBrandTitle}>WhatsLandlord</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setCurrentView('list')}
            activeOpacity={0.75}
          >
            <Ionicons name="arrow-back" size={22} color="#102A5C" />
          </TouchableOpacity>
        )}

        {/* Center: Title when in subviews */}
        {currentView !== 'list' && (
          <Text style={styles.headerBrandTitle}>
            {currentView === 'create' ? 'Create Invoice' : 'Invoice Details'}
          </Text>
        )}

        {/* Right Action Icons */}
        {currentView === 'list' ? (
          <View style={styles.headerRightGroup}>
            <TouchableOpacity
              style={styles.bellBtn}
              onPress={() => showToast('11 pending collection alerts and notices')}
            >
              <Ionicons name="notifications-outline" size={22} color="#1E293B" />
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>11</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarCircle}
              onPress={() => handleTabPress('profile')}
              activeOpacity={0.8}
            >
              <Ionicons name="person" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.moreOptionsBtn}
            onPress={() => {
              if (selectedInvoice) {
                setDeleteTarget(selectedInvoice);
                setShowDeleteModal(true);
              }
            }}
          >
            <Ionicons name="ellipsis-horizontal" size={20} color="#102A5C" />
          </TouchableOpacity>
        )}
      </View>

      {/* ======================================================== */}
      {/* VIEW 1: TENANT INVOICES DIRECTORY (MAIN SCREEN) */}
      {/* ======================================================== */}
      {currentView === 'list' && (
        <ScrollView
          style={styles.mainScroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Section Header Row */}
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <View style={styles.docIconBox}>
                <Ionicons name="document-text" size={20} color="#1677F9" />
              </View>
              <View>
                <Text style={styles.pageTitle}>Tenant Invoices</Text>
                <Text style={styles.pageSubtitle}>Manage and track tenant invoices</Text>
              </View>
            </View>

            {/* Create Invoice Button */}
            <TouchableOpacity
              style={styles.createInvoiceBtn}
              onPress={() => {
                setSelectedResident(null);
                setLineItems([
                  { id: '1', description: 'Rent Charge', amount: '100' },
                  { id: '2', description: 'Utility Charge', amount: '100' },
                ]);
                setCurrentView('create');
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.createInvoiceBtnText}>Create Invoice</Text>
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color="#64748B" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search invoices by tenant name..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {/* Filters Row: All Statuses Dropdown | Filter | Columns */}
          <View style={styles.filtersRow}>
            {/* Status Dropdown Pill */}
            <TouchableOpacity
              style={styles.filterDropdownPill}
              onPress={() => setShowStatusDropdown((prev) => !prev)}
              activeOpacity={0.8}
            >
              <Text style={styles.filterDropdownText}>
                {statusFilter === 'All' ? 'All Statuses' : statusFilter}
              </Text>
              <Ionicons name="chevron-down" size={14} color="#102A5C" />
            </TouchableOpacity>

            {/* Filter Funnel Pill */}
            <TouchableOpacity
              style={[
                styles.filterActionPill,
                statusFilter !== 'All' && styles.filterActionPillActive,
              ]}
              onPress={() => {
                if (statusFilter !== 'All') {
                  setStatusFilter('All');
                  showToast('Filters reset to All Statuses.');
                } else {
                  setShowStatusDropdown(true);
                }
              }}
              activeOpacity={0.8}
            >
              <Ionicons
                name="funnel-outline"
                size={14}
                color={statusFilter !== 'All' ? '#1677F9' : '#102A5C'}
              />
              <Text
                style={[
                  styles.filterActionText,
                  statusFilter !== 'All' && styles.filterActionTextActive,
                ]}
              >
                {statusFilter !== 'All' ? 'Reset' : 'Filter'}
              </Text>
            </TouchableOpacity>

            {/* Columns Pill */}
            <TouchableOpacity
              style={styles.filterActionPill}
              onPress={() => showToast('Columns: Number, Resident, Property, Due, Amount, Status')}
              activeOpacity={0.8}
            >
              <Ionicons name="grid-outline" size={14} color="#102A5C" />
              <Text style={styles.filterActionText}>Columns</Text>
            </TouchableOpacity>
          </View>

          {/* Status Dropdown Menu Dropdown Popover */}
          {showStatusDropdown && (
            <View style={styles.statusDropdownMenu}>
              {(['All', 'Paid', 'Partially Paid', 'Sent', 'Overdue', 'Draft'] as const).map(
                (st) => {
                  const active = statusFilter === st;
                  return (
                    <TouchableOpacity
                      key={st}
                      style={[styles.statusDropdownItem, active && styles.statusDropdownItemActive]}
                      onPress={() => {
                        setStatusFilter(st as any);
                        setShowStatusDropdown(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.statusDropdownItemText,
                          active && styles.statusDropdownItemTextActive,
                        ]}
                      >
                        {st === 'All' ? 'All Statuses' : st}
                      </Text>
                      {active && <Ionicons name="checkmark" size={14} color="#1677F9" />}
                    </TouchableOpacity>
                  );
                }
              )}
            </View>
          )}

          {/* Invoices List */}
          <View style={styles.invoicesList}>
            {filteredInvoices.map((inv) => {
              const isOverdue = inv.status === 'Overdue';
              const isPaid = inv.status === 'Paid';
              const isPartial = inv.status === 'Partially Paid';

              return (
                <View key={inv.id} style={[styles.invoiceCard, styles.cardShadow]}>
                  {/* Top Row: Invoice Number & Due Date */}
                  <View style={styles.invoiceCardTopRow}>
                    <Text style={styles.invoiceNumberText}>{inv.invoiceNumber}</Text>
                    <View style={styles.dueDateBadge}>
                      <Ionicons name="calendar-outline" size={13} color="#64748B" />
                      <Text style={styles.dueDateText}>Due: {inv.dueDate}</Text>
                    </View>
                  </View>

                  {/* Middle Row: Resident Info & Amounts */}
                  <View style={styles.invoiceCardMiddleRow}>
                    {/* Left: Tenant Name & Property */}
                    <View style={styles.residentInfoCol}>
                      <View style={styles.metaRow}>
                        <Ionicons name="person" size={14} color="#102A5C" />
                        <Text style={styles.tenantNameText}>{inv.tenantName}</Text>
                      </View>
                      <View style={styles.metaRow}>
                        <Ionicons name="home" size={13} color="#64748B" />
                        <Text style={styles.propertyUnitText}>
                          {inv.unit ? `${inv.unit} - ` : ''}
                          {inv.propertyName}
                        </Text>
                      </View>
                    </View>

                    {/* Right: Amount & Outstanding */}
                    <View style={styles.amountCol}>
                      <Text style={styles.amountDueText}>
                        {formatCurrency(inv.amountDue)}
                      </Text>
                      <Text
                        style={[
                          styles.outstandingText,
                          inv.outstandingBalance > 0
                            ? styles.outstandingRed
                            : styles.outstandingGreen,
                        ]}
                      >
                        Outstanding: {formatCurrency(inv.outstandingBalance)}
                      </Text>
                    </View>
                  </View>

                  {/* Bottom Action Row: Status Pill on Left, AI Notice & View on Right */}
                  <View style={styles.invoiceCardBottomRow}>
                    {/* Status Pill */}
                    <View
                      style={[
                        styles.statusPill,
                        isOverdue
                          ? styles.statusPillOverdue
                          : isPaid
                          ? styles.statusPillPaid
                          : isPartial
                          ? styles.statusPillPartial
                          : inv.status === 'Draft'
                          ? styles.statusPillDraft
                          : styles.statusPillSent,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusPillText,
                          isOverdue
                            ? styles.statusTextOverdue
                            : isPaid
                            ? styles.statusTextPaid
                            : isPartial
                            ? styles.statusTextPartial
                            : inv.status === 'Draft'
                            ? styles.statusTextDraft
                            : styles.statusTextSent,
                        ]}
                      >
                        {isOverdue ? '! Overdue' : isPaid ? '✓ Paid' : isPartial ? '◒ Partially Paid' : inv.status}
                      </Text>
                    </View>

                    {/* Actions: AI Notice | View */}
                    <View style={styles.cardActionsGroup}>
                      {/* AI Notice Button (shown for invoices with outstanding balance) */}
                      {inv.outstandingBalance > 0 && (
                        <>
                          <TouchableOpacity
                            style={styles.cardActionBtn}
                            onPress={() => handleOpenAiNotice(inv)}
                            activeOpacity={0.75}
                          >
                            <Ionicons name="sparkles" size={14} color="#1677F9" />
                            <Text style={styles.cardActionBtnText}>AI Notice</Text>
                          </TouchableOpacity>
                          <View style={styles.actionDivider} />
                        </>
                      )}

                      {/* View Details Button */}
                      <TouchableOpacity
                        style={styles.cardActionBtn}
                        onPress={() => {
                          setSelectedInvoice(inv);
                          setCurrentView('details');
                        }}
                        activeOpacity={0.75}
                      >
                        <Ionicons name="eye-outline" size={15} color="#1677F9" />
                        <Text style={styles.cardActionBtnText}>View</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })}

            {filteredInvoices.length === 0 && (
              <View style={styles.emptyStateCard}>
                <Ionicons name="document-text-outline" size={40} color="#94A3B8" />
                <Text style={styles.emptyStateTitle}>No Invoices Found</Text>
                <Text style={styles.emptyStateSub}>
                  No billing statements match your current search or filter criteria.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}

      {/* ======================================================== */}
      {/* VIEW 2: CREATE INVOICE SCREEN (CENTER SCREEN IN MOCKUP) */}
      {/* ======================================================== */}
      {currentView === 'create' && (
        <ScrollView
          style={styles.mainScroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Subtitle description */}
          <Text style={styles.createScreenSubtitle}>
            Compile new resident billing statement, itemize utilities, storage, and miscellaneous fees.
          </Text>

          {/* Form Row: Tenant Dropdown & Due Date */}
          <View style={styles.formRowTwoCol}>
            {/* Tenant Selection */}
            <View style={styles.formCol}>
              <Text style={styles.inputFieldLabel}>Tenant</Text>
              <TouchableOpacity
                style={styles.dropdownSelectorBox}
                onPress={() => setShowResidentPicker(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="person-outline" size={15} color="#1677F9" />
                <Text
                  style={[
                    styles.dropdownSelectorText,
                    !selectedResident && styles.dropdownSelectorPlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {selectedResident ? selectedResident.name : 'Select Resident...'}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Due Date Picker Box */}
            <View style={styles.formCol}>
              <Text style={styles.inputFieldLabel}>Due Date</Text>
              <View style={styles.datePickerInputBox}>
                <Ionicons name="calendar" size={15} color="#1677F9" />
                <TextInput
                  style={styles.datePickerTextInput}
                  value={formDueDate}
                  onChangeText={setFormDueDate}
                  placeholder="DD-MM-YYYY"
                />
              </View>
            </View>
          </View>

          {/* Itemized Line Items Section */}
          <View style={styles.lineItemsHeaderRow}>
            <View style={styles.lineItemsTitleGroup}>
              <Ionicons name="list" size={18} color="#1677F9" />
              <Text style={styles.lineItemsSectionTitle}>Itemized Line Items</Text>
            </View>

            {/* + Add Line Item Button */}
            <TouchableOpacity
              style={styles.addLineItemBtn}
              onPress={handleAddLineItem}
              activeOpacity={0.75}
            >
              <Ionicons name="add" size={14} color="#FFFFFF" />
              <Text style={styles.addLineItemBtnText}>Add Line Item</Text>
            </TouchableOpacity>
          </View>

          {/* Line Items List */}
          <View style={styles.lineItemsList}>
            {lineItems.map((item) => (
              <View key={item.id} style={styles.lineItemRowContainer}>
                {/* Item Description */}
                <View style={styles.lineItemDescCol}>
                  <Text style={styles.subFieldLabel}>Item Description</Text>
                  <TextInput
                    style={styles.lineItemDescInput}
                    value={item.description}
                    onChangeText={(val) => handleUpdateLineItem(item.id, 'description', val)}
                    placeholder="e.g. Rent Charge"
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                {/* Charge Amount ($) */}
                <View style={styles.lineItemAmountCol}>
                  <Text style={styles.subFieldLabel}>Charge Amount ($)</Text>
                  <View style={styles.lineItemAmountBox}>
                    <Text style={styles.dollarPrefix}>$</Text>
                    <TextInput
                      style={styles.lineItemAmountInput}
                      value={item.amount}
                      onChangeText={(val) => handleUpdateLineItem(item.id, 'amount', val)}
                      keyboardType="numeric"
                      placeholder="0.00"
                      placeholderTextColor="#94A3B8"
                    />
                  </View>
                </View>

                {/* Trash Delete Button */}
                <TouchableOpacity
                  style={styles.trashBtn}
                  onPress={() => handleRemoveLineItem(item.id)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Subtotal & Total Calculation Box */}
          <View style={[styles.totalsBox, styles.cardShadow]}>
            <View style={styles.totalRowLine}>
              <Text style={styles.subtotalLabel}>Subtotal</Text>
              <Text style={styles.subtotalVal}>{formatCurrency(subtotal)}</Text>
            </View>
            <View style={styles.totalRowLineMain}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalVal}>{formatCurrency(totalAmount)}</Text>
            </View>
          </View>

          {/* Invoice Notes Section */}
          <View style={styles.notesSection}>
            <View style={styles.notesHeaderRow}>
              <Ionicons name="document-text-outline" size={16} color="#1677F9" />
              <Text style={styles.notesLabel}>Invoice Notes</Text>
            </View>
            <TextInput
              style={styles.notesTextarea}
              value={invoiceNotes}
              onChangeText={setInvoiceNotes}
              placeholder="Add notes shown on PDF..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Save & Send Invoice Button */}
          <TouchableOpacity
            style={styles.saveAndSendBtn}
            onPress={handleSaveAndSend}
            disabled={isSubmitting}
            activeOpacity={0.85}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Ionicons name="send" size={16} color="#FFFFFF" />
                <Text style={styles.saveAndSendBtnText}>Save & Send Invoice</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* ======================================================== */}
      {/* VIEW 3: INVOICE DETAILS (RIGHT SCREEN IN MOCKUP) */}
      {/* ======================================================== */}
      {currentView === 'details' && selectedInvoice && (
        <ScrollView
          style={styles.mainScroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Invoice Header Card */}
          <View style={[styles.detailsTopCard, styles.cardShadow]}>
            <View style={styles.detailsTopRow}>
              {/* Document Icon Square */}
              <View style={styles.detailsDocIconSquare}>
                <Ionicons name="document-text" size={24} color="#1677F9" />
              </View>

              {/* Invoice Number */}
              <Text style={styles.detailsInvoiceNumber}>
                {selectedInvoice.invoiceNumber}
              </Text>

              {/* Status Badge */}
              <View
                style={[
                  styles.statusPill,
                  selectedInvoice.status === 'Overdue'
                    ? styles.statusPillOverdue
                    : selectedInvoice.status === 'Paid'
                    ? styles.statusPillPaid
                    : selectedInvoice.status === 'Partially Paid'
                    ? styles.statusPillPartial
                    : selectedInvoice.status === 'Draft'
                    ? styles.statusPillDraft
                    : styles.statusPillSent,
                ]}
              >
                <Text
                  style={[
                    styles.statusPillText,
                    selectedInvoice.status === 'Overdue'
                      ? styles.statusTextOverdue
                      : selectedInvoice.status === 'Paid'
                      ? styles.statusTextPaid
                      : selectedInvoice.status === 'Partially Paid'
                      ? styles.statusTextPartial
                      : selectedInvoice.status === 'Draft'
                      ? styles.statusTextDraft
                      : styles.statusTextSent,
                  ]}
                >
                  {selectedInvoice.status === 'Overdue'
                    ? '! Overdue'
                    : selectedInvoice.status === 'Paid'
                    ? '✓ Paid'
                    : selectedInvoice.status === 'Partially Paid'
                    ? '◒ Partially Paid'
                    : selectedInvoice.status}
                </Text>
              </View>
            </View>

            {/* Resident & Unit Metadata */}
            <View style={styles.detailsResidentRow}>
              <Ionicons name="person" size={15} color="#102A5C" />
              <Text style={styles.detailsResidentName}>{selectedInvoice.tenantName}</Text>
            </View>
            <View style={styles.detailsPropertyRow}>
              <Ionicons name="home" size={14} color="#64748B" />
              <Text style={styles.detailsPropertyText}>
                {selectedInvoice.unit} - {selectedInvoice.propertyName}
              </Text>
            </View>
          </View>

          {/* Itemized Charges Card */}
          <View style={[styles.chargesBreakdownCard, styles.cardShadow]}>
            <Text style={styles.chargesBreakdownTitle}>Itemized Charges</Text>

            {selectedInvoice.lineItems.map((li) => (
              <View key={li.id} style={styles.chargeItemRow}>
                <Text style={styles.chargeDescText}>{li.description}</Text>
                <Text style={styles.chargeAmountText}>{formatCurrency(li.amount)}</Text>
              </View>
            ))}

            <View style={styles.chargeDivider} />

            {/* Subtotal */}
            <View style={styles.chargeItemRow}>
              <Text style={styles.subtotalText}>Subtotal</Text>
              <Text style={styles.subtotalValText}>
                {formatCurrency(selectedInvoice.amountDue)}
              </Text>
            </View>

            {/* Total Amount in Blue */}
            <View style={styles.totalHighlightRow}>
              <Text style={styles.totalHighlightLabel}>Total Amount</Text>
              <Text style={styles.totalHighlightVal}>
                {formatCurrency(selectedInvoice.amountDue)}
              </Text>
            </View>

            {/* Due Date Row */}
            <View style={styles.metadataDueRow}>
              <View style={styles.metaLabelGroup}>
                <Ionicons name="calendar-outline" size={16} color="#1677F9" />
                <Text style={styles.metaDueLabel}>Due Date</Text>
              </View>
              <Text style={styles.metaDueVal}>{selectedInvoice.dueDate}</Text>
            </View>

            {/* Outstanding Balance in Red */}
            <View style={styles.metadataOutstandingRow}>
              <View style={styles.metaLabelGroup}>
                <Ionicons name="warning" size={16} color="#EF4444" />
                <Text style={styles.metaOutstandingLabel}>Outstanding Balance</Text>
              </View>
              <Text style={styles.metaOutstandingVal}>
                {formatCurrency(selectedInvoice.outstandingBalance)}
              </Text>
            </View>
          </View>

          {/* 4 Action Buttons Stack */}
          <View style={styles.detailsActionsStack}>
            {/* 1. Email Invoice (Solid Blue) */}
            <TouchableOpacity
              style={styles.actionBtnSolidBlue}
              onPress={() => handleGeneratePdf(selectedInvoice)}
              activeOpacity={0.8}
            >
              <Ionicons name="mail" size={17} color="#FFFFFF" />
              <Text style={styles.actionBtnSolidText}>Email Invoice</Text>
            </TouchableOpacity>

            {/* 2. Send SMS (White Outlined) */}
            <TouchableOpacity
              style={styles.actionBtnOutlined}
              onPress={() => handleSendSms(selectedInvoice)}
              activeOpacity={0.8}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={17} color="#102A5C" />
              <Text style={styles.actionBtnOutlinedText}>Send SMS</Text>
            </TouchableOpacity>

            {/* 3. Send WhatsApp (White Outlined with WhatsApp Green Icon) */}
            <TouchableOpacity
              style={styles.actionBtnOutlined}
              onPress={() => handleSendWhatsApp(selectedInvoice)}
              activeOpacity={0.8}
            >
              <Ionicons name="logo-whatsapp" size={18} color="#22C55E" />
              <Text style={styles.actionBtnOutlinedText}>Send WhatsApp</Text>
            </TouchableOpacity>

            {/* 4. Record Payment (Solid Blue) */}
            <TouchableOpacity
              style={styles.actionBtnSolidBlue}
              onPress={() => handleOpenRecordPayment(selectedInvoice)}
              activeOpacity={0.8}
            >
              <Ionicons name="card" size={17} color="#FFFFFF" />
              <Text style={styles.actionBtnSolidText}>Record Payment</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* ======================================================== */}
      {/* FIXED BOTTOM NAVIGATION BAR (5 TABS MATCHING MOCKUP) */}
      {/* ======================================================== */}
      <View style={styles.bottomTabBar}>
        {/* Tab 1: Dashboard */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabPress('dashboard')}
          activeOpacity={0.75}
        >
          <Ionicons name="home-outline" size={18} color="#64748B" />
          <Text style={styles.tabLabel}>Dashboard</Text>
        </TouchableOpacity>

        {/* Tab 2: Invoices (Active) */}
        <TouchableOpacity
          style={[styles.tabItem, styles.tabItemActivePill]}
          onPress={() => handleTabPress('invoices')}
          activeOpacity={0.8}
        >
          <Ionicons name="document-text" size={18} color="#1677F9" />
          <Text style={[styles.tabLabel, styles.tabLabelActive]}>Invoices</Text>
        </TouchableOpacity>

        {/* Tab 3: Payments */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabPress('payments')}
          activeOpacity={0.75}
        >
          <Ionicons name="card-outline" size={18} color="#64748B" />
          <Text style={styles.tabLabel}>Payments</Text>
        </TouchableOpacity>

        {/* Tab 4: Ledger */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => handleTabPress('ledger')}
          activeOpacity={0.75}
        >
          <Ionicons name="book-outline" size={18} color="#64748B" />
          <Text style={styles.tabLabel}>Ledger</Text>
        </TouchableOpacity>

        {/* Tab 5: More */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={handleOpenMore}
          activeOpacity={0.75}
        >
          <Ionicons name="ellipsis-horizontal" size={20} color="#64748B" />
          <Text style={styles.tabLabel}>{isES ? 'Más' : 'More'}</Text>
        </TouchableOpacity>
      </View>

      {/* ======================================================== */}
      {/* MODAL 1: AI INTELLIGENT RENT NOTICE MODAL */}
      {/* ======================================================== */}
      {showAiModal && aiInvoice && (
        <Modal visible={true} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.aiModalCard, styles.cardShadow]}>
              {/* Modal Header */}
              <View style={styles.modalHeaderRow}>
                <View style={styles.aiModalTitleRow}>
                  <View style={styles.sparkleIconBox}>
                    <Ionicons name="sparkles" size={18} color="#FFFFFF" />
                  </View>
                  <View>
                    <Text style={styles.aiModalTitle}>AI Rent Notice</Text>
                    <Text style={styles.aiModalSub}>{aiInvoice.invoiceNumber}</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => setShowAiModal(false)}>
                  <Ionicons name="close" size={22} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Resident Summary Chip */}
              <View style={styles.aiResidentChip}>
                <View>
                  <Text style={styles.aiResName}>{aiInvoice.tenantName}</Text>
                  <Text style={styles.aiResUnit}>
                    {aiInvoice.unit} • {aiInvoice.propertyName}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.aiResBalance}>
                    {formatCurrency(aiInvoice.outstandingBalance)}
                  </Text>
                  <Text style={styles.aiResDaysOverdue}>
                    {aiInvoice.daysOverdue > 0
                      ? `${aiInvoice.daysOverdue} days overdue`
                      : 'Past Due'}
                  </Text>
                </View>
              </View>

              {/* Tone Options: Friendly Tone vs Urgent Notice */}
              <View style={styles.tonePillRow}>
                <TouchableOpacity
                  style={[
                    styles.tonePill,
                    aiTone === 'friendly' && styles.tonePillActiveFriendly,
                  ]}
                  onPress={() => {
                    setAiTone('friendly');
                    generateAiNoticeText(aiInvoice, 'friendly');
                  }}
                >
                  <Ionicons
                    name="chatbubble-outline"
                    size={14}
                    color={aiTone === 'friendly' ? '#FFFFFF' : '#1677F9'}
                  />
                  <Text
                    style={[
                      styles.tonePillText,
                      aiTone === 'friendly' && styles.tonePillTextActive,
                    ]}
                  >
                    Friendly Tone
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.tonePill,
                    aiTone === 'urgent' && styles.tonePillActiveUrgent,
                  ]}
                  onPress={() => {
                    setAiTone('urgent');
                    generateAiNoticeText(aiInvoice, 'urgent');
                  }}
                >
                  <Ionicons
                    name="alert-circle-outline"
                    size={14}
                    color={aiTone === 'urgent' ? '#FFFFFF' : '#EF4444'}
                  />
                  <Text
                    style={[
                      styles.tonePillText,
                      aiTone === 'urgent' && styles.tonePillTextActive,
                    ]}
                  >
                    Urgent Notice
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Editable Notice Textarea */}
              <View style={styles.aiNoticeContainer}>
                {isGeneratingAi ? (
                  <View style={styles.aiLoadingWrap}>
                    <ActivityIndicator size="small" color="#1677F9" />
                    <Text style={styles.aiLoadingText}>Crafting personalized notice...</Text>
                  </View>
                ) : (
                  <TextInput
                    style={styles.aiNoticeTextInput}
                    value={aiNoticeText}
                    onChangeText={setAiNoticeText}
                    multiline
                    numberOfLines={7}
                  />
                )}
              </View>

              {/* Action Buttons: Copy | Regenerate | Send Notice */}
              <View style={styles.aiActionsRow}>
                <TouchableOpacity
                  style={styles.aiSecondaryBtn}
                  onPress={() => {
                    if (Platform.OS === 'web') {
                      navigator.clipboard?.writeText(aiNoticeText);
                    }
                    showToast('Notice text copied to clipboard!');
                  }}
                >
                  <Ionicons name="copy-outline" size={14} color="#102A5C" />
                  <Text style={styles.aiSecondaryBtnText}>Copy</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.aiSecondaryBtn}
                  onPress={() => generateAiNoticeText(aiInvoice, aiTone)}
                >
                  <Ionicons name="refresh-outline" size={14} color="#102A5C" />
                  <Text style={styles.aiSecondaryBtnText}>Regenerate</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.aiSendBtn}
                  onPress={handleSendAiNotice}
                >
                  <Ionicons name="paper-plane" size={14} color="#FFFFFF" />
                  <Text style={styles.aiSendBtnText}>Send Notice</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: DELETE INVOICE CONFIRMATION */}
      {/* ======================================================== */}
      {showDeleteModal && deleteTarget && (
        <Modal visible={true} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.deleteModalCard, styles.cardShadow]}>
              <View style={styles.deleteWarningIconCircle}>
                <Ionicons name="trash" size={24} color="#EF4444" />
              </View>

              <Text style={styles.deleteModalTitle}>Delete Invoice?</Text>
              <Text style={styles.deleteModalMsg}>
                Are you sure you want to permanently delete {deleteTarget.invoiceNumber} for{' '}
                {deleteTarget.tenantName}? This action cannot be undone.
              </Text>

              {deleteTarget.hasRecordedPayments && (
                <View style={styles.accountingWarningBox}>
                  <Ionicons name="information-circle" size={16} color="#B45309" />
                  <Text style={styles.accountingWarningText}>
                    Accounting Restriction: Invoices with recorded payments cannot be deleted.
                    Please void payments first.
                  </Text>
                </View>
              )}

              <View style={styles.deleteModalBtnsRow}>
                <TouchableOpacity
                  style={styles.deleteCancelBtn}
                  onPress={() => setShowDeleteModal(false)}
                >
                  <Text style={styles.deleteCancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.deleteConfirmBtn,
                    deleteTarget.hasRecordedPayments && { opacity: 0.5 },
                  ]}
                  onPress={handleConfirmDelete}
                  disabled={deleteTarget.hasRecordedPayments}
                >
                  <Text style={styles.deleteConfirmBtnText}>Confirm Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: RESIDENT PICKER MODAL */}
      {/* ======================================================== */}
      {showResidentPicker && (
        <Modal visible={true} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.residentPickerCard, styles.cardShadow]}>
              <View style={styles.modalHeaderRow}>
                <Text style={styles.pickerTitle}>Select Resident</Text>
                <TouchableOpacity onPress={() => setShowResidentPicker(false)}>
                  <Ionicons name="close" size={22} color="#64748B" />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 320 }}>
                {RESIDENTS_DIRECTORY.map((res) => (
                  <TouchableOpacity
                    key={res.id}
                    style={styles.residentItemRow}
                    onPress={() => handleSelectResident(res)}
                  >
                    <View style={styles.residentAvatar}>
                      <Ionicons name="person" size={16} color="#1677F9" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.residentNameText}>{res.name}</Text>
                      <Text style={styles.residentMetaText}>{res.propertyAndUnit}</Text>
                    </View>
                    <Text style={styles.residentRentText}>
                      {formatCurrency(res.monthlyRent)}/mo
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: RECORD PAYMENT MODAL */}
      {/* ======================================================== */}
      {showRecordPaymentModal && selectedInvoice && (
        <Modal visible={true} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.paymentModalCard, styles.cardShadow]}>
              <View style={styles.modalHeaderRow}>
                <View>
                  <Text style={styles.modalTitle}>Record Payment</Text>
                  <Text style={styles.modalSub}>
                    {selectedInvoice.invoiceNumber} • {selectedInvoice.tenantName}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setShowRecordPaymentModal(false)}>
                  <Ionicons name="close" size={22} color="#64748B" />
                </TouchableOpacity>
              </View>

              <View style={styles.paymentInputGroup}>
                <Text style={styles.paymentInputLabel}>PAYMENT AMOUNT ($)</Text>
                <TextInput
                  style={styles.paymentTextInput}
                  value={payAmount}
                  onChangeText={setPayAmount}
                  keyboardType="numeric"
                  placeholder="0.00"
                />
              </View>

              <View style={styles.paymentInputGroup}>
                <Text style={styles.paymentInputLabel}>METHOD</Text>
                <View style={styles.methodRow}>
                  {(['ACH', 'Card', 'Cash / Money Order'] as const).map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.methodBtn, payMethod === m && styles.methodBtnActive]}
                      onPress={() => setPayMethod(m)}
                    >
                      <Text
                        style={[
                          styles.methodBtnText,
                          payMethod === m && styles.methodBtnTextActive,
                        ]}
                      >
                        {m}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                style={styles.confirmPaymentBtn}
                onPress={handleConfirmRecordPayment}
              >
                <Ionicons name="checkmark-circle" size={17} color="#FFFFFF" />
                <Text style={styles.confirmPaymentBtnText}>Confirm Payment</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
      {/* MORE MENU DRAWER */}
      <CollectionMoreDrawer
        visible={showMoreDrawer}
        onClose={() => setShowMoreDrawer(false)}
        activeMenu="invoices"
        onSelectMenu={(tab) => handleTabPress(tab)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#EAF5FF',
  },
  bgAmbient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 240,
    backgroundColor: '#D9EAFE',
    opacity: 0.45,
  },
  toastBanner: {
    position: 'absolute',
    top: 14,
    left: 20,
    right: 20,
    zIndex: 999,
    backgroundColor: '#102A5C',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
    flex: 1,
  },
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#D9EAFE',
  },
  hamburgerBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#EAF5FF',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBrandTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1677F9',
    letterSpacing: -0.3,
  },
  headerRightGroup: {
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
    top: -3,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 9,
    minWidth: 17,
    height: 17,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  bellBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
  },
  avatarCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreOptionsBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainScroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  docIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#EAF5FF',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#102A5C',
    letterSpacing: -0.3,
  },
  pageSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 1,
  },
  createInvoiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1677F9',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  createInvoiceBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#102A5C',
    padding: 0,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
    position: 'relative',
    zIndex: 20,
  },
  filterDropdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  filterDropdownText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#102A5C',
  },
  filterActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  filterActionPillActive: {
    borderColor: '#1677F9',
    backgroundColor: '#EAF5FF',
  },
  filterActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#102A5C',
  },
  filterActionTextActive: {
    color: '#1677F9',
    fontWeight: '700',
  },
  statusDropdownMenu: {
    position: 'absolute',
    top: 140,
    left: 16,
    width: 170,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D9EAFE',
    paddingVertical: 4,
    zIndex: 99,
    shadowColor: '#102A5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 8,
  },
  statusDropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  statusDropdownItemActive: {
    backgroundColor: '#EAF5FF',
  },
  statusDropdownItemText: {
    fontSize: 12,
    color: '#102A5C',
    fontWeight: '600',
  },
  statusDropdownItemTextActive: {
    color: '#1677F9',
    fontWeight: '800',
  },
  invoicesList: {
    gap: 12,
  },
  invoiceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D9EAFE',
  },
  invoiceCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  invoiceNumberText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1677F9',
  },
  dueDateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dueDateText: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '600',
  },
  invoiceCardMiddleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  residentInfoCol: {
    flex: 1,
    gap: 3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tenantNameText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#102A5C',
  },
  propertyUnitText: {
    fontSize: 12,
    color: '#64748B',
  },
  amountCol: {
    alignItems: 'flex-end',
  },
  amountDueText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#102A5C',
  },
  outstandingText: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 1,
  },
  outstandingRed: {
    color: '#EF4444',
  },
  outstandingGreen: {
    color: '#16A34A',
  },
  invoiceCardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPillOverdue: {
    backgroundColor: '#FEE2E2',
  },
  statusPillPaid: {
    backgroundColor: '#DCFCE7',
  },
  statusPillPartial: {
    backgroundColor: '#FEF3C7',
  },
  statusPillSent: {
    backgroundColor: '#EAF5FF',
  },
  statusPillDraft: {
    backgroundColor: '#F1F5F9',
  },
  statusPillText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  statusTextOverdue: {
    color: '#EF4444',
  },
  statusTextPaid: {
    color: '#16A34A',
  },
  statusTextPartial: {
    color: '#D97706',
  },
  statusTextSent: {
    color: '#1677F9',
  },
  statusTextDraft: {
    color: '#64748B',
  },
  cardActionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  cardActionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1677F9',
  },
  actionDivider: {
    width: 1,
    height: 12,
    backgroundColor: '#D9EAFE',
  },
  emptyStateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    marginTop: 10,
  },
  emptyStateTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#102A5C',
    marginTop: 10,
  },
  emptyStateSub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },

  /* CREATE SCREEN STYLES */
  createScreenSubtitle: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    marginBottom: 16,
  },
  formRowTwoCol: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  formCol: {
    flex: 1,
  },
  inputFieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#102A5C',
    marginBottom: 6,
  },
  dropdownSelectorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  dropdownSelectorText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: '#102A5C',
  },
  dropdownSelectorPlaceholder: {
    color: '#94A3B8',
    fontWeight: '500',
  },
  datePickerInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  datePickerTextInput: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: '#102A5C',
    padding: 0,
  },
  lineItemsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
  },
  lineItemsTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lineItemsSectionTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#102A5C',
  },
  addLineItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1677F9',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  addLineItemBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  lineItemsList: {
    gap: 10,
    marginBottom: 14,
  },
  lineItemRowContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D9EAFE',
  },
  lineItemDescCol: {
    flex: 3,
  },
  lineItemAmountCol: {
    flex: 2,
  },
  subFieldLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 4,
  },
  lineItemDescInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12.5,
    color: '#102A5C',
  },
  lineItemAmountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  dollarPrefix: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#64748B',
    marginRight: 2,
  },
  lineItemAmountInput: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: '#102A5C',
    padding: 0,
  },
  trashBtn: {
    padding: 6,
  },
  totalsBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D9EAFE',
    marginBottom: 14,
  },
  totalRowLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  subtotalLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748B',
  },
  subtotalVal: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#102A5C',
  },
  totalRowLineMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#102A5C',
  },
  totalVal: {
    fontSize: 19,
    fontWeight: '900',
    color: '#1677F9',
  },
  notesSection: {
    marginBottom: 16,
  },
  notesHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#102A5C',
  },
  notesTextarea: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    borderRadius: 10,
    padding: 10,
    fontSize: 12.5,
    color: '#102A5C',
    textAlignVertical: 'top',
    minHeight: 70,
  },
  saveAndSendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1677F9',
    borderRadius: 12,
    paddingVertical: 12,
    shadowColor: '#1677F9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  saveAndSendBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  /* DETAILS SCREEN STYLES */
  detailsTopCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D9EAFE',
    marginBottom: 14,
  },
  detailsTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  detailsDocIconSquare: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EAF5FF',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsInvoiceNumber: {
    fontSize: 19,
    fontWeight: '900',
    color: '#102A5C',
    flex: 1,
  },
  detailsResidentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  detailsResidentName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#102A5C',
  },
  detailsPropertyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailsPropertyText: {
    fontSize: 12.5,
    color: '#64748B',
  },
  chargesBreakdownCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D9EAFE',
    marginBottom: 16,
  },
  chargesBreakdownTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#102A5C',
    marginBottom: 12,
  },
  chargeItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  chargeDescText: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
  chargeAmountText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#102A5C',
  },
  chargeDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 8,
  },
  subtotalText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  subtotalValText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#102A5C',
  },
  totalHighlightRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EAF5FF',
    padding: 10,
    borderRadius: 10,
    marginVertical: 8,
  },
  totalHighlightLabel: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#102A5C',
  },
  totalHighlightVal: {
    fontSize: 19,
    fontWeight: '900',
    color: '#1677F9',
  },
  metadataDueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  metaLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaDueLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748B',
  },
  metaDueVal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#102A5C',
  },
  metadataOutstandingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  metaOutstandingLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#EF4444',
  },
  metaOutstandingVal: {
    fontSize: 14.5,
    fontWeight: '900',
    color: '#EF4444',
  },
  detailsActionsStack: {
    gap: 10,
    marginBottom: 10,
  },
  actionBtnSolidBlue: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1677F9',
    borderRadius: 12,
    paddingVertical: 12,
  },
  actionBtnSolidText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  actionBtnOutlined: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#D9EAFE',
    borderRadius: 12,
    paddingVertical: 11,
  },
  actionBtnOutlinedText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#102A5C',
  },

  /* BOTTOM NAVIGATION BAR */
  bottomTabBar: {
    height: Platform.OS === 'ios' ? 76 : 64,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#D9EAFE',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingBottom: Platform.OS === 'ios' ? 16 : 4,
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
    color: '#1677F9',
    fontWeight: '800',
  },

  /* MODALS COMMON STYLES */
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
    alignItems: 'center',
    marginBottom: 14,
  },
  aiModalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#D9EAFE',
  },
  aiModalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sparkleIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiModalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#102A5C',
  },
  aiModalSub: {
    fontSize: 10.5,
    color: '#1677F9',
    fontWeight: '700',
  },
  aiResidentChip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  aiResName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#102A5C',
  },
  aiResUnit: {
    fontSize: 11,
    color: '#64748B',
  },
  aiResBalance: {
    fontSize: 14,
    fontWeight: '900',
    color: '#EF4444',
  },
  aiResDaysOverdue: {
    fontSize: 10,
    color: '#EF4444',
    fontWeight: '700',
  },
  tonePillRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  tonePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    borderRadius: 8,
    paddingVertical: 7,
  },
  tonePillActiveFriendly: {
    backgroundColor: '#1677F9',
    borderColor: '#1677F9',
  },
  tonePillActiveUrgent: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  tonePillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#102A5C',
  },
  tonePillTextActive: {
    color: '#FFFFFF',
  },
  aiNoticeContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D9EAFE',
    padding: 10,
    minHeight: 140,
    marginBottom: 12,
  },
  aiLoadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
    gap: 6,
  },
  aiLoadingText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  aiNoticeTextInput: {
    fontSize: 12,
    color: '#102A5C',
    lineHeight: 17,
    textAlignVertical: 'top',
    padding: 0,
  },
  aiActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  aiSecondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    borderRadius: 8,
    paddingVertical: 8,
  },
  aiSecondaryBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#102A5C',
  },
  aiSendBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#1677F9',
    borderRadius: 8,
    paddingVertical: 8,
  },
  aiSendBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  /* DELETE MODAL STYLES */
  deleteModalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D9EAFE',
  },
  deleteWarningIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  deleteModalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#102A5C',
    marginBottom: 6,
  },
  deleteModalMsg: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 12,
  },
  accountingWarningBox: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 8,
    padding: 8,
    marginBottom: 14,
  },
  accountingWarningText: {
    fontSize: 10.5,
    color: '#B45309',
    flex: 1,
    fontWeight: '600',
  },
  deleteModalBtnsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  deleteCancelBtn: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  deleteCancelBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#64748B',
  },
  deleteConfirmBtn: {
    flex: 1,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  deleteConfirmBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  /* RESIDENT PICKER MODAL */
  residentPickerCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D9EAFE',
  },
  pickerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#102A5C',
  },
  residentItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  residentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EAF5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  residentNameText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#102A5C',
  },
  residentMetaText: {
    fontSize: 11,
    color: '#64748B',
  },
  residentRentText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1677F9',
  },

  /* PAYMENT MODAL */
  paymentModalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#D9EAFE',
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#102A5C',
  },
  modalSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  paymentInputGroup: {
    marginBottom: 12,
  },
  paymentInputLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 5,
  },
  paymentTextInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#D9EAFE',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    fontWeight: '700',
    color: '#102A5C',
  },
  methodRow: {
    flexDirection: 'row',
    gap: 6,
  },
  methodBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  methodBtnActive: {
    backgroundColor: '#1677F9',
    borderColor: '#1677F9',
  },
  methodBtnText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
  },
  methodBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  confirmPaymentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#16A34A',
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 8,
  },
  confirmPaymentBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  cardShadow: {
    shadowColor: '#102A5C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
});

