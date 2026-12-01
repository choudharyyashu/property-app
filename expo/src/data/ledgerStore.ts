import { Platform } from 'react-native';

export type LedgerTransactionType = 'Payment' | 'Rent Charge' | 'Late Fee';

export interface LedgerEntry {
  id: string;
  date: string; // e.g. "2026-10-31"
  tenantId: string;
  tenantName: string;
  property: string;
  unit: string;
  type: LedgerTransactionType;
  title: string;
  description: string;
  debit: number; // charges
  credit: number; // payments
  runningBalance: number; // tenant or aggregate running balance
  onTimeRate: string; // e.g. "98% On-time"
  paymentMethod: string; // e.g. "ACH", "Cash", "Check", "Wire"
  refNumber: string; // e.g. "RCP-640838-ZTR"
  notes?: string;
  isEditable: boolean;
}

export interface LedgerSummary {
  totalInvoiced: number;
  totalPaid: number;
  outstanding: number;
  lateFees: number;
}

export interface TenantStatementData {
  tenantName: string;
  unit: string;
  property: string;
  email: string;
  phone: string;
  leasePeriod: string;
  reliabilityScore: string;
  totalCharged: number;
  totalPaid: number;
  balanceDue: number;
  entries: LedgerEntry[];
}

const INITIAL_LEDGER_ENTRIES: LedgerEntry[] = [];

class LedgerStore {
  private entries: LedgerEntry[] = [...INITIAL_LEDGER_ENTRIES];
  private listeners: Array<(entries: LedgerEntry[]) => void> = [];

  getEntries(): LedgerEntry[] {
    return [...this.entries];
  }

  getProperties(): string[] {
    const set = new Set<string>();
    this.entries.forEach((e) => set.add(e.property));
    return ['All Properties', ...Array.from(set)];
  }

  calculateSummary(): LedgerSummary {
    let totalInvoiced = 0;
    let totalPaid = 0;
    let lateFees = 0;

    for (const entry of this.entries) {
      totalInvoiced += entry.debit;
      totalPaid += entry.credit;
      if (entry.type === 'Late Fee') {
        lateFees += entry.debit;
      }
    }

    const outstanding = Math.max(0, totalInvoiced - totalPaid);

    return {
      totalInvoiced,
      totalPaid,
      outstanding,
      lateFees,
    };
  }

  getStatement(tenantName: string): TenantStatementData {
    const tenantEntries = this.entries.filter(
      (e) => e.tenantName.toLowerCase() === tenantName.toLowerCase()
    );

    const first = tenantEntries[0] || this.entries[0];
    const totalCharged = tenantEntries.reduce((acc, curr) => acc + curr.debit, 0);
    const totalPaid = tenantEntries.reduce((acc, curr) => acc + curr.credit, 0);
    const balanceDue = Math.max(0, totalCharged - totalPaid);

    if (!first) {
      return {
        tenantName,
        unit: '',
        property: '',
        email: '',
        phone: '',
        leasePeriod: '',
        reliabilityScore: '—',
        totalCharged: 0,
        totalPaid: 0,
        balanceDue: 0,
        entries: [],
      };
    }

    return {
      tenantName: first.tenantName,
      unit: first.unit,
      property: first.property,
      email: `${first.tenantName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      phone: '(512) 555-0182',
      leasePeriod: 'Jan 01, 2026 - Dec 31, 2026',
      reliabilityScore: first.onTimeRate,
      totalCharged,
      totalPaid,
      balanceDue,
      entries: tenantEntries,
    };
  }

  updatePayment(
    id: string,
    updates: {
      credit: number;
      date: string;
      paymentMethod: string;
      refNumber: string;
      notes?: string;
    }
  ): { success: boolean; message: string } {
    const idx = this.entries.findIndex((e) => e.id === id);
    if (idx === -1) {
      return { success: false, message: 'Transaction not found in ledger.' };
    }

    const current = this.entries[idx];
    if (current.type !== 'Payment') {
      return { success: false, message: 'Only payment transactions can be modified.' };
    }

    // Check if it's an immutable gateway record
    if (!current.isEditable) {
      return {
        success: false,
        message: 'This transaction was settled via automated merchant gateway and is locked against direct edits.',
      };
    }

    // Update
    const updatedEntry: LedgerEntry = {
      ...current,
      credit: updates.credit,
      date: updates.date,
      paymentMethod: updates.paymentMethod,
      refNumber: updates.refNumber,
      description: `Received via ${updates.paymentMethod} - Ref# ${updates.refNumber}`,
      notes: updates.notes ?? current.notes,
    };

    this.entries[idx] = updatedEntry;

    // Recalculate tenant running balance
    this.recalculateTenantBalances(current.tenantName);
    this.notify();

    return {
      success: true,
      message: `Payment ${updates.refNumber} successfully updated. Running balances recalculated.`,
    };
  }

  private recalculateTenantBalances(tenantName: string) {
    let running = 0;
    // Iterate chronological order
    for (let i = this.entries.length - 1; i >= 0; i--) {
      const entry = this.entries[i];
      if (entry.tenantName.toLowerCase() === tenantName.toLowerCase()) {
        running += entry.debit;
        running -= entry.credit;
        entry.runningBalance = Math.max(0, running);
      }
    }
  }

  subscribe(listener: (entries: LedgerEntry[]) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((listener) => listener([...this.entries]));
  }
}

export const ledgerStore = new LedgerStore();

