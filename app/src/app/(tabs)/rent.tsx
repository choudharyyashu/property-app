import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAppRole } from '@/store/roleStore';
import { useActiveUserBadge } from '@/hooks/useActiveUserBadge';
import { pmStore, useRentInvoices, useRentLedger, useResidentOptions, CreatedInvoiceItem, LedgerEntryItem, InvoiceStatusType } from '@/store/pmStore';
import { OwnerPortalContent } from '@/components/wll/OwnerPortal';
import { StaffPortalContent } from '@/components/wll/StaffPortal';
import { TenantPortalContent } from '@/components/wll/TenantPortal';
import { apiFetch } from '@/config/api';
import { formatCurrency, useCurrency } from '@/store/currencyStore';
import { showAlert, showConfirm } from '@/utils/crossAlert';
import { RazorpayGatewaySetupModal } from '@/components/wll/RazorpayGatewaySetupModal';
import { AuthRouteGate } from '@/components/wll/AuthRouteGate';
import { ROUTE_ALLOWED_ROLES } from '@/utils/accessControl';
import {
  canPaySingleInvoiceAmount,
  selectOldestOpenInvoice,
} from '@/utils/paymentAllocations';

function todayDmy(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
}

function nextTempInvoiceNo(): string {
  return `INV-${Math.floor(1000 + Math.random() * 9000)}`;
}

function nextTempId(prefix: string): string {
  return `${prefix}-${Date.now()}`;
}

type RentSubMenu = 'Dashboard' | 'Payments' | 'Invoices' | 'Rent Ledger';

interface RecordedPaymentItem {
  id: string;
  receiptNo: string;
  tenant: string;
  unitLocation: string;
  amount: number;
  channel: string;
  paymentDate: string;
  dueDateRef: string;
  referenceNo: string;
  rentAlloc: number;
  utilitiesAlloc: number;
  parkingAlloc: number;
  petFeeAlloc: number;
  notes: string;
  status: 'Cleared' | 'Processing';
  fifoSummary: string;
  whatsappMsg: string;
  appliedToBalance?: number;
  creditBalance?: number;
  convenienceFee?: number;
  totalCharged?: number;
}

interface InvoiceLineItem {
  id: string;
  description: string;
  amount: string;
}


const PAYMENT_CHANNEL_OPTIONS = [
  'ACH Direct',
  'Auto-Pay',
  'Check',
  'Cash',
  'Credit / Debit Card',
  'Bank Transfer / Zelle',
];

export function normalizeBackendPaymentMethod(
  channel: string,
): 'ACH_BANK_TRANSFER' | 'CREDIT_CARD' | 'AUTO_PAY' | 'CHECK' | 'CASH' {
  const ch = (channel || '').toLowerCase();
  if (ch.includes('card')) return 'CREDIT_CARD';
  if (ch.includes('auto')) return 'AUTO_PAY';
  if (ch.includes('cash')) return 'CASH';
  if (ch.includes('check')) return 'CHECK';
  return 'ACH_BANK_TRANSFER';
}

