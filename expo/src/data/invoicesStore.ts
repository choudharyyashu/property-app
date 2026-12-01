import { Platform } from 'react-native';
import { apiFetch } from '@/config/api';

export type InvoiceStatus = 'Paid' | 'Partially Paid' | 'Sent' | 'Overdue' | 'Draft';

export interface InvoiceLineItem {
  id: string;
  description: string;
  amount: number;
}

export interface TenantInvoice {
  id: string;
  invoiceNumber: string; // e.g. "INV-0001"
  tenantId: string;
  tenantName: string;
  propertyName: string;
  unit: string;
  tenantPhone: string;
  tenantEmail: string;
  dueDate: string; // e.g. "Oct 31, 2026"
  formattedDueDate: string; // e.g. "02-11-2026"
  amountDue: number;
  outstandingBalance: number;
  status: InvoiceStatus;
  lineItems: InvoiceLineItem[];
  notes?: string;
  createdAt: string;
  daysOverdue: number;
  hasRecordedPayments: boolean;
  noticesSentCount: number;
  lastNoticeSentAt?: string;
}

export interface ResidentProfile {
  id: string;
  leaseId?: string;
  name: string;
  propertyName: string;
  unit: string;
  propertyAndUnit: string;
  monthlyRent: number;
  phone: string;
  email: string;
}

export const RESIDENTS_DIRECTORY: ResidentProfile[] = [];

function mapBackendStatus(status?: string): InvoiceStatus {
  const s = (status || '').toUpperCase();
  if (s === 'PAID') return 'Paid';
  if (s === 'PARTIALLY_PAID') return 'Partially Paid';
  if (s === 'OVERDUE') return 'Overdue';
  if (s === 'DRAFT') return 'Draft';
  return 'Sent';
}

function mapPaymentMethodToBackend(method?: string): string {
  const m = (method || '').toLowerCase();
  if (m.includes('credit')) return 'CREDIT_CARD';
  if (m.includes('debit')) return 'DEBIT_CARD';
  if (m.includes('card')) return 'CREDIT_CARD';
  if (m.includes('cash')) return 'CASH';
  if (m.includes('check')) return 'CHECK';
  if (m.includes('wire')) return 'WIRE_TRANSFER';
  return 'ACH_BANK_TRANSFER';
}

const INITIAL_INVOICES: TenantInvoice[] = [];
let invoicesState: TenantInvoice[] = [...INITIAL_INVOICES];
const listeners = new Set<(invoices: TenantInvoice[]) => void>();

function notify() {
  listeners.forEach((fn) => fn([...invoicesState]));
}

