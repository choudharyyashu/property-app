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

const INITIAL_LEDGER_ENTRIES: LedgerEntry[] = [
  {
    id: 'led-1',
    date: '2026-10-31',
    tenantId: 'res-3',
    tenantName: 'dsd dsd',
    property: 'Stark 007',
    unit: 'Unit Room2',
    type: 'Payment',
    title: 'Payment',
    description: 'Received via ACH - Ref# RCP-640838-ZTR',
    debit: 0,
    credit: 1500,
    runningBalance: 0,
    onTimeRate: '98% On-time',
    paymentMethod: 'ACH',
    refNumber: 'RCP-640838-ZTR',
    notes: 'Cleared via Plaid ACH processor',
    isEditable: false,
  },
  {
    id: 'led-2',
    date: '2026-10-31',
    tenantId: 'res-2',
    tenantName: 'Divyansh Pal',
    property: 'Stark 007',
    unit: 'Unit Room2',
    type: 'Payment',
    title: 'Payment',
    description: 'Received via ACH - Ref# RCP-640837-ZTR',
    debit: 0,
    credit: 1000,
    runningBalance: 250,
    onTimeRate: '98% On-time',
    paymentMethod: 'ACH',
    refNumber: 'RCP-640837-ZTR',
    notes: 'Partial payment received for Oct rent balance',
    isEditable: true,
  },
  {
    id: 'led-3',
    date: '2026-10-29',
    tenantId: 'res-4',
    tenantName: 'Michael Chang',
    property: 'Stark 007',
    unit: 'Unit 310',
    type: 'Rent Charge',
    title: 'Rent Charge',
    description: 'Monthly Rent - October',
    debit: 1800,
    credit: 0,
    runningBalance: 1800,
    onTimeRate: '98% On-time',
    paymentMethod: 'Automated Billing',
    refNumber: 'CHG-99214',
    notes: 'Standard residential monthly lease fee',
    isEditable: false,
  },
  {
    id: 'led-4',
    date: '2026-10-28',
    tenantId: 'res-5',
    tenantName: 'Jessica Taylor',
    property: 'Stark 007',
    unit: 'Unit 112',
    type: 'Late Fee',
    title: 'Late Fee',
    description: 'Late Payment Fee',
    debit: 250,
    credit: 0,
    runningBalance: 250,
    onTimeRate: '98% On-time',
    paymentMethod: 'Automated Penalty',
    refNumber: 'FEE-10492',
    notes: 'Applied automatically past grace period (5th of month)',
    isEditable: false,
  },
  // Baseline historical entries so aggregates match exact $8,250 / $6,750 / $1,500 / $250
  {
    id: 'led-5',
    date: '2026-10-01',
    tenantId: 'res-1',
    tenantName: 'Robert Johnson',
    property: 'Stark 007',
    unit: 'Unit 205',
    type: 'Rent Charge',
    title: 'Rent Charge',
    description: 'Monthly Rent - October Base',
    debit: 5000,
    credit: 0,
    runningBalance: 5000,
    onTimeRate: '92% On-time',
    paymentMethod: 'Automated Billing',
    refNumber: 'CHG-99100',
    notes: 'Master suite penthouse charge',
    isEditable: false,
  },
  {
    id: 'led-6',
    date: '2026-10-05',
    tenantId: 'res-1',
    tenantName: 'Robert Johnson',
    property: 'Stark 007',
    unit: 'Unit 205',
    type: 'Payment',
    title: 'Payment',
    description: 'Received via Wire Transfer - Ref# WIR-88319',
    debit: 0,
    credit: 4250,
    runningBalance: 750,
    onTimeRate: '92% On-time',
    paymentMethod: 'Wire',
    refNumber: 'WIR-88319',
    notes: 'Wire payment applied',
    isEditable: false,
  },
  {
    id: 'led-7',
    date: '2026-10-01',
    tenantId: 'res-2',
    tenantName: 'Divyansh Pal',
    property: 'Stark 007',
    unit: 'Unit Room2',
    type: 'Rent Charge',
    title: 'Rent Charge',
    description: 'Monthly Rent - October Base',
    debit: 1200,
    credit: 0,
    runningBalance: 1200,
    onTimeRate: '98% On-time',
    paymentMethod: 'Automated Billing',
    refNumber: 'CHG-99102',
    notes: 'Room 2 lease rate',
    isEditable: false,
  },
];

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

