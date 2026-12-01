import { Platform } from 'react-native';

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
  name: string;
  propertyName: string;
  unit: string;
  propertyAndUnit: string;
  monthlyRent: number;
  phone: string;
  email: string;
}

export const RESIDENTS_DIRECTORY: ResidentProfile[] = [];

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
};

