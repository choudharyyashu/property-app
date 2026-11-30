import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface PropertyRecord {
  id: string;
  name: string;
  type: string;
  owner: string;
  address: string;
  nycBin?: string;
  units: number;
  occupancy?: number;
  revenue?: string;
  status: string;
  createdDate?: string;
  yearBuilt?: string;
  sqft?: string;
  notes?: string;
  ownershipPct?: string;
  currentValue?: string;
  mgmtCompany?: string;
  purchasePrice?: string;
  monthlyRevenue?: string;
}

export interface UnitRecord {
  id: string;
  unitNumber: string;
  property: string;
  floor: string;
  beds: string;
  baths: string;
  sqft: string;
  rent: string;
  tenant: string;
  status: string;
  tenantId?: string;
  leaseStart?: string;
  leaseEnd?: string;
  openingBalance?: number;
  rentDueDay?: number;
}

export interface PetItem {
  id: string;
  type: string;
  breed: string;
  name: string;
  weight: string;
}

export interface VehicleItem {
  id: string;
  make: string;
  model: string;
  color: string;
  plate: string;
}

export interface TenantDirectoryRecord {
  id: string;
  initials: string;
  avatarBg: string;
  firstName: string;
  lastName: string;
  preferredName: string;
  fullName: string;
  dob: string;
  gender: string;
  nationality: string;
  email: string;
  phone: string;
  alternatePhone: string;
  property: string;
  unitNumber: string;
  balanceDue: number;
  monthlyRent: number;
  securityDeposit: number;
  leaseStart: string;
  leaseEnd: string;
  rentDueDay?: number;
  status: 'Active' | 'Pending' | 'Past / Evicted';
  idType: string;
  idNumber: string;
  emergencyName: string;
  emergencyRelation: string;
  emergencyPhone: string;
  employerName: string;
  jobPosition: string;
  monthlyIncome: string;
  employmentStatus: string;
  currentAddress: string;
  previousAddress: string;
  pets: PetItem[];
  vehicles: VehicleItem[];
  photoFile?: string;
  govIdFile?: string;
  incomeProofFile?: string;
}

export type InvoiceStatusType = 'Draft' | 'Sent' | 'Partially Paid' | 'Paid' | 'Overdue' | 'Unpaid';

export interface CreatedInvoiceItem {
  id: string;
  invoiceNo: string;
  tenant: string;
  tenantId?: string;
  unitLocation: string;
  dueDate: string;
  sortOrder: number;
  lineItemsCount: number;
  lineItemsSummary: string;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  notes?: string;
  agingBucket?: string;
  status: InvoiceStatusType;
  isLateFee?: boolean;
  gracePeriodDays?: number;
  paidDate?: string;
  isOpeningBalance?: boolean;
  total?: number;
  subtotal?: number;
  tax?: number;
}

export interface LedgerEntryItem {
  id: string;
  date: string;
  resident: string;
  unit: string;
  description: string;
  entryType: 'DEBIT (Charge)' | 'CREDIT (Payment)';
  charge: number;
  payment: number;
  balance: number;
  refInvoiceNo?: string;
}

export interface ResidentOption {
  label: string;
  unitLocation: string;
  monthlyRent: number;
  phone: string;
  graceDays: number;
  lateFeeFlat: number;
  tenantId?: string;
  balanceDue?: number;
}

// ============================================================================
// INITIAL SEED DATA
// ============================================================================

export const INITIAL_PROPERTIES: PropertyRecord[] = [
  {
    id: 'prop-1',
    name: 'Property 1',
    type: 'Commercial',
    owner: 'Owner',
    address: 'Indore, Indore, Mp',
    nycBin: 'N/A',
    units: 2,
    occupancy: 100,
    revenue: '$7,000',
    status: 'Active',
    createdDate: '2026-10-25',
  },
];

