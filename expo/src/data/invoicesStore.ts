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

export const RESIDENTS_DIRECTORY: ResidentProfile[] = [
  {
    id: 'res-1',
    name: 'Robert Johnson',
    propertyName: 'Stark 007',
    unit: 'Unit 205',
    propertyAndUnit: 'Unit 205 - Stark 007',
    monthlyRent: 5000,
    phone: '(512) 555-0145',
    email: 'robert.johnson@example.com',
  },
  {
    id: 'res-2',
    name: 'Divyansh Pal',
    propertyName: 'Stark 007',
    unit: 'Unit 104',
    propertyAndUnit: 'Unit 104 - Stark 007',
    monthlyRent: 1000,
    phone: '(512) 555-0182',
    email: 'divyansh.pal@example.com',
  },
  {
    id: 'res-3',
    name: 'dsd dsfsd',
    propertyName: 'Stark 007',
    unit: 'Unit 301',
    propertyAndUnit: 'Unit 301 - Stark 007',
    monthlyRent: 1500,
    phone: '(512) 555-0199',
    email: 'dsd.dsfsd@example.com',
  },
  {
    id: 'res-4',
    name: 'Sarah Jenkins',
    propertyName: 'Skyline Metro Lofts',
    unit: 'Unit 404',
    propertyAndUnit: 'Unit 404 - Skyline Metro Lofts',
    monthlyRent: 2200,
    phone: '(212) 555-0144',
    email: 'sarah.jenkins@example.com',
  },
  {
    id: 'res-5',
    name: 'Carlos Ramirez',
    propertyName: 'Sunset Gardens',
    unit: 'Apt 12A',
    propertyAndUnit: 'Apt 12A - Sunset Gardens',
    monthlyRent: 1850,
    phone: '(305) 555-0177',
    email: 'carlos.ramirez@example.com',
  },
  {
    id: 'res-6',
    name: 'Emily Davis',
    propertyName: 'Apex Heights',
    unit: 'Unit 104',
    propertyAndUnit: 'Unit 104 - Apex Heights',
    monthlyRent: 850,
    phone: '(512) 555-0188',
    email: 'emily.davis@example.com',
  },
];

const INITIAL_INVOICES: TenantInvoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-0001',
    tenantId: 'res-1',
    tenantName: 'Robert Johnson',
    propertyName: 'Stark 007',
    unit: 'Unit 205',
    tenantPhone: '(512) 555-0145',
    tenantEmail: 'robert.johnson@example.com',
    dueDate: 'Oct 31, 2026',
    formattedDueDate: '31-10-2026',
    amountDue: 5000,
    outstandingBalance: 5000,
    status: 'Overdue',
    daysOverdue: 12,
    hasRecordedPayments: false,
    noticesSentCount: 1,
    lineItems: [
      { id: 'li-1', description: 'Rent Charge', amount: 5000 },
    ],
    notes: 'Standard lease cycle rent for October 2026.',
    createdAt: 'Oct 01, 2026',
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-0002',
    tenantId: 'res-2',
    tenantName: 'Divyansh Pal',
    propertyName: 'Stark 007',
    unit: 'Unit 104',
    tenantPhone: '(512) 555-0182',
    tenantEmail: 'divyansh.pal@example.com',
    dueDate: 'Oct 31, 2026',
    formattedDueDate: '31-10-2026',
    amountDue: 1000,
    outstandingBalance: 1000,
    status: 'Overdue',
    daysOverdue: 8,
    hasRecordedPayments: false,
    noticesSentCount: 0,
    lineItems: [
      { id: 'li-2', description: 'Rent Charge', amount: 1000 },
    ],
    notes: 'Unit 104 monthly rent fee.',
    createdAt: 'Oct 01, 2026',
  },
  {
    id: 'inv-3',
    invoiceNumber: 'INV-0003',
    tenantId: 'res-3',
    tenantName: 'dsd dsfsd',
    propertyName: 'Stark 007',
    unit: 'Unit 301',
    tenantPhone: '(512) 555-0199',
    tenantEmail: 'dsd.dsfsd@example.com',
    dueDate: 'Oct 31, 2026',
    formattedDueDate: '31-10-2026',
    amountDue: 1500,
    outstandingBalance: 0,
    status: 'Paid',
    daysOverdue: 0,
    hasRecordedPayments: true,
    noticesSentCount: 0,
    lineItems: [
      { id: 'li-3', description: 'Rent Charge', amount: 1500 },
    ],
    notes: 'Paid in full via ACH transfer on Oct 30, 2026.',
    createdAt: 'Oct 01, 2026',
  },
  {
    id: 'inv-4',
    invoiceNumber: 'INV-0004',
    tenantId: 'res-4',
    tenantName: 'Sarah Jenkins',
    propertyName: 'Skyline Metro Lofts',
    unit: 'Unit 404',
    tenantPhone: '(212) 555-0144',
    tenantEmail: 'sarah.jenkins@example.com',
    dueDate: 'Oct 28, 2026',
    formattedDueDate: '28-10-2026',
    amountDue: 2200,
    outstandingBalance: 2200,
    status: 'Overdue',
    daysOverdue: 15,
    hasRecordedPayments: false,
    noticesSentCount: 2,
    lineItems: [
      { id: 'li-4a', description: 'Rent Charge', amount: 2000 },
      { id: 'li-4b', description: 'Utility Charge', amount: 200 },
    ],
    notes: 'Formal demand notice issued.',
    createdAt: 'Oct 01, 2026',
  },
  {
    id: 'inv-5',
    invoiceNumber: 'INV-0005',
    tenantId: 'res-5',
    tenantName: 'Carlos Ramirez',
    propertyName: 'Sunset Gardens',
    unit: 'Apt 12A',
    tenantPhone: '(305) 555-0177',
    tenantEmail: 'carlos.ramirez@example.com',
    dueDate: 'Nov 05, 2026',
    formattedDueDate: '05-11-2026',
    amountDue: 1850,
    outstandingBalance: 925,
    status: 'Partially Paid',
    daysOverdue: 0,
    hasRecordedPayments: true,
    noticesSentCount: 0,
    lineItems: [
      { id: 'li-5', description: 'Rent Charge', amount: 1850 },
    ],
    notes: 'Partial payment of $925 recorded on Nov 01.',
    createdAt: 'Oct 25, 2026',
  },
  {
    id: 'inv-6',
    invoiceNumber: 'INV-0006',
    tenantId: 'res-6',
    tenantName: 'Emily Davis',
    propertyName: 'Apex Heights',
    unit: 'Unit 104',
    tenantPhone: '(512) 555-0188',
    tenantEmail: 'emily.davis@example.com',
    dueDate: 'Nov 10, 2026',
    formattedDueDate: '10-11-2026',
    amountDue: 850,
    outstandingBalance: 850,
    status: 'Sent',
    daysOverdue: 0,
    hasRecordedPayments: false,
    noticesSentCount: 0,
    lineItems: [
      { id: 'li-6', description: 'Rent Charge', amount: 850 },
    ],
    notes: 'Upcoming rent invoice delivered via email and SMS.',
    createdAt: 'Nov 01, 2026',
  },
];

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