function PropertyManagerRentView({ params }: { params: { subMenu?: string } }) {
  const { width: viewportWidth } = useWindowDimensions();
  const isMobile = viewportWidth < 768;
  const { displayName, roleLabel } = useActiveUserBadge();
  const [activeSubMenu, setActiveSubMenu] = useState<RentSubMenu>('Dashboard');
  const [subMenuDropdownOpen, setSubMenuDropdownOpen] = useState(true);

  // Active Form View ('none' | 'recordPayment' | 'createInvoice')
  const [activeFormView, setActiveFormView] = useState<
    'none' | 'recordPayment' | 'createInvoice'
  >('none');

  // Lists State
  const [paymentsList, setPaymentsList] = useState<RecordedPaymentItem[]>([]);
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [backendInvoices, setBackendInvoices] = useState<CreatedInvoiceItem[] | null>(null);
  const [backendLedger, setBackendLedger] = useState<LedgerEntryItem[] | null>(null);
  const leasesMapRef = useRef<Record<string, { leaseId: string; tenantId: string; unitLocation: string }>>({});
  const [storeInvoicesList] = useRentInvoices();
  const invoicesList = backendInvoices !== null ? backendInvoices : storeInvoicesList;
  const setInvoicesList = (
    updater: CreatedInvoiceItem[] | ((prev: CreatedInvoiceItem[]) => CreatedInvoiceItem[])
  ) => {
    if (typeof updater === 'function') {
      const updated = updater(invoicesList);
      if (backendInvoices !== null) {
        setBackendInvoices(updated);
      } else if (Array.isArray(updated) && updated[0]) {
        pmStore.createInvoice(updated[0]);
      }
    }
  };
  const [storeLedgerList] = useRentLedger();
  const ledgerList = backendLedger !== null ? backendLedger : storeLedgerList;
  const setLedgerList = (
    updater: LedgerEntryItem[] | ((prev: LedgerEntryItem[]) => LedgerEntryItem[])
  ) => {
    if (typeof updater === 'function' && backendLedger !== null) {
      setBackendLedger(updater(backendLedger));
    }
  };
  const residentOptions = useResidentOptions();
  const [lateFeeInvoicesCount, setLateFeeInvoicesCount] = useState<number>(0);
  const [editingInvoice, setEditingInvoice] = useState<CreatedInvoiceItem | null>(null);
  const [editInvAmount, setEditInvAmount] = useState('');
  const [editInvDueDate, setEditInvDueDate] = useState('');
  const [savingInvoiceEdit, setSavingInvoiceEdit] = useState(false);

  const refreshBillingFromApi = async () => {
    const [invoiceResponse, ledgerResponse] = await Promise.all([
      apiFetch('/api/v1/invoices'),
      apiFetch('/api/v1/billing/audit-ledger'),
    ]);
    if (!invoiceResponse.ok || !ledgerResponse.ok) {
      throw new Error('Could not reload updated billing records.');
    }
    const [invoiceRows, ledgerRows] = await Promise.all([
      invoiceResponse.json(),
      ledgerResponse.json(),
    ]);
    if (!Array.isArray(invoiceRows) || !Array.isArray(ledgerRows)) {
      throw new Error('The server returned invalid billing records.');
    }
    setBackendInvoices(
      invoiceRows.map((inv: any, idx: number) => {
        const totalAmount = Number(inv.amount || 0);
        const paidAmount = Number(inv.paidAmount || 0);
        const balanceAmount = Number(inv.balanceDue ?? Math.max(0, totalAmount - paidAmount));
        const rawStatus = String(inv.status || '').toUpperCase();
        const status: InvoiceStatusType =
          rawStatus === 'PAID' || balanceAmount <= 0
            ? 'Paid'
            : paidAmount > 0
              ? 'Partially Paid'
              : rawStatus === 'OVERDUE'
                ? 'Overdue'
                : 'Sent';
        return {
          id: String(inv.id),
          invoiceNo: String(inv.invoiceNo || `INV-${1000 + idx}`),
          tenant: String(inv.tenantName || 'Resident'),
          tenantId: inv.tenantId,
          unitLocation: `${inv.propertyName || 'Property'} • ${inv.unitNumber || 'Unit'}`,
          dueDate: String(inv.dueDate || '').slice(0, 10),
          sortOrder: idx,
          lineItemsCount: 1,
          lineItemsSummary: 'Rent / Charges',
          totalAmount,
          paidAmount,
          balanceAmount,
          notes: '',
          agingBucket: status === 'Paid' ? 'Settled' : '0-30 Days',
          status,
        };
      }),
    );
    let running = 0;
    setBackendLedger(
      ledgerRows.map((entry: any) => {
        const debit = Number(entry.debit || entry.amount || 0);
        const credit = Number(entry.credit || 0);
        if (entry.type === 'CREDIT') {
          running = Math.max(0, running - credit);
        } else {
          running += debit;
        }
        return {
          id: String(entry.id),
          date: String(entry.date || '').slice(0, 10),
          resident: String(entry.tenantName || 'Resident'),
          unit: String(entry.account || `${entry.propertyName || 'Property'} • ${entry.unitNumber || 'Unit'}`),
          description: String(entry.description || entry.reference || entry.referenceNo || 'Ledger Entry'),
          entryType: entry.type === 'CREDIT' ? 'CREDIT (Payment)' : 'DEBIT (Charge)',
          charge: entry.type === 'DEBIT' ? debit : 0,
          payment: entry.type === 'CREDIT' ? credit : 0,
          balance: Number(entry.balance ?? running),
        };
      }),
    );
  };

  // The resident pickers (Record Payment, Create Invoice) read tenants from pmStore,
  // which is otherwise only filled by the Tenants/Properties screens. Load them here
  // too so this screen works when opened directly.
  useEffect(() => {
    if (pmStore.getTenants().length > 0) return;
    apiFetch('/api/v1/tenants')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data)) pmStore.setTenants(data);
      })
      .catch(() => {});
  }, []);

  // Hydrate payments, invoices, leases & audit ledger from backend API when authenticated
  useEffect(() => {
    (async () => {
      try {
        const [payRes, invRes, leaseRes, ledgerRes] = await Promise.all([
          apiFetch('/api/v1/payments'),
          apiFetch('/api/v1/invoices'),
          apiFetch('/api/v1/leases'),
          apiFetch('/api/v1/billing/audit-ledger'),
        ]);

        if (leaseRes.ok) {
          const leasesData = await leaseRes.json();
          if (Array.isArray(leasesData)) {
            const map: Record<string, { leaseId: string; tenantId: string; unitLocation: string }> = {};
            leasesData.forEach((l: any) => {
              if (l.tenantName) {
                map[l.tenantName.toLowerCase()] = {
                  leaseId: l.id,
                  tenantId: l.tenantId,
                  unitLocation: `${l.propertyName || 'Property'} • ${l.unitNumber || 'Unit'}`,
                };
              }
            });
            leasesMapRef.current = map;
          }
        }

        if (payRes.ok) {
          const data = await payRes.json();
          if (Array.isArray(data) && data.length > 0) {
            setPaymentsList(
              data.map((p: any, idx: number) => ({
                id: p.id,
                receiptNo: p.referenceNo || `RCP-${3000 + idx}`,
                tenant: p.tenantName || 'Resident',
                unitLocation: 'Unit',
                amount: Number(p.amount || 0),
                channel: p.method || 'ACH Direct',
                paymentDate: p.paidDate || '—',
                dueDateRef: p.paidDate || '—',
                referenceNo: p.referenceNo || p.id,
                rentAlloc: Number(p.amount || 0),
                utilitiesAlloc: 0,
                parkingAlloc: 0,
                petFeeAlloc: 0,
                notes: 'Synced from backend',
                status: p.status === 'PENDING' ? 'Processing' : 'Cleared',
                fifoSummary: 'Backend payment record',
                whatsappMsg: `"Hello ${p.tenantName || 'Resident'}, your payment of $${Number(p.amount || 0).toLocaleString()} has been confirmed. Thank you!"`,
              })),
            );
          }
        }

        if (invRes.ok) {
          const invData = await invRes.json();
          if (Array.isArray(invData)) {
            setBackendInvoices(
              invData.map((inv: any, idx: number) => ({
                id: inv.id,
                invoiceNo: inv.invoiceNo || `INV-${1000 + idx}`,
                tenant: inv.tenantName || 'Resident',
                tenantId: inv.tenantId,
                unitLocation: `${inv.propertyName || 'Property'} • ${inv.unitNumber || 'Unit'}`,
                dueDate: inv.dueDate || '',
                sortOrder: idx,
                lineItemsCount: 1,
                lineItemsSummary: 'Rent / Charges',
                totalAmount: Number(inv.amount || 0),
                paidAmount: Number(inv.paidAmount || 0),
                balanceAmount: Number(inv.balanceDue ?? inv.amount ?? 0),
                notes: '',
                agingBucket: '0-30 Days',
                status:
                  inv.status === 'PAID'
                    ? 'Paid'
                    : inv.status === 'PARTIALLY_PAID'
                      ? 'Partially Paid'
                      : inv.status === 'OVERDUE'
                        ? 'Overdue'
                        : 'Sent',
              })),
            );
          }
        }

        if (ledgerRes.ok) {
          const ledData = await ledgerRes.json();
          if (Array.isArray(ledData)) {
            let running = 0;
            setBackendLedger(
              ledData.map((entry: any) => {
                const debit = Number(entry.debit || entry.amount || 0);
                const credit = Number(entry.credit || 0);
                if (entry.type === 'CREDIT') {
                  running = Math.max(0, running - credit);
                } else {
                  running += debit;
                }
                return {
                  id: entry.id,
                  date: String(entry.date || '').slice(0, 10),
                  resident: entry.tenantName || 'Resident',
                  unit: entry.account || `${entry.propertyName || 'Property'} • ${entry.unitNumber || 'Unit'}`,
                  description: entry.description || entry.reference || entry.referenceNo || 'Ledger Entry',
                  entryType: entry.type === 'CREDIT' ? 'CREDIT (Payment)' : 'DEBIT (Charge)',
                  charge: entry.type === 'DEBIT' ? debit : 0,
                  payment: entry.type === 'CREDIT' ? credit : 0,
                  balance: Number(entry.balance ?? running),
                };
              }),
            );
          }
        }
      } catch {
        // Keep local fallback when offline/unauthenticated
      }
    })();
  }, []);

  // Hydrate payments list from existing ledger credit records if initial state is empty
  useEffect(() => {
    if (ledgerList.length === 0) return;
    const creditEntries = ledgerList.filter(
      (l) => l.entryType === 'CREDIT (Payment)' || (l.payment && l.payment > 0)
    );
    if (creditEntries.length === 0) return;
    const seeded: RecordedPaymentItem[] = creditEntries.map((c, idx) => ({
      id: `pay-init-${c.id || idx}`,
      receiptNo: `RCP-${2000 + idx}`,
      tenant: c.resident,
      unitLocation: c.unit,
      amount: c.payment || 0,
      channel: c.description?.includes('ACH')
        ? 'ACH Direct'
        : c.description?.includes('Auto')
          ? 'Auto-Pay'
          : c.description?.includes('Card')
            ? 'Credit / Debit Card'
            : 'Cash',
      paymentDate: c.date || '—',
      dueDateRef: c.date || '—',
      referenceNo: `REF-${c.id.toUpperCase()}`,
      rentAlloc: c.payment || 0,
      utilitiesAlloc: 0,
      parkingAlloc: 0,
      petFeeAlloc: 0,
      notes: c.description || 'Recorded Payment',
      status: 'Cleared',
      fifoSummary: `Auto-reconciled from Ledger Entry (${c.description})`,
      whatsappMsg: `"Hello ${c.resident}, your payment of $${(c.payment || 0).toLocaleString()} has been confirmed. Thank you!"`,
    }));
    void Promise.resolve().then(() => {
      setPaymentsList((prev) => (prev.length > 0 ? prev : seeded));
    });
  }, [ledgerList]);

  // ==========================================================================
  // 1. RECORD PAYMENT RECEIPT FORM STATE (EXACT MATCH TO IMAGES 2 & 3)
  // ==========================================================================
  const [payTenant, setPayTenant] = useState('Select Resident...');
  const [payUnitLocation, setPayUnitLocation] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payChannel, setPayChannel] = useState('ACH Direct');
  const [payDate, setPayDate] = useState('');
  const [payDueDateRef, setPayDueDateRef] = useState('');
  const [payReferenceNo, setPayReferenceNo] = useState('');
  const [allocRent, setAllocRent] = useState('');
  const [allocUtilities, setAllocUtilities] = useState('0');
  const [allocParking, setAllocParking] = useState('0');
  const [allocPetFee, setAllocPetFee] = useState('0');
  const [payNotes, setPayNotes] = useState('');
  const [openPayDropdown, setOpenPayDropdown] = useState<
    'tenant' | 'channel' | null
  >(null);

  // ==========================================================================
  // 2. CREATE INVOICE FORM STATE
  // ==========================================================================
  const [invTenant, setInvTenant] = useState('Select Resident...');
  const [invDueDate, setInvDueDate] = useState('');
  const [invLineItems, setInvLineItems] = useState<InvoiceLineItem[]>([
    { id: 'line-1', description: 'Rent Charge', amount: '0' },
  ]);
  const [invNotes, setInvNotes] = useState('');
  const [invTenantDropdownOpen, setInvTenantDropdownOpen] = useState(false);

  // ==========================================================================
  // 3. TENANT ONLINE PAY RENT PORTAL MODAL STATE
  // ==========================================================================
  const [tenantPortalOpen, setTenantPortalOpen] = useState(false);
  const [showGatewayModal, setShowGatewayModal] = useState(false);
  const [portalResident, setPortalResident] = useState('');
  const [portalPayMode, setPortalPayMode] = useState<'full' | 'partial'>(
    'full'
  );
  const [portalCustomAmount, setPortalCustomAmount] = useState('');
  const [portalGatewayMethod, setPortalGatewayMethod] = useState<
    'ACH' | 'Card'
  >('ACH');
  const [achBankName, setAchBankName] = useState('');
  const [achAccountNo, setAchAccountNo] = useState('');
  const [achRoutingNo, setAchRoutingNo] = useState('');
  const [achAccountType, setAchAccountType] = useState<'Checking' | 'Savings'>(
    'Checking'
  );
  const [cardProvider, setCardProvider] = useState<
    'Stripe' | 'Authorize.Net' | 'Razorpay'
  >('Stripe');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('08/28');

  // ==========================================================================
  // 4. DIGITAL RECEIPT & WHATSAPP CONFIRMATION MODAL
  // ==========================================================================
  const [activeReceiptModal, setActiveReceiptModal] =
    useState<RecordedPaymentItem | null>(null);

  // Search & Filter States for Sub-Menus
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentChannelFilter, setPaymentChannelFilter] =
    useState('All Channels');
  const [paymentFilterOpen, setPaymentFilterOpen] = useState(false);

  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] =
    useState('All Statuses');
  const [invoiceFilterOpen, setInvoiceFilterOpen] = useState(false);

  const [ledgerSearch, setLedgerSearch] = useState('');

  const [prevSubMenuParam, setPrevSubMenuParam] = useState(params.subMenu);
  if (params.subMenu !== prevSubMenuParam) {
    setPrevSubMenuParam(params.subMenu);
    if (
      params.subMenu === 'Dashboard' ||
      params.subMenu === 'Payments' ||
      params.subMenu === 'Invoices' ||
      params.subMenu === 'Rent Ledger'
    ) {
      setActiveSubMenu(params.subMenu);
      setActiveFormView('none');
    }
  }

  // Helper: Calculate a tenant's current running balance from unpaid invoices or ledger
  const getTenantPendingBalance = (tenantName: string) => {
    const tenantUnpaid = invoicesList
      .filter((inv) => inv.tenant === tenantName && inv.status !== 'Paid')
      .reduce((sum, inv) => sum + inv.balanceAmount, 0);
    return tenantUnpaid;
  };

  // ==========================================================================
  // STEP 1: AUTO-BILLING ENGINE (CRON / NY MIDNIGHT) & LATE FEE ENGINE
  // ==========================================================================
  const handleRunAutoBillingCron = async () => {
    const activeResidents = residentOptions.filter(
      (r) => r.label !== 'Select Resident...' && Number(r.monthlyRent) > 0
    );
    if (activeResidents.length === 0) {
      showAlert('No Active Leases', 'No active resident leases with monthly rent were found.');
      return;
    }

    const dueDate = new Date().toISOString().split('T')[0];
    let createdCount = 0;
    let skippedCount = 0;

    for (let idx = 0; idx < activeResidents.length; idx++) {
      const res = activeResidents[idx];
      const leaseInfo = leasesMapRef.current[res.label];
      if (!leaseInfo?.leaseId) {
        skippedCount += 1;
        continue;
      }
      try {
        const apiRes = await apiFetch('/api/v1/invoices', {
          method: 'POST',
          body: JSON.stringify({
            leaseId: leaseInfo.leaseId,
            amount: Number(res.monthlyRent),
            dueDate,
          }),
        });
        if (apiRes.ok) {
          createdCount += 1;
        } else {
          skippedCount += 1;
        }
      } catch {
        skippedCount += 1;
      }
    }

    try {
      const [invRes, ledgerRes] = await Promise.all([
        apiFetch('/api/v1/invoices'),
        apiFetch('/api/v1/billing/audit-ledger'),
      ]);
      if (invRes.ok) {
        const invRows = (await invRes.json()) as Record<string, any>[];
        if (Array.isArray(invRows)) {
          setBackendInvoices(
            invRows.map((inv, idx) => {
              const totalAmount = Number(inv.amount || 0);
              const paidAmount = Number(inv.paidAmount || 0);
              const balanceAmount = Number(inv.balanceDue ?? Math.max(0, totalAmount - paidAmount));
              const rawStatus = String(inv.status || '').toUpperCase();
              const status: InvoiceStatusType =
                rawStatus === 'PAID' || balanceAmount <= 0
                  ? 'Paid'
                  : paidAmount > 0
                    ? 'Partially Paid'
                    : rawStatus === 'OVERDUE'
                      ? 'Overdue'
                      : 'Sent';
              return {
                id: String(inv.id),
                invoiceNo: String(inv.invoiceNo || `INV-${idx + 1}`),
                tenant: String(inv.tenantName || 'Resident'),
                unitLocation: `${inv.propertyName || 'Property'} • ${inv.unitNumber || 'Unit'}`,
                dueDate: String(inv.dueDate || '').slice(0, 10),
                sortOrder: idx + 1,
                lineItemsCount: 1,
                lineItemsSummary: `Monthly Rent ($${totalAmount.toLocaleString()})`,
                totalAmount,
                paidAmount,
                balanceAmount,
                notes: 'Synced from backend billing service',
                gracePeriodDays: 5,
                agingBucket: status === 'Paid' ? 'Settled' : '0-30 Days',
                status,
              };
            }),
          );
        }
      }
      if (ledgerRes.ok) {
        const ledgerRows = (await ledgerRes.json()) as Record<string, any>[];
        if (Array.isArray(ledgerRows)) {
          setBackendLedger(
            ledgerRows.map((entry) => ({
              id: String(entry.id || `led-${Math.random()}`),
              date: String(entry.date || '').slice(0, 10),
              resident: String(entry.tenantName || entry.reference || 'Resident'),
              unit: String(entry.reference || 'Ledger'),
              description: String(entry.description || ''),
              entryType: entry.type === 'CREDIT' ? 'CREDIT (Payment)' : 'DEBIT (Charge)',
              charge: Number(entry.debit || 0),
              payment: Number(entry.credit || 0),
              balance: Number(entry.debit || 0) - Number(entry.credit || 0),
            })),
          );
        }
      }
    } catch {
      // Non-fatal refresh error
    }

    showAlert(
      'Auto-Billing Run Complete',
      `Created ${createdCount} invoice(s) on server.${skippedCount > 0 ? ` Skipped ${skippedCount} lease(s) without valid lease ID or due to error.` : ''}`,
    );
  };

  const handleRunLateFeeRulesEngine = async () => {
    // Only invoices that exist in the backend can be evaluated; the policy (grace period,
    // flat/percentage fee) comes from the company settings via the late-fee preview API.
    const overdueCandidates = invoicesList.filter(
      (inv) =>
        (inv.status === 'Sent' || inv.status === 'Unpaid' || inv.status === 'Overdue') &&
        !inv.isLateFee &&
        !String(inv.id).startsWith('inv-') &&
        !String(inv.id).startsWith('late-')
    );

    if (overdueCandidates.length === 0) {
      showAlert(
        'Late Fee Engine',
        'No unpaid invoices from the server were found to evaluate.'
      );
      return;
    }

    let created = 0;
    let notDue = 0;
    const failures: string[] = [];
    const todayIso = new Date().toISOString().slice(0, 10);

    for (const inv of overdueCandidates) {
      try {
        const previewRes = await apiFetch(`/api/v1/invoices/${inv.id}/late-fee-preview`);
        if (!previewRes.ok) {
          failures.push(inv.invoiceNo);
          continue;
        }
        const preview = await previewRes.json();
        const fee = Number(preview?.feeAmount || 0);
        if (!preview?.isOverdue || fee <= 0) {
          notDue += 1;
          continue;
        }
        const lease = leasesMapRef.current[String(inv.tenant || '').toLowerCase()];
        if (!lease?.leaseId) {
          failures.push(inv.invoiceNo);
          continue;
        }
        const createRes = await apiFetch('/api/v1/invoices', {
          method: 'POST',
          body: JSON.stringify({
            leaseId: lease.leaseId,
            invoiceNo: `LATE-${inv.invoiceNo}`,
            amount: fee,
            dueDate: todayIso,
          }),
        });
        if (!createRes.ok) {
          failures.push(inv.invoiceNo);
          continue;
        }
        const saved = await createRes.json().catch(() => ({}));
        created += 1;
        setInvoicesList((prev) => [
          {
            id: String(saved?.id || `late-${inv.id}`),
            invoiceNo: String(saved?.invoiceNo || `LATE-${inv.invoiceNo}`),
            tenant: inv.tenant,
            unitLocation: inv.unitLocation,
            dueDate: todayIso,
            sortOrder: inv.sortOrder + 0.5,
            lineItemsCount: 1,
            lineItemsSummary: `Late fee on ${inv.invoiceNo} (${preview?.daysPastDue ?? '?'} days past due)`,
            totalAmount: fee,
            paidAmount: 0,
            balanceAmount: fee,
            notes: 'Late fee calculated from company late-fee policy',
            isLateFee: true,
            agingBucket: '0-30 Days',
            status: 'Sent',
          },
          ...prev,
        ]);
      } catch {
        failures.push(inv.invoiceNo);
      }
    }

    if (created > 0) setLateFeeInvoicesCount((prev) => prev + created);
    showAlert(
      'Late Fee Rules Applied',
      `• ${created} late fee invoice(s) created on the server\n• ${notDue} invoice(s) still within the grace period` +
        (failures.length ? `\n• Could not process: ${failures.join(', ')}` : '')
    );
  };

  // ==========================================================================
  // STEP 4: ATOMIC SINGLE-INVOICE PAYMENT + SERVER RECONCILIATION
  // ==========================================================================
  const executeAtomicPaymentTransaction = async (params: {
    tenantName: string;
    unitLocation: string;
    paymentAmount: number;
    channel: string;
    paymentDate: string;
    dueDateRef: string;
    referenceNo: string;
    rentAlloc: number;
    utilitiesAlloc: number;
    parkingAlloc: number;
    petFeeAlloc: number;
    notes: string;
  }): Promise<boolean> => {
    if (isSubmittingPayment) {
      return false;
    }
    if (!Number.isFinite(params.paymentAmount) || params.paymentAmount <= 0) {
      Alert.alert('Invalid Amount', 'Payment amount must be greater than $0.00.');
      return false;
    }

    const cleanRef =
      params.referenceNo.trim() ||
      `REF-${Math.floor(100000 + Math.random() * 900000)}`;

    // 1. Duplicate Reference Number Check
    const isDuplicate = paymentsList.some(
      (p) => p.referenceNo.toLowerCase() === cleanRef.toLowerCase()
    );
    if (isDuplicate) {
      showAlert(
        'Duplicate Transaction Blocked',
        `Reference ID "${cleanRef}" has already been processed. Duplicate deduction prevented by atomic transaction guard.`
      );
      return false;
    }

    const matchedLease = leasesMapRef.current[params.tenantName.toLowerCase()];
    if (!matchedLease?.tenantId) {
      showAlert(
        'Resident Record Required',
        'Please select a backend-synced resident with an active lease before recording a payment.'
      );
      return false;
    }

    const primaryOpenInvoice = selectOldestOpenInvoice(
      invoicesList,
      params.tenantName,
      matchedLease.tenantId,
    );
    if (
      primaryOpenInvoice &&
      !canPaySingleInvoiceAmount(
        params.paymentAmount,
        primaryOpenInvoice.balanceAmount,
      )
    ) {
      showAlert(
        'Payment Exceeds Invoice Balance',
        `This payment is larger than ${primaryOpenInvoice.invoiceNo}'s remaining balance of ${formatCurrency(primaryOpenInvoice.balanceAmount)}. Record payments against one invoice at a time.`,
      );
      return false;
    }

    if (
      Number(params.utilitiesAlloc || 0) > 0 ||
      Number(params.parkingAlloc || 0) > 0 ||
      Number(params.petFeeAlloc || 0) > 0
    ) {
      showAlert(
        'Itemized Allocation Unavailable',
        'The server records a payment against one invoice as a single amount. Utility, parking, and pet-fee splits cannot be persisted separately.',
      );
      return false;
    }
    if (
      Number(params.rentAlloc || 0) > 0 &&
      Math.round(Number(params.rentAlloc) * 100) !== Math.round(params.paymentAmount * 100)
    ) {
      showAlert(
        'Payment Allocation Mismatch',
        'The server records one payment amount against one invoice. Set the rent allocation equal to the full payment amount.',
      );
      return false;
    }

    const backendMethod = normalizeBackendPaymentMethod(params.channel);

    let confirmedPayment: any = null;
    let paymentPayload: any = {};
    setIsSubmittingPayment(true);
    try {
      const response = await apiFetch('/api/v1/payments', {
        method: 'POST',
        body: JSON.stringify({
          tenantId: matchedLease.tenantId,
          ...(primaryOpenInvoice?.id ? { invoiceId: primaryOpenInvoice.id } : {}),
          amount: params.paymentAmount,
          method: backendMethod,
          referenceNo: cleanRef,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload?.payment) {
        const msg = Array.isArray(payload?.error?.message)
          ? payload.error.message[0]
          : Array.isArray(payload?.message)
            ? payload.message[0]
            : payload?.error?.message || payload?.message || 'Backend rejected the payment recording request.';
        showAlert('Payment Recording Failed', String(msg));
        return false;
      }
      paymentPayload = payload;
      confirmedPayment = payload.payment;
    } catch (err: any) {
      showAlert(
        'Payment Recording Error',
        err?.message || 'Unable to reach server to record payment. No balance or receipt was changed.'
      );
      return false;
    } finally {
      setIsSubmittingPayment(false);
    }

    const serverRef = confirmedPayment?.referenceNo || cleanRef;

    const invoiceBalanceAfterPayment = primaryOpenInvoice
      ? Math.max(
          0,
          Math.round((primaryOpenInvoice.balanceAmount - params.paymentAmount) * 100) / 100,
        )
      : null;
    const paymentSummary = primaryOpenInvoice
      ? `${primaryOpenInvoice.invoiceNo}: ${invoiceBalanceAfterPayment === 0 ? 'Paid' : `remaining balance ${formatCurrency(invoiceBalanceAfterPayment)}`}`
      : 'Recorded as an account credit because no open invoice exists.';

    // 3. Meta WhatsApp Cloud Message Generation
    const firstName = params.tenantName.split(' ')[0] || params.tenantName;
    const whatsappMessage = `"Hello ${firstName}, your payment of ${formatCurrency(params.paymentAmount)} has been received. Reference ID: ${serverRef}. Thank you!"`;

    // 4. Create Confirmed RentPayment Record from Server Response
    const newPayment: RecordedPaymentItem = {
      id: confirmedPayment.id || `pay-${Date.now()}`,
      receiptNo: serverRef,
      tenant: params.tenantName,
      unitLocation: params.unitLocation,
      amount: Number(confirmedPayment.amount) || params.paymentAmount,
      channel: params.channel,
      paymentDate: String(
        confirmedPayment.paidDate || new Date().toISOString(),
      ).slice(0, 10),
      dueDateRef: params.dueDateRef,
      referenceNo: serverRef,
      rentAlloc: params.paymentAmount,
      utilitiesAlloc: 0,
      parkingAlloc: 0,
      petFeeAlloc: 0,
      notes: params.notes,
      status: 'Cleared',
      fifoSummary: paymentSummary,
      whatsappMsg: whatsappMessage,
      appliedToBalance:
        typeof paymentPayload?.appliedToBalance === 'number'
          ? paymentPayload.appliedToBalance
          : undefined,
      creditBalance:
        typeof paymentPayload?.creditBalance === 'number'
          ? paymentPayload.creditBalance
          : undefined,
      convenienceFee:
        typeof paymentPayload?.convenienceFee === 'number'
          ? paymentPayload.convenienceFee
          : undefined,
      totalCharged:
        typeof paymentPayload?.totalCharged === 'number'
          ? paymentPayload.totalCharged
          : undefined,
    };

    let refreshFailed = false;
    try {
      await refreshBillingFromApi();
    } catch {
      refreshFailed = true;
    }

    setPaymentsList((prev) => [newPayment, ...prev]);
    setActiveReceiptModal(newPayment);
    if (refreshFailed) {
      showAlert(
        'Payment Saved; Refresh Required',
        'The server confirmed the payment, but the latest invoice/ledger view could not be reloaded. Refresh the billing screen before recording another payment.',
      );
    }
    return true;
  };

  // Reset Record Payment Form
  const resetRecordPaymentForm = () => {
    setPayTenant('Select Resident...');
    setPayUnitLocation('');
    setPayAmount('');
    setPayChannel('ACH Direct');
    setPayDate('');
    setPayDueDateRef('');
    setPayReferenceNo('');
    setAllocRent('');
    setAllocUtilities('0');
    setAllocParking('0');
    setAllocPetFee('0');
    setPayNotes('');
    setOpenPayDropdown(null);
  };

  // Reset Create Invoice Form
  const resetCreateInvoiceForm = () => {
    setInvTenant('Select Resident...');
    setInvDueDate('');
    setInvLineItems([
      { id: 'line-1', description: 'Rent Charge', amount: '0' },
    ]);
    setInvNotes('');
    setInvTenantDropdownOpen(false);
  };

  // Submit Manager Record Payment Receipt
  const handleRecordPaymentReceipt = async () => {
    const chosenTenant =
      payTenant === 'Select Resident...' ? '' : payTenant;
    if (!chosenTenant) {
      showAlert('Select Resident', 'Please choose a resident before recording a payment.');
      return;
    }
    const numericAmt = Number(payAmount);

    const ok = await executeAtomicPaymentTransaction({
      tenantName: chosenTenant,
      unitLocation: payUnitLocation || 'Assigned Unit',
      paymentAmount: numericAmt,
      channel: payChannel,
      paymentDate: payDate || todayDmy(),
      dueDateRef: payDueDateRef || todayDmy(),
      referenceNo: payReferenceNo,
      rentAlloc: Number(allocRent) || 0,
      utilitiesAlloc: Number(allocUtilities) || 0,
      parkingAlloc: Number(allocParking) || 0,
      petFeeAlloc: Number(allocPetFee) || 0,
      notes: payNotes.trim(),
    });

    if (ok) {
      resetRecordPaymentForm();
      setActiveFormView('none');
      setActiveSubMenu('Payments');
    }
  };

  // Submit Tenant Online Portal Payment (Admin / Manager portal helper)
  const handleTenantOnlinePaySubmit = async () => {
    const resObj =
      residentOptions.find((r) => r.label === portalResident) ||
      residentOptions[1] || residentOptions[0];
    const pendingBal = getTenantPendingBalance(portalResident);
    const fullTarget = pendingBal > 0 ? pendingBal : resObj.monthlyRent;
    const payAmt =
      portalPayMode === 'full'
        ? fullTarget
        : Math.max(1, Number(portalCustomAmount) || 1500);

    const channelLabel =
      portalGatewayMethod === 'ACH'
        ? `ACH (${achBankName} • ${achAccountType})`
        : `Card (${cardProvider})`;

    const refId = `REF-${Math.floor(100000 + Math.random() * 900000)}`;

    const ok = await executeAtomicPaymentTransaction({
      tenantName: portalResident,
      unitLocation: resObj.unitLocation,
      paymentAmount: payAmt,
      channel: channelLabel,
      paymentDate: todayDmy(),
      dueDateRef: '01-10-2026',
      referenceNo: refId,
      rentAlloc: payAmt,
      utilitiesAlloc: 0,
      parkingAlloc: 0,
      petFeeAlloc: 0,
      notes: `Online Resident Portal (${portalPayMode === 'full' ? 'Full Payment' : 'Partial Payment'})`,
    });

    if (ok) {
      setTenantPortalOpen(false);
    }
  };

  // Add Line Item in Create Invoice
  const handleAddLineItem = () => {
    setInvLineItems((prev) => [
      ...prev,
      {
        id: `line-${Date.now()}`,
        description: 'Utility / Storage Fee',
        amount: '0',
      },
    ]);
  };

  // Remove Line Item in Create Invoice
  const handleRemoveLineItem = (id: string) => {
    if (invLineItems.length <= 1) {
      setInvLineItems([
        { id: 'line-1', description: 'Rent Charge', amount: '0' },
      ]);
      return;
    }
    setInvLineItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Update Line Item in Create Invoice
  const handleUpdateLineItem = (
    id: string,
    field: 'description' | 'amount',
    value: string
  ) => {
    setInvLineItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  // Calculate Invoice Subtotal & Total
  const invoiceSubtotal = invLineItems.reduce(
    (sum, item) => sum + (parseFloat(item.amount) || 0),
    0
  );

  // Submit Create Invoice
  const handleSaveAndSendInvoice = async () => {
    const chosenTenant =
      invTenant === 'Select Resident...' ? '' : invTenant;
    if (!chosenTenant) {
      Alert.alert('Select Resident', 'Please choose a resident before creating an invoice.');
      return;
    }
    const resObj = residentOptions.find((r) => r.label === chosenTenant);
    const unitLoc = resObj ? resObj.unitLocation : 'Assigned Unit';
    const total = invoiceSubtotal;
    if (!Number.isFinite(total) || total <= 0) {
      Alert.alert('Invalid Amount', 'Total invoice amount must be greater than $0.00.');
      return;
    }
    const summaryDesc = invLineItems.map((l) => l.description).join(', ');
    const matchedLease = leasesMapRef.current[chosenTenant.toLowerCase()];
    if (!matchedLease?.leaseId) {
      Alert.alert(
        'Active Lease Required',
        'No active backend lease found for this resident.',
      );
      return;
    }

    const generatedNo = nextTempInvoiceNo();
    const dueStr = invDueDate || todayDmy();
    let isoDate = new Date().toISOString().split('T')[0];
    if (/^\d{4}-\d{2}-\d{2}$/.test(dueStr)) {
      isoDate = dueStr;
    } else if (/^\d{2}-\d{2}-\d{4}$/.test(dueStr)) {
      const [dd, mm, yyyy] = dueStr.split('-');
      isoDate = `${yyyy}-${mm}-${dd}`;
    }

    let createdInvoice: any = null;
    try {
      const response = await apiFetch('/api/v1/invoices', {
        method: 'POST',
        body: JSON.stringify({
          leaseId: matchedLease.leaseId,
          invoiceNo: generatedNo,
          amount: total,
          dueDate: isoDate,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const msg = Array.isArray(payload?.message)
          ? payload.message[0]
          : payload?.error?.message || payload?.message || 'Backend rejected invoice creation.';
        Alert.alert('Invoice Creation Failed', String(msg));
        return;
      }
      createdInvoice = payload;
    } catch (err: any) {
      Alert.alert(
        'Invoice Creation Error',
        err?.message || 'Unable to reach server to create invoice.',
      );
      return;
    }

    const confirmedNo = createdInvoice?.invoiceNo || generatedNo;
    const newInvoice: CreatedInvoiceItem = {
      id: createdInvoice?.id || nextTempId('inv'),
      invoiceNo: confirmedNo,
      tenant: chosenTenant,
      unitLocation: unitLoc,
      dueDate: dueStr,
      sortOrder: invoicesList.length + 10,
      lineItemsCount: invLineItems.length,
      lineItemsSummary: summaryDesc,
      totalAmount: total,
      paidAmount: 0,
      balanceAmount: total,
      notes: invNotes.trim(),
      agingBucket: '0-30 Days',
      status: 'Sent',
    };

    const prevBal = getTenantPendingBalance(chosenTenant);
    const newLedgerRow: LedgerEntryItem = {
      id: nextTempId('led'),
      date: dueStr,
      resident: chosenTenant,
      unit: unitLoc,
      description: `Invoice ${newInvoice.invoiceNo} (${summaryDesc})`,
      entryType: 'DEBIT (Charge)',
      charge: total,
      payment: 0,
      balance: prevBal + total,
    };

    try {
      await refreshBillingFromApi();
    } catch {
      setInvoicesList((prev) => [newInvoice, ...prev]);
      setLedgerList((prev) => [newLedgerRow, ...prev]);
    }

    resetCreateInvoiceForm();
    setActiveFormView('none');
    setActiveSubMenu('Invoices');
    showAlert(
      'Invoice Sent (Debit Recorded)',
      `Invoice ${newInvoice.invoiceNo} (${formatCurrency(total)}) saved and sent to ${chosenTenant}.`
    );
  };

  // Dynamic Dashboard Totals (Calculated from live payment records and ledger credits)
  const collectedTodayTotal = paymentsList.reduce(
    (sum, p) => sum + p.amount,
    0
  );
  const monthlyCollectedTotal = paymentsList.length > 0
    ? paymentsList.reduce((sum, p) => sum + p.amount, 0)
    : ledgerList
        .filter((l) => l.entryType === 'CREDIT (Payment)' || (l.payment && l.payment > 0))
        .reduce((sum, l) => sum + (l.payment || 0), 0);
  const unpaidInvoices = invoicesList.filter((i) => i.status !== 'Paid');
  const outstandingBalanceTotal = unpaidInvoices.reduce(
    (sum, i) => sum + i.balanceAmount,
    0
  );

  // Aging Report Breakdown (0-30, 31-60, 60+ Days)
  const aging0to30 = unpaidInvoices
    .filter((i) => !i.agingBucket || i.agingBucket === '0-30 Days')
    .reduce((s, i) => s + i.balanceAmount, 0);
  const aging31to60 = unpaidInvoices
    .filter((i) => i.agingBucket === '31-60 Days')
    .reduce((s, i) => s + i.balanceAmount, 0);
  const aging60Plus = unpaidInvoices
    .filter((i) => i.agingBucket === '60+ Days')
    .reduce((s, i) => s + i.balanceAmount, 0);

  const filteredPayments = paymentsList.filter((p) => {
    const q = paymentSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.tenant.toLowerCase().includes(q) ||
      p.receiptNo.toLowerCase().includes(q) ||
      p.referenceNo.toLowerCase().includes(q) ||
      p.unitLocation.toLowerCase().includes(q);
    const matchesChannel =
      paymentChannelFilter === 'All Channels' ||
      p.channel.toLowerCase().includes(paymentChannelFilter.toLowerCase());
    return matchesSearch && matchesChannel;
  });

  const filteredInvoices = invoicesList.filter((i) => {
    const q = invoiceSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      i.tenant.toLowerCase().includes(q) ||
      i.invoiceNo.toLowerCase().includes(q);
    const matchesStatus =
      invoiceStatusFilter === 'All Statuses' ||
      i.status === invoiceStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredLedger = ledgerList.filter((l) => {
    const q = ledgerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      l.resident.toLowerCase().includes(q) ||
      l.description.toLowerCase().includes(q) ||
      l.unit.toLowerCase().includes(q)
    );
  });

  const portalResidentPending = getTenantPendingBalance(portalResident);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      {/* ================================================================
          TOP BAR (WhatsLandlord Dark Enterprise Header)
          ================================================================ */}
      <View style={styles.topHeader}>
        <Text style={styles.headerBrand}>WhatsLandlord</Text>

        <View style={styles.topHeaderRight}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => router.push('/notifications' as any)}
          >
            <Ionicons name="notifications-outline" size={14} color="#94A3B8" />
            <View style={styles.notifDot} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.userProfileBtn}
            onPress={() => router.push('/(tabs)/more' as any)}
          >
            <View style={styles.userAvatarCircle}>
              <Ionicons name="person-outline" size={12} color="#60A5FA" />
            </View>
            <View>
              <Text style={styles.userNameText}>{displayName}</Text>
              <Text style={styles.userRoleText}>{roleLabel}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
        keyboardShouldPersistTaps="handled"
      >
        {activeFormView === 'recordPayment' ? (
          /* ================================================================
             FORM 1: RECORD PAYMENT RECEIPT (EXACT MATCH TO IMAGES 2 & 3)
             ================================================================ */
          <View>
            <View style={styles.formPageHeaderWrap}>
              <Text style={styles.pageMainTitle}>Record Payment Receipt</Text>
              <Text style={styles.pageSubtitle}>
                Log offline checks, cash, or credit transactions directly into
                the resident ledger.
              </Text>
            </View>

            <View style={styles.formMainCard}>
              {/* SECTION 1: RESIDENT ACCOUNT */}
              <View style={styles.sectionHeaderBlock}>
                <Text style={styles.sectionHeaderWhiteText}>
                  RESIDENT ACCOUNT
                </Text>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>TENANT</Text>
                <TouchableOpacity
                  style={[
                    styles.selectTriggerBox,
                    openPayDropdown === 'tenant' &&
                      styles.selectTriggerBoxFocused,
                  ]}
                  activeOpacity={0.85}
                  onPress={() =>
                    setOpenPayDropdown(
                      openPayDropdown === 'tenant' ? null : 'tenant'
                    )
                  }
                >
                  <Text style={styles.selectTriggerText}>{payTenant}</Text>
                  <Ionicons
                    name={
                      openPayDropdown === 'tenant'
                        ? 'chevron-up'
                        : 'chevron-down'
                    }
                    size={16}
                    color="#94A3B8"
                  />
                </TouchableOpacity>

                {openPayDropdown === 'tenant' && (
                  <View style={styles.dropdownMenuBox}>
                    {residentOptions.map((res) => {
                      const selected = payTenant === res.label;
                      const pendingForRes = getTenantPendingBalance(res.label);
                      return (
                        <TouchableOpacity
                          key={res.label}
                          style={[
                            styles.dropdownOptionRow,
                            selected && styles.dropdownOptionRowSelected,
                          ]}
                          onPress={() => {
                            setPayTenant(res.label);
                            setPayUnitLocation(res.unitLocation);
                            const autoAmt =
                              pendingForRes > 0
                                ? pendingForRes
                                : res.monthlyRent;
                            setPayAmount(String(autoAmt));
                            setAllocRent(String(autoAmt));
                            setAllocUtilities('0');
                            setOpenPayDropdown(null);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownOptionText,
                              selected && styles.dropdownOptionTextSelected,
                            ]}
                          >
                            {res.label}
                            {res.label !== 'Select Resident...'
                              ? ` (Pending: ${formatCurrency(pendingForRes)})`
                              : ''}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>

              {/* SEPARATE PROPERTY & UNIT FIELDS (AUTO-ASSOCIATED FROM LEASE) */}
              <View style={[styles.twoColRow, { gap: 10 }]}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text style={styles.fieldLabel}>PROPERTY</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                      <Ionicons name="lock-closed" size={10} color="#64748B" />
                      <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '700' }}>Auto</Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.formInput,
                      {
                        backgroundColor: '#F1F5F9',
                        borderColor: '#E2E8F0',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                        paddingVertical: 10,
                      },
                    ]}
                  >
                    <Ionicons name="business-outline" size={15} color="#2563EB" />
                    <Text
                      style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', flex: 1 }}
                      numberOfLines={1}
                    >
                      {payUnitLocation.includes('•')
                        ? payUnitLocation.split('•')[0].trim()
                        : payUnitLocation || 'Property 1'}
                    </Text>
                  </View>
                </View>

                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text style={styles.fieldLabel}>UNIT</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                      <Ionicons name="lock-closed" size={10} color="#64748B" />
                      <Text style={{ fontSize: 10, color: '#64748B', fontWeight: '700' }}>Auto</Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.formInput,
                      {
                        backgroundColor: '#F1F5F9',
                        borderColor: '#E2E8F0',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                        paddingVertical: 10,
                      },
                    ]}
                  >
                    <Ionicons name="home-outline" size={15} color="#0284C7" />
                    <Text
                      style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', flex: 1 }}
                      numberOfLines={1}
                    >
                      {payUnitLocation.includes('•')
                        ? payUnitLocation.split('•')[1].trim().replace(/^Unit\s+/i, '')
                        : 'Room1'}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={{ fontSize: 11, color: '#64748B', marginTop: -4, marginBottom: 8 }}>
                Property and unit are automatically populated from the resident&apos;s active lease.
              </Text>

              {/* SECTION 2: PAYMENT PARAMETERS */}
              <View style={[styles.sectionHeaderBlock, { marginTop: 8 }]}>
                <Text style={styles.sectionHeaderWhiteText}>
                  PAYMENT PARAMETERS
                </Text>
              </View>

              <View style={styles.twoColRow}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>PAYMENT AMOUNT ($)</Text>
                  <View style={styles.dollarInputBox}>
                    <Text style={styles.dollarPrefix}>$</Text>
                    <TextInput
                      value={payAmount}
                      onChangeText={setPayAmount}
                      placeholder="1500"
                      placeholderTextColor="#94A3B8"
                      keyboardType="numeric"
                      style={styles.dollarTextInput}
                    />
                  </View>
                </View>

                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>PAYMENT CHANNEL</Text>
                  <TouchableOpacity
                    style={[
                      styles.selectTriggerBox,
                      openPayDropdown === 'channel' &&
                        styles.selectTriggerBoxFocused,
                    ]}
                    activeOpacity={0.85}
                    onPress={() =>
                      setOpenPayDropdown(
                        openPayDropdown === 'channel' ? null : 'channel'
                      )
                    }
                  >
                    <Text style={styles.selectTriggerText} numberOfLines={1}>
                      {payChannel}
                    </Text>
                    <Ionicons
                      name={
                        openPayDropdown === 'channel'
                          ? 'chevron-up'
                          : 'chevron-down'
                      }
                      size={16}
                      color="#94A3B8"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {openPayDropdown === 'channel' && (
                <View style={[styles.dropdownMenuBox, { marginBottom: 14 }]}>
                  {PAYMENT_CHANNEL_OPTIONS.map((ch) => {
                    const selected = payChannel === ch;
                    return (
                      <TouchableOpacity
                        key={ch}
                        style={[
                          styles.dropdownOptionRow,
                          selected && styles.dropdownOptionRowSelected,
                        ]}
                        onPress={() => {
                          setPayChannel(ch);
                          setOpenPayDropdown(null);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownOptionText,
                            selected && styles.dropdownOptionTextSelected,
                          ]}
                        >
                          {ch}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              <View style={styles.twoColRow}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>PAYMENT DATE</Text>
                  <TextInput
                    value={payDate}
                    onChangeText={setPayDate}
                    placeholder="28-10-2026"
                    placeholderTextColor="#94A3B8"
                    style={styles.formInput}
                  />
                </View>

                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>DUE DATE REFERENCE</Text>
                  <TextInput
                    value={payDueDateRef}
                    onChangeText={setPayDueDateRef}
                    placeholder="28-10-2026"
                    placeholderTextColor="#94A3B8"
                    style={styles.formInput}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>
                  REFERENCE NUMBER (DUPLICATE GUARD ENABLED)
                </Text>
                <TextInput
                  value={payReferenceNo}
                  onChangeText={setPayReferenceNo}
                  placeholder="Check # / Bank Transfer Ref (e.g. REF-109283)"
                  placeholderTextColor="#94A3B8"
                  style={styles.formInput}
                />
              </View>

              {/* SECTION 3: BILLING ALLOCATIONS */}
              <View style={[styles.sectionHeaderBlock, { marginTop: 8 }]}>
                <Text style={styles.sectionHeaderWhiteText}>
                  BILLING ALLOCATIONS
                </Text>
              </View>

              <View style={styles.twoColRow}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>RENT ($)</Text>
                  <View style={styles.dollarInputBox}>
                    <Text style={styles.dollarPrefix}>$</Text>
                    <TextInput
                      value={allocRent}
                      onChangeText={setAllocRent}
                      placeholder="1400"
                      placeholderTextColor="#94A3B8"
                      keyboardType="numeric"
                      style={styles.dollarTextInput}
                    />
                  </View>
                </View>

                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>UTILITIES ($)</Text>
                  <View style={styles.dollarInputBox}>
                    <Text style={styles.dollarPrefix}>$</Text>
                    <TextInput
                      value={allocUtilities}
                      onChangeText={setAllocUtilities}
                      placeholder="100"
                      placeholderTextColor="#94A3B8"
                      keyboardType="numeric"
                      style={styles.dollarTextInput}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.twoColRow}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>PARKING ($)</Text>
                  <View style={styles.dollarInputBox}>
                    <Text style={styles.dollarPrefix}>$</Text>
                    <TextInput
                      value={allocParking}
                      onChangeText={setAllocParking}
                      placeholder="0"
                      placeholderTextColor="#94A3B8"
                      keyboardType="numeric"
                      style={styles.dollarTextInput}
                    />
                  </View>
                </View>

                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>PET FEE ($)</Text>
                  <View style={styles.dollarInputBox}>
                    <Text style={styles.dollarPrefix}>$</Text>
                    <TextInput
                      value={allocPetFee}
                      onChangeText={setAllocPetFee}
                      placeholder="0"
                      placeholderTextColor="#94A3B8"
                      keyboardType="numeric"
                      style={styles.dollarTextInput}
                    />
                  </View>
                </View>
              </View>

              {/* SECTION 4: TRANSACTION NOTES */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>TRANSACTION NOTES</Text>
                <TextInput
                  value={payNotes}
                  onChangeText={setPayNotes}
                  placeholder="Add receipt notes..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  style={styles.notesTextArea}
                />
              </View>

              {/* Footer Actions: ← Cancel | Record Payment Receipt */}
              <View style={styles.formFooterActionsRow}>
                <TouchableOpacity
                  style={styles.cancelBackBtn}
                  onPress={() => {
                    resetRecordPaymentForm();
                    setActiveFormView('none');
                  }}
                >
                  <Ionicons name="arrow-back" size={15} color="#F8FAFC" />
                  <Text style={styles.cancelBackText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.primaryBlueSubmitBtn, isSubmittingPayment && { opacity: 0.65 }]}
                  activeOpacity={0.85}
                  disabled={isSubmittingPayment}
                  onPress={handleRecordPaymentReceipt}
                >
                  <Text style={styles.primaryBlueSubmitText}>
                    {isSubmittingPayment ? 'Recording Payment...' : 'Record Payment Receipt'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : activeFormView === 'createInvoice' ? (
          /* ================================================================
             FORM 2: CREATE INVOICE (EXACT MATCH TO IMAGES 4 & 5)
             ================================================================ */
          <View>
            <View style={styles.formPageHeaderWrap}>
              <Text style={styles.pageMainTitle}>Create Invoice</Text>
              <Text style={styles.pageSubtitle}>
                Compile new resident billing statement, itemize utilities,
                storage, and miscellaneous fees.
              </Text>
            </View>

            <View style={styles.formMainCard}>
              {/* TENANT & DUE DATE */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>TENANT</Text>
                <TouchableOpacity
                  style={[
                    styles.selectTriggerBox,
                    invTenantDropdownOpen && styles.selectTriggerBoxFocused,
                  ]}
                  activeOpacity={0.85}
                  onPress={() => setInvTenantDropdownOpen((prev) => !prev)}
                >
                  <Text style={styles.selectTriggerText}>{invTenant}</Text>
                  <Ionicons
                    name={
                      invTenantDropdownOpen ? 'chevron-up' : 'chevron-down'
                    }
                    size={16}
                    color="#94A3B8"
                  />
                </TouchableOpacity>

                {invTenantDropdownOpen && (
                  <View style={styles.dropdownMenuBox}>
                    {residentOptions.map((res) => {
                      const selected = invTenant === res.label;
                      return (
                        <TouchableOpacity
                          key={res.label}
                          style={[
                            styles.dropdownOptionRow,
                            selected && styles.dropdownOptionRowSelected,
                          ]}
                          onPress={() => {
                            setInvTenant(res.label);
                            setInvTenantDropdownOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownOptionText,
                              selected && styles.dropdownOptionTextSelected,
                            ]}
                          >
                            {res.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>DUE DATE</Text>
                <TextInput
                  value={invDueDate}
                  onChangeText={setInvDueDate}
                  placeholder="28-10-2026"
                  placeholderTextColor="#94A3B8"
                  style={styles.formInput}
                />
              </View>

              <View style={styles.formHorizontalDivider} />

              {/* ITEMIZED LINE ITEMS HEADER + "+ Add Line Item" BUTTON */}
              <View style={styles.itemizedHeaderRow}>
                <Text style={styles.sectionHeaderWhiteText}>
                  ITEMIZED LINE ITEMS
                </Text>

                <TouchableOpacity
                  style={styles.addLineItemBtn}
                  activeOpacity={0.85}
                  onPress={handleAddLineItem}
                >
                  <Ionicons name="add" size={15} color="#FFFFFF" />
                  <Text style={styles.addLineItemBtnText}>Add Line Item</Text>
                </TouchableOpacity>
              </View>

              {/* LINE ITEMS LIST */}
              {invLineItems.map((line) => (
                <View key={line.id} style={styles.lineItemDarkCard}>
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>ITEM DESCRIPTION</Text>
                    <TextInput
                      value={line.description}
                      onChangeText={(txt) =>
                        handleUpdateLineItem(line.id, 'description', txt)
                      }
                      placeholder="Rent Charge"
                      placeholderTextColor="#94A3B8"
                      style={styles.formInput}
                    />
                  </View>

                  <View style={styles.lineItemAmountAndTrashRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>CHARGE AMOUNT ($)</Text>
                      <View style={styles.dollarInputBox}>
                        <Text style={styles.dollarPrefix}>$</Text>
                        <TextInput
                          value={line.amount}
                          onChangeText={(txt) =>
                            handleUpdateLineItem(line.id, 'amount', txt)
                          }
                          placeholder="0"
                          placeholderTextColor="#94A3B8"
                          keyboardType="numeric"
                          style={styles.dollarTextInput}
                        />
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.lineItemTrashBtn}
                      onPress={() => handleRemoveLineItem(line.id)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={17}
                        color="#EF4444"
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              <View style={styles.formHorizontalDivider} />

              {/* SUBTOTAL & TOTAL AMOUNT SUMMARY BOX (Matches Images 4 & 5) */}
              <View style={styles.invoiceSummaryWrap}>
                <View style={styles.invoiceSummaryCard}>
                  <View style={styles.invoiceSummaryRow}>
                    <Text style={styles.invoiceSubtotalLabel}>Subtotal</Text>
                    <Text style={styles.invoiceSubtotalVal}>
                      {formatCurrency(invoiceSubtotal)}
                    </Text>
                  </View>

                  <View style={styles.invoiceSummaryDivider} />

                  <View style={styles.invoiceSummaryRow}>
                    <Text style={styles.invoiceTotalLabel}>Total Amount</Text>
                    <Text style={styles.invoiceTotalVal}>
                      {formatCurrency(invoiceSubtotal)}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.formHorizontalDivider} />

              {/* INVOICE NOTES */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>INVOICE NOTES</Text>
                <TextInput
                  value={invNotes}
                  onChangeText={setInvNotes}
                  placeholder="Add notes shown on PDF..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  style={styles.notesTextArea}
                />
              </View>

              {/* Footer Actions: ← Cancel | Save & Send Invoice */}
              <View style={styles.formFooterActionsRow}>
                <TouchableOpacity
                  style={styles.cancelBackBtn}
                  onPress={() => {
                    resetCreateInvoiceForm();
                    setActiveFormView('none');
                  }}
                >
                  <Ionicons name="arrow-back" size={15} color="#F8FAFC" />
                  <Text style={styles.cancelBackText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.primaryBlueSubmitBtn}
                  activeOpacity={0.85}
                  onPress={handleSaveAndSendInvoice}
                >
                  <Text style={styles.primaryBlueSubmitText}>
                    Save & Send Invoice
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : (
          /* ================================================================
             MAIN RENT & PAYMENTS 4-SUBMENU SELECTOR + CONTENT VIEWS
             ================================================================ */
          <>
            {/* 4-Submenu Tree Card (Matches Image 1 Sidebar: Dashboard, Payments, Invoices, Rent Ledger) */}
            <View style={styles.subMenuCard}>
              <TouchableOpacity
                style={styles.rentMainMenuBtn}
                activeOpacity={0.85}
                onPress={() => setSubMenuDropdownOpen((prev) => !prev)}
              >
                <View style={styles.rentMainMenuLeft}>
                  <Ionicons name="card-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.rentMainMenuTitle}>Rent & Payments</Text>
                </View>
                <Ionicons
                  name={
                    subMenuDropdownOpen ? 'chevron-down' : 'chevron-forward'
                  }
                  size={18}
                  color="#FFFFFF"
                />
              </TouchableOpacity>

              {subMenuDropdownOpen && (
                <View style={styles.subMenuTreeContainer}>
                  {(
                    [
                      'Dashboard',
                      'Payments',
                      'Invoices',
                      'Rent Ledger',
                    ] as RentSubMenu[]
                  ).map((sub) => {
                    const isActive = activeSubMenu === sub;
                    return (
                      <TouchableOpacity
                        key={sub}
                        style={[
                          styles.subMenuTreeItem,
                          isActive && styles.subMenuTreeItemActive,
                        ]}
                        activeOpacity={0.8}
                        onPress={() => setActiveSubMenu(sub)}
                      >
                        <Text
                          style={[
                            styles.subMenuTreeText,
                            isActive && styles.subMenuTreeTextActive,
                          ]}
                        >
                          {sub}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            {/* ==============================================================
                SUB-MENU 1: DASHBOARD (EXACT MATCH TO IMAGE 1 + AUTOMATION PIPELINE)
                ============================================================== */}
            {activeSubMenu === 'Dashboard' && (
              <View style={{ gap: 14 }}>
                {/* Top Action Bar Card: + Record Payment | + Create Invoice | + Rent Ledger + Automation Triggers */}
                <View style={styles.topActionBarCard}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.topActionBarScroll}
                  >
                    <TouchableOpacity
                      style={styles.recordPaymentBlueBtn}
                      activeOpacity={0.85}
                      onPress={() => {
                        resetRecordPaymentForm();
                        setActiveFormView('recordPayment');
                      }}
                    >
                      <Ionicons name="add" size={16} color="#FFFFFF" />
                      <Text style={styles.recordPaymentBlueBtnText}>
                        Record Payment
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.secondaryActionDarkBtn}
                      activeOpacity={0.85}
                      onPress={() => {
                        resetCreateInvoiceForm();
                        setActiveFormView('createInvoice');
                      }}
                    >
                      <Ionicons name="add" size={16} color="#FFFFFF" />
                      <Text style={styles.secondaryActionDarkBtnText}>
                        Create Invoice
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.secondaryActionDarkBtn}
                      activeOpacity={0.85}
                      onPress={() => setActiveSubMenu('Rent Ledger')}
                    >
                      <Ionicons name="add" size={16} color="#FFFFFF" />
                      <Text style={styles.secondaryActionDarkBtnText}>
                        Rent Ledger
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.secondaryActionDarkBtn}
                      activeOpacity={0.85}
                      onPress={() => setTenantPortalOpen(true)}
                    >
                      <Ionicons name="phone-portrait-outline" size={14} color="#38BDF8" />
                      <Text style={[styles.secondaryActionDarkBtnText, { color: '#38BDF8' }]}>
                        Tenant Pay Rent Portal
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.secondaryActionDarkBtn}
                      activeOpacity={0.85}
                      onPress={handleRunAutoBillingCron}
                    >
                      <Ionicons name="flash-outline" size={14} color="#10B981" />
                      <Text style={[styles.secondaryActionDarkBtnText, { color: '#10B981' }]}>
                        Auto-Billing Cron (NY Midnight)
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.secondaryActionDarkBtn}
                      activeOpacity={0.85}
                      onPress={handleRunLateFeeRulesEngine}
                    >
                      <Ionicons name="time-outline" size={14} color="#F59E0B" />
                      <Text style={[styles.secondaryActionDarkBtnText, { color: '#F59E0B' }]}>
                        Apply Late Fees ($50)
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.secondaryActionDarkBtn}
                      activeOpacity={0.85}
                      onPress={() => setShowGatewayModal(true)}
                    >
                      <Ionicons name="card-outline" size={14} color="#38BDF8" />
                      <Text style={[styles.secondaryActionDarkBtnText, { color: '#38BDF8' }]}>
                        Razorpay Gateway
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                </View>

                {/* 5 KPI Cards Matching Image 1 */}
                <View style={styles.kpiGridWrap}>
                  {/* 1. COLLECTED TODAY */}
                  <TouchableOpacity
                    style={styles.kpiCard}
                    activeOpacity={0.8}
                    onPress={() => setActiveSubMenu('Payments')}
                  >
                    <Text style={styles.kpiLabel}>COLLECTED TODAY</Text>
                    <Text style={[styles.kpiValue, { color: '#10B981' }]}>
                      {formatCurrency(collectedTodayTotal)}
                    </Text>
                    <Text style={styles.kpiSubMuted}>Daily clearing ↗</Text>
                  </TouchableOpacity>

                  {/* 2. MONTHLY COLLECTED */}
                  <TouchableOpacity
                    style={styles.kpiCard}
                    activeOpacity={0.8}
                    onPress={() => setActiveSubMenu('Payments')}
                  >
                    <Text style={styles.kpiLabel}>MONTHLY COLLECTED</Text>
                    <Text style={[styles.kpiValue, { color: '#10B981' }]}>
                      {formatCurrency(monthlyCollectedTotal)}
                    </Text>
                    <Text style={styles.kpiSubGreen}>
                      ↗ View Payments Details
                    </Text>
                  </TouchableOpacity>

                  {/* 3. OUTSTANDING BALANCE */}
                  <TouchableOpacity
                    style={styles.kpiCard}
                    activeOpacity={0.8}
                    onPress={() => setActiveSubMenu('Invoices')}
                  >
                    <Text style={styles.kpiLabel}>OUTSTANDING BALANCE</Text>
                    <Text style={[styles.kpiValue, { color: '#EF4444' }]}>
                      {formatCurrency(outstandingBalanceTotal)}
                    </Text>
                    <View style={styles.overdueRowInline}>
                      <Ionicons
                        name="alert-circle-outline"
                        size={12}
                        color="#EF4444"
                      />
                      <Text style={styles.kpiSubRed}>
                        {unpaidInvoices.length} Overdue Bills ↗
                      </Text>
                    </View>
                  </TouchableOpacity>

                  {/* 4. PAYMENT PLANS */}
                  <View style={styles.kpiCard}>
                    <Text style={styles.kpiLabel}>PAYMENT PLANS</Text>
                    <Text style={[styles.kpiValue, { color: '#0F172A' }]}>
                      0
                    </Text>
                    <Text style={styles.kpiSubMuted}>
                      Active installment plans
                    </Text>
                  </View>

                  {/* 5. LATE FEE INVOICES */}
                  <View style={[styles.kpiCard, { width: '100%' }]}>
                    <Text style={styles.kpiLabel}>LATE FEE INVOICES</Text>
                    <Text style={[styles.kpiValue, { color: '#0F172A' }]}>
                      {lateFeeInvoicesCount}
                    </Text>
                    <Text style={styles.kpiSubMuted}>
                      Dispatched automatically
                    </Text>
                  </View>
                </View>

                {/* DAILY COLLECTION TRENDS CHART CARD (Exact Match to Image 1) */}
                <View style={styles.chartCard}>
                  <Text style={styles.chartCardTitle}>
                    DAILY COLLECTION TRENDS
                  </Text>

                  <View style={styles.dailyChartContainer}>
                    {/* Y-Axis Labels ($4, $3, $2, $1, $0) */}
                    <View style={styles.yAxisColumn}>
                      {['$4', '$3', '$2', '$1', '$0'].map((lbl) => (
                        <View key={lbl} style={styles.yAxisTickRow}>
                          <Text style={styles.axisLabelText}>{lbl}</Text>
                          <View style={styles.yAxisTickMark} />
                        </View>
                      ))}
                    </View>

                    {/* Plot Area with Vertical Y-axis & Horizontal X-axis */}
                    <View style={styles.plotAreaBox}>
                      {/* Vertical Axis Line */}
                      <View style={styles.verticalAxisLine} />

                      {/* Blue Collection Line along bottom ($0) or elevated if payment recorded */}
                      <View
                        style={[
                          styles.blueTrendBaseline,
                          collectedTodayTotal > 0 && {
                            bottom: 90,
                            height: 3,
                            backgroundColor: '#3B82F6',
                          },
                        ]}
                      />

                      {/* X-Axis Tick Marks */}
                      <View style={styles.xAxisTicksRow}>
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(
                          (day) => (
                            <View key={day} style={styles.xAxisTickItem}>
                              <View style={styles.xAxisTickMark} />
                              <Text style={styles.axisLabelText}>{day}</Text>
                            </View>
                          )
                        )}
                      </View>
                    </View>
                  </View>
                </View>

                {/* PAYMENT CHANNELS CARD (Exact Match to Image 1) */}
                <View style={styles.paymentChannelsCard}>
                  <Text style={styles.chartCardTitle}>PAYMENT CHANNELS</Text>

                  <View style={styles.paymentChannelsBody}>
                    {paymentsList.length === 0 ? (
                      <View style={styles.paymentChannelsEmptySpace} />
                    ) : (
                      <View style={{ gap: 10, paddingVertical: 14 }}>
                        {paymentsList.map((p) => (
                          <View
                            key={p.id}
                            style={styles.channelSummaryRowItem}
                          >
                            <Text style={styles.tdRegularText}>
                              {p.channel} ({p.tenant})
                            </Text>
                            <Text style={styles.tdGreenText}>
                              +${p.amount.toLocaleString()}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}
                    <View style={styles.paymentChannelsBottomLine} />
                  </View>
                </View>

                {/* AGING REPORT BREAKDOWN (0-30, 31-60, 60+ Days Overdue) */}
                <View style={styles.chartCard}>
                  <Text style={styles.chartCardTitle}>
                    RECEIVABLES AGING REPORT (OVERDUE BUCKETS)
                  </Text>
                  <View style={styles.agingGridRow}>
                    <View style={styles.agingBucketBox}>
                      <Text style={styles.agingBucketLabel}>0–30 DAYS</Text>
                      <Text style={[styles.agingBucketValue, { color: '#38BDF8' }]}>
                        {formatCurrency(aging0to30)}
                      </Text>
                      <Text style={styles.agingBucketSub}>Current cycle</Text>
                    </View>
                    <View style={styles.agingBucketBox}>
                      <Text style={styles.agingBucketLabel}>31–60 DAYS</Text>
                      <Text style={[styles.agingBucketValue, { color: '#F59E0B' }]}>
                        {formatCurrency(aging31to60)}
                      </Text>
                      <Text style={styles.agingBucketSub}>Grace expired</Text>
                    </View>
                    <View style={styles.agingBucketBox}>
                      <Text style={styles.agingBucketLabel}>60+ DAYS</Text>
                      <Text style={[styles.agingBucketValue, { color: '#EF4444' }]}>
                        {formatCurrency(aging60Plus)}
                      </Text>
                      <Text style={styles.agingBucketSub}>Delinquent</Text>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* ==============================================================
                SUB-MENU 2: PAYMENTS (Processed Payments, FIFO Log & WhatsApp Receipt)
                ============================================================== */}
            {activeSubMenu === 'Payments' && (
              <View style={{ gap: 14 }}>
                <View style={styles.pageHeaderRow}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.pageMainTitle}>Payments</Text>
                    <Text style={styles.pageSubtitle}>
                      View and audit recorded resident payment receipts, FIFO
                      invoice reconciliations, and WhatsApp confirmations.
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.recordPaymentBlueBtn}
                    activeOpacity={0.85}
                    onPress={() => {
                      resetRecordPaymentForm();
                      setActiveFormView('recordPayment');
                    }}
                  >
                    <Ionicons name="add" size={16} color="#FFFFFF" />
                    <Text style={styles.recordPaymentBlueBtnText}>
                      Record Payment
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.filterContainerCard}>
                  <View style={styles.searchInputBox}>
                    <Ionicons name="search-outline" size={16} color="#64748B" />
                    <TextInput
                      value={paymentSearch}
                      onChangeText={setPaymentSearch}
                      placeholder="Search payments by resident, receipt #, ref ID, or unit..."
                      placeholderTextColor="#94A3B8"
                      style={styles.searchInputText}
                    />
                  </View>

                  <View style={styles.filterPillsRow}>
                    <TouchableOpacity
                      style={[
                        styles.filterDropdownPill,
                        paymentFilterOpen && styles.selectTriggerBoxFocused,
                      ]}
                      onPress={() => setPaymentFilterOpen((prev) => !prev)}
                    >
                      <Text style={styles.filterDropdownPillText}>
                        {paymentChannelFilter}
                      </Text>
                      <Ionicons name="chevron-down" size={13} color="#94A3B8" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.unfilterBtn}
                      onPress={() => {
                        setPaymentSearch('');
                        setPaymentChannelFilter('All Channels');
                        setPaymentFilterOpen(false);
                      }}
                    >
                      <Ionicons
                        name="refresh-outline"
                        size={14}
                        color="#64748B"
                      />
                      <Text style={styles.unfilterBtnText}>Unfilter</Text>
                    </TouchableOpacity>
                  </View>

                  {paymentFilterOpen && (
                    <View style={[styles.dropdownMenuBox, { marginTop: 10 }]}>
                      {['All Channels', ...PAYMENT_CHANNEL_OPTIONS].map(
                        (ch) => {
                          const selected = paymentChannelFilter === ch;
                          return (
                            <TouchableOpacity
                              key={ch}
                              style={[
                                styles.dropdownOptionRow,
                                selected && styles.dropdownOptionRowSelected,
                              ]}
                              onPress={() => {
                                setPaymentChannelFilter(ch);
                                setPaymentFilterOpen(false);
                              }}
                            >
                              <Text
                                style={[
                                  styles.dropdownOptionText,
                                  selected && styles.dropdownOptionTextSelected,
                                ]}
                              >
                                {ch}
                              </Text>
                            </TouchableOpacity>
                          );
                        }
                      )}
                    </View>
                  )}
                </View>

                {isMobile ? (
                  <View style={styles.mobileCardsList}>
                    {filteredPayments.length === 0 ? (
                      <View style={styles.emptyTableBox}>
                        <Text style={styles.emptyTableText}>
                          No recorded payments yet. Tap &quot;+ Record Payment&quot; or
                          &quot;Tenant Pay Rent Portal&quot; to log a receipt.
                        </Text>
                      </View>
                    ) : (
                      filteredPayments.map((p) => (
                        <View key={p.id} style={styles.mobileCard}>
                          <View style={styles.mobileCardHeader}>
                            <View style={{ flex: 1, minWidth: 0 }}>
                              <Text style={styles.tdBlueText}>{p.receiptNo}</Text>
                              <Text style={styles.tdBoldWhite} numberOfLines={1}>{p.tenant}</Text>
                            </View>
                            <View style={styles.activeGreenBadge}>
                              <Text style={styles.activeGreenBadgeText}>{p.status}</Text>
                            </View>
                          </View>
                          <View style={styles.mobileCardMetaRow}>
                            <Text style={styles.tdRegularText}>{p.unitLocation} · {p.channel}</Text>
                            <Text style={styles.tdGreenText}>{formatCurrency(p.amount)}</Text>
                          </View>
                          <Text style={styles.tdRegularText} numberOfLines={2}>Ref: {p.referenceNo} · {p.fifoSummary}</Text>
                          <View style={styles.mobileCardActions}>
                            {p.status === 'Processing' && (
                              <TouchableOpacity
                                style={{ backgroundColor: '#DCFCE7', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 8, minHeight: 36, justifyContent: 'center' }}
                                onPress={() => {
                                  showConfirm(
                                    'Confirm Cash Received',
                                    `Mark ${formatCurrency(p.amount)} from ${p.tenant} as PAID?`,
                                    async () => {
                                      try {
                                        const res = await apiFetch(`/api/v1/payments/${p.id}/confirm-cash`, {
                                          method: 'PATCH',
                                        });
                                        if (!res.ok) {
                                          const err = await res.json().catch(() => ({}));
                                          showAlert('Confirm Failed', err?.error?.message || err?.message || 'Could not confirm cash payment.');
                                          return;
                                        }
                                        await refreshBillingFromApi();
                                        showAlert('Cash Confirmed', 'Payment marked PAID and tenant ledger updated.');
                                      } catch {
                                        showAlert('Network Error', 'Could not reach server to confirm cash.');
                                      }
                                    },
                                  );
                                }}
                              >
                                <Text style={{ fontSize: 11, fontWeight: '800', color: '#15803D' }}>Confirm</Text>
                              </TouchableOpacity>
                            )}
                            <TouchableOpacity style={styles.mobileCardIconBtn} onPress={() => setActiveReceiptModal(p)}>
                              <Ionicons name="receipt-outline" size={16} color="#10B981" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.mobileCardIconBtn} onPress={() => Alert.alert('Meta WhatsApp Cloud Alert', p.whatsappMsg)}>
                              <Ionicons name="logo-whatsapp" size={16} color="#22C55E" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.mobileCardIconBtn} onPress={() => setPaymentsList((prev) => prev.filter((item) => item.id !== p.id))}>
                              <Ionicons name="trash-outline" size={16} color="#EF4444" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))
                    )}
                  </View>
                ) : (
                <View style={styles.tableWrapperCard}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                    <View>
                      <View style={styles.tableHeaderRow}>
                        <Text style={[styles.thCell, { width: 95 }]}>
                          RECEIPT # ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 115 }]}>
                          REF ID ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 130 }]}>
                          TENANT ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 145 }]}>
                          UNIT LOCATION ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 95 }]}>
                          AMOUNT ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 130 }]}>
                          CHANNEL ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 220 }]}>
                          FIFO RECONCILIATION ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 95 }]}>
                          STATUS ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 110 }]}>
                          ACTIONS
                        </Text>
                      </View>

                      {filteredPayments.length === 0 ? (
                        <View style={styles.emptyTableBox}>
                          <Text style={styles.emptyTableText}>
                            No recorded payments yet. Tap &quot;+ Record Payment&quot; or
                            &quot;Tenant Pay Rent Portal&quot; to log a receipt.
                          </Text>
                        </View>
                      ) : (
                        filteredPayments.map((p) => (
                          <View key={p.id} style={styles.tableDataRow}>
                            <View style={[styles.tdCell, { width: 95 }]}>
                              <Text style={styles.tdBlueText}>
                                {p.receiptNo}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 115 }]}>
                              <Text style={styles.tdRegularText}>
                                {p.referenceNo}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 130 }]}>
                              <Text style={styles.tdBoldWhite}>{p.tenant}</Text>
                            </View>
                            <View style={[styles.tdCell, { width: 145 }]}>
                              <Text style={styles.tdRegularText}>
                                {p.unitLocation}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 95 }]}>
                              <Text style={styles.tdGreenText}>
                                {formatCurrency(p.amount)}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 130 }]}>
                              <Text style={styles.tdRegularText}>
                                {p.channel}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 220, paddingRight: 10 }]}>
                              <Text style={styles.tdRegularText} numberOfLines={2}>
                                {p.fifoSummary}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 95 }]}>
                              <View style={styles.activeGreenBadge}>
                                <Text style={styles.activeGreenBadgeText}>
                                  {p.status}
                                </Text>
                              </View>
                            </View>
                            <View
                              style={[
                                styles.tdCell,
                                {
                                  width: 150,
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  gap: 10,
                                },
                              ]}
                            >
                              {p.status === 'Processing' && (
                                <TouchableOpacity
                                  style={{
                                    backgroundColor: '#DCFCE7',
                                    borderRadius: 6,
                                    paddingHorizontal: 8,
                                    paddingVertical: 4,
                                  }}
                                  onPress={() => {
                                    showConfirm(
                                      'Confirm Cash Received',
                                      `Mark ${formatCurrency(p.amount)} from ${p.tenant} as PAID?`,
                                      async () => {
                                        try {
                                          const res = await apiFetch(`/api/v1/payments/${p.id}/confirm-cash`, {
                                            method: 'PATCH',
                                          });
                                          if (!res.ok) {
                                            const err = await res.json().catch(() => ({}));
                                            showAlert('Confirm Failed', err?.error?.message || err?.message || 'Could not confirm cash payment.');
                                            return;
                                          }
                                          await refreshBillingFromApi();
                                          showAlert('Cash Confirmed', 'Payment marked PAID and tenant ledger updated.');
                                        } catch {
                                          showAlert('Network Error', 'Could not reach server to confirm cash.');
                                        }
                                      },
                                    );
                                  }}
                                >
                                  <Text style={{ fontSize: 10.5, fontWeight: '800', color: '#15803D' }}>
                                    Confirm
                                  </Text>
                                </TouchableOpacity>
                              )}
                              <TouchableOpacity
                                onPress={() => setActiveReceiptModal(p)}
                              >
                                <Ionicons
                                  name="receipt-outline"
                                  size={16}
                                  color="#10B981"
                                />
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() =>
                                  Alert.alert(
                                    'Meta WhatsApp Cloud Alert',
                                    p.whatsappMsg
                                  )
                                }
                              >
                                <Ionicons
                                  name="logo-whatsapp"
                                  size={16}
                                  color="#22C55E"
                                />
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() =>
                                  setPaymentsList((prev) =>
                                    prev.filter((item) => item.id !== p.id)
                                  )
                                }
                              >
                                <Ionicons
                                  name="trash-outline"
                                  size={16}
                                  color="#EF4444"
                                />
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))
                      )}
                    </View>
                  </ScrollView>
                </View>
                )}
              </View>
            )}

            {/* ==============================================================
                SUB-MENU 3: INVOICES (Sent, Partially Paid, Paid, Overdue)
                ============================================================== */}
            {activeSubMenu === 'Invoices' && (
              <View style={{ gap: 14 }}>
                <View style={styles.pageHeaderRow}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.pageMainTitle}>Invoices</Text>
                    <Text style={styles.pageSubtitle}>
                      Manage itemized resident billing statements, auto-billing
                      cycles, and FIFO balances.
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.recordPaymentBlueBtn}
                    activeOpacity={0.85}
                    onPress={() => {
                      resetCreateInvoiceForm();
                      setActiveFormView('createInvoice');
                    }}
                  >
                    <Ionicons name="add" size={16} color="#FFFFFF" />
                    <Text style={styles.recordPaymentBlueBtnText}>
                      Create Invoice
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.filterContainerCard}>
                  <View style={styles.searchInputBox}>
                    <Ionicons name="search-outline" size={16} color="#64748B" />
                    <TextInput
                      value={invoiceSearch}
                      onChangeText={setInvoiceSearch}
                      placeholder="Search invoices by tenant or invoice #..."
                      placeholderTextColor="#94A3B8"
                      style={styles.searchInputText}
                    />
                  </View>

                  <View style={styles.filterPillsRow}>
                    <TouchableOpacity
                      style={[
                        styles.filterDropdownPill,
                        invoiceFilterOpen && styles.selectTriggerBoxFocused,
                      ]}
                      onPress={() => setInvoiceFilterOpen((prev) => !prev)}
                    >
                      <Text style={styles.filterDropdownPillText}>
                        {invoiceStatusFilter}
                      </Text>
                      <Ionicons name="chevron-down" size={13} color="#94A3B8" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.unfilterBtn}
                      onPress={() => {
                        setInvoiceSearch('');
                        setInvoiceStatusFilter('All Statuses');
                        setInvoiceFilterOpen(false);
                      }}
                    >
                      <Ionicons
                        name="refresh-outline"
                        size={14}
                        color="#64748B"
                      />
                      <Text style={styles.unfilterBtnText}>Unfilter</Text>
                    </TouchableOpacity>
                  </View>

                  {invoiceFilterOpen && (
                    <View style={[styles.dropdownMenuBox, { marginTop: 10 }]}>
                      {[
                        'All Statuses',
                        'Sent',
                        'Partially Paid',
                        'Paid',
                        'Overdue',
                      ].map((st) => {
                        const selected = invoiceStatusFilter === st;
                        return (
                          <TouchableOpacity
                            key={st}
                            style={[
                              styles.dropdownOptionRow,
                              selected && styles.dropdownOptionRowSelected,
                            ]}
                            onPress={() => {
                              setInvoiceStatusFilter(st);
                              setInvoiceFilterOpen(false);
                            }}
                          >
                            <Text
                              style={[
                                styles.dropdownOptionText,
                                selected && styles.dropdownOptionTextSelected,
                              ]}
                            >
                              {st}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>

                {isMobile ? (
                  <View style={styles.mobileCardsList}>
                    {filteredInvoices.length === 0 ? (
                      <View style={styles.emptyTableBox}>
                        <Text style={styles.emptyTableText}>
                          No invoices created yet. Tap &quot;+ Create Invoice&quot; or
                          &quot;Auto-Billing Cron&quot; to issue statements.
                        </Text>
                      </View>
                    ) : (
                      filteredInvoices.map((inv) => (
                        <View key={inv.id} style={styles.mobileCard}>
                          <View style={styles.mobileCardHeader}>
                            <View style={{ flex: 1, minWidth: 0 }}>
                              <Text style={styles.tdBlueText}>{inv.invoiceNo}</Text>
                              <Text style={styles.tdBoldWhite} numberOfLines={1}>{inv.tenant}</Text>
                            </View>
                            <View
                              style={
                                inv.status === 'Paid'
                                  ? styles.activeGreenBadge
                                  : inv.status === 'Overdue'
                                  ? styles.overdueRedBadge
                                  : inv.status === 'Partially Paid'
                                  ? styles.partialBlueBadge
                                  : styles.unpaidAmberBadge
                              }
                            >
                              <Text
                                style={
                                  inv.status === 'Paid'
                                    ? styles.activeGreenBadgeText
                                    : inv.status === 'Overdue'
                                    ? styles.overdueRedBadgeText
                                    : inv.status === 'Partially Paid'
                                    ? styles.partialBlueBadgeText
                                    : styles.unpaidAmberBadgeText
                                }
                              >
                                {inv.status}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.tdRegularText} numberOfLines={2}>Due: {inv.dueDate} · {inv.lineItemsSummary}</Text>
                          <View style={styles.mobileCardMetaRow}>
                            <Text style={styles.tdRegularText}>Total: {formatCurrency(inv.totalAmount)} · Paid: {formatCurrency(inv.paidAmount)}</Text>
                            <Text style={[styles.tdBoldWhite, inv.balanceAmount > 0 && { color: '#F87171' }]}>Bal: {formatCurrency(inv.balanceAmount)}</Text>
                          </View>
                          <View style={styles.mobileCardActions}>
                            {inv.balanceAmount > 0 ? (
                              <TouchableOpacity
                                style={styles.mobileCardIconBtn}
                                onPress={() => {
                                  setPayTenant(inv.tenant);
                                  setPayUnitLocation(inv.unitLocation);
                                  setPayAmount(String(inv.balanceAmount));
                                  setAllocRent(String(inv.balanceAmount));
                                  setActiveFormView('recordPayment');
                                }}
                              >
                                <Ionicons name="cash-outline" size={17} color="#10B981" />
                              </TouchableOpacity>
                            ) : null}
                            <TouchableOpacity
                              style={styles.mobileCardIconBtn}
                              onPress={() => {
                                setEditingInvoice(inv);
                                setEditInvAmount(String(inv.totalAmount));
                                setEditInvDueDate(String(inv.dueDate || '').slice(0, 10));
                              }}
                            >
                              <Ionicons name="create-outline" size={16} color="#60A5FA" />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.mobileCardIconBtn}
                              onPress={() => {
                                showConfirm(
                                  'Delete Invoice',
                                  `Delete invoice ${inv.invoiceNo}? Invoices with paid payments cannot be deleted.`,
                                  async () => {
                                    try {
                                      const delRes = await apiFetch(`/api/v1/invoices/${inv.id}`, {
                                        method: 'DELETE',
                                      });
                                      if (!delRes.ok) {
                                        const err = await delRes.json().catch(() => ({}));
                                        const msg = Array.isArray(err?.message) ? err.message[0] : err?.message;
                                        showAlert('Delete Failed', msg || 'Could not delete invoice.');
                                        return;
                                      }
                                      await refreshBillingFromApi().catch(() => {});
                                      showAlert('Invoice Deleted', `${inv.invoiceNo} was deleted.`);
                                    } catch {
                                      showAlert('Network Error', 'Could not reach server to delete invoice.');
                                    }
                                  },
                                  'Delete',
                                  'Cancel',
                                );
                              }}
                            >
                              <Ionicons name="trash-outline" size={16} color="#EF4444" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))
                    )}
                  </View>
                ) : (
                <View style={styles.tableWrapperCard}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                    <View>
                      <View style={styles.tableHeaderRow}>
                        <Text style={[styles.thCell, { width: 105 }]}>
                          INVOICE # ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 135 }]}>
                          TENANT ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 100 }]}>
                          DUE DATE ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 185 }]}>
                          LINE ITEMS ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 95 }]}>
                          TOTAL ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 95 }]}>
                          PAID ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 95 }]}>
                          BALANCE ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 115 }]}>
                          STATUS ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 100 }]}>
                          ACTIONS
                        </Text>
                      </View>

                      {filteredInvoices.length === 0 ? (
                        <View style={styles.emptyTableBox}>
                          <Text style={styles.emptyTableText}>
                            No invoices created yet. Tap &quot;+ Create Invoice&quot; or
                            &quot;Auto-Billing Cron&quot; to issue statements.
                          </Text>
                        </View>
                      ) : (
                        filteredInvoices.map((inv) => (
                          <View key={inv.id} style={styles.tableDataRow}>
                            <View style={[styles.tdCell, { width: 105 }]}>
                              <Text style={styles.tdBlueText}>
                                {inv.invoiceNo}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 135 }]}>
                              <Text style={styles.tdBoldWhite}>
                                {inv.tenant}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 100 }]}>
                              <Text style={styles.tdRegularText}>
                                {inv.dueDate}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 185, paddingRight: 10 }]}>
                              <Text style={styles.tdRegularText} numberOfLines={2}>
                                {inv.lineItemsSummary}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 95 }]}>
                              <Text style={styles.tdBoldWhite}>
                                {formatCurrency(inv.totalAmount)}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 95 }]}>
                              <Text style={styles.tdGreenText}>
                                {formatCurrency(inv.paidAmount)}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 95 }]}>
                              <Text
                                style={[
                                  styles.tdBoldWhite,
                                  inv.balanceAmount > 0 && { color: '#F87171' },
                                ]}
                              >
                                {formatCurrency(inv.balanceAmount)}
                              </Text>
                            </View>
                            <View style={[styles.tdCell, { width: 115 }]}>
                              <View
                                style={
                                  inv.status === 'Paid'
                                    ? styles.activeGreenBadge
                                    : inv.status === 'Overdue'
                                    ? styles.overdueRedBadge
                                    : inv.status === 'Partially Paid'
                                    ? styles.partialBlueBadge
                                    : styles.unpaidAmberBadge
                                }
                              >
                                <Text
                                  style={
                                    inv.status === 'Paid'
                                      ? styles.activeGreenBadgeText
                                      : inv.status === 'Overdue'
                                      ? styles.overdueRedBadgeText
                                      : inv.status === 'Partially Paid'
                                      ? styles.partialBlueBadgeText
                                      : styles.unpaidAmberBadgeText
                                  }
                                >
                                  {inv.status}
                                </Text>
                              </View>
                            </View>
                            <View
                              style={[
                                styles.tdCell,
                                {
                                  width: 115,
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  gap: 12,
                                },
                              ]}
                            >
                              {inv.balanceAmount > 0 ? (
                                <TouchableOpacity
                                  onPress={() => {
                                    setPayTenant(inv.tenant);
                                    setPayUnitLocation(inv.unitLocation);
                                    setPayAmount(String(inv.balanceAmount));
                                    setAllocRent(String(inv.balanceAmount));
                                    setActiveFormView('recordPayment');
                                  }}
                                >
                                  <Ionicons
                                    name="cash-outline"
                                    size={17}
                                    color="#10B981"
                                  />
                                </TouchableOpacity>
                              ) : null}
                              <TouchableOpacity
                                onPress={() => {
                                  setEditingInvoice(inv);
                                  setEditInvAmount(String(inv.totalAmount));
                                  setEditInvDueDate(String(inv.dueDate || '').slice(0, 10));
                                }}
                              >
                                <Ionicons
                                  name="create-outline"
                                  size={16}
                                  color="#60A5FA"
                                />
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => {
                                  showConfirm(
                                    'Delete Invoice',
                                    `Delete invoice ${inv.invoiceNo}? Invoices with paid payments cannot be deleted.`,
                                    async () => {
                                      try {
                                        const delRes = await apiFetch(`/api/v1/invoices/${inv.id}`, {
                                          method: 'DELETE',
                                        });
                                        if (!delRes.ok) {
                                          const err = await delRes.json().catch(() => ({}));
                                          const msg = Array.isArray(err?.message) ? err.message[0] : err?.message;
                                          showAlert('Delete Failed', msg || 'Could not delete invoice.');
                                          return;
                                        }
                                        await refreshBillingFromApi().catch(() => {});
                                        showAlert('Invoice Deleted', `${inv.invoiceNo} was deleted.`);
                                      } catch {
                                        showAlert('Network Error', 'Could not reach server to delete invoice.');
                                      }
                                    },
                                    'Delete',
                                    'Cancel',
                                  );
                                }}
                              >
                                <Ionicons
                                  name="trash-outline"
                                  size={16}
                                  color="#EF4444"
                                />
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))
                      )}
                    </View>
                  </ScrollView>
                </View>
                )}
              </View>
            )}

            {/* ==============================================================
                SUB-MENU 4: RENT LEDGER (Double-Entry Debit / Credit / Running Balance)
                ============================================================== */}
            {activeSubMenu === 'Rent Ledger' && (
              <View style={{ gap: 14 }}>
                <View style={styles.pageHeaderRow}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.pageMainTitle}>Rent Ledger</Text>
                    <Text style={styles.pageSubtitle}>
                      Double-entry accounting audit trail: Invoices = Debit (+),
                      Payments = Credit (-), and live Running Balance.
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.recordPaymentBlueBtn}
                    activeOpacity={0.85}
                    onPress={() => {
                      resetRecordPaymentForm();
                      setActiveFormView('recordPayment');
                    }}
                  >
                    <Ionicons name="add" size={16} color="#FFFFFF" />
                    <Text style={styles.recordPaymentBlueBtnText}>
                      Record Payment
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.filterContainerCard}>
                  <View style={styles.searchInputBox}>
                    <Ionicons name="search-outline" size={16} color="#64748B" />
                    <TextInput
                      value={ledgerSearch}
                      onChangeText={setLedgerSearch}
                      placeholder="Search rent ledger by resident, unit, or description..."
                      placeholderTextColor="#94A3B8"
                      style={styles.searchInputText}
                    />
                  </View>
                </View>

                {isMobile ? (
                  <View style={styles.mobileCardsList}>
                    {filteredLedger.map((row) => (
                      <View key={row.id} style={styles.mobileCard}>
                        <View style={styles.mobileCardHeader}>
                          <View style={{ flex: 1, minWidth: 0 }}>
                            <Text style={styles.tdBoldWhite} numberOfLines={1}>{row.resident}</Text>
                            <Text style={styles.tdRegularText}>{row.date} · {row.unit}</Text>
                          </View>
                          <View
                            style={
                              row.entryType === 'CREDIT (Payment)'
                                ? styles.activeGreenBadge
                                : styles.unpaidAmberBadge
                            }
                          >
                            <Text
                              style={
                                row.entryType === 'CREDIT (Payment)'
                                  ? styles.activeGreenBadgeText
                                  : styles.unpaidAmberBadgeText
                              }
                            >
                              {row.entryType}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.tdRegularText} numberOfLines={2}>{row.description}</Text>
                        <View style={styles.mobileCardMetaRow}>
                          <Text style={styles.tdRegularText}>Dr: {formatCurrency(row.charge)} · Cr: {formatCurrency(row.payment)}</Text>
                          <Text style={styles.tdBoldWhite}>Bal: {formatCurrency(row.balance)}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                <View style={styles.tableWrapperCard}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                    <View>
                      <View style={styles.tableHeaderRow}>
                        <Text style={[styles.thCell, { width: 100 }]}>
                          DATE ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 130 }]}>
                          RESIDENT ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 140 }]}>
                          UNIT ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 130 }]}>
                          ENTRY TYPE ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 210 }]}>
                          DESCRIPTION ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 105 }]}>
                          DEBIT (CHARGE) ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 110 }]}>
                          CREDIT (PAYMENT) ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 120 }]}>
                          RUNNING BALANCE ↕
                        </Text>
                      </View>

                      {filteredLedger.map((row) => (
                        <View key={row.id} style={styles.tableDataRow}>
                          <View style={[styles.tdCell, { width: 100 }]}>
                            <Text style={styles.tdRegularText}>{row.date}</Text>
                          </View>
                          <View style={[styles.tdCell, { width: 130 }]}>
                            <Text style={styles.tdBoldWhite}>
                              {row.resident}
                            </Text>
                          </View>
                          <View style={[styles.tdCell, { width: 140 }]}>
                            <Text style={styles.tdRegularText}>{row.unit}</Text>
                          </View>
                          <View style={[styles.tdCell, { width: 130 }]}>
                            <View
                              style={
                                row.entryType === 'CREDIT (Payment)'
                                  ? styles.activeGreenBadge
                                  : styles.unpaidAmberBadge
                              }
                            >
                              <Text
                                style={
                                  row.entryType === 'CREDIT (Payment)'
                                    ? styles.activeGreenBadgeText
                                    : styles.unpaidAmberBadgeText
                                }
                              >
                                {row.entryType}
                              </Text>
                            </View>
                          </View>
                          <View style={[styles.tdCell, { width: 210, paddingRight: 10 }]}>
                            <Text style={styles.tdRegularText}>
                              {row.description}
                            </Text>
                          </View>
                          <View style={[styles.tdCell, { width: 105 }]}>
                            <Text style={styles.tdBoldWhite}>
                              {formatCurrency(row.charge)}
                            </Text>
                          </View>
                          <View style={[styles.tdCell, { width: 110 }]}>
                            <Text style={styles.tdGreenText}>
                              {formatCurrency(row.payment)}
                            </Text>
                          </View>
                          <View style={[styles.tdCell, { width: 120 }]}>
                            <Text style={styles.tdBoldWhite}>
                              {formatCurrency(row.balance)}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  </ScrollView>
                </View>
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* ====================================================================
          MODAL 1: TENANT ONLINE PAY RENT PORTAL (Step 2 of Architecture)
          ==================================================================== */}
      <Modal
        visible={tenantPortalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setTenantPortalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalTitle}>
                  Resident Portal — Pay Rent Online
                </Text>
                <Text style={styles.modalSubtitle}>
                  FIFO Auto-Reconciliation • Instant Receipt & WhatsApp Dispatch
                </Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setTenantPortalOpen(false)}
              >
                <Ionicons name="close" size={18} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 14, paddingBottom: 16 }}
            >
              {/* Select Resident Account */}
              <View>
                <Text style={styles.fieldLabel}>RESIDENT ACCOUNT</Text>
                <View style={styles.segmentedTabsRow}>
                  {residentOptions.filter(
                    (r) => r.label !== 'Select Resident...'
                  ).map((r) => {
                    const active = portalResident === r.label;
                    return (
                      <TouchableOpacity
                        key={r.label}
                        style={[
                          styles.segmentedTabBtn,
                          active && styles.segmentedTabBtnActive,
                        ]}
                        onPress={() => {
                          setPortalResident(r.label);
                          const bal = getTenantPendingBalance(r.label);
                          setPortalCustomAmount(
                            String(bal > 0 ? bal : r.monthlyRent)
                          );
                        }}
                      >
                        <Text
                          style={[
                            styles.segmentedTabText,
                            active && styles.segmentedTabTextActive,
                          ]}
                        >
                          {r.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Outstanding Balance Display */}
              <View style={styles.outstandingBannerBox}>
                <View>
                  <Text style={styles.outstandingBannerLabel}>
                    OUTSTANDING BALANCE (CURRENT + LATE FEES)
                  </Text>
                  <Text style={styles.outstandingBannerAmount}>
                    {formatCurrency(portalResidentPending)}
                  </Text>
                </View>
                <View style={styles.fifoBadgePill}>
                  <Text style={styles.fifoBadgePillText}>FIFO ACTIVE</Text>
                </View>
              </View>

              {/* Payment Option: Pay Full vs Pay Partial */}
              <View>
                <Text style={styles.fieldLabel}>PAYMENT OPTION</Text>
                <View style={styles.segmentedTabsRow}>
                  <TouchableOpacity
                    style={[
                      styles.segmentedTabBtn,
                      portalPayMode === 'full' && styles.segmentedTabBtnActive,
                    ]}
                    onPress={() => setPortalPayMode('full')}
                  >
                    <Text
                      style={[
                        styles.segmentedTabText,
                        portalPayMode === 'full' &&
                          styles.segmentedTabTextActive,
                      ]}
                    >
                      Pay Full Amount
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.segmentedTabBtn,
                      portalPayMode === 'partial' &&
                        styles.segmentedTabBtnActive,
                    ]}
                    onPress={() => setPortalPayMode('partial')}
                  >
                    <Text
                      style={[
                        styles.segmentedTabText,
                        portalPayMode === 'partial' &&
                          styles.segmentedTabTextActive,
                      ]}
                    >
                      Pay Partial Amount
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {portalPayMode === 'partial' && (
                <View>
                  <Text style={styles.fieldLabel}>
                    ENTER PARTIAL AMOUNT ($) — (e.g. $1,500 FIFO Demo)
                  </Text>
                  <View style={styles.dollarInputBox}>
                    <Text style={styles.dollarPrefix}>$</Text>
                    <TextInput
                      value={portalCustomAmount}
                      onChangeText={setPortalCustomAmount}
                      placeholder="1500"
                      placeholderTextColor="#94A3B8"
                      keyboardType="numeric"
                      style={styles.dollarTextInput}
                    />
                  </View>
                </View>
              )}

              {/* Payment Gateway & Method: ACH vs Card */}
              <View>
                <Text style={styles.fieldLabel}>PAYMENT GATEWAY & METHOD</Text>
                <View style={styles.segmentedTabsRow}>
                  <TouchableOpacity
                    style={[
                      styles.segmentedTabBtn,
                      portalGatewayMethod === 'ACH' &&
                        styles.segmentedTabBtnActive,
                    ]}
                    onPress={() => setPortalGatewayMethod('ACH')}
                  >
                    <Text
                      style={[
                        styles.segmentedTabText,
                        portalGatewayMethod === 'ACH' &&
                          styles.segmentedTabTextActive,
                      ]}
                    >
                      ACH / Bank Transfer
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.segmentedTabBtn,
                      portalGatewayMethod === 'Card' &&
                        styles.segmentedTabBtnActive,
                    ]}
                    onPress={() => setPortalGatewayMethod('Card')}
                  >
                    <Text
                      style={[
                        styles.segmentedTabText,
                        portalGatewayMethod === 'Card' &&
                          styles.segmentedTabTextActive,
                      ]}
                    >
                      Credit / Debit Card
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {portalGatewayMethod === 'ACH' ? (
                <View style={styles.gatewaySubCard}>
                  <View style={styles.twoColRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>BANK NAME</Text>
                      <TextInput
                        value={achBankName}
                        onChangeText={setAchBankName}
                        style={styles.formInput}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>ACCOUNT TYPE</Text>
                      <View style={styles.segmentedTabsRow}>
                        {(['Checking', 'Savings'] as const).map((t) => (
                          <TouchableOpacity
                            key={t}
                            style={[
                              styles.segmentedTabBtn,
                              achAccountType === t &&
                                styles.segmentedTabBtnActive,
                            ]}
                            onPress={() => setAchAccountType(t)}
                          >
                            <Text
                              style={[
                                styles.segmentedTabText,
                                achAccountType === t &&
                                  styles.segmentedTabTextActive,
                              ]}
                            >
                              {t}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  </View>

                  <View style={[styles.twoColRow, { marginTop: 10 }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>ACCOUNT NUMBER</Text>
                      <TextInput
                        value={achAccountNo}
                        onChangeText={setAchAccountNo}
                        style={styles.formInput}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>ROUTING NUMBER</Text>
                      <TextInput
                        value={achRoutingNo}
                        onChangeText={setAchRoutingNo}
                        style={styles.formInput}
                      />
                    </View>
                  </View>
                </View>
              ) : (
                <View style={styles.gatewaySubCard}>
                  <Text style={styles.fieldLabel}>GATEWAY PROVIDER</Text>
                  <View style={[styles.segmentedTabsRow, { marginBottom: 10 }]}>
                    {(['Stripe', 'Authorize.Net', 'Razorpay'] as const).map(
                      (gw) => (
                        <TouchableOpacity
                          key={gw}
                          style={[
                            styles.segmentedTabBtn,
                            cardProvider === gw && styles.segmentedTabBtnActive,
                          ]}
                          onPress={() => setCardProvider(gw)}
                        >
                          <Text
                            style={[
                              styles.segmentedTabText,
                              cardProvider === gw &&
                                styles.segmentedTabTextActive,
                            ]}
                          >
                            {gw}
                          </Text>
                        </TouchableOpacity>
                      )
                    )}
                  </View>

                  <View style={styles.twoColRow}>
                    <View style={{ flex: 1.5 }}>
                      <Text style={styles.fieldLabel}>CARD NUMBER</Text>
                      <TextInput
                        value={cardNumber}
                        onChangeText={setCardNumber}
                        style={styles.formInput}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>EXPIRY</Text>
                      <TextInput
                        value={cardExpiry}
                        onChangeText={setCardExpiry}
                        style={styles.formInput}
                      />
                    </View>
                  </View>
                </View>
              )}

              <TouchableOpacity
                style={[styles.primaryBlueSubmitBtn, { alignItems: 'center', marginTop: 6 }]}
                onPress={handleTenantOnlinePaySubmit}
              >
                <Text style={styles.primaryBlueSubmitText}>
                  Submit Online Payment & Run FIFO Reconciliation
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 2: DIGITAL PAYMENT RECEIPT & META WHATSAPP CONFIRMATION
          ==================================================================== */}
      <Modal
        visible={!!activeReceiptModal}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveReceiptModal(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            {activeReceiptModal && (
              <View style={{ gap: 12 }}>
                <View style={styles.modalHeaderRow}>
                  <View>
                    <Text style={styles.modalTitle}>
                      Payment Confirmation & FIFO Receipt
                    </Text>
                    <Text style={styles.modalSubtitle}>
                      Receipt #{activeReceiptModal.receiptNo} • Ref:{' '}
                      {activeReceiptModal.referenceNo}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={() => setActiveReceiptModal(null)}
                  >
                    <Ionicons name="close" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                </View>

                <View style={styles.receiptBox}>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Tenant</Text>
                    <Text style={styles.receiptVal}>
                      {activeReceiptModal.tenant}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Unit</Text>
                    <Text style={styles.receiptVal}>
                      {activeReceiptModal.unitLocation}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Amount Paid</Text>
                    <Text style={[styles.receiptVal, { color: '#10B981' }]}>
                      {formatCurrency(activeReceiptModal.amount)}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Payment Date</Text>
                    <Text style={styles.receiptVal}>
                      {activeReceiptModal.paymentDate || 'Not available'}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Reference ID</Text>
                    <Text style={styles.receiptVal}>
                      {activeReceiptModal.referenceNo || 'Not available'}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>Payment Channel</Text>
                    <Text style={styles.receiptVal}>
                      {activeReceiptModal.channel || 'Not available'}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptLabel}>FIFO Settlement</Text>
                    <Text style={[styles.receiptVal, { color: '#60A5FA', flex: 1, textAlign: 'right' }]}>
                      {activeReceiptModal.fifoSummary}
                    </Text>
                  </View>
                  {typeof activeReceiptModal.appliedToBalance === 'number' ? (
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptLabel}>Applied to Balance</Text>
                      <Text style={styles.receiptVal}>
                        {formatCurrency(activeReceiptModal.appliedToBalance)}
                      </Text>
                    </View>
                  ) : null}
                  {typeof activeReceiptModal.creditBalance === 'number' && activeReceiptModal.creditBalance > 0 ? (
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptLabel}>Credit Balance</Text>
                      <Text style={[styles.receiptVal, { color: '#38BDF8' }]}>
                        {formatCurrency(activeReceiptModal.creditBalance)}
                      </Text>
                    </View>
                  ) : null}
                  {typeof activeReceiptModal.convenienceFee === 'number' && activeReceiptModal.convenienceFee > 0 ? (
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptLabel}>Convenience Fee</Text>
                      <Text style={styles.receiptVal}>
                        {formatCurrency(activeReceiptModal.convenienceFee)}
                      </Text>
                    </View>
                  ) : null}
                  {typeof activeReceiptModal.totalCharged === 'number' ? (
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptLabel}>Total Charged</Text>
                      <Text style={styles.receiptVal}>
                        {formatCurrency(activeReceiptModal.totalCharged)}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Meta WhatsApp Cloud Dispatch Box */}
                <View style={styles.whatsappDispatchBox}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <Ionicons name="logo-whatsapp" size={18} color="#22C55E" />
                    <Text style={styles.whatsappTitle}>
                      Meta WhatsApp Cloud Alert Dispatched
                    </Text>
                  </View>
                  <Text style={styles.whatsappBodyText}>
                    {activeReceiptModal.whatsappMsg}
                  </Text>
                </View>

                <View style={styles.formFooterActionsRow}>
                  <TouchableOpacity
                    style={styles.secondaryActionDarkBtn}
                    onPress={() =>
                      Alert.alert(
                        'Digital Receipt Downloaded',
                        `PDF Receipt ${activeReceiptModal.receiptNo}.pdf saved to device.`
                      )
                    }
                  >
                    <Ionicons name="download-outline" size={15} color="#142544" />
                    <Text style={styles.secondaryActionDarkBtnText}>
                      Download PDF Receipt
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.primaryBlueSubmitBtn}
                    onPress={() => setActiveReceiptModal(null)}
                  >
                    <Text style={styles.primaryBlueSubmitText}>Done</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
      {/* Edit Invoice Modal */}
      <Modal
        visible={!!editingInvoice}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingInvoice(null)}
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalTitle}>Edit Invoice</Text>
                <Text style={styles.modalSubtitle}>
                  {editingInvoice?.invoiceNo} • {editingInvoice?.tenant}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setEditingInvoice(null)}
              >
                <Ionicons name="close" size={18} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 10 }}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>INVOICE AMOUNT *</Text>
                <TextInput
                  value={editInvAmount}
                  onChangeText={setEditInvAmount}
                  keyboardType="numeric"
                  style={styles.formInput}
                />
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>DUE DATE (YYYY-MM-DD) *</Text>
                <TextInput
                  value={editInvDueDate}
                  onChangeText={setEditInvDueDate}
                  placeholder="2026-12-01"
                  placeholderTextColor="#94A3B8"
                  style={styles.formInput}
                />
              </View>

              <TouchableOpacity
                style={[styles.primaryBlueSubmitBtn, savingInvoiceEdit && { opacity: 0.65 }]}
                disabled={savingInvoiceEdit}
                onPress={async () => {
                  if (!editingInvoice) return;
                  const parsedAmount = Number(editInvAmount);
                  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
                    showAlert('Invalid Amount', 'Invoice amount must be greater than zero.');
                    return;
                  }
                  if (!/^\d{4}-\d{2}-\d{2}$/.test(editInvDueDate.trim())) {
                    showAlert('Invalid Date', 'Please enter due date in YYYY-MM-DD format.');
                    return;
                  }
                  setSavingInvoiceEdit(true);
                  try {
                    const res = await apiFetch(`/api/v1/invoices/${editingInvoice.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({
                        amount: parsedAmount,
                        dueDate: editInvDueDate.trim(),
                      }),
                    });
                    if (!res.ok) {
                      const err = await res.json().catch(() => ({}));
                      const msg = Array.isArray(err?.message) ? err.message[0] : err?.message;
                      showAlert('Update Failed', msg || 'Could not update invoice.');
                      return;
                    }
                    await refreshBillingFromApi().catch(() => {});
                    setEditingInvoice(null);
                    showAlert('Invoice Updated', 'Invoice details updated on server.');
                  } catch {
                    showAlert('Network Error', 'Could not reach server to update invoice.');
                  } finally {
                    setSavingInvoiceEdit(false);
                  }
                }}
              >
                <Text style={styles.primaryBlueSubmitText}>
                  {savingInvoiceEdit ? 'Saving...' : 'Save Invoice Changes'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        </KeyboardAvoidingView>
      </Modal>

      <RazorpayGatewaySetupModal
        visible={showGatewayModal}
        onClose={() => setShowGatewayModal(false)}
        role="property_manager"
      />
    </SafeAreaView>
  );
}

function RentAndPaymentsScreenContent() {
  useCurrency();
  const [role] = useAppRole();
  const params = useLocalSearchParams<{ subMenu?: string }>();

  if (role === 'tenant') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#EFF6FF' }} edges={['top']}>
        <StatusBar style="dark" />
        <TenantPortalContent initialMenu="payments" />
      </SafeAreaView>
    );
  }

  if (role === 'owner') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#EFF6FF' }} edges={['top']}>
        <OwnerPortalContent initialMenu="financials" />
      </SafeAreaView>
    );
  }

  if (role === 'staff') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#EFF6FF' }} edges={['top']}>
        <StaffPortalContent initialMenu="completed" />
      </SafeAreaView>
    );
  }

  return <PropertyManagerRentView params={params} />;
}

export default function RentAndPaymentsScreen() {
  return (
    <AuthRouteGate allowedRoles={ROUTE_ALLOWED_ROLES['/rent']}>
      <RentAndPaymentsScreenContent />
    </AuthRouteGate>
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
  headerBrand: {
    color: '#142544',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  topHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#EF4444',
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 28,
    paddingHorizontal: 7,
    borderRadius: 7,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  langText: {
    color: '#142544',
    fontSize: 10,
    fontWeight: '700',
  },
  userProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  userAvatarCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderWidth: 1,
    borderColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userNameText: {
    color: '#142544',
    fontSize: 10,
    fontWeight: '800',
  },
  userRoleText: {
    color: '#64748B',
    fontSize: 8,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 46,
  },
  /* Submenu Selector Card */
  subMenuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 10,
    marginBottom: 16,
  },
  rentMainMenuBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#3B82F6',
    borderRadius: 11,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rentMainMenuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  rentMainMenuTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  subMenuTreeContainer: {
    marginTop: 8,
    marginLeft: 18,
    paddingLeft: 14,
    borderLeftWidth: 1,
    borderLeftColor: '#DCE6F5',
    gap: 4,
  },
  subMenuTreeItem: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 9,
  },
  subMenuTreeItemActive: {
    backgroundColor: '#EFF6FF',
  },
  subMenuTreeText: {
    color: '#334155',
    fontSize: 13.5,
    fontWeight: '700',
  },
  subMenuTreeTextActive: {
    color: '#1765F5',
    fontWeight: '900',
  },
  /* Top Action Bar Card (Image 1) */
  topActionBarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 12,
  },
  topActionBarScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  recordPaymentBlueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#3B82F6',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 9,
  },
  recordPaymentBlueBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
  },
  secondaryActionDarkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 9,
  },
  secondaryActionDarkBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  /* 5 KPI Cards (Image 1) */
  kpiGridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiCard: {
    width: '48.4%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
  },
  kpiLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  kpiValue: {
    color: '#0F172A',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 8,
    marginBottom: 8,
  },
  kpiSubMuted: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },
  kpiSubGreen: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '700',
  },
  overdueRowInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  kpiSubRed: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '700',
  },
  /* Daily Collection Trends Chart Card (Image 1) */
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
  },
  chartCardTitle: {
    color: '#142544',
    fontSize: 13.5,
    fontWeight: '900',
    letterSpacing: 0.3,
    marginBottom: 18,
  },
  dailyChartContainer: {
    flexDirection: 'row',
    height: 210,
    paddingRight: 8,
  },
  yAxisColumn: {
    justifyContent: 'space-between',
    paddingBottom: 24,
    width: 28,
  },
  yAxisTickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 3,
  },
  yAxisTickMark: {
    width: 4,
    height: 1,
    backgroundColor: '#64748B',
  },
  axisLabelText: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '600',
  },
  plotAreaBox: {
    flex: 1,
    position: 'relative',
    paddingBottom: 24,
  },
  verticalAxisLine: {
    position: 'absolute',
    left: 0,
    top: 4,
    bottom: 24,
    width: 1,
    backgroundColor: '#475569',
  },
  blueTrendBaseline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 24,
    height: 2,
    backgroundColor: '#60A5FA',
  },
  xAxisTicksRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  xAxisTickItem: {
    alignItems: 'center',
  },
  xAxisTickMark: {
    width: 1,
    height: 4,
    backgroundColor: '#64748B',
    marginBottom: 3,
  },
  /* Payment Channels Card (Image 1) */
  paymentChannelsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
  },
  paymentChannelsBody: {
    minHeight: 160,
    justifyContent: 'flex-end',
  },
  paymentChannelsEmptySpace: {
    height: 145,
  },
  paymentChannelsBottomLine: {
    height: 1,
    backgroundColor: '#DCE6F5',
  },
  channelSummaryRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  /* Aging Report Breakdown */
  agingGridRow: {
    flexDirection: 'row',
    gap: 10,
  },
  agingBucketBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 12,
  },
  agingBucketLabel: {
    color: '#64748B',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  agingBucketValue: {
    fontSize: 18,
    fontWeight: '900',
    marginVertical: 5,
  },
  agingBucketSub: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '600',
  },
  /* Forms Styles (Images 2, 3, 4, 5) */
  formPageHeaderWrap: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  pageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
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
    lineHeight: 17,
    marginTop: 4,
  },
  formMainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
  },
  sectionHeaderBlock: {
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    paddingBottom: 10,
    marginBottom: 14,
  },
  sectionHeaderWhiteText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  fieldLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 7,
  },
  formInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 13,
    height: 44,
    color: '#142544',
    fontSize: 13.5,
    fontWeight: '600',
  },
  dollarInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 13,
    height: 44,
  },
  dollarPrefix: {
    color: '#64748B',
    fontSize: 13.5,
    fontWeight: '700',
    marginRight: 6,
  },
  dollarTextInput: {
    flex: 1,
    color: '#142544',
    fontSize: 13.5,
    fontWeight: '700',
  },
  selectTriggerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 13,
    height: 44,
  },
  selectTriggerBoxFocused: {
    borderColor: '#3B82F6',
  },
  selectTriggerText: {
    color: '#142544',
    fontSize: 13.5,
    fontWeight: '700',
    flex: 1,
    paddingRight: 8,
  },
  dropdownMenuBox: {
    marginTop: 4,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    overflow: 'hidden',
  },
  dropdownOptionRow: {
    paddingVertical: 11,
    paddingHorizontal: 13,
  },
  dropdownOptionRowSelected: {
    backgroundColor: '#1765F5',
  },
  dropdownOptionText: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '600',
  },
  dropdownOptionTextSelected: {
    color: '#142544',
    fontWeight: '800',
  },
  notesTextArea: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 11,
    minHeight: 92,
    color: '#142544',
    fontSize: 13,
  },
  formHorizontalDivider: {
    height: 1,
    backgroundColor: '#DCE6F5',
    marginVertical: 14,
  },
  itemizedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  addLineItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addLineItemBtnText: {
    color: '#1E293B',
    fontSize: 11.5,
    fontWeight: '800',
  },
  lineItemDarkCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 13,
    marginBottom: 12,
  },
  lineItemAmountAndTrashRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  lineItemTrashBtn: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  invoiceSummaryWrap: {
    alignItems: 'flex-end',
  },
  invoiceSummaryCard: {
    width: '100%',
    maxWidth: 260,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 14,
  },
  invoiceSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  invoiceSubtotalLabel: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
  },
  invoiceSubtotalVal: {
    color: '#142544',
    fontSize: 12.5,
    fontWeight: '800',
  },
  invoiceSummaryDivider: {
    height: 1,
    backgroundColor: '#DCE6F5',
    marginVertical: 10,
  },
  invoiceTotalLabel: {
    color: '#142544',
    fontSize: 14,
    fontWeight: '900',
  },
  invoiceTotalVal: {
    color: '#142544',
    fontSize: 15,
    fontWeight: '900',
  },
  formFooterActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#DCE6F5',
  },
  cancelBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingRight: 10,
  },
  cancelBackText: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '700',
  },
  primaryBlueSubmitBtn: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 9,
  },
  primaryBlueSubmitText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
  },
  /* Tables & Filter Bars */
  filterContainerCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    padding: 12,
  },
  searchInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInputText: {
    flex: 1,
    color: '#142544',
    fontSize: 13,
  },
  filterPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  filterDropdownPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 40,
  },
  filterDropdownPillText: {
    color: '#142544',
    fontSize: 12.5,
    fontWeight: '700',
  },
  unfilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 40,
  },
  unfilterBtnText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '800',
  },
  tableWrapperCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    overflow: 'hidden',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  thCell: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  tdCell: {
    justifyContent: 'center',
  },
  tdBoldWhite: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '800',
  },
  tdRegularText: {
    color: '#475569',
    fontSize: 12.5,
    fontWeight: '600',
  },
  tdBlueText: {
    color: '#3B82F6',
    fontSize: 13,
    fontWeight: '800',
  },
  tdGreenText: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '800',
  },
  activeGreenBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  activeGreenBadgeText: {
    color: '#10B981',
    fontSize: 10.5,
    fontWeight: '800',
  },
  unpaidAmberBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  unpaidAmberBadgeText: {
    color: '#F59E0B',
    fontSize: 10.5,
    fontWeight: '800',
  },
  overdueRedBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  overdueRedBadgeText: {
    color: '#EF4444',
    fontSize: 10.5,
    fontWeight: '800',
  },
  partialBlueBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.35)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  partialBlueBadgeText: {
    color: '#60A5FA',
    fontSize: 10.5,
    fontWeight: '800',
  },
  emptyTableBox: {
    paddingVertical: 32,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTableText: {
    color: '#64748B',
    fontSize: 12.5,
    fontWeight: '600',
  },
  /* Modals */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.82)',
    justifyContent: 'center',
    padding: 16,
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 18,
    maxHeight: '88%',
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    paddingBottom: 12,
    marginBottom: 14,
  },
  modalTitle: {
    color: '#142544',
    fontSize: 17,
    fontWeight: '900',
  },
  modalSubtitle: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 3,
  },
  modalCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedTabsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentedTabBtn: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingVertical: 10,
    alignItems: 'center',
  },
  segmentedTabBtnActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.18)',
    borderColor: '#3B82F6',
  },
  segmentedTabText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
  },
  segmentedTabTextActive: {
    color: '#1765F5',
    fontWeight: '900',
  },
  outstandingBannerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 14,
  },
  outstandingBannerLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
  },
  outstandingBannerAmount: {
    color: '#EF4444',
    fontSize: 24,
    fontWeight: '900',
    marginTop: 4,
  },
  fifoBadgePill: {
    backgroundColor: 'rgba(59, 130, 246, 0.16)',
    borderWidth: 1,
    borderColor: '#3B82F6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
  },
  fifoBadgePillText: {
    color: '#60A5FA',
    fontSize: 10,
    fontWeight: '900',
  },
  gatewaySubCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 12,
  },
  receiptBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  receiptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  receiptLabel: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
  },
  receiptVal: {
    color: '#142544',
    fontSize: 12.5,
    fontWeight: '800',
  },
  whatsappDispatchBox: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.35)',
    borderRadius: 12,
    padding: 13,
  },
  whatsappTitle: {
    color: '#22C55E',
    fontSize: 12.5,
    fontWeight: '900',
  },
  whatsappBodyText: {
    color: '#142544',
    fontSize: 12,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  mobileCardsList: {
    gap: 10,
  },
  mobileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    gap: 8,
  },
  mobileCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  mobileCardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  mobileCardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  mobileCardIconBtn: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