export const INITIAL_UNITS: UnitRecord[] = [
  {
    id: 'unit-1',
    unitNumber: 'Room1',
    property: 'Property 1',
    floor: '1',
    beds: '1',
    baths: '1',
    sqft: '0',
    rent: '$2,000',
    tenant: 'Divyansh Pal 2',
    status: 'Occupied',
    leaseStart: '2026-01-01',
    leaseEnd: '2026-12-31',
  },
  {
    id: 'unit-2',
    unitNumber: 'R2',
    property: 'Property 1',
    floor: '1',
    beds: '2',
    baths: '2',
    sqft: '0',
    rent: '$5,000',
    tenant: 'John Doe',
    status: 'Occupied',
    leaseStart: '2026-01-01',
    leaseEnd: '2026-12-31',
  },
];

export const INITIAL_TENANTS: TenantDirectoryRecord[] = [
  {
    id: 'ten-1',
    initials: 'DP',
    avatarBg: '#65A30D',
    firstName: 'Divyansh',
    lastName: 'Pal 2',
    preferredName: 'Divyansh',
    fullName: 'Divyansh Pal 2',
    dob: '14-05-1996',
    gender: 'Male',
    nationality: 'American',
    email: 'd2@gmail.com',
    phone: '9302511540',
    alternatePhone: '(512) 555-0192',
    property: 'Property 1',
    unitNumber: 'Room1',
    balanceDue: 5000.0,
    monthlyRent: 2000,
    securityDeposit: 2000,
    leaseStart: '2026-01-01',
    leaseEnd: '2026-12-31',
    status: 'Active',
    idType: 'Driver License',
    idNumber: 'DL-9920184',
    emergencyName: 'Ramesh Pal',
    emergencyRelation: 'Parent',
    emergencyPhone: '9302511500',
    employerName: 'Google Inc.',
    jobPosition: 'Staff Engineer',
    monthlyIncome: '9500',
    employmentStatus: 'Full-Time',
    currentAddress: 'Property 1, Room1, NY',
    previousAddress: '789 Pine Rd, Austin, TX',
    pets: [{ id: 'p1', type: 'Dog', breed: 'Golden Retriever', name: 'Max', weight: '28 lbs' }],
    vehicles: [{ id: 'v1', make: 'Tesla', model: 'Model 3', color: 'Midnight Silver', plate: 'NY-8821A' }],
    photoFile: 'divyansh_photo.png',
    govIdFile: 'driver_license_scan.pdf',
    incomeProofFile: 'google_paystub_oct.pdf',
  },
  {
    id: 'ten-2',
    initials: 'DP',
    avatarBg: '#16A34A',
    firstName: 'Divyansh',
    lastName: 'Pal',
    preferredName: 'Divyansh',
    fullName: 'Divyansh Pal',
    dob: '20-08-1997',
    gender: 'Male',
    nationality: 'American',
    email: 'd1@gmail.com',
    phone: '9302511540',
    alternatePhone: '(512) 555-4321',
    property: 'Property 1',
    unitNumber: 'Room1',
    balanceDue: 2000.0,
    monthlyRent: 2000,
    securityDeposit: 2000,
    leaseStart: '2026-11-01',
    leaseEnd: '2027-10-31',
    status: 'Pending',
    idType: 'Passport',
    idNumber: 'P-4481920',
    emergencyName: 'Suresh Pal',
    emergencyRelation: 'Brother',
    emergencyPhone: '9302511599',
    employerName: 'Microsoft Corp.',
    jobPosition: 'Product Manager',
    monthlyIncome: '8200',
    employmentStatus: 'Full-Time',
    currentAddress: 'Property 1, Room1, NY',
    previousAddress: '456 Elm St, Dallas, TX',
    pets: [],
    vehicles: [],
    govIdFile: 'passport_verified.pdf',
  },
  {
    id: 'ten-3',
    initials: 'JD',
    avatarBg: '#1765F5',
    firstName: 'John',
    lastName: 'Doe',
    preferredName: 'John',
    fullName: 'John Doe',
    dob: '12-04-1992',
    gender: 'Male',
    nationality: 'American',
    email: 'john.doe@skyline.io',
    phone: '+1 (555) 819-4402',
    alternatePhone: '+1 (555) 819-4403',
    property: 'Property 1',
    unitNumber: 'R2',
    balanceDue: 1000.0,
    monthlyRent: 1000,
    securityDeposit: 1000,
    leaseStart: '2026-01-01',
    leaseEnd: '2026-12-31',
    status: 'Active',
    idType: 'Driver License',
    idNumber: 'DL-5521990',
    emergencyName: 'Jane Doe',
    emergencyRelation: 'Spouse',
    emergencyPhone: '+1 (555) 819-9999',
    employerName: 'Acme Corp',
    jobPosition: 'Consultant',
    monthlyIncome: '6500',
    employmentStatus: 'Full-Time',
    currentAddress: 'Property 1, R2, NY',
    previousAddress: '100 Main St, Austin, TX',
    pets: [],
    vehicles: [],
  },
];