export const invoicesStore = {
  getInvoices: (): TenantInvoice[] => [...invoicesState],

  subscribe: (fn: (invoices: TenantInvoice[]) => void) => {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },

  getInvoiceById: (id: string): TenantInvoice | undefined => {
    return invoicesState.find((inv) => inv.id === id || inv.invoiceNumber === id);
  },

  createInvoice: (data: {
    tenant: ResidentProfile;
    dueDate: string;
    formattedDueDate: string;
    lineItems: { description: string; amount: number }[];
    notes?: string;
  }): TenantInvoice => {
    const nextSeq = invoicesState.length + 1;
    const invNum = `INV-000${nextSeq}`;
    const total = data.lineItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    const newInvoice: TenantInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: invNum,
      tenantId: data.tenant.id,
      tenantName: data.tenant.name,
      propertyName: data.tenant.propertyName,
      unit: data.tenant.unit,
      tenantPhone: data.tenant.phone,
      tenantEmail: data.tenant.email,
      dueDate: data.dueDate,
      formattedDueDate: data.formattedDueDate,
      amountDue: total,
      outstandingBalance: total,
      status: 'Sent',
      daysOverdue: 0,
      hasRecordedPayments: false,
      noticesSentCount: 0,
      lineItems: data.lineItems.map((li, i) => ({
        id: `li-${Date.now()}-${i}`,
        description: li.description.trim() || 'General Charge',
        amount: Number(li.amount) || 0,
      })),
      notes: data.notes || '',
      createdAt: 'Just Now',
    };

    invoicesState = [newInvoice, ...invoicesState];
    notify();
    return newInvoice;
  },

  deleteInvoice: (id: string): { success: boolean; message: string } => {
    const target = invoicesState.find((inv) => inv.id === id || inv.invoiceNumber === id);
    if (!target) {
      return { success: false, message: 'Invoice not found.' };
    }

    if (target.hasRecordedPayments || target.status === 'Paid') {
      return {
        success: false,
        message: 'Cannot delete an invoice with recorded payments. In accordance with accounting compliance, please void or refund the transaction first.',
      };
    }

    invoicesState = invoicesState.filter((inv) => inv.id !== target.id);
    notify();
    return { success: true, message: `Invoice ${target.invoiceNumber} permanently removed.` };
  },

  recordPayment: (id: string, amountPaid: number): { success: boolean; message: string } => {
    const target = invoicesState.find((inv) => inv.id === id || inv.invoiceNumber === id);
    if (!target) {
      return { success: false, message: 'Invoice not found.' };
    }

    const newOutstanding = Math.max(0, target.outstandingBalance - amountPaid);
    const newStatus: InvoiceStatus = newOutstanding === 0 ? 'Paid' : 'Partially Paid';

    invoicesState = invoicesState.map((inv) => {
      if (inv.id === target.id) {
        return {
          ...inv,
          outstandingBalance: newOutstanding,
          status: newStatus,
          hasRecordedPayments: true,
        };
      }
      return inv;
    });

    notify();
    return {
      success: true,
      message: `Recorded payment of $${amountPaid.toLocaleString()} for ${target.tenantName} (${target.invoiceNumber}).`,
    };
  },

  logAiNoticeSent: (id: string) => {
    invoicesState = invoicesState.map((inv) => {
      if (inv.id === id || inv.invoiceNumber === id) {
        return {
          ...inv,
          noticesSentCount: (inv.noticesSentCount || 0) + 1,
          lastNoticeSentAt: 'Just Now',
        };
      }
      return inv;
    });
    notify();
  },

  syncFromBackend: async () => {
    try {
      const [invRes, leasesRes, tenantsRes] = await Promise.all([
        apiFetch('/api/v1/invoices'),
        apiFetch('/api/v1/leases'),
        apiFetch('/api/v1/tenants'),
      ]);

      const tenantInfoById = new Map<string, { phone?: string; email?: string }>();
      if (tenantsRes.ok) {
        const tenantsData = await tenantsRes.json();
        if (Array.isArray(tenantsData)) {
          tenantsData.forEach((t: any) => {
            if (t?.id) {
              tenantInfoById.set(t.id, { phone: t.phone || '', email: t.email || '' });
            }
          });
        }
      }

      if (leasesRes.ok) {
        const leasesData = await leasesRes.json();
        if (Array.isArray(leasesData)) {
          const profiles: ResidentProfile[] = leasesData.map((l: any) => {
            const info = tenantInfoById.get(l.tenantId) || {};
            return {
              id: l.tenantId || l.id,
              leaseId: l.id,
              name: l.tenantName || 'Resident',
              propertyName: l.propertyName || 'Property',
              unit: l.unitNumber || 'Unit',
              propertyAndUnit: `${l.propertyName || 'Property'} • ${l.unitNumber || 'Unit'}`,
              monthlyRent: Number(l.monthlyRent || 0),
              phone: info.phone || '',
              email: info.email || '',
            };
          });
          RESIDENTS_DIRECTORY.splice(0, RESIDENTS_DIRECTORY.length, ...profiles);
        }
      }

      if (invRes.ok) {
        const invData = await invRes.json();
        if (Array.isArray(invData)) {
          const now = Date.now();
          invoicesState = invData.map((inv: any) => {
            const info = tenantInfoById.get(inv.tenantId) || {};
            const dueMs = inv.dueDate ? new Date(inv.dueDate).getTime() : now;
            const balanceDue = Number(inv.balanceDue ?? inv.amount ?? 0);
            const daysOverdue =
              balanceDue > 0 && dueMs < now
                ? Math.max(0, Math.floor((now - dueMs) / (1000 * 60 * 60 * 24)))
                : 0;
            const amountDue = Number(inv.amount || 0);
            return {
              id: inv.id,
              invoiceNumber: inv.invoiceNo || inv.id.slice(0, 8),
              tenantId: inv.tenantId || '',
              tenantName: inv.tenantName || 'Resident',
              propertyName: inv.propertyName || 'Property',
              unit: inv.unitNumber || 'Unit',
              tenantPhone: info.phone || '',
              tenantEmail: info.email || '',
              dueDate: inv.dueDate || '',
              formattedDueDate: inv.dueDate || '',
              amountDue,
              outstandingBalance: balanceDue,
              status: mapBackendStatus(inv.status),
              lineItems: [
                {
                  id: `li-${inv.id}`,
                  description: 'Monthly Rent / Charges',
                  amount: amountDue,
                },
              ],
              notes: '',
              createdAt: inv.dueDate || 'Synced',
              daysOverdue,
              hasRecordedPayments: Number(inv.paidAmount || 0) > 0,
              noticesSentCount: 0,
            };
          });
          notify();
        }
      }
    } catch {
      // Keep current state when offline
    }
  },

  createInvoiceRemote: async (data: {
    tenant: ResidentProfile;
    dueDate: string;
    formattedDueDate: string;
    lineItems: { description: string; amount: number }[];
    notes?: string;
  }): Promise<{ success: boolean; invoice?: TenantInvoice; message?: string }> => {
    const total = data.lineItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    if (!data.tenant.leaseId) {
      const local = invoicesStore.createInvoice(data);
      return { success: true, invoice: local };
    }

    try {
      // Convert DD-MM-YYYY or YYYY-MM-DD into ISO date
      let isoDate = new Date().toISOString().split('T')[0];
      if (/^\d{4}-\d{2}-\d{2}$/.test(data.formattedDueDate)) {
        isoDate = data.formattedDueDate;
      } else if (/^\d{2}-\d{2}-\d{4}$/.test(data.formattedDueDate)) {
        const [dd, mm, yyyy] = data.formattedDueDate.split('-');
        isoDate = `${yyyy}-${mm}-${dd}`;
      }

      const res = await apiFetch('/api/v1/invoices', {
        method: 'POST',
        body: JSON.stringify({
          leaseId: data.tenant.leaseId,
          amount: total,
          dueDate: isoDate,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { success: false, message: err?.message || 'Could not create invoice.' };
      }
      const created = await res.json();
      await invoicesStore.syncFromBackend();
      const matched = invoicesState.find((i) => i.id === created.id) || invoicesState[0];
      return { success: true, invoice: matched };
    } catch {
      return { success: false, message: 'Network error while creating invoice.' };
    }
  },

  deleteInvoiceRemote: async (id: string): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await apiFetch(`/api/v1/invoices/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { success: false, message: err?.message || 'Could not delete invoice.' };
      }
      await invoicesStore.syncFromBackend();
      return { success: true, message: 'Invoice deleted from database.' };
    } catch {
      return invoicesStore.deleteInvoice(id);
    }
  },

  recordPaymentRemote: async (
    invoice: TenantInvoice,
    amountPaid: number,
    method?: string,
  ): Promise<{ success: boolean; message: string }> => {
    if (!invoice.tenantId) {
      return invoicesStore.recordPayment(invoice.id, amountPaid);
    }
    try {
      const res = await apiFetch('/api/v1/payments', {
        method: 'POST',
        body: JSON.stringify({
          tenantId: invoice.tenantId,
          invoiceId: invoice.id,
          amount: amountPaid,
          method: mapPaymentMethodToBackend(method),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { success: false, message: err?.message || 'Could not record payment.' };
      }
      await invoicesStore.syncFromBackend();
      return {
        success: true,
        message: `Recorded payment of $${amountPaid.toLocaleString()} for ${invoice.tenantName} (${invoice.invoiceNumber}).`,
      };
    } catch {
      return { success: false, message: 'Network error while recording payment.' };
    }
  },
};

