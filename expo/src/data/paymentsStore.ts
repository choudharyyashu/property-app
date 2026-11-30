import AsyncStorage from '@react-native-async-storage/async-storage';

export type PaymentMethod = 'ACH' | 'Credit Card' | 'Debit Card' | 'Cash' | 'Check' | 'Wire';
export type PaymentStatus = 'Completed' | 'Pending' | 'Failed' | 'Refunded';

export interface PaymentRecord {
  id: string;
  receiptNumber: string; // e.g. "RCP-640838-ZTR"
  tenantId: string;
  tenantName: string;
  property: string;
  unit: string;
  amount: number;
  date: string; // e.g. "Nov 02, 2026"
  formattedDate: string; // e.g. "2026-11-02"
  method: PaymentMethod;
  status: PaymentStatus;
  invoiceId?: string;
  invoiceNumber?: string;
  notes?: string;
  isManual: boolean; // Eligible for manual edit
  recordedBy?: string;
}

export interface PaymentSummary {
  totalCollected: number;
  pendingApprovals: number;
  achSettled: number;
  cashWire: number;
}

const STORAGE_KEY_PAYMENTS = '@whatslandlord_payments_records_v1';

const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-1',
    receiptNumber: 'RCP-640838-ZTR',
    tenantId: 'res-3',
    tenantName: 'dsd dsd',
    property: 'Stark 007',
    unit: 'Unit Room2',
    amount: 1500,
    date: 'Oct 31, 2026',
    formattedDate: '2026-10-31',
    method: 'ACH',
    status: 'Completed',
    invoiceNumber: 'INV-0003',
    notes: 'Cleared via Plaid gateway processor',
    isManual: false,
    recordedBy: 'Automated Gateway',
  },
  {
    id: 'pay-2',
    receiptNumber: 'RCP-640837-ZTR',
    tenantId: 'res-2',
    tenantName: 'Divyansh Pal',
    property: 'Stark 007',
    unit: 'Unit Room2',
    amount: 1000,
    date: 'Oct 31, 2026',
    formattedDate: '2026-10-31',
    method: 'ACH',
    status: 'Completed',
    invoiceNumber: 'INV-0002',
    notes: 'Partial rent payment received',
    isManual: true,
    recordedBy: 'demo collection user',
  },
  {
    id: 'pay-3',
    receiptNumber: 'RCP-640835-APX',
    tenantId: 'res-1',
    tenantName: 'Robert Johnson',
    property: 'Stark 007',
    unit: 'Unit 205',
    amount: 4250,
    date: 'Oct 05, 2026',
    formattedDate: '2026-10-05',
    method: 'Wire',
    status: 'Completed',
    invoiceNumber: 'INV-0001',
    notes: 'Escrow wire transfer verified with bank',
    isManual: true,
    recordedBy: 'demo collection user',
  },
  {
    id: 'pay-4',
    receiptNumber: 'RCP-640834-CRD',
    tenantId: 'res-4',
    tenantName: 'Michael Chang',
    property: 'Stark 007',
    unit: 'Unit 310',
    amount: 1800,
    date: 'Oct 02, 2026',
    formattedDate: '2026-10-02',
    method: 'Credit Card',
    status: 'Completed',
    invoiceNumber: 'INV-0004',
    notes: 'Visa ending 4821 settled',
    isManual: false,
    recordedBy: 'Stripe Gateway',
  },
  {
    id: 'pay-5',
    receiptNumber: 'RCP-640833-PND',
    tenantId: 'res-5',
    tenantName: 'Jessica Taylor',
    property: 'Stark 007',
    unit: 'Unit 112',
    amount: 250,
    date: 'Oct 28, 2026',
    formattedDate: '2026-10-28',
    method: 'Cash',
    status: 'Pending',
    notes: 'Late fee payment submitted at leasing office drop box',
    isManual: true,
    recordedBy: 'Office Staff',
  },
];