export const INITIAL_LEDGER_ENTRIES: LedgerEntryItem[] = [
  {
    id: 'led-1',
    date: '2026-10-25',
    resident: 'Divyansh Pal 2',
    unit: 'Property 1 • Room1',
    description: 'Monthly Rent Assessment (Oct 2026)',
    entryType: 'DEBIT (Charge)',
    charge: 2000,
    payment: 0,
    balance: 2000,
  },
  {
    id: 'led-2',
    date: '2026-10-25',
    resident: 'Divyansh Pal 2',
    unit: 'Property 1 • Room1',
    description: 'Rent Payment via ACH (Credit)',
    entryType: 'CREDIT (Payment)',
    charge: 0,
    payment: 2000,
    balance: 0,
  },
];

// ============================================================================
// STORE STATE & LISTENER SYSTEM
// ============================================================================

const STORAGE_KEY = '@wll_pm_store_v1';

let properties: PropertyRecord[] = [...INITIAL_PROPERTIES];
let units: UnitRecord[] = [...INITIAL_UNITS];
let tenants: TenantDirectoryRecord[] = [...INITIAL_TENANTS];
let invoices: CreatedInvoiceItem[] = [];
let ledgerEntries: LedgerEntryItem[] = [...INITIAL_LEDGER_ENTRIES];

const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch (e) {
      console.warn('pmStore listener error:', e);
    }
  });
  persistToStorage();
}

async function persistToStorage() {
  try {
    const payload = JSON.stringify({
      properties,
      units,
      tenants,
      invoices,
      ledgerEntries,
    });
    await AsyncStorage.setItem(STORAGE_KEY, payload);
  } catch (err) {
    // Non-fatal, storage fallback
  }
}

async function loadFromStorage() {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed.properties) && parsed.properties.length > 0) {
        properties = parsed.properties;
      }
      if (Array.isArray(parsed.units) && parsed.units.length > 0) {
        units = parsed.units;
      }
      if (Array.isArray(parsed.tenants) && parsed.tenants.length > 0) {
        tenants = parsed.tenants;
      }
      if (Array.isArray(parsed.invoices)) {
        invoices = parsed.invoices;
      }
      if (Array.isArray(parsed.ledgerEntries) && parsed.ledgerEntries.length > 0) {
        ledgerEntries = parsed.ledgerEntries;
      }
      notifyListeners();
    }
  } catch (err) {
    // Non-fatal
  }
}

// Initial hydration
loadFromStorage();

// ============================================================================
// PM STORE ACTIONS
// ============================================================================

