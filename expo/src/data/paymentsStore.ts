import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiFetch } from '@/config/api';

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

const INITIAL_PAYMENTS: PaymentRecord[] = [];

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

  private mapBackendMethod(method?: string): PaymentMethod {
    const m = (method || '').toUpperCase();
    if (m.includes('CREDIT')) return 'Credit Card';
    if (m.includes('DEBIT')) return 'Debit Card';
    if (m.includes('CASH')) return 'Cash';
    if (m.includes('CHECK')) return 'Check';
    if (m.includes('WIRE')) return 'Wire';
    return 'ACH';
  }

  private mapFrontendMethod(method: PaymentMethod): string {
    switch (method) {
      case 'Credit Card':
        return 'CREDIT_CARD';
      case 'Debit Card':
        return 'DEBIT_CARD';
      case 'Cash':
        return 'CASH';
      case 'Check':
        return 'CHECK';
      case 'Wire':
        return 'WIRE_TRANSFER';
      default:
        return 'ACH_BANK_TRANSFER';
    }
  }

  private mapBackendStatus(status?: string): PaymentStatus {
    const s = (status || '').toUpperCase();
    if (s === 'PENDING') return 'Pending';
    if (s === 'FAILED') return 'Failed';
    if (s === 'REFUNDED') return 'Refunded';
    return 'Completed';
  }

  async syncFromBackend(): Promise<void> {
    try {
      const res = await apiFetch('/api/v1/payments');
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data)) return;
      this.records = data.map((p: any, idx: number) => ({
        id: p.id,
        receiptNumber: p.referenceNo || `RCP-${3000 + idx}`,
        tenantId: p.tenantId || '',
        tenantName: p.tenantName || 'Resident',
        property: p.propertyName || 'Portfolio',
        unit: p.unitNumber || 'Unit',
        amount: Number(p.amount || 0),
        date: p.paidDate || '',
        formattedDate: p.paidDate || '',
        method: this.mapBackendMethod(p.method),
        status: this.mapBackendStatus(p.status),
        invoiceId: p.invoiceId || undefined,
        invoiceNumber: p.invoiceNo || 'Direct Payment',
        notes: 'Synced from backend',
        isManual: false,
      }));
      this.persist();
      this.notify();
    } catch {
      // Keep local cache if offline
    }
  }

  async recordPaymentRemote(data: {
    tenantId?: string;
    tenantName: string;
    property: string;
    unit: string;
    amount: number;
    date: string;
    method: PaymentMethod;
    invoiceId?: string;
    invoiceNumber?: string;
    notes?: string;
  }): Promise<{ success: boolean; message: string; record?: PaymentRecord }> {
    if (!data.tenantId) {
      return this.recordPayment(data);
    }
    try {
      const res = await apiFetch('/api/v1/payments', {
        method: 'POST',
        body: JSON.stringify({
          tenantId: data.tenantId,
          invoiceId: data.invoiceId,
          amount: data.amount,
          method: this.mapFrontendMethod(data.method),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { success: false, message: err?.message || 'Could not record payment.' };
      }
      await this.syncFromBackend();
      return {
        success: true,
        message: `Payment of $${data.amount.toLocaleString()} recorded for ${data.tenantName}.`,
        record: this.records[0],
      };
    } catch {
      return { success: false, message: 'Network error while recording payment.' };
    }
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