class PaymentsStore {
  private records: PaymentRecord[] = [...INITIAL_PAYMENTS];
  private listeners: Array<(records: PaymentRecord[]) => void> = [];
  private isInitialized = false;

  constructor() {
    this.init();
  }

  private async init() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_PAYMENTS);
      if (stored) {
        this.records = JSON.parse(stored);
      } else {
        await AsyncStorage.setItem(STORAGE_KEY_PAYMENTS, JSON.stringify(INITIAL_PAYMENTS));
      }
    } catch {
      // Fallback to in-memory
    } finally {
      this.isInitialized = true;
      this.notify();
    }
  }

  getPayments(): PaymentRecord[] {
    return [...this.records];
  }

  getProperties(): string[] {
    const set = new Set<string>();
    this.records.forEach((p) => set.add(p.property));
    return ['All Properties', ...Array.from(set)];
  }

  calculateSummary(): PaymentSummary {
    let totalCollected = 0;
    let pendingApprovals = 0;
    let achSettled = 0;
    let cashWire = 0;

    for (const r of this.records) {
      if (r.status === 'Completed') {
        totalCollected += r.amount;
        if (r.method === 'ACH') achSettled += r.amount;
        if (r.method === 'Cash' || r.method === 'Wire') cashWire += r.amount;
      } else if (r.status === 'Pending') {
        pendingApprovals += r.amount;
      }
    }

    return {
      totalCollected,
      pendingApprovals,
      achSettled,
      cashWire,
    };
  }

  recordPayment(data: {
    tenantName: string;
    property: string;
    unit: string;
    amount: number;
    date: string;
    method: PaymentMethod;
    invoiceNumber?: string;
    notes?: string;
  }): { success: boolean; message: string; record?: PaymentRecord } {
    if (!data.tenantName.trim()) {
      return { success: false, message: 'Please select a tenant.' };
    }
    if (isNaN(data.amount) || data.amount <= 0) {
      return { success: false, message: 'Please enter a valid payment amount.' };
    }

    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const receiptNum = `RCP-${randomSuffix}-${data.method.slice(0, 3).toUpperCase()}`;

    const newRecord: PaymentRecord = {
      id: `pay-${Date.now()}`,
      receiptNumber: receiptNum,
      tenantId: `res-${Date.now()}`,
      tenantName: data.tenantName.trim(),
      property: data.property || 'Stark 007',
      unit: data.unit || 'Unit 101',
      amount: data.amount,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      formattedDate: data.date || new Date().toISOString().split('T')[0],
      method: data.method,
      status: 'Completed',
      invoiceNumber: data.invoiceNumber || 'Manual Receipt',
      notes: data.notes || '',
      isManual: true,
      recordedBy: 'demo collection user',
    };

    this.records.unshift(newRecord);
    this.persist();
    this.notify();

    return {
      success: true,
      message: `Payment receipt ${receiptNum} recorded successfully!`,
      record: newRecord,
    };
  }

  updatePayment(
    id: string,
    updates: {
      amount: number;
      date: string;
      method: PaymentMethod;
      notes?: string;
    }
  ): { success: boolean; message: string } {
    const idx = this.records.findIndex((r) => r.id === id);
    if (idx === -1) {
      return { success: false, message: 'Payment record not found.' };
    }

    const current = this.records[idx];
    if (!current.isManual) {
      return {
        success: false,
        message: 'This transaction was settled via an automated gateway and cannot be edited.',
      };
    }

    this.records[idx] = {
      ...current,
      amount: updates.amount,
      formattedDate: updates.date,
      method: updates.method,
      notes: updates.notes ?? current.notes,
    };

    this.persist();
    this.notify();

    return {
      success: true,
      message: `Payment ${current.receiptNumber} updated successfully.`,
    };
  }

  private async persist() {
    try {
      await AsyncStorage.setItem(STORAGE_KEY_PAYMENTS, JSON.stringify(this.records));
    } catch {
      // Ignored
    }
  }

  subscribe(listener: (records: PaymentRecord[]) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l([...this.records]));
  }
}

export const paymentsStore = new PaymentsStore();