export const pmStore = {
  // --- Getters ---
  getProperties: (): PropertyRecord[] => [...properties],
  getUnits: (): UnitRecord[] => [...units],
  getTenants: (): TenantDirectoryRecord[] => [...tenants],
  getInvoices: (): CreatedInvoiceItem[] => [...invoices],
  getLedgerEntries: (): LedgerEntryItem[] => [...ledgerEntries],

  getResidentOptions: (): ResidentOption[] => {
    const defaultPlaceholder: ResidentOption = {
      label: 'Select Resident...',
      unitLocation: 'Select Resident...',
      monthlyRent: 1500,
      phone: '+1 (555) 000-0000',
      graceDays: 5,
      lateFeeFlat: 50,
    };

    const mapped: ResidentOption[] = tenants.map((t) => ({
      label: t.fullName,
      unitLocation: `${t.property} • Unit ${t.unitNumber}`,
      monthlyRent: t.monthlyRent || 1500,
      phone: t.phone || '+1 (555) 000-0000',
      graceDays: 5,
      lateFeeFlat: 50,
      tenantId: t.id,
      balanceDue: t.balanceDue,
    }));

    return [defaultPlaceholder, ...mapped];
  },

  getTenantPendingBalance: (tenantName: string): number => {
    const tenantInvoices = invoices.filter(
      (inv) => inv.tenant.trim().toLowerCase() === tenantName.trim().toLowerCase() && inv.status !== 'Paid'
    );
    if (tenantInvoices.length > 0) {
      return tenantInvoices.reduce((sum, inv) => sum + inv.balanceAmount, 0);
    }
    const foundTenant = tenants.find(
      (t) => t.fullName.trim().toLowerCase() === tenantName.trim().toLowerCase()
    );
    return foundTenant ? foundTenant.balanceDue : 0;
  },

  // --- Mutations ---

  setProperties: (newProps: PropertyRecord[]) => {
    properties = [...newProps];
    notifyListeners();
  },

  setUnits: (newUnits: UnitRecord[]) => {
    units = [...newUnits];
    notifyListeners();
  },

  updateProperty: (propId: string, updated: Partial<PropertyRecord>) => {
    properties = properties.map((p) => (p.id === propId ? { ...p, ...updated } : p));
    notifyListeners();
  },

  updateUnit: (unitId: string, updated: Partial<UnitRecord>) => {
    units = units.map((u) => (u.id === unitId ? { ...u, ...updated } : u));
    notifyListeners();
  },

  addProperty: (newProp: PropertyRecord) => {
    // Avoid duplicate IDs
    const filtered = properties.filter((p) => p.id !== newProp.id && p.name !== newProp.name);
    properties = [newProp, ...filtered];
    notifyListeners();
  },

  deleteProperty: (propId: string) => {
    properties = properties.filter((p) => p.id !== propId);
    notifyListeners();
  },

  deleteUnit: (unitId: string) => {
    units = units.filter((u) => u.id !== unitId);
    notifyListeners();
  },

  addUnit: (
    newUnit: UnitRecord,
    tenantDetails?: {
      firstName?: string;
      lastName?: string;
      email?: string;
      phone?: string;
      moveInDate?: string;
      openingBalance?: number;
      leaseStart?: string;
      leaseEnd?: string;
      rentDueDay?: number;
    }
  ) => {
    // Add unit
    const filteredUnits = units.filter((u) => u.id !== newUnit.id);
    units = [newUnit, ...filteredUnits];

    // If unit is occupied and tenant info is provided, link or create tenant
    if (newUnit.status === 'Occupied' && tenantDetails) {
      const fName = (tenantDetails.firstName || '').trim();
      const lName = (tenantDetails.lastName || '').trim();
      const fullName = [fName, lName].filter(Boolean).join(' ') || newUnit.tenant || 'Resident';
      const rentNumber = Number(newUnit.rent.replace(/[^0-9.]/g, '')) || 1500;
      const openingBal = Number(tenantDetails.openingBalance) || 0;
      const dueDay = tenantDetails.rentDueDay ?? newUnit.rentDueDay ?? 1;
      const lStart = tenantDetails.leaseStart || tenantDetails.moveInDate || new Date().toISOString().slice(0, 10);
      const lEnd =
        tenantDetails.leaseEnd ||
        (() => {
          const d = new Date(lStart);
          d.setFullYear(d.getFullYear() + 1);
          return d.toISOString().slice(0, 10);
        })();

      // Check if tenant already exists by email or name
      const existingIdx = tenants.findIndex(
        (t) =>
          (tenantDetails.email && t.email.toLowerCase() === tenantDetails.email.toLowerCase()) ||
          t.fullName.toLowerCase() === fullName.toLowerCase()
      );

      let tenantId = `ten-${Date.now()}`;

      if (existingIdx >= 0) {
        // Update existing tenant's unit and property alignment
        tenantId = tenants[existingIdx].id;
        tenants[existingIdx] = {
          ...tenants[existingIdx],
          property: newUnit.property,
          unitNumber: newUnit.unitNumber,
          monthlyRent: rentNumber,
          balanceDue: openingBal > 0 ? (tenants[existingIdx].balanceDue || 0) : tenants[existingIdx].balanceDue,
          leaseStart: lStart,
          leaseEnd: lEnd,
          rentDueDay: dueDay,
        };
      } else {
        // Create new tenant directory record
        const initials = (fName[0] || 'R') + (lName[0] || 'E');
        const newTenant: TenantDirectoryRecord = {
          id: tenantId,
          initials: initials.toUpperCase(),
          avatarBg: '#1765F5',
          firstName: fName || fullName,
          lastName: lName || '',
          preferredName: fName || fullName,
          fullName: fullName,
          dob: '12-04-1994',
          gender: 'Other',
          nationality: 'American',
          email: tenantDetails.email || `${fName.toLowerCase() || 'resident'}@example.com`,
          phone: tenantDetails.phone || '+1 (555) 000-0000',
          alternatePhone: '',
          property: newUnit.property,
          unitNumber: newUnit.unitNumber,
          balanceDue: openingBal,
          monthlyRent: rentNumber,
          securityDeposit: rentNumber,
          leaseStart: lStart,
          leaseEnd: lEnd,
          rentDueDay: dueDay,
          status: 'Active',
          idType: 'Driver License',
          idNumber: `ID-${Date.now().toString().slice(-6)}`,
          emergencyName: 'Emergency Contact',
          emergencyRelation: 'Relative',
          emergencyPhone: '+1 (555) 000-0000',
          employerName: 'Self-Employed / Company',
          jobPosition: 'Professional',
          monthlyIncome: String(rentNumber * 3),
          employmentStatus: 'Full-Time',
          currentAddress: `${newUnit.property}, Unit ${newUnit.unitNumber}`,
          previousAddress: '',
          pets: [],
          vehicles: [],
        };
        tenants = [newTenant, ...tenants];
      }

      // Safe duplicate prevention: Check if opening-balance invoice already exists for this tenant
      if (openingBal > 0) {
        const existingOpeningInvIdx = invoices.findIndex(
          (inv) =>
            inv.isOpeningBalance &&
            (inv.tenantId === tenantId || inv.tenant.trim().toLowerCase() === fullName.trim().toLowerCase())
        );

        if (existingOpeningInvIdx >= 0) {
          const existingInv = invoices[existingOpeningInvIdx];
          // If already paid, do not reset or touch
          if (existingInv.status !== 'Paid') {
            // Update amount if intentionally edited
            if (existingInv.totalAmount !== openingBal) {
              const diff = openingBal - existingInv.totalAmount;
              invoices[existingOpeningInvIdx] = {
                ...existingInv,
                subtotal: openingBal,
                totalAmount: openingBal,
                total: openingBal,
                balanceAmount: Math.max(0, existingInv.balanceAmount + diff),
              };

              const ledIdx = ledgerEntries.findIndex(
                (l) => l.refInvoiceNo === existingInv.invoiceNo && l.entryType === 'DEBIT (Charge)'
              );
              if (ledIdx >= 0) {
                ledgerEntries[ledIdx] = {
                  ...ledgerEntries[ledIdx],
                  charge: openingBal,
                  balance: Math.max(0, ledgerEntries[ledIdx].balance + diff),
                };
              }
            }
          }
        } else {
          const invNo = `INV-OPEN-${Math.floor(1000 + Math.random() * 9000)}`;
          const openingInvoice: CreatedInvoiceItem = {
            id: `inv-${Date.now()}`,
            invoiceNo: invNo,
            tenant: fullName,
            tenantId: tenantId,
            unitLocation: `${newUnit.property} • Unit ${newUnit.unitNumber}`,
            dueDate: lStart,
            sortOrder: 1,
            lineItemsCount: 1,
            lineItemsSummary: 'Previous Unpaid Rent (Opening Ledger Balance)',
            subtotal: openingBal,
            totalAmount: openingBal,
            tax: 0,
            total: openingBal,
            paidAmount: 0,
            balanceAmount: openingBal,
            status: 'Overdue',
            isOpeningBalance: true,
            agingBucket: '30+ Days',
          };
          invoices = [openingInvoice, ...invoices];

          const openingLedger: LedgerEntryItem = {
            id: `led-${Date.now()}`,
            date: lStart,
            resident: fullName,
            unit: `${newUnit.property} • ${newUnit.unitNumber}`,
            description: `Opening Balance Assessment (Pre-Platform Debt • ${invNo})`,
            entryType: 'DEBIT (Charge)',
            charge: openingBal,
            payment: 0,
            balance: openingBal,
            refInvoiceNo: invNo,
          };
          ledgerEntries = [openingLedger, ...ledgerEntries];
        }
      }
    }

    notifyListeners();
  },

  updateUnitStatus: (unitId: string, status: 'Vacant' | 'Occupied', tenantName?: string) => {
    units = units.map((u) => {
      if (u.id === unitId) {
        return {
          ...u,
          status,
          tenant: status === 'Vacant' ? 'Vacant' : tenantName || u.tenant,
        };
      }
      return u;
    });
    notifyListeners();
  },

  assignTenantToUnit: (unitId: string, tenantName: string, leaseStart?: string, leaseEnd?: string) => {
    const targetUnit = units.find((u) => u.id === unitId);
    if (!targetUnit) return;

    units = units.map((u) => (u.id === unitId ? { ...u, tenant: tenantName, status: 'Occupied' } : u));

    // Update tenant's property and unit
    tenants = tenants.map((t) => {
      if (t.fullName.toLowerCase() === tenantName.toLowerCase()) {
        return {
          ...t,
          property: targetUnit.property,
          unitNumber: targetUnit.unitNumber,
          leaseStart: leaseStart || t.leaseStart,
          leaseEnd: leaseEnd || t.leaseEnd,
          status: 'Active',
        };
      }
      return t;
    });

    notifyListeners();
  },

  addTenant: (newTenant: TenantDirectoryRecord) => {
    const filtered = tenants.filter((t) => t.id !== newTenant.id);
    tenants = [newTenant, ...filtered];

    // If tenant has opening balance, record in ledger and invoices if not already present
    if (newTenant.balanceDue > 0) {
      const existingOpeningInvIdx = invoices.findIndex(
        (inv) =>
          inv.isOpeningBalance &&
          (inv.tenantId === newTenant.id || inv.tenant.trim().toLowerCase() === newTenant.fullName.trim().toLowerCase())
      );

      if (existingOpeningInvIdx >= 0) {
        const existingInv = invoices[existingOpeningInvIdx];
        if (existingInv.status !== 'Paid') {
          if (existingInv.totalAmount !== newTenant.balanceDue) {
            const diff = newTenant.balanceDue - existingInv.totalAmount;
            invoices[existingOpeningInvIdx] = {
              ...existingInv,
              subtotal: newTenant.balanceDue,
              totalAmount: newTenant.balanceDue,
              total: newTenant.balanceDue,
              balanceAmount: Math.max(0, existingInv.balanceAmount + diff),
            };

            const ledIdx = ledgerEntries.findIndex(
              (l) => l.refInvoiceNo === existingInv.invoiceNo && l.entryType === 'DEBIT (Charge)'
            );
            if (ledIdx >= 0) {
              ledgerEntries[ledIdx] = {
                ...ledgerEntries[ledIdx],
                charge: newTenant.balanceDue,
                balance: Math.max(0, ledgerEntries[ledIdx].balance + diff),
              };
            }
          }
        }
      } else {
        const invNo = `INV-OPEN-${Math.floor(1000 + Math.random() * 9000)}`;
        const openingInvoice: CreatedInvoiceItem = {
          id: `inv-${Date.now()}`,
          invoiceNo: invNo,
          tenant: newTenant.fullName,
          tenantId: newTenant.id,
          unitLocation: `${newTenant.property} • Unit ${newTenant.unitNumber}`,
          dueDate: newTenant.leaseStart || new Date().toISOString().slice(0, 10),
          sortOrder: 1,
          lineItemsCount: 1,
          lineItemsSummary: 'Previous Outstanding Rent Balance',
          subtotal: newTenant.balanceDue,
          totalAmount: newTenant.balanceDue,
          tax: 0,
          total: newTenant.balanceDue,
          paidAmount: 0,
          balanceAmount: newTenant.balanceDue,
          status: 'Overdue',
          isOpeningBalance: true,
          agingBucket: '30+ Days',
        };
        invoices = [openingInvoice, ...invoices];

        const openingLedger: LedgerEntryItem = {
          id: `led-${Date.now()}`,
          date: newTenant.leaseStart || new Date().toISOString().slice(0, 10),
          resident: newTenant.fullName,
          unit: `${newTenant.property} • ${newTenant.unitNumber}`,
          description: `Opening Balance (Initial Debt • ${invNo})`,
          entryType: 'DEBIT (Charge)',
          charge: newTenant.balanceDue,
          payment: 0,
          balance: newTenant.balanceDue,
          refInvoiceNo: invNo,
        };
        ledgerEntries = [openingLedger, ...ledgerEntries];
      }
    }

    notifyListeners();
  },

  createInvoice: (newInv: CreatedInvoiceItem) => {
    invoices = [newInv, ...invoices];

    // Update tenant's balanceDue
    tenants = tenants.map((t) => {
      if (t.fullName.trim().toLowerCase() === newInv.tenant.trim().toLowerCase()) {
        return {
          ...t,
          balanceDue: (t.balanceDue || 0) + newInv.balanceAmount,
        };
      }
      return t;
    });

    // Add double-entry debit entry in ledger
    const prevBalance = pmStore.getTenantPendingBalance(newInv.tenant);
    const ledgerRow: LedgerEntryItem = {
      id: `led-${Date.now()}`,
      date: newInv.dueDate || new Date().toISOString().slice(0, 10),
      resident: newInv.tenant,
      unit: newInv.unitLocation,
      description: `Invoice ${newInv.invoiceNo} — ${newInv.lineItemsSummary || 'Rent Charge'} (Debit)`,
      entryType: 'DEBIT (Charge)',
      charge: newInv.total ?? newInv.totalAmount ?? 0,
      payment: 0,
      balance: prevBalance,
      refInvoiceNo: newInv.invoiceNo,
    };
    ledgerEntries = [ledgerRow, ...ledgerEntries];

    notifyListeners();
  },

  // FIFO Payment Allocation
  recordPayment: (payment: {
    resident: string;
    unit?: string;
    amount: number;
    channel: string;
    date?: string;
    notes?: string;
  }) => {
    let remainingPayment = payment.amount;
    const residentName = payment.resident.trim().toLowerCase();

    // 1. Get unpaid invoices for resident, oldest / opening first (FIFO)
    const residentInvoices = invoices
      .filter((inv) => inv.tenant.trim().toLowerCase() === residentName && inv.status !== 'Paid')
      .sort((a, b) => {
        if (a.isOpeningBalance && !b.isOpeningBalance) return -1;
        if (!a.isOpeningBalance && b.isOpeningBalance) return 1;
        return (a.sortOrder || 0) - (b.sortOrder || 0);
      });

    const settledMap = new Map<string, { balanceAmount: number; status: InvoiceStatusType; paidDate?: string }>();

    for (const inv of residentInvoices) {
      if (remainingPayment <= 0) break;
      if (remainingPayment >= inv.balanceAmount) {
        remainingPayment -= inv.balanceAmount;
        settledMap.set(inv.id, {
          balanceAmount: 0,
          status: 'Paid',
          paidDate: payment.date || new Date().toISOString().slice(0, 10),
        });
      } else {
        const newBal = inv.balanceAmount - remainingPayment;
        remainingPayment = 0;
        settledMap.set(inv.id, {
          balanceAmount: newBal,
          status: 'Partially Paid',
        });
      }
    }

    invoices = invoices.map((inv) => {
      const update = settledMap.get(inv.id);
      return update ? { ...inv, ...update } : inv;
    });

    // 2. Update tenant balance
    tenants = tenants.map((t) => {
      if (t.fullName.trim().toLowerCase() === residentName) {
        const updatedBal = Math.max(0, (t.balanceDue || 0) - payment.amount);
        return { ...t, balanceDue: updatedBal };
      }
      return t;
    });

    // 3. Add CREDIT entry to ledger
    const tenantNewBalance = pmStore.getTenantPendingBalance(payment.resident);
    const ledgerRow: LedgerEntryItem = {
      id: `led-${Date.now()}`,
      date: payment.date || new Date().toISOString().slice(0, 10),
      resident: payment.resident,
      unit: payment.unit || 'Assigned Unit',
      description: `Payment via ${payment.channel} (Credit) — ${payment.notes || 'Rent Payment'}`,
      entryType: 'CREDIT (Payment)',
      charge: 0,
      payment: payment.amount,
      balance: tenantNewBalance,
    };
    ledgerEntries = [ledgerRow, ...ledgerEntries];

    notifyListeners();
  },

  // Reset helper for testing
  resetToDefaults: () => {
    properties = [...INITIAL_PROPERTIES];
    units = [...INITIAL_UNITS];
    tenants = [...INITIAL_TENANTS];
    invoices = [];
    ledgerEntries = [...INITIAL_LEDGER_ENTRIES];
    notifyListeners();
  },
};

// ============================================================================
// REACT HOOKS FOR SYNCHRONOUS SUBSCRIPTIONS
// ============================================================================

export function useProperties(): [PropertyRecord[], (prop: PropertyRecord) => void] {
  const [data, setData] = useState<PropertyRecord[]>(pmStore.getProperties());
  useEffect(() => {
    const handler = () => setData(pmStore.getProperties());
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);
  return [data, pmStore.addProperty];
}

export function useUnits(): [
  UnitRecord[],
  typeof pmStore.addUnit,
  typeof pmStore.updateUnitStatus,
  typeof pmStore.assignTenantToUnit
] {
  const [data, setData] = useState<UnitRecord[]>(pmStore.getUnits());
  useEffect(() => {
    const handler = () => setData(pmStore.getUnits());
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);
  return [data, pmStore.addUnit, pmStore.updateUnitStatus, pmStore.assignTenantToUnit];
}

export function useTenants(): [TenantDirectoryRecord[], typeof pmStore.addTenant] {
  const [data, setData] = useState<TenantDirectoryRecord[]>(pmStore.getTenants());
  useEffect(() => {
    const handler = () => setData(pmStore.getTenants());
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);
  return [data, pmStore.addTenant];
}

export function useRentInvoices(): [CreatedInvoiceItem[], typeof pmStore.createInvoice] {
  const [data, setData] = useState<CreatedInvoiceItem[]>(pmStore.getInvoices());
  useEffect(() => {
    const handler = () => setData(pmStore.getInvoices());
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);
  return [data, pmStore.createInvoice];
}

export function useRentLedger(): [LedgerEntryItem[], typeof pmStore.recordPayment] {
  const [data, setData] = useState<LedgerEntryItem[]>(pmStore.getLedgerEntries());
  useEffect(() => {
    const handler = () => setData(pmStore.getLedgerEntries());
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);
  return [data, pmStore.recordPayment];
}

export function useResidentOptions(): ResidentOption[] {
  const [options, setOptions] = useState<ResidentOption[]>(pmStore.getResidentOptions());
  useEffect(() => {
    const handler = () => setOptions(pmStore.getResidentOptions());
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);
  return options;
}
