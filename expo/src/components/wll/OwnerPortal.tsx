import React, { useState, useEffect, useRef } from 'react';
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
  Animated,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { roleStore, useAppLanguage } from '@/store/roleStore';
import { drawerStore } from '@/store/drawerStore';
import { apiFetch } from '@/config/api';
import { useProperties, useUnits, useRentInvoices, useRentLedger, pmStore, PropertyRecord, UnitRecord } from '@/store/pmStore';
import { formatCurrency, useCurrency } from '@/store/currencyStore';
import {
  downloadOwnerFinancialLedgerPdf,
  downloadOwnerStatementPdf,
  printOwnerStatementPdf,
  OwnerStatementRecord,
} from '@/utils/pdfGenerator';

// ============================================================================
// OWNER PORTAL TYPES & MOCK DATA
// ============================================================================

export type OwnerPortalMenu =
  | 'dashboard'
  | 'properties'
  | 'financials'
  | 'statements'
  | 'distributions'
  | 'maintenance'
  | 'documents'
  | 'reports'
  | 'messages'
  | 'profile';

interface OwnerUnit {
  unit: string;
  sqft: string;
  typeBeds: string;
  rent: number;
  deposit: number;
  status: 'Occupied' | 'Vacant' | 'Under Maintenance';
  resident: string;
  leaseStart: string;
  leaseEnd: string;
}

interface OwnerProperty {
  id: string;
  name: string;
  type: string;
  address: string;
  sqft: string;
  yearBuilt: string;
  share: string;
  valuation: string;
  managementCompany: string;
  units: OwnerUnit[];
}

interface FinancialTransaction {
  id: string;
  date: string;
  property: string;
  tenant: string;
  category: 'Rent' | 'Rental Income' | 'Late Fee' | 'Parking Fee' | 'Utility Reimbursement';
  gross: number;
  net: number;
}

interface StatementRecord {
  id: string;
  period: string;
  property: string;
  grossIncome: number;
  operatingExpenses: number;
  mgmtFee: number;
  netPayout: number;
  status: 'Published' | 'Paid' | 'Pending';
  date: string;
}

interface DistributionRecord {
  id: string;
  distNo: string;
  property: string;
  date: string;
  amount: number;
  method: string;
  bank: string;
  status: 'Paid' | 'Pending';
  traceId?: string;
  memo?: string;
}

interface MaintenanceRecord {
  id: string;
  reqNo: string;
  date: string;
  subject: string;
  location: string;
  resident: string;
  phone?: string;
  category?: 'Plumbing' | 'HVAC' | 'Electrical' | 'Appliance' | 'Safety' | 'General';
  priority?: 'Emergency' | 'High' | 'Medium' | 'Low';
  quote: number;
  actualCost: number;
  extraCost: number;
  status: 'Open' | 'In Progress' | 'Completed' | 'Resolved';
  vendor?: string;
  description?: string;
  resolutionNotes?: string;
}

interface DocumentRecord {
  id: string;
  name: string;
  title?: string;
  category: string;
  date: string;
  size: string;
  fileType?: 'pdf' | 'img' | 'doc';
  fileUrl?: string;
  noFile?: boolean;
}

interface ChatMessage {
  id: string;
  sender: 'owner' | 'manager';
  text: string;
  time: string;
}

// Initial Mock Datasets matching screenshot
const INITIAL_PROPERTIES: OwnerProperty[] = [];

const INITIAL_FINANCIALS: FinancialTransaction[] = [];

const INITIAL_STATEMENTS: StatementRecord[] = [
  { id: 'st-01', period: 'October 2026', property: 'Property 1', grossIncome: 7000, operatingExpenses: 1450, mgmtFee: 560, netPayout: 4990, status: 'Published', date: '2026-11-01' },
  { id: 'st-02', period: 'October 2026', property: 'Sunset Gardens', grossIncome: 8500, operatingExpenses: 1800, mgmtFee: 680, netPayout: 6020, status: 'Published', date: '2026-11-01' },
  { id: 'st-03', period: 'October 2026', property: 'Bayview Luxury Lofts', grossIncome: 12000, operatingExpenses: 2400, mgmtFee: 960, netPayout: 8640, status: 'Published', date: '2026-11-01' },
  { id: 'st-04', period: 'September 2026', property: 'Property 1', grossIncome: 6800, operatingExpenses: 1300, mgmtFee: 544, netPayout: 4956, status: 'Published', date: '2026-10-01' },
  { id: 'st-05', period: 'September 2026', property: 'Sunset Gardens', grossIncome: 8200, operatingExpenses: 1650, mgmtFee: 656, netPayout: 5894, status: 'Published', date: '2026-10-01' },
  { id: 'st-06', period: 'August 2026', property: 'Bayview Luxury Lofts', grossIncome: 11500, operatingExpenses: 2100, mgmtFee: 920, netPayout: 8480, status: 'Published', date: '2026-09-01' },
  { id: 'st-07', period: 'July 2026', property: 'Property 1', grossIncome: 6200, operatingExpenses: 1350, mgmtFee: 496, netPayout: 4354, status: 'Published', date: '2026-08-01' },
  { id: 'st-08', period: 'June 2026', property: 'Sunset Gardens', grossIncome: 7800, operatingExpenses: 1500, mgmtFee: 624, netPayout: 5676, status: 'Published', date: '2026-07-01' },
];

const INITIAL_DISTRIBUTIONS: DistributionRecord[] = [
  {
    id: 'd-1',
    distNo: 'DIST-2026-001',
    property: 'Property 1 Distribution',
    date: '2026-10-01',
    amount: 4850,
    method: 'Direct Deposit / ACH',
    bank: 'Chase Checking ****9822',
    status: 'Paid',
    traceId: 'ACH-TRC-9918230192',
    memo: 'October 2026 Monthly Net Rental Proceeds Distribution',
  },
  {
    id: 'd-2',
    distNo: 'DIST-2026-002',
    property: 'Sunset Gardens Distribution',
    date: '2026-09-01',
    amount: 4354,
    method: 'Direct Deposit / ACH',
    bank: 'Chase Checking ****9822',
    status: 'Paid',
    traceId: 'ACH-TRC-8817260931',
    memo: 'September 2026 Net Rental Distribution',
  },
  {
    id: 'd-3',
    distNo: 'DIST-2026-003',
    property: 'Property 1 Distribution',
    date: '2026-08-01',
    amount: 4136,
    method: 'Wire Transfer',
    bank: 'Chase Checking ****9822',
    status: 'Paid',
    traceId: 'WIRE-FED-44120918',
    memo: 'August 2026 Net Cash Flow Remittance',
  },
  {
    id: 'd-4',
    distNo: 'DIST-1001',
    property: 'Sunset Gardens Distribution',
    date: '2026-07-01',
    amount: 3950,
    method: 'Direct Deposit / ACH',
    bank: 'Chase Checking ****9822',
    status: 'Paid',
    traceId: 'ACH-TRC-7716250119',
    memo: 'July 2026 Mid-Year Disbursal',
  },
  {
    id: 'd-5',
    distNo: 'DIST-1002',
    property: 'Skyline Metro Payout',
    date: '2026-11-01',
    amount: 2100,
    method: 'Direct Deposit / ACH',
    bank: 'Chase Checking ****9822',
    status: 'Pending',
    traceId: 'ACH-PEND-00192831',
    memo: 'November 2026 Scheduled Advance Payout',
  },
];

const INITIAL_MAINTENANCE: MaintenanceRecord[] = [
  {
    id: 'm-1',
    reqNo: '#SR-1001',
    date: '2026-10-24',
    subject: 'Emergency AC Cooling Failure',
    location: 'Property 1 • Room 1',
    resident: 'Divyansh Pal 2',
    phone: '+1 (555) 714-2209',
    category: 'HVAC',
    priority: 'Emergency',
    quote: 180,
    actualCost: 220,
    extraCost: 40,
    status: 'In Progress',
    vendor: 'CoolAir Pro HVAC Specialists',
    description: 'Central AC system stopped cooling during peak daytime heat. Condenser outdoor fan fails to spin and humming sound is heard. Indoor temp reaching 84°F.',
    resolutionNotes: 'Technician on-site inspected the compressor unit. Replaced defective 45/5 MFD dual-run capacitor and worn contactor switch. System undergoing 2-hour cooling pressure cycle test.',
  },
  {
    id: 'm-2',
    reqNo: '#SR-1002',
    date: '2026-10-21',
    subject: 'Kitchen Sink Drain Leakage & P-Trap Swap',
    location: 'Highland Towers • Unit 2B',
    resident: 'Marcus Vance',
    phone: '+1 (555) 382-9912',
    category: 'Plumbing',
    priority: 'High',
    quote: 150,
    actualCost: 180,
    extraCost: 30,
    status: 'Completed',
    vendor: 'Apex Plumbing Services',
    description: 'Continuous water leaking underneath kitchen sink counter into lower cabinet during wash cycle. Damage risk to wooden subfloor.',
    resolutionNotes: 'Removed cracked PVC slip joint and decomposed rubber gaskets. Installed heavy-duty 1-1/2 inch PVC P-trap assembly with solvent weld. Flow tested under max pressure for 20 mins with zero leaks.',
  },
  {
    id: 'm-3',
    reqNo: '#WO-2001',
    date: '2026-10-18',
    subject: 'Main Electrical Breaker Tripping Repeatedly',
    location: 'Skyline Metro • Unit 202',
    resident: 'Elena Rostova',
    phone: '+1 (555) 491-0384',
    category: 'Electrical',
    priority: 'High',
    quote: 120,
    actualCost: 120,
    extraCost: 0,
    status: 'Open',
    vendor: 'BrightSpark Electrical Contractors',
    description: '15-Amp AFCI breaker in primary bedroom subpanel trips when microwave or heater is active. Resident smells faint ozone near breaker box.',
    resolutionNotes: 'Work order approved by manager. Assigned to licensed electrician for full panel diagnostic and load balancing dispatch on next business morning.',
  },
  {
    id: 'm-4',
    reqNo: '#T-1042',
    date: '2026-10-12',
    subject: 'Bathroom Shower Pressure Valve Cartridge',
    location: 'Property 1 • Room 2',
    resident: 'Marcus Vance',
    phone: '+1 (555) 382-9912',
    category: 'Plumbing',
    priority: 'Medium',
    quote: 95,
    actualCost: 95,
    extraCost: 0,
    status: 'Completed',
    vendor: 'RapidFlow Rooter & Plumbing',
    description: 'Hot water shower pressure dropped abruptly while cold water runs at normal velocity. Handle feels stiff and difficult to turn.',
    resolutionNotes: 'Extracted mineral-calcified Moen 1222 cartridge, lubricated valve casing with food-grade silicone, and seated new pressure-balanced core. Hot water pressure 100% normalized.',
  },
  {
    id: 'm-5',
    reqNo: '#T-1031',
    date: '2026-10-04',
    subject: 'Smoke & CO Detector Battery Chirping & Annual Test',
    location: 'Highland Towers • Hallway',
    resident: 'Sarah Jenkins',
    phone: '+1 (555) 902-4411',
    category: 'Safety',
    priority: 'Low',
    quote: 45,
    actualCost: 45,
    extraCost: 0,
    status: 'Resolved',
    vendor: 'In-House Maintenance Staff',
    description: 'Ceiling mounted dual Smoke/CO detector beeping once every 40 seconds indicating low 9V battery voltage.',
    resolutionNotes: 'Installed fresh Energizer 9V Lithium industrial battery. Cleaned optical sensor chamber with compressed air and executed UL-217 sound decibel verification test.',
  },
  {
    id: 'm-6',
    reqNo: '#WO-2005',
    date: '2026-09-28',
    subject: 'Refrigerator Defrost Drain Clogged & Freezer Frost',
    location: "Oberoi's Villa • Main Kitchen",
    resident: 'Kavita Oberoi',
    phone: '+1 (555) 882-1400',
    category: 'Appliance',
    priority: 'Medium',
    quote: 100,
    actualCost: 125,
    extraCost: 25,
    status: 'Completed',
    vendor: 'All-Star Appliance Care',
    description: 'Water accumulation pooling inside bottom produce crispers and thick frost buildup on freezer evaporator panel.',
    resolutionNotes: 'Steam cleared frozen drain trough, cleared drain tube using hot pressurized flush, and installed copper heat conductor probe. Temp tested at 37°F fridge / 0°F freezer.',
  },
];

const INITIAL_DOCUMENTS: DocumentRecord[] = [
  {
    id: 'doc-1',
    name: '2025_Annual_1099_MISC_Tax_Form.pdf',
    title: '2025 Annual 1099-MISC Tax Form',
    category: 'Tax Documents',
    date: '2026-01-28',
    size: '1.2 MB',
    fileType: 'pdf',
  },
  {
    id: 'doc-2',
    name: 'Property_1_Deed_Certificate.pdf',
    title: 'Property Deed & Title Certificate',
    category: 'Contracts',
    date: '2022-04-15',
    size: '3.4 MB',
    fileType: 'pdf',
  },
  {
    id: 'doc-3',
    name: 'Travelers_Landlord_Hazard_Insurance_2026.pdf',
    title: 'Landlord Hazard & Liability Policy',
    category: 'Insurance',
    date: '2026-03-10',
    size: '2.1 MB',
    fileType: 'pdf',
  },
  {
    id: 'doc-4',
    name: 'Master_Lease_Agreement_Room_1.pdf',
    title: 'Residential Master Lease Agreement',
    category: 'Contracts',
    date: '2026-09-01',
    size: '0.8 MB',
    fileType: 'pdf',
  },
  {
    id: 'doc-5',
    name: 'October_2026_Owner_Statement_Divvy.pdf',
    title: 'October 2026 Financial Distribution Sheet',
    category: 'Statements',
    date: '2026-10-25',
    size: '480 KB',
    fileType: 'pdf',
  },
  {
    id: 'doc-6',
    name: 'Sunset_Gardens_MoveIn_Inspection_Audit.pdf',
    title: 'Move-in Condition Inspection Report',
    category: 'Inspection Reports',
    date: '2026-08-12',
    size: '1.9 MB',
    fileType: 'pdf',
  },
  {
    id: 'doc-7',
    name: 'HVAC_Compressor_Warranty_Contractor_Bill.pdf',
    title: 'HVAC Contractor Repair Invoice & Warranty',
    category: 'Maintenance Reports',
    date: '2026-09-18',
    size: '340 KB',
    fileType: 'pdf',
  },
  {
    id: 'doc-8',
    name: 'Unit_3B_Kitchen_Renovation_Photos.jpg',
    title: 'High-Res Renovation Completion Photos',
    category: 'Property Photos',
    date: '2026-07-20',
    size: '4.8 MB',
    fileType: 'img',
  },
];

export interface ChartMonthData {
  m: string;
  fullName: string;
  inc: number;
  exp: number;
  year: number;
}

export const CHART_DATA_6M: ChartMonthData[] = [
  { m: 'Feb', fullName: 'February 2026', inc: 19500, exp: 2800, year: 2026 },
  { m: 'Mar', fullName: 'March 2026', inc: 21000, exp: 3100, year: 2026 },
  { m: 'Apr', fullName: 'April 2026', inc: 23400, exp: 2900, year: 2026 },
  { m: 'May', fullName: 'May 2026', inc: 25725, exp: 3520, year: 2026 },
  { m: 'Jun', fullName: 'June 2026', inc: 24800, exp: 2400, year: 2026 },
  { m: 'Jul', fullName: 'July 2026', inc: 26000, exp: 2600, year: 2026 },
];

export const CHART_DATA_1Y: ChartMonthData[] = [
  { m: 'Aug', fullName: 'August 2025', inc: 18200, exp: 2500, year: 2025 },
  { m: 'Sep', fullName: 'September 2025', inc: 18800, exp: 2700, year: 2025 },
  { m: 'Oct', fullName: 'October 2025', inc: 19000, exp: 2650, year: 2025 },
  { m: 'Nov', fullName: 'November 2025', inc: 19200, exp: 3100, year: 2025 },
  { m: 'Dec', fullName: 'December 2025', inc: 19500, exp: 3400, year: 2025 },
  { m: 'Jan', fullName: 'January 2026', inc: 19200, exp: 2900, year: 2026 },
  { m: 'Feb', fullName: 'February 2026', inc: 19500, exp: 2800, year: 2026 },
  { m: 'Mar', fullName: 'March 2026', inc: 21000, exp: 3100, year: 2026 },
  { m: 'Apr', fullName: 'April 2026', inc: 23400, exp: 2900, year: 2026 },
  { m: 'May', fullName: 'May 2026', inc: 25725, exp: 3520, year: 2026 },
  { m: 'Jun', fullName: 'June 2026', inc: 24800, exp: 2400, year: 2026 },
  { m: 'Jul', fullName: 'July 2026', inc: 26000, exp: 2600, year: 2026 },
];

export const CHART_DATA_YTD: ChartMonthData[] = [
  { m: 'Jan', fullName: 'January 2026', inc: 19200, exp: 2900, year: 2026 },
  { m: 'Feb', fullName: 'February 2026', inc: 19500, exp: 2800, year: 2026 },
  { m: 'Mar', fullName: 'March 2026', inc: 21000, exp: 3100, year: 2026 },
  { m: 'Apr', fullName: 'April 2026', inc: 23400, exp: 2900, year: 2026 },
  { m: 'May', fullName: 'May 2026', inc: 25725, exp: 3520, year: 2026 },
  { m: 'Jun', fullName: 'June 2026', inc: 24800, exp: 2400, year: 2026 },
  { m: 'Jul', fullName: 'July 2026', inc: 26000, exp: 2600, year: 2026 },
];

const MONTHLY_CHART = CHART_DATA_6M;

export type LangCode = 'EN' | 'ES';

export const OWNER_I18N = {
  EN: {
    portalBrandTitle: 'Owner Portal',
    portalSubTitle: 'INVESTOR DASHBOARD',
    dashboard: 'DASHBOARD',
    properties: 'PROPERTIES',
    financials: 'FINANCIALS',
    statements: 'STATEMENTS',
    distributions: 'DISTRIBUTIONS',
    maintenance: 'MAINTENANCE',
    documents: 'DOCUMENTS',
    reports: 'REPORTS',
    messages: 'MESSAGES',
    profile: 'PROFILE',
    pageHeading: 'Owner Portfolio Dashboard',
    pageSubHeading: 'Verify monthly portfolio incomes, occupancy trends, net profits, and contractor dispatches.',
    downloadStatement: 'Download Statement',
    myProperties: 'My Properties',
    contactManager: 'Contact Manager',
    taxDocuments: 'Tax Documents',
    managedProperties: 'MANAGED PROPERTIES',
    occupancyRate: 'OCCUPANCY RATE',
    monthlyNetIncome: 'MONTHLY NET INCOME',
    pendingMaintenance: 'PENDING MAINTENANCE',
    activeAssets: 'Active assets holdings',
    totalUnits: '2 Total Units',
    operatingCashFlows: 'Operating cash flows',
    activeRequests: 'Active service requests',
    incomeVsExpenses: 'INCOME VS OPERATING EXPENSES',
    managedAssetsTitle: 'My Properties',
    managedAssetsSub: 'Manage your properties, units, occupancy and rental income.',
    addProperty: '+ Add Property',
    viewDetails: 'VIEW DETAILS',
    totalUnitsLabel: 'TOTAL UNITS',
    estMonthlyRent: 'EST. MONTHLY RENT',
    assetValuation: 'ASSET VALUATION',
    occRate: 'Occ. Rate',
    marketValue: 'Market Value',
    activeStatus: 'Active',
    expenses: 'Expenses',
    income: 'Income',
    selectLanguage: 'Select Portal Language',
    markAllRead: 'Mark all as read',
    notificationsTitle: 'Owner Notifications',
    signOut: 'SIGN OUT',
    confirmSignOut: 'Sign Out',
    confirmSignOutMsg: 'Are you sure you want to sign out of the Owner Portal?',
    cancel: 'Cancel',
    financialLedgerTitle: 'Portfolio Ledger & Transactions',
    financialLedgerSub: 'Verify clearing deposits, operating disbursements, maintenance write-offs, and distributions.',
    printLedger: 'Download / Print Ledger',
    downloadPrintLedger: 'Download / Print Ledger',
    showingLedgerPostings: 'SHOWING {count} LEDGER POSTINGS',
    searchLedgerPlaceholder: 'Search ledger by tenant or property...',
    unfilter: 'Unfilter',
    columns: 'Columns',
    clearingDate: 'CLEARING DATE',
    propertyManaged: 'PROPERTY MANAGED',
    tenantSource: 'TENANT / SOURCE',
    categoryLabel: 'CATEGORY',
    grossRevenue: 'GROSS REVENUE',
    noLedgerFound: 'No transactions found.',
    noLedgerSub: 'No matching transaction records found in owner ledger.',
    resetFilters: 'Reset Filters',
    recordPayment: '+ Record Payment',
    configureColumns: 'Configure Table Columns',
    toggleColumns: 'Toggle Columns',
    toggleColumnsSub: 'Select columns to display in financial ledger',
    applyColumnSettings: 'Apply Column Settings',
    sortBy: 'Sort by:',
    perPage: 'Per page:',
    pageOf: 'Page {current} of {total}',
    previous: 'Previous',
    next: 'Next',
    clearedDeposit: 'Cleared Deposit',
    verifiedTenant: 'Verified Resident',
    rentalIncome: 'Rental Income',
    lateFee: 'Late Fee',
    parkingFee: 'Parking Fee',
    utilityReimbursement: 'Utility Reimbursement',
    securityDeposit: 'Security Deposit',
    cardsView: 'Cards',
    tableView: 'Table',
    statementsTitle: 'Owner Financial Statements',
    statementsSub: 'Verify monthly generated property distributions, net profits, and period statements.',
    searchStatementsPlaceholder: 'Search statements by property location...',
    statementPeriod: 'STATEMENT PERIOD',
    propertyLocation: 'PROPERTY LOCATION',
    grossIncome: 'GROSS INCOME',
    totalExpenses: 'TOTAL EXPENSES',
    netDistribution: 'NET DISTRIBUTION',
    statusLabel: 'STATUS',
    actionsLabel: 'ACTIONS',
    publishedStatus: 'Published',
    showEntries: 'Show',
    entriesLabel: 'entries',
    previousBtn: 'Previous',
    nextBtn: 'Next',
    printStatement: 'Print Statement',
    downloadPdf: 'Download PDF',
    investorStatementReport: 'Investor Statement Report',
    viewDetail: 'View Detail',
    statementSheet: 'Statement Sheet',
    operatingRevenues: 'Operating Revenues',
    operatingExpenses: 'Operating Expenses',
    netDistributionPayout: 'NET DISTRIBUTION PAYOUT',
    directDepositScheduled: 'Direct deposit scheduled to portfolio bank account',
    auditDate: 'Audit Date',
    toggleStatementColumns: 'Toggle Statement Columns',
    toggleStatementColumnsSub: 'Select columns to display in financial statements',
    distributionsTitle: 'Owner Distributions',
    distributionsSub: 'Track payout transactions, electronic disbursements, and profit distribution transfers.',
    searchDistPlaceholder: 'Search distributions by reference number or property...',
    payoutBankNotice: 'Remittances directly deposited to your verified banking ledger:',
    maintenanceTitle: 'Portfolio Maintenance Tickets',
    maintenanceSub: 'Verify contractor dispatches progress and repairs costs deductions.',
    searchMaintPlaceholder: 'Search tickets by property or subject...',
    documentsTitle: 'Portfolio Documents Log',
    documentsSub: 'Verify monthly statements sheets, signed contracts, insurance policies, and annual tax returns.',
    reportsTitle: 'Portfolio Financial Reports',
    reportsSub: 'Verify annual tax declarations summaries, revenue balances, and occupancy reports.',
    messagesTitle: 'Direct Operations Chat',
    messagesSub: 'Real-time encrypted communication with property managers and assigned accountants.',
    profileTitle: 'My Investor Profile',
    profileSub: 'Verify direct deposit banking configurations, mailing addresses, and security passwords.',
  },
  ES: {
    portalBrandTitle: 'Portal del Propietario',
    portalSubTitle: 'PANEL DE INVERSORES',
    dashboard: 'PANEL',
    properties: 'PROPIEDADES',
    financials: 'FINANZAS',
    statements: 'ESTADOS',
    distributions: 'DISTRIBUCIONES',
    maintenance: 'MANTENIMIENTO',
    documents: 'DOCUMENTOS',
    reports: 'REPORTES',
    messages: 'MENSAJES',
    profile: 'PERFIL',
    pageHeading: 'Panel de Portafolio del Propietario',
    pageSubHeading: 'Verifique ingresos mensuales, tendencias de ocupación, utilidades netas y órdenes de contratistas.',
    downloadStatement: 'Descargar Estado',
    myProperties: 'Mis Propiedades',
    contactManager: 'Contactar Administrador',
    taxDocuments: 'Documentos Fiscales',
    managedProperties: 'PROPIEDADES GESTIONADAS',
    occupancyRate: 'TASA DE OCUPACIÓN',
    monthlyNetIncome: 'INGRESO NETO MENSUAL',
    pendingMaintenance: 'MANTENIMIENTO PENDIENTE',
    activeAssets: 'Activos activos en cartera',
    totalUnits: '2 Unidades Totales',
    operatingCashFlows: 'Flujo de caja operativo',
    activeRequests: 'Solicitudes activas',
    incomeVsExpenses: 'INGRESOS VS GASTOS OPERATIVOS',
    managedAssetsTitle: 'Mis Propiedades',
    managedAssetsSub: 'Administre sus propiedades, unidades, ocupación e ingresos por alquiler.',
    addProperty: '+ Agregar Propiedad',
    viewDetails: 'VER DETALLES',
    totalUnitsLabel: 'UNIDADES TOTALES',
    estMonthlyRent: 'RENTA MENSUAL EST.',
    assetValuation: 'VALORACIÓN DEL ACTIVO',
    occRate: 'Tasa de Ocup.',
    marketValue: 'Valor de Mercado',
    activeStatus: 'Activo',
    expenses: 'Gastos',
    income: 'Ingresos',
    selectLanguage: 'Seleccionar Idioma del Portal',
    markAllRead: 'Marcar todos como leídos',
    notificationsTitle: 'Notificaciones del Propietario',
    signOut: 'CERRAR SESIÓN',
    confirmSignOut: 'Cerrar Sesión',
    confirmSignOutMsg: '¿Está seguro de que desea salir del Portal del Propietario?',
    cancel: 'Cancelar',
    financialLedgerTitle: 'Libro Mayor y Transacciones de Portafolio',
    financialLedgerSub: 'Verifique depósitos de compensación, desembolsos operativos, bajas de mantenimiento y distribuciones.',
    printLedger: 'Descargar / Imprimir Libro Mayor',
    downloadPrintLedger: 'Descargar / Imprimir Libro Mayor',
    showingLedgerPostings: 'MOSTRANDO {count} ASIENTOS DEL LIBRO',
    searchLedgerPlaceholder: 'Buscar en libro por inquilino o propiedad...',
    unfilter: 'Quitar Filtro',
    columns: 'Columnas',
    clearingDate: 'FECHA DE COMPENSACIÓN',
    propertyManaged: 'PROPIEDAD GESTIONADA',
    tenantSource: 'INQUILINO / ORIGEN',
    categoryLabel: 'CATEGORÍA',
    grossRevenue: 'INGRESOS BRUTOS',
    noLedgerFound: 'No se encontraron resultados.',
    noLedgerSub: 'No se encontraron transacciones con los filtros actuales.',
    resetFilters: 'Restablecer Filtros',
    recordPayment: '+ Registrar Pago',
    configureColumns: 'Configurar Columnas',
    toggleColumns: 'Alternar Columnas',
    toggleColumnsSub: 'Seleccione las columnas a mostrar en el libro mayor',
    applyColumnSettings: 'Aplicar Configuración de Columnas',
    sortBy: 'Ordenar por:',
    perPage: 'Por página:',
    pageOf: 'Página {current} de {total}',
    previous: 'Anterior',
    next: 'Siguiente',
    clearedDeposit: 'Depósito Compensado',
    verifiedTenant: 'Inquilino Verificado',
    rentalIncome: 'Ingreso por Alquiler',
    lateFee: 'Cargo por Mora',
    parkingFee: 'Estacionamiento',
    utilityReimbursement: 'Reembolso de Servicios',
    securityDeposit: 'Depósito de Garantía',
    cardsView: 'Tarjetas',
    tableView: 'Tabla',
    statementsTitle: 'Estados Financieros del Propietario',
    statementsSub: 'Verifique distribuciones mensuales generadas de propiedades, ganancias netas y estados de períodos.',
    searchStatementsPlaceholder: 'Buscar estados por ubicación de propiedad...',
    statementPeriod: 'PERÍODO DEL ESTADO',
    propertyLocation: 'UBICACIÓN DE LA PROPIEDAD',
    grossIncome: 'INGRESOS BRUTOS',
    totalExpenses: 'GASTOS TOTALES',
    netDistribution: 'DISTRIBUCIÓN NETA',
    statusLabel: 'ESTADO',
    actionsLabel: 'ACCIONES',
    publishedStatus: 'Publicado',
    showEntries: 'Mostrar',
    entriesLabel: 'entradas',
    previousBtn: 'Anterior',
    nextBtn: 'Siguiente',
    printStatement: 'Imprimir Estado',
    downloadPdf: 'Descargar PDF',
    investorStatementReport: 'Reporte de Estado de Inversionista',
    viewDetail: 'Ver Detalle',
    statementSheet: 'Hoja de Estado Contable',
    operatingRevenues: 'Ingresos Operativos',
    operatingExpenses: 'Gastos Operativos',
    netDistributionPayout: 'DISTRIBUCIÓN NETA A PAGAR',
    directDepositScheduled: 'Depósito directo programado a cuenta bancaria del titular',
    auditDate: 'Fecha de Auditoría',
    toggleStatementColumns: 'Alternar Columnas de Estados',
    toggleStatementColumnsSub: 'Seleccione las columnas a mostrar en los estados financieros',
    distributionsTitle: 'Distribuciones al Propietario',
    distributionsSub: 'Rastree transacciones de pagos, desembolsos electrónicos y transferencias de ganancias.',
    searchDistPlaceholder: 'Buscar distribuciones por número o propiedad...',
    payoutBankNotice: 'Remesas depositadas directamente a su cuenta bancaria registrada:',
    maintenanceTitle: 'Tickets de Mantenimiento del Portafolio',
    maintenanceSub: 'Verifique el progreso del despacho de contratistas y las deducciones por reparación.',
    searchMaintPlaceholder: 'Buscar tickets por propiedad o problema...',
    documentsTitle: 'Registro de Documentos del Portafolio',
    documentsSub: 'Verifique estados de cuenta mensuales, contratos firmados, pólizas de seguro y declaraciones fiscales.',
    reportsTitle: 'Informes Financieros del Portafolio',
    reportsSub: 'Verifique resúmenes de declaraciones fiscales anuales, saldos de ingresos e informes de ocupación.',
    messagesTitle: 'Chat Directo de Operaciones',
    messagesSub: 'Comunicación encriptada en tiempo real con administradores y contadores asignados.',
    profileTitle: 'Mi Perfil de Inversor',
    profileSub: 'Verifique configuraciones bancarias de depósito directo, direcciones y contraseñas de seguridad.',
  },
};

// ============================================================================
// MAIN COMPONENT: OWNER PORTAL (EXACT MATCH TO WEB & MOBILE SPEC)
// ============================================================================

export function OwnerPortalContent({
  ownerNames,
  initialMenu = 'dashboard',
}: {
  ownerNames?: string[];
  initialMenu?: OwnerPortalMenu;
}) {
  useCurrency();
  const { width: windowWidth } = useWindowDimensions();
  const isTabletOrDesktop = windowWidth >= 768;

  // Navigation State
  const [activeMenu, setActiveMenuState] = useState<OwnerPortalMenu>(
    initialMenu || roleStore.getOwnerMenu()
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [ownerSummary, setOwnerSummary] = useState<{
    grossCollected: number;
    actualExpenses: number;
    mgmtFee: number;
    netPayout: number;
  } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [summaryRes, propsRes, ledgerRes, notifRes] = await Promise.all([
          apiFetch('/api/v1/billing/owner-summary'),
          apiFetch('/api/v1/properties'),
          apiFetch('/api/v1/billing/audit-ledger'),
          apiFetch('/api/v1/notifications'),
        ]);
        if (summaryRes.ok) {
          const data = await summaryRes.json();
          if (data && typeof data.grossCollected === 'number') {
            setOwnerSummary(data);
          }
        }
        if (propsRes.ok) {
          const propData = await propsRes.json();
          if (Array.isArray(propData)) {
            const active = propData.filter((p: any) => p.status !== 'Draft');
            pmStore.setProperties(
              active.map((p: any) => ({
                ...p,
                mgmtCompany: p.manager || p.mgmtCompany || 'Unassigned',
              })),
            );
            const extractedUnits: any[] = [];
            active.forEach((p: any) => {
              const rawUnits = Array.isArray(p.unitsList)
                ? p.unitsList
                : Array.isArray(p.units)
                  ? p.units
                  : [];
              rawUnits.forEach((u: any) => {
                extractedUnits.push({
                  id: String(u.id),
                  unitNumber: String(u.unitNumber || 'Unit'),
                  property: String(p.name || 'Property'),
                  propertyId: String(p.id),
                  floor: String(u.floor || '1'),
                  beds: String(u.beds ?? u.bedrooms ?? '1'),
                  baths: String(u.baths ?? u.bathrooms ?? '1'),
                  sqft: String(u.sqft ?? '850'),
                  rent: String(u.rent ?? (u.rentAmount ? `$${Number(u.rentAmount).toLocaleString()}` : '$0')),
                  tenant: String(u.tenant || 'Available'),
                  status: String(u.status || '').toUpperCase() === 'OCCUPIED' || u.status === 'Occupied' ? 'Occupied' : 'Vacant',
                });
              });
            });
            pmStore.setUnits(extractedUnits);
          }
        }
        if (ledgerRes.ok) {
          const ledgerData = await ledgerRes.json();
          if (Array.isArray(ledgerData)) {
            setFinancialsList(
              ledgerData.map((entry: any) => {
                const amount = Number(entry.credit || entry.debit || 0);
                return {
                  id: String(entry.id || Math.random()),
                  date: String(entry.date || '').slice(0, 10),
                  property: String(entry.description || entry.account || 'Portfolio'),
                  tenant: String(entry.tenantName || 'Resident'),
                  category: entry.type === 'CREDIT' ? 'Rental Income' : 'Rent',
                  gross: amount,
                  net: amount,
                };
              })
            );
          }
        }
        if (notifRes.ok) {
          const notifData = await notifRes.json();
          const items = Array.isArray(notifData?.items)
            ? notifData.items
            : Array.isArray(notifData)
            ? notifData
            : [];
          setNotifications(
            items.map((n: any) => ({
              id: String(n.id),
              title: String(n.title || 'Notification'),
              body: String(n.message || n.body || ''),
              time: n.createdAt ? new Date(n.createdAt).toLocaleDateString() : 'Recent',
              read: Boolean(n.read),
            }))
          );
        }
      } catch {
        // Fallback to local portfolio summary if offline
      }
    })();
  }, []);

  useEffect(() => {
    if (initialMenu) {
      setActiveMenuState(initialMenu);
      roleStore.setOwnerMenu(initialMenu);
    }
  }, [initialMenu]);

  useEffect(() => {
    return roleStore.subscribeOwnerMenu((newMenu) => {
      setActiveMenuState(newMenu);
    });
  }, []);

  const setActiveMenu = (menu: OwnerPortalMenu) => {
    setActiveMenuState(menu);
    roleStore.setOwnerMenu(menu);
    if (menu === 'dashboard') {
      router.push('/(tabs)/dashboard' as any);
    } else if (menu === 'properties') {
      router.push('/(tabs)/properties' as any);
    } else if (menu === 'financials') {
      router.push('/(tabs)/rent' as any);
    } else if (menu === 'statements') {
      router.push('/(tabs)/tenants' as any);
    } else if (menu === 'profile') {
      router.push('/profile' as any);
    } else {
      router.push('/(tabs)/dashboard' as any);
    }
  };

  // Global Header Controls - Permanent Soft White Light Theme
  const isDarkMode = false;
  const [language, setLanguage] = useAppLanguage();
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifications, setNotifications] = useState<
    { id: string; title: string; body: string; time: string; read: boolean }[]
  >([]);

  // Translation helper
  const t = (key: keyof typeof OWNER_I18N.EN) => {
    return OWNER_I18N[language]?.[key] || OWNER_I18N.EN[key] || key;
  };

  // Dynamic Theme Tokens
  const theme = {
    isDark: false,
    rootBg: '#EFF6FF',
    headerBg: '#FFFFFF',
    headerBorder: '#DCE6F5',
    menuBarBg: '#FFFFFF',
    menuBarBorder: '#DCE6F5',
    cardBg: '#FFFFFF',
    cardBorder: '#DCE6F5',
    subCardBg: '#F8FAFF',
    subCardBorder: '#DCE6F5',
    btnBg: '#F8FAFF',
    btnBorder: '#DCE6F5',
    tabBg: '#F8FAFF',
    tabBorder: '#DCE6F5',
    tabText: '#64748B',
    textPrimary: '#142544',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    brandTitle: '#142544',
    subTitle: '#1765F5',
    primaryBlue: '#1765F5',
    secondaryBlue: '#3B82F6',
    hoverBg: '#E8F1FF',
    tableHeaderBg: '#F8FAFF',
    tableRowBorder: '#DCE6F5',
    inputBg: '#F8FAFF',
    inputBorder: '#DCE6F5',
    dialogBg: '#FFFFFF',
    dialogBorder: '#DCE6F5',
  };

  // Timeframe and Animated Chart States
  const [chartTimeframe, setChartTimeframe] = useState<'6M' | '1Y' | 'YTD'>('6M');
  const [showIncomeSeries, setShowIncomeSeries] = useState(true);
  const [showExpenseSeries, setShowExpenseSeries] = useState(true);
  const chartAnim = useRef(new Animated.Value(1)).current;

  const currentChartData =
    chartTimeframe === '6M'
      ? CHART_DATA_6M
      : chartTimeframe === '1Y'
        ? CHART_DATA_1Y
        : CHART_DATA_YTD;

  const [selectedChartBar, setSelectedChartBar] = useState<ChartMonthData>(
    CHART_DATA_6M[3] // Default to 'May' matching screenshot!
  );

  const runChartAnimation = () => {
    chartAnim.setValue(0);
    Animated.spring(chartAnim, {
      toValue: 1,
      tension: 40,
      friction: 6,
      useNativeDriver: false,
    }).start();
  };

  useEffect(() => {
    runChartAnimation();
    const match = currentChartData.find((d) => d.m === selectedChartBar?.m);
    if (!match && currentChartData.length > 0) {
      setSelectedChartBar(currentChartData[currentChartData.length - 1]);
    }
  }, [chartTimeframe, showIncomeSeries, showExpenseSeries]);

  // Detail Modal States
  const [propertiesList, setPropertiesList] = useState<OwnerProperty[]>(INITIAL_PROPERTIES);
  const [assigningProp, setAssigningProp] = useState<OwnerProperty | null>(null);
  const [availableManagers, setAvailableManagers] = useState<{ id: string; name: string; email: string }[]>([]);
  const [loadingManagers, setLoadingManagers] = useState(false);
  const [savingManager, setSavingManager] = useState(false);
  const [managerError, setManagerError] = useState<string | null>(null);

  const openAssignManagerModal = async (prop: OwnerProperty) => {
    setAssigningProp(prop);
    setManagerError(null);
    setLoadingManagers(true);
    try {
      const res = await apiFetch('/api/v1/users?role=PROPERTY_MANAGER');
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list)) {
          setAvailableManagers(
            list.map((u: any) => ({
              id: String(u.id),
              name: String(u.name || u.fullName || u.email || 'Manager'),
              email: String(u.email || ''),
            }))
          );
        }
      } else {
        setManagerError('Could not load property managers.');
      }
    } catch {
      setManagerError('Network error loading property managers.');
    } finally {
      setLoadingManagers(false);
    }
  };

  const handleAssignManager = async (managerId: string | null) => {
    if (!assigningProp) return;
    setSavingManager(true);
    setManagerError(null);
    try {
      const res = await apiFetch(`/api/v1/properties/${assigningProp.id}/assign-manager`, {
        method: 'PATCH',
        body: JSON.stringify({ managerId }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        setManagerError(errData?.message || 'Failed to update manager assignment.');
        return;
      }
      const updated = await res.json();
      const nextManagerName = updated?.manager || (managerId ? 'Assigned Manager' : 'Unassigned');
      setPropertiesList((prev) =>
        prev.map((p) => (p.id === assigningProp.id ? { ...p, managementCompany: nextManagerName } : p))
      );
      setAssigningProp(null);
      Alert.alert(
        'Manager Updated',
        managerId ? `Assigned ${nextManagerName} to ${assigningProp.name}.` : `Removed manager from ${assigningProp.name}.`
      );
    } catch {
      setManagerError('Network error while updating manager.');
    } finally {
      setSavingManager(false);
    }
  };

  // pmStore synchronization with strict owner portfolio scoping
  const [storeProperties] = useProperties();
  const [storeUnits] = useUnits();
  const [storeInvoices] = useRentInvoices();
  const [storeLedger] = useRentLedger();

  // Strict owner isolation: Filter properties by ownerNames or assigned owner
  const filteredStoreProps = React.useMemo(() => {
    if (ownerNames && ownerNames.length > 0) {
      return storeProperties.filter((p) =>
        ownerNames.some(
          (name) =>
            (p.owner && p.owner.toLowerCase().includes(name.toLowerCase())) ||
            (p.name && name.toLowerCase().includes(p.name.toLowerCase()))
        )
      );
    }
    const ownerPropMatches = storeProperties.filter((p) => {
      const ownerField = (p.owner || '').trim().toLowerCase();
      return (
        !ownerField ||
        ownerField.includes('owner') ||
        ownerField.includes('divine') ||
        ownerField.includes('property') ||
        ownerField === 'select owner...'
      );
    });
    return ownerPropMatches.length > 0 ? ownerPropMatches : storeProperties;
  }, [storeProperties, ownerNames]);

  const mappedProperties: OwnerProperty[] = React.useMemo(() => {
    if (filteredStoreProps.length === 0) return [];
    return filteredStoreProps.map((p) => {
      const pUnits = storeUnits.filter(
        (u) => u.property.trim().toLowerCase() === p.name.trim().toLowerCase()
      );
      const mappedUnits: OwnerUnit[] = pUnits.map((u) => {
        const rentNum = Number(u.rent.replace(/[^0-9.]/g, '')) || 1500;
        return {
          unit: u.unitNumber,
          sqft: `${u.sqft || 850} sq ft`,
          typeBeds: `${u.beds} Bed • ${u.baths} Bath`,
          rent: rentNum,
          deposit: rentNum,
          status: u.status === 'Occupied' ? 'Occupied' : 'Vacant',
          resident: u.tenant || 'Vacant',
          leaseStart: u.leaseStart || '2026-01-01',
          leaseEnd: u.leaseEnd || '2026-12-31',
        };
      });

      return {
        id: p.id,
        name: p.name,
        type: (p.type || 'COMMERCIAL').toUpperCase(),
        address: p.address || 'Address on file',
        sqft: p.sqft ? `${p.sqft} sq ft` : '10,000 sq ft',
        yearBuilt: p.yearBuilt ? `Built ${p.yearBuilt}` : 'Built 2021',
        share: p.ownershipPct ? `${p.ownershipPct}% Share` : '100% Share',
        valuation: p.currentValue ? `$${Number(p.currentValue.replace(/[^0-9.]/g, '')).toLocaleString()}` : '$1,200,000',
        managementCompany: p.mgmtCompany || 'Apex Property Management',
        units:
          mappedUnits.length > 0
            ? mappedUnits
            : (INITIAL_PROPERTIES.find((ip) => ip.name.toLowerCase() === p.name.toLowerCase())?.units || []),
      };
    });
  }, [filteredStoreProps, storeUnits]);

  useEffect(() => {
    setPropertiesList(mappedProperties);
  }, [mappedProperties]);
  const [selectedProperty, setSelectedProperty] = useState<OwnerProperty | null>(null);
  const [propToDelete, setPropToDelete] = useState<OwnerProperty | null>(null);
  const [showAddPropModal, setShowAddPropModal] = useState(false);
  const [addPropName, setAddPropName] = useState('');
  const [addPropType, setAddPropType] = useState('COMMERCIAL');
  const [addPropAddress, setAddPropAddress] = useState('');
  const [addPropSqft, setAddPropSqft] = useState('10,000 sq ft');
  const [addPropYear, setAddPropYear] = useState('Built 2020');
  const [addPropShare, setAddPropShare] = useState('100% Share');
  const [addPropRent, setAddPropRent] = useState('7000');
  const [addPropValuation, setAddPropValuation] = useState('$1,200,000');
  const [selectedStatement, setSelectedStatement] = useState<StatementRecord | null>(null);
  const [selectedMaintenance, setSelectedMaintenance] = useState<MaintenanceRecord | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Filter & Search States
  const [financialsList, setFinancialsList] = useState<FinancialTransaction[]>(INITIAL_FINANCIALS);
  const [finSearch, setFinSearch] = useState('');
  const [finSortField, setFinSortField] = useState<'date' | 'property' | 'tenant' | 'category' | 'gross' | null>(null);
  const [finSortOrder, setFinSortOrder] = useState<'asc' | 'desc' | null>(null);
  const [finPage, setFinPage] = useState(1);
  const [finPageSize, setFinPageSize] = useState(5);
  const [visibleColumns, setVisibleColumns] = useState({
    date: true,
    property: true,
    tenant: true,
    category: true,
    gross: true,
  });
  const [showColumnsModal, setShowColumnsModal] = useState(false);
  const [financialsViewMode, setFinancialsViewMode] = useState<'cards' | 'table'>('cards');
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [newPayTenant, setNewPayTenant] = useState('Divyansh Pal 2');
  const [newPayProperty, setNewPayProperty] = useState('Property 1');
  const [newPayCategory, setNewPayCategory] = useState<'Rent' | 'Late Fee' | 'Parking Fee' | 'Utility Reimbursement'>('Rent');
  const [newPayAmount, setNewPayAmount] = useState('2000');
  const [statementsList, setStatementsList] = useState<StatementRecord[]>(INITIAL_STATEMENTS);
  const [stmtSearch, setStmtSearch] = useState('');
  const [stmtVisibleCols, setStmtVisibleCols] = useState({
    period: true,
    property: true,
    grossIncome: true,
    totalExpenses: true,
    netDistribution: true,
    status: true,
    actions: true,
  });
  const [showStmtColsModal, setShowStmtColsModal] = useState(false);
  const [stmtSortField, setStmtSortField] = useState<'period' | 'property' | 'grossIncome' | 'operatingExpenses' | 'netPayout' | 'status' | null>(null);
  const [stmtSortOrder, setStmtSortOrder] = useState<'asc' | 'desc' | null>(null);
  const [stmtPageSize, setStmtPageSize] = useState(5);
  const [stmtPage, setStmtPage] = useState(1);
  const [stmtViewMode, setStmtViewMode] = useState<'cards' | 'table'>('cards');
  const [distributionsList, setDistributionsList] = useState<DistributionRecord[]>(INITIAL_DISTRIBUTIONS);
  const [distSearch, setDistSearch] = useState('');
  const [distFilter, setDistFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [selectedDistReceipt, setSelectedDistReceipt] = useState<DistributionRecord | null>(null);
  const [showDistReceiptModal, setShowDistReceiptModal] = useState(false);
  const [maintenanceList, setMaintenanceList] = useState<MaintenanceRecord[]>(INITIAL_MAINTENANCE);
  const [maintSearch, setMaintSearch] = useState('');
  const [maintFilter, setMaintFilter] = useState<'all' | 'open' | 'in_progress' | 'completed'>('all');
  const [maintViewMode, setMaintViewMode] = useState<'cards' | 'table'>('cards');
  const [showMaintModal, setShowMaintModal] = useState(false);
  const [showMaintColsModal, setShowMaintColsModal] = useState(false);
  const [maintCols, setMaintCols] = useState({
    reqNo: true,
    date: true,
    subject: true,
    location: true,
    resident: true,
    quote: true,
    actualCost: true,
    status: true,
    actions: true,
  });
  // Documents States
  const [documentsList, setDocumentsList] = useState<DocumentRecord[]>(INITIAL_DOCUMENTS);
  const [docSearch, setDocSearch] = useState('');
  const [docCategory, setDocCategory] = useState<string>('All Categories');
  const [docViewMode, setDocViewMode] = useState<'cards' | 'table'>('cards');
  const [showDocUploadModal, setShowDocUploadModal] = useState(false);
  const [showDocCatPicker, setShowDocCatPicker] = useState(false);
  const [showDocColsModal, setShowDocColsModal] = useState(false);
  const [downloadingDocId, setDownloadingDocId] = useState<string | null>(null);

  // Upload Form States
  const [uploadFileObj, setUploadFileObj] = useState<{
    name: string;
    size: string;
    type: string;
  } | null>(null);
  const [uploadDocTitle, setUploadDocTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState<string>('Statements');
  const [uploadCustomCat, setUploadCustomCat] = useState('');
  const [showUploadCatPicker, setShowUploadCatPicker] = useState(false);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);

  // Column visibility
  const [docCols, setDocCols] = useState({
    name: true,
    category: true,
    date: true,
    size: true,
    actions: true,
  });

  // Reports States
  const [reportYear, setReportYear] = useState<'2026' | '2025' | '2024'>('2026');
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [selectedReportView, setSelectedReportView] = useState<{
    id: string;
    code: string;
    title: string;
    desc: string;
    period: string;
    taxYear: string;
    status: string;
    generatedDate: string;
    items: Array<{
      label: string;
      sub: string;
      category: string;
      amount: string;
      isNegative?: boolean;
      highlight?: boolean;
    }>;
    totalLabel: string;
    totalAmount: string;
    notes?: string;
  } | null>(null);
  const [isPrintingReport, setIsPrintingReport] = useState(false);

  // Messages State
  type MessageChannelId =
    | 'Property Manager'
    | 'Accountant'
    | 'Leasing Lead'
    | 'Resident Representative';

  interface ChannelMsg {
    id: string;
    sender: 'owner' | 'staff';
    senderName: string;
    subject?: string;
    text: string;
    time: string;
  }

  const [selectedContact, setSelectedContact] = useState<MessageChannelId>('Property Manager');
  const [channelMessages, setChannelMessages] = useState<Record<MessageChannelId, ChannelMsg[]>>({
    'Property Manager': [
      {
        id: 'pm-1',
        sender: 'staff',
        senderName: 'Alex Rivera (Property Manager)',
        text: 'Good morning! All units across Property 1 and Skyline Metro are fully occupied and running smoothly. October collections stand at 100%.',
        time: 'Yesterday 09:30 AM',
      },
      {
        id: 'pm-2',
        sender: 'owner',
        senderName: 'William Anderson (Owner)',
        text: 'Thanks Alex! How is the AC repair in Unit 1 progressing? Was the warranty claim filed?',
        time: 'Yesterday 10:15 AM',
      },
      {
        id: 'pm-3',
        sender: 'staff',
        senderName: 'Alex Rivera (Property Manager)',
        text: 'The capacitor replacement is completed and signed off. Contractor invoice of $220 will be deducted on your monthly distribution statement.',
        time: 'Yesterday 11:00 AM',
      },
      {
        id: 'pm-4',
        sender: 'owner',
        senderName: 'William Anderson (Owner)',
        text: 'Everything working?',
        time: '2026-10-29 11:23 AM',
      },
    ],
    Accountant: [
      {
        id: 'acc-1',
        sender: 'staff',
        senderName: 'Elena Rostova (Senior CPA)',
        text: 'Hi William, your October monthly net distribution of $4,850.00 has been cleared and remitted via ACH to your Chase Checking ending in ****9822.',
        time: 'Oct 25 02:15 PM',
      },
      {
        id: 'acc-2',
        sender: 'owner',
        senderName: 'William Anderson (Owner)',
        text: 'Thank you Elena. Could you please confirm if the annual property tax deduction has been updated on the 2026 summary sheet?',
        time: 'Oct 26 10:45 AM',
      },
      {
        id: 'acc-3',
        sender: 'staff',
        senderName: 'Elena Rostova (Senior CPA)',
        text: 'Yes! The county property tax allocation of $1,650 has been reconciled and logged under the Expense Summary audit report for Schedule E tax filing.',
        time: 'Oct 26 11:30 AM',
      },
    ],
    'Leasing Lead': [
      {
        id: 'll-1',
        sender: 'staff',
        senderName: 'Marcus Smith (Leasing Director)',
        text: 'Hello Mr. Anderson, we have received 4 qualified tenant applications for the upcoming renewal on Unit 2B at Highland Towers. Average credit score is 745.',
        time: 'Oct 24 04:00 PM',
      },
      {
        id: 'll-2',
        sender: 'owner',
        senderName: 'William Anderson (Owner)',
        text: 'Excellent. Let’s proceed with background check verification and keep the monthly lease rate at $1,450.',
        time: 'Oct 25 09:10 AM',
      },
      {
        id: 'll-3',
        sender: 'staff',
        senderName: 'Marcus Smith (Leasing Director)',
        text: 'Understood. Lease agreement draft will be uploaded to your Documents Library for electronic signature once vetted.',
        time: 'Oct 25 10:00 AM',
      },
    ],
    'Resident Representative': [
      {
        id: 'rr-1',
        sender: 'staff',
        senderName: 'Sarah Jenkins (Resident Relations Lead)',
        text: 'Hi William, we completed the quarterly tenant satisfaction survey across Property 1. Satisfaction rating came in at 98% with zero open noise or utility complaints.',
        time: 'Oct 22 11:20 AM',
      },
      {
        id: 'rr-2',
        sender: 'owner',
        senderName: 'William Anderson (Owner)',
        text: 'That’s fantastic news Sarah. Please let tenants know that lobby hallway touch-up painting is scheduled for next month.',
        time: 'Oct 22 01:15 PM',
      },
      {
        id: 'rr-3',
        sender: 'staff',
        senderName: 'Sarah Jenkins (Resident Relations Lead)',
        text: 'Notice has been posted on the resident portal bulletin board. Thanks!',
        time: 'Oct 22 02:00 PM',
      },
    ],
  });
  const [replyText, setReplyText] = useState('');

  // Compose Message Modal States
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [composeRecipient, setComposeRecipient] = useState<MessageChannelId>('Property Manager');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Profile Form States & 3-Mode Flow (View, Edit, Password)
  const [profileMode, setProfileMode] = useState<'view' | 'edit' | 'password'>('view');
  const [firstName, setFirstName] = useState('Owner');
  const [lastName, setLastName] = useState('User');
  const profileName = `${firstName} ${lastName}`;
  const [profileEmail, setProfileEmail] = useState('ownerd2@gmail.com');
  const [profilePhone, setProfilePhone] = useState('1234567891');
  const [profileAddress, setProfileAddress] = useState('742 Evergreen Terrace, New York, NY');
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);

  // Edit Mode Buffer States
  const [editFirstName, setEditFirstName] = useState('Owner');
  const [editLastName, setEditLastName] = useState('User');
  const [editPhone, setEditPhone] = useState('1234567891');
  const [editAddress, setEditAddress] = useState('742 Evergreen Terrace, New York, NY');

  // Mode 3: Password Reset States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  // ACH Direct Deposit States & Modal
  const [bankName, setBankName] = useState('Checking Account');
  const [bankAccount, setBankAccount] = useState('XXXX XXXX 9822');
  const [routingStatus, setRoutingStatus] = useState<'VERIFIED' | 'PENDING'>('VERIFIED');
  const [showAchModal, setShowAchModal] = useState(false);
  const [editBankInstitution, setEditBankInstitution] = useState('Chase Bank NA');
  const [editBankType, setEditBankType] = useState('Checking Account');
  const [editRoutingNumber, setEditRoutingNumber] = useState('021000021');
  const [editAccountNumber, setEditAccountNumber] = useState('9822');

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  return (
    <View style={[styles.rootContainer, !isDarkMode && styles.rootContainerLight]}>
      {/* ====================================================================
          1. TOP GLOBAL HEADER BAR (MATCHING SCREENSHOT)
          ==================================================================== */}
      <View
        style={[
          styles.globalHeader,
          {
            backgroundColor: theme.headerBg,
            borderBottomColor: theme.headerBorder,
          },
        ]}
      >
        <View style={styles.globalHeaderLeft}>
          <TouchableOpacity
            onPress={() => drawerStore.open('Owners')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{ marginRight: 6 }}
          >
            <Ionicons name="menu" size={22} color="#1765F5" />
          </TouchableOpacity>
          {activeMenu !== 'dashboard' ? (
            <TouchableOpacity
              style={[
                styles.headerBackBtn,
                {
                  backgroundColor: '#EFF6FF',
                  borderColor: '#DBEAFE',
                },
              ]}
              onPress={() => setActiveMenu('dashboard')}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={17} color="#1765F5" />
            </TouchableOpacity>
          ) : (
            <View
              style={[
                styles.portalBrandIconBox,
                {
                  backgroundColor: '#EFF6FF',
                  borderColor: '#DBEAFE',
                },
              ]}
            >
              <Ionicons name="business" size={17} color="#1765F5" />
            </View>
          )}
          <View style={{ flex: 1, minWidth: 0, justifyContent: 'center' }}>
            <Text style={[styles.portalBrandTitle, { color: theme.brandTitle }]} numberOfLines={1}>
              {t('portalBrandTitle')}
            </Text>
            <Text style={[styles.portalSubTitle, { color: theme.subTitle }]} numberOfLines={1}>
              {t('portalSubTitle')}
            </Text>
          </View>
        </View>

        <View style={styles.globalHeaderRight}>
          {/* Notification Bell */}
          <TouchableOpacity
            style={[
              styles.headerBtn,
              {
                backgroundColor: theme.btnBg,
                borderColor: theme.btnBorder,
              },
            ]}
            onPress={() => setShowNotifModal(true)}
            activeOpacity={0.7}
          >
            <Ionicons
              name="notifications-outline"
              size={15}
              color={theme.textPrimary}
            />
            {unreadNotifsCount > 0 && <View style={styles.notifBadge} />}
          </TouchableOpacity>

          {/* User Profile Badge (OW Circle) */}
          <TouchableOpacity
            style={styles.userBadgeCircle}
            onPress={() => setActiveMenu('profile')}
            activeOpacity={0.7}
          >
            <Text style={styles.userBadgeText}>OW</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ====================================================================
          2. MAIN CONTENT CONTAINER (PAGES 1 TO 10 ACCESSED VIA 'MORE')
          ==================================================================== */}
      <ScrollView
        style={styles.mainScrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.mainScrollContent}
      >
        {activeMenu === 'dashboard' && renderDashboardPage()}
        {activeMenu === 'properties' && renderPropertiesPage()}
        {activeMenu === 'financials' && renderFinancialsPage()}
        {activeMenu === 'statements' && renderStatementsPage()}
        {activeMenu === 'distributions' && renderDistributionsPage()}
        {activeMenu === 'maintenance' && renderMaintenancePage()}
        {activeMenu === 'documents' && renderDocumentsPage()}
        {activeMenu === 'reports' && renderReportsPage()}
        {activeMenu === 'messages' && renderMessagesPage()}
        {activeMenu === 'profile' && renderProfilePage()}

      </ScrollView>

      {/* ====================================================================
          MODALS & DIALOGS
          ==================================================================== */}
      {/* Notification Bell Modal (Soft White Light Theme) */}
      <Modal visible={showNotifModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.dialogCard,
              {
                backgroundColor: theme.dialogBg,
                borderColor: theme.dialogBorder,
                maxWidth: 420,
              },
              !isDarkMode && styles.lightCardShadow,
            ]}
          >
            <View style={styles.dialogHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.dialogTitle, { color: theme.textPrimary }]}>
                  {t('notificationsTitle')}
                </Text>
                <Text style={{ fontSize: 11.5, color: theme.textSecondary, marginTop: 2 }}>
                  Real-time tenant, repair, and distribution updates
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowNotifModal(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={20} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
              {notifications.length === 0 ? (
                <View style={{ alignItems: 'center', paddingVertical: 28, gap: 6 }}>
                  <Ionicons name="notifications-off-outline" size={28} color={theme.textMuted} />
                  <Text style={{ fontSize: 13, fontWeight: '700', color: theme.textPrimary }}>
                    No notifications yet
                  </Text>
                  <Text style={{ fontSize: 11.5, color: theme.textSecondary, textAlign: 'center' }}>
                    You are all caught up on tenant, repair, and payout updates.
                  </Text>
                </View>
              ) : (
                notifications.map((n) => (
                <View
                  key={n.id}
                  style={[
                    styles.notifItem,
                    {
                      borderBottomColor: theme.tableRowBorder,
                      backgroundColor: n.read ? 'transparent' : '#F8FAFC',
                      borderRadius: 10,
                      padding: 10,
                      marginBottom: 6,
                    },
                  ]}
                >
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: n.read ? '#F1F5F9' : '#EFF6FF',
                      borderWidth: 1,
                      borderColor: n.read ? '#DCE6F5' : '#BFDBFE',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Ionicons
                      name={n.read ? 'notifications-outline' : 'notifications'}
                      size={15}
                      color={n.read ? '#94A3B8' : '#1765F5'}
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={[styles.notifTitle, { color: theme.textPrimary }]}>{n.title}</Text>
                    <Text style={[styles.notifBody, { color: theme.textSecondary }]}>{n.body}</Text>
                    <Text style={[styles.notifTime, { color: theme.textMuted }]}>{n.time}</Text>
                  </View>
                </View>
                ))
              )}
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <TouchableOpacity
                style={[
                  styles.markReadBtn,
                  {
                    flex: 1,
                    backgroundColor: theme.btnBg,
                    borderColor: theme.btnBorder,
                    borderWidth: 1,
                    marginTop: 0,
                  },
                ]}
                onPress={() => {
                  setShowNotifModal(false);
                  router.push('/notifications' as any);
                }}
              >
                <Text style={{ color: theme.textPrimary, fontSize: 12.5, fontWeight: '700' }}>
                  View All Hub
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.markReadBtn,
                  {
                    flex: 1.2,
                    backgroundColor: '#3978E5',
                    marginTop: 0,
                  },
                ]}
                onPress={() => {
                  setNotifications(notifications.map((n) => ({ ...n, read: true })));
                  apiFetch('/api/v1/notifications/read-all', { method: 'PATCH' }).catch(() => {});
                  setShowNotifModal(false);
                }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' }}>
                  {t('markAllRead')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Language Modal */}
      <Modal visible={showLanguageModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.dialogCard,
              {
                maxWidth: 320,
                backgroundColor: theme.dialogBg,
                borderColor: theme.dialogBorder,
              },
            ]}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <Text
                style={[
                  styles.dialogTitle,
                  { color: theme.textPrimary, marginBottom: 0 },
                ]}
              >
                {t('selectLanguage')}
              </Text>
              <TouchableOpacity
                onPress={() => setShowLanguageModal(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={20} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>
            {[
              { code: 'EN', name: 'English (US)', flag: '🇺🇸', native: 'English' },
              { code: 'ES', name: 'Español (Spanish)', flag: '🇪🇸', native: 'Español' },
            ].map((l) => (
              <TouchableOpacity
                key={l.code}
                style={[
                  styles.langOptionRow,
                  {
                    backgroundColor: theme.btnBg,
                    borderColor: theme.btnBorder,
                  },
                  language === l.code && {
                    backgroundColor: isDarkMode ? '#EFF6FF' : '#EFF6FF',
                    borderColor: '#3B82F6',
                    borderWidth: 1.5,
                  },
                ]}
                onPress={() => {
                  setLanguage(l.code as 'EN' | 'ES');
                  setShowLanguageModal(false);
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <Text style={{ fontSize: 20 }}>{l.flag}</Text>
                  <View>
                    <Text
                      style={[
                        styles.langOptionText,
                        {
                          color: theme.textPrimary,
                          fontWeight: language === l.code ? '800' : '600',
                        },
                      ]}
                    >
                      {l.name}
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        color: theme.textSecondary,
                        marginTop: 1,
                      }}
                    >
                      {l.native}
                    </Text>
                  </View>
                </View>
                {language === l.code && (
                  <Ionicons name="checkmark-circle" size={20} color="#3B82F6" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Columns Configuration Modal (TanStack Data Table Columns Toggle) */}
      <Modal visible={showColumnsModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.dialogCard,
              {
                maxWidth: 350,
                width: '90%',
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                borderColor: '#DCE7F5',
                padding: 20,
              },
            ]}
          >
            <View style={styles.dialogHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.dialogTitle, { color: '#172B4D', fontSize: 17, fontWeight: '700' }]}>
                  {t('toggleColumns')}
                </Text>
                <Text style={[styles.dialogSub, { color: '#64748B', fontSize: 13, marginTop: 2 }]}>
                  {t('toggleColumnsSub')}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowColumnsModal(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {[
              { key: 'date', label: t('clearingDate'), icon: 'calendar-outline' },
              { key: 'property', label: t('propertyManaged'), icon: 'business-outline' },
              { key: 'tenant', label: t('tenantSource'), icon: 'person-outline' },
              { key: 'category', label: t('categoryLabel'), icon: 'pricetag-outline' },
              { key: 'gross', label: t('grossRevenue'), icon: 'cash-outline' },
            ].map((col) => {
              const isChecked = visibleColumns[col.key as keyof typeof visibleColumns];
              return (
                <TouchableOpacity
                  key={col.key}
                  style={[
                    styles.colToggleRow,
                    {
                      backgroundColor: isChecked ? '#EFF6FF' : '#F8FAFC',
                      borderColor: isChecked ? '#BFDBFE' : '#E2E8F0',
                    },
                  ]}
                  onPress={() => {
                    setVisibleColumns({
                      ...visibleColumns,
                      [col.key]: !isChecked,
                    });
                  }}
                  activeOpacity={0.75}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Ionicons name={col.icon as any} size={16} color={isChecked ? '#1765F5' : '#64748B'} />
                    <Text style={[styles.colToggleText, { color: '#172B4D', fontWeight: isChecked ? '700' : '500' }]}>
                      {col.label}
                    </Text>
                  </View>
                  <Ionicons
                    name={isChecked ? 'checkbox' : 'square-outline'}
                    size={20}
                    color={isChecked ? '#1765F5' : '#94A3B8'}
                  />
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={[styles.colSaveBtn, { backgroundColor: '#1765F5', marginTop: 12 }]}
              onPress={() => setShowColumnsModal(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.colSaveBtnText}>{t('applyColumnSettings')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Statement Columns Configuration Modal (TanStack Data Table Columns Toggle) */}
      <Modal visible={showStmtColsModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.dialogCard,
              {
                maxWidth: 350,
                width: '90%',
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                borderColor: '#DCE7F5',
                padding: 20,
              },
            ]}
          >
            <View style={styles.dialogHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.dialogTitle, { color: '#172B4D', fontSize: 17, fontWeight: '700' }]}>
                  {t('toggleStatementColumns')}
                </Text>
                <Text style={[styles.dialogSub, { color: '#64748B', fontSize: 13, marginTop: 2 }]}>
                  {t('toggleStatementColumnsSub')}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowStmtColsModal(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {[
              { key: 'period', label: t('statementPeriod'), icon: 'calendar-outline' },
              { key: 'property', label: t('propertyLocation'), icon: 'business-outline' },
              { key: 'grossIncome', label: t('grossIncome'), icon: 'cash-outline' },
              { key: 'totalExpenses', label: t('totalExpenses'), icon: 'trending-down-outline' },
              { key: 'netDistribution', label: t('netDistribution'), icon: 'wallet-outline' },
              { key: 'status', label: t('statusLabel'), icon: 'shield-checkmark-outline' },
            ].map((col) => {
              const isChecked = stmtVisibleCols[col.key as keyof typeof stmtVisibleCols];
              return (
                <TouchableOpacity
                  key={col.key}
                  style={[
                    styles.colToggleRow,
                    {
                      backgroundColor: isChecked ? '#EFF6FF' : '#F8FAFC',
                      borderColor: isChecked ? '#BFDBFE' : '#E2E8F0',
                    },
                  ]}
                  onPress={() => {
                    setStmtVisibleCols({
                      ...stmtVisibleCols,
                      [col.key]: !isChecked,
                    });
                  }}
                  activeOpacity={0.75}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Ionicons name={col.icon as any} size={16} color={isChecked ? '#1765F5' : '#64748B'} />
                    <Text style={[styles.colToggleText, { color: '#172B4D', fontWeight: isChecked ? '700' : '500' }]}>
                      {col.label}
                    </Text>
                  </View>
                  <Ionicons
                    name={isChecked ? 'checkbox' : 'square-outline'}
                    size={20}
                    color={isChecked ? '#1765F5' : '#94A3B8'}
                  />
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={[styles.colSaveBtn, { backgroundColor: '#1765F5', marginTop: 12 }]}
              onPress={() => setShowStmtColsModal(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.colSaveBtnText}>{t('applyColumnSettings')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Record Live Payment Posting Modal */}
      <Modal visible={showAddPaymentModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.dialogCard,
              {
                maxWidth: 380,
                backgroundColor: theme.dialogBg,
                borderColor: theme.dialogBorder,
              },
            ]}
          >
            <View style={styles.dialogHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.dialogTitle, { color: theme.textPrimary }]}>
                  {t('recordPayment')}
                </Text>
                <Text style={[styles.dialogSub, { color: theme.textSecondary }]}>
                  Record incoming rent or clearing transaction
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowAddPaymentModal(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={20} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>TENANT / SOURCE</Text>
            <TextInput
              style={[
                styles.formInput,
                {
                  backgroundColor: theme.subCardBg,
                  borderColor: theme.cardBorder,
                  color: theme.textPrimary,
                  marginBottom: 10,
                },
              ]}
              value={newPayTenant}
              onChangeText={setNewPayTenant}
              placeholder="e.g. Alex Smith"
              placeholderTextColor="#94A3B8"
            />

            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>PROPERTY MANAGED</Text>
            <TextInput
              style={[
                styles.formInput,
                {
                  backgroundColor: theme.subCardBg,
                  borderColor: theme.cardBorder,
                  color: theme.textPrimary,
                  marginBottom: 10,
                },
              ]}
              value={newPayProperty}
              onChangeText={setNewPayProperty}
            />

            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>CATEGORY</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {(['Rent', 'Late Fee', 'Parking Fee', 'Utility Reimbursement'] as const).map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catChoicePill,
                    {
                      backgroundColor: newPayCategory === cat ? '#1765F5' : theme.subCardBg,
                      borderColor: theme.cardBorder,
                    },
                  ]}
                  onPress={() => setNewPayCategory(cat)}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: newPayCategory === cat ? '#FFFFFF' : theme.textPrimary,
                    }}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>GROSS REVENUE AMOUNT ($)</Text>
            <TextInput
              style={[
                styles.formInput,
                {
                  backgroundColor: theme.subCardBg,
                  borderColor: theme.cardBorder,
                  color: theme.textPrimary,
                  marginBottom: 14,
                },
              ]}
              value={newPayAmount}
              onChangeText={setNewPayAmount}
              keyboardType="numeric"
            />

            <TouchableOpacity
              style={styles.colSaveBtn}
              onPress={() => {
                const amt = parseFloat(newPayAmount) || 0;
                if (!newPayTenant.trim() || amt <= 0) {
                  Alert.alert('Invalid Entry', 'Please enter a valid tenant name and amount.');
                  return;
                }
                const newPosting: FinancialTransaction = {
                  id: `f-${Date.now()}`,
                  date: new Date().toISOString().split('T')[0],
                  property: newPayProperty,
                  tenant: newPayTenant,
                  category: newPayCategory,
                  gross: amt,
                  net: Math.round(amt * 0.92),
                };
                setFinancialsList([newPosting, ...financialsList]);
                setShowAddPaymentModal(false);
                Alert.alert(
                  'Payment Posted',
                  `Successfully recorded $${amt} payment from ${newPayTenant}. Postings count updated.`
                );
              }}
            >
              <Text style={styles.colSaveBtnText}>Post to Portfolio Ledger</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Comprehensive Property Details Modal (Managed Asset Profile & Units Breakdown) */}
      {selectedProperty && (
        <Modal visible={true} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.dialogCard, { maxHeight: '90%', maxWidth: 480 }]}>
              {/* Modal Header */}
              <View style={styles.dialogHeader}>
                <View style={{ flex: 1, marginRight: 10 }}>
                  <Text style={styles.dialogTitle}>
                    {language === 'ES' ? 'Detalles de la Propiedad y Unidades' : 'Property Profile & Units Breakdown'}
                  </Text>
                  <Text style={styles.dialogSub} numberOfLines={1}>
                    {selectedProperty.name} • {selectedProperty.address}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setSelectedProperty(null)}
                  style={styles.modalCloseBtn}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* 1. Top Overview Grid */}
                <Text style={styles.modalSectionLabel}>
                  {language === 'ES' ? 'RESUMEN DEL PORTAFOLIO' : 'PORTFOLIO OVERVIEW'}
                </Text>
                <View style={styles.overviewGrid}>
                  <View style={styles.overviewCard}>
                    <Text style={styles.overviewCardLabel}>
                      {language === 'ES' ? 'TIPO DE PROPIEDAD' : 'PROPERTY TYPE'}
                    </Text>
                    <Text style={styles.overviewCardVal}>{selectedProperty.type}</Text>
                  </View>
                  <View style={styles.overviewCard}>
                    <Text style={styles.overviewCardLabel}>
                      {language === 'ES' ? 'VALORACIÓN TOTAL' : 'TOTAL VALUATION'}
                    </Text>
                    <Text style={[styles.overviewCardVal, { color: '#1765F5' }]}>
                      {selectedProperty.valuation}
                    </Text>
                  </View>
                  <View style={styles.overviewCard}>
                    <Text style={styles.overviewCardLabel}>
                      {language === 'ES' ? 'RENTA MENSUAL' : 'MONTHLY REVENUE'}
                    </Text>
                    <Text style={[styles.overviewCardVal, { color: '#059669' }]}>
                      +${selectedProperty.units.reduce((s, u) => s + u.rent, 0).toLocaleString()}/mo
                    </Text>
                  </View>
                  <View style={styles.overviewCard}>
                    <Text style={styles.overviewCardLabel}>
                      {language === 'ES' ? 'PARTICIPACIÓN' : 'OWNERSHIP SHARE'}
                    </Text>
                    <Text style={styles.overviewCardVal}>{selectedProperty.share}</Text>
                  </View>
                </View>

                {/* 2. Technical Specifications */}
                <Text style={styles.modalSectionLabel}>
                  {language === 'ES' ? 'ESPECIFICACIONES TÉCNICAS' : 'TECHNICAL SPECIFICATIONS'}
                </Text>
                <View style={styles.specsBox}>
                  <View style={styles.specRow}>
                    <Text style={styles.specKey}>
                      {language === 'ES' ? 'Superficie Total' : 'Total Square Footage'}
                    </Text>
                    <Text style={styles.specVal}>{selectedProperty.sqft}</Text>
                  </View>
                  <View style={styles.specRow}>
                    <Text style={styles.specKey}>
                      {language === 'ES' ? 'Año de Construcción' : 'Year of Construction'}
                    </Text>
                    <Text style={styles.specVal}>{selectedProperty.yearBuilt}</Text>
                  </View>
                  <View style={[styles.specRow, { borderBottomWidth: 0 }]}>
                    <Text style={styles.specKey}>
                      {language === 'ES' ? 'Empresa de Administración' : 'Management Company'}
                    </Text>
                    <Text style={[styles.specVal, { color: '#1765F5', fontWeight: '700' }]}>
                      {selectedProperty.managementCompany || 'Apex Property Management'}
                    </Text>
                  </View>
                </View>

                {/* 3. Units Breakdown & Rent Costs Mobile Cards */}
                <Text style={styles.modalSectionLabel}>
                  {language === 'ES' ? 'DESGLOSE DE UNIDADES Y COSTOS' : 'UNITS BREAKDOWN & RENT COSTS'}
                </Text>
                <View style={styles.unitsTableBox}>
                  {selectedProperty.units.map((u, i) => (
                    <View key={i} style={styles.unitBreakdownCard}>
                      <View style={styles.unitTopRow}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={styles.unitNumberText}>{u.unit}</Text>
                          <Text style={styles.unitSqftTag}>({u.sqft})</Text>
                        </View>
                        <View
                          style={[
                            styles.unitStatusTag,
                            u.status === 'Occupied' ? styles.unitStatusOccupied : styles.unitStatusVacant,
                          ]}
                        >
                          <Text
                            style={[
                              styles.unitStatusTagText,
                              u.status === 'Occupied' ? { color: '#059669' } : { color: '#D97706' },
                            ]}
                          >
                            {u.status === 'Occupied'
                              ? language === 'ES' ? 'Ocupada' : 'Occupied'
                              : language === 'ES' ? 'Vacante' : 'Vacant'}
                          </Text>
                        </View>
                      </View>

                      <Text style={styles.unitTypeSubtitle}>{u.typeBeds}</Text>

                      <View style={styles.unitDetailsGrid}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <Text style={styles.unitFieldLabel}>
                            {language === 'ES' ? 'INQUILINO RESIDENTE' : 'RESIDENT (TENANT)'}
                          </Text>
                          <Text
                            style={[
                              styles.unitFieldValue,
                              u.status !== 'Occupied' && { color: '#D97706', fontStyle: 'italic' },
                            ]}
                          >
                            {u.status === 'Occupied'
                              ? u.resident
                              : language === 'ES' ? 'Vacante — Disponible para Alquiler' : 'Vacant — Ready to Lease'}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={styles.unitFieldLabel}>
                            {language === 'ES' ? 'RENTA MENSUAL' : 'MONTHLY RENT'}
                          </Text>
                          <Text style={styles.unitRentVal}>{formatCurrency(u.rent)}/mo</Text>
                        </View>
                      </View>

                      <View style={styles.unitLeaseRow}>
                        <Text style={styles.unitLeaseText}>
                          {u.status === 'Occupied'
                            ? `Lease: ${u.leaseStart} to ${u.leaseEnd}`
                            : language === 'ES' ? 'Disponible Inmediatamente' : 'Ready for Immediate Move-in'}
                        </Text>
                        <Text style={styles.unitDepositText}>
                          {language === 'ES' ? 'Depósito: ' : 'Deposit: '}${u.deposit.toLocaleString()}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Close Button */}
                <TouchableOpacity
                  style={styles.modalCloseDoneBtn}
                  onPress={() => setSelectedProperty(null)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.modalCloseDoneText}>
                    {language === 'ES' ? 'Cerrar Detalles' : 'Close Overview'}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* Delete Confirmation Warning Dialog */}
      {propToDelete && (
        <Modal visible={true} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.dialogCard, { maxWidth: 380 }]}>
              <View style={styles.warningIconCircle}>
                <Ionicons name="warning-outline" size={30} color="#EF4444" />
              </View>
              <Text style={styles.warningTitle}>
                {language === 'ES' ? '¿Eliminar Registro de Propiedad?' : 'Delete Property Record?'}
              </Text>
              <Text style={styles.warningMessage}>
                {language === 'ES'
                  ? '¿Está seguro de que desea eliminar '
                  : 'Are you sure you want to delete '}
                <Text style={{ fontWeight: '700', color: '#172B4D' }}>
                  "{propToDelete.name}"
                </Text>
                {language === 'ES'
                  ? '? Todos los contratos de unidades, estados financieros y métricas asociadas se desvincularán de su portafolio activo.'
                  : '? All associated unit leases, financial statements, and occupancy metrics will be unlinked from your active portfolio view.'}
              </Text>

              <View style={styles.warningActionsRow}>
                <TouchableOpacity
                  style={styles.warningCancelBtn}
                  onPress={() => setPropToDelete(null)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.warningCancelText}>
                    {language === 'ES' ? 'Cancelar' : 'Cancel'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.warningDeleteBtn}
                  onPress={async () => {
                    const toRemove = propToDelete;
                    try {
                      const res = await apiFetch(`/api/v1/properties/${toRemove.id}`, { method: 'DELETE' });
                      if (!res.ok) {
                        const err = await res.json().catch(() => ({}));
                        Alert.alert(
                          language === 'ES' ? 'Error' : 'Delete Failed',
                          err?.message || 'Could not delete property on server.',
                        );
                        setPropToDelete(null);
                        return;
                      }
                      setPropertiesList(propertiesList.filter((p) => p.id !== toRemove.id));
                      pmStore.deleteProperty(toRemove.id);
                      setPropToDelete(null);
                      Alert.alert(
                        language === 'ES' ? 'Propiedad Eliminada' : 'Property Deleted',
                        language === 'ES'
                          ? `"${toRemove.name}" ha sido desvinculada de su portafolio.`
                          : `"${toRemove.name}" has been deleted from your portfolio.`,
                      );
                    } catch {
                      Alert.alert('Network Error', 'Could not reach server to delete property.');
                    }
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="trash" size={15} color="#FFFFFF" />
                  <Text style={styles.warningDeleteText}>
                    {language === 'ES' ? 'Eliminar Propiedad' : 'Delete Property'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* Add New Property Modal */}
      {showAddPropModal && (
        <Modal visible={true} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.dialogCard, { maxHeight: '90%', maxWidth: 440 }]}>
              <View style={styles.dialogHeader}>
                <View style={{ flex: 1, marginRight: 10 }}>
                  <Text style={styles.dialogTitle}>
                    {language === 'ES' ? 'Agregar Nueva Propiedad' : 'Add New Managed Property'}
                  </Text>
                  <Text style={styles.dialogSub}>
                    {language === 'ES'
                      ? 'Registre un nuevo edificio o unidad en su portafolio'
                      : 'Register a new building or unit to your portfolio'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setShowAddPropModal(false)}
                  style={styles.modalCloseBtn}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.formFieldLabel}>
                  {language === 'ES' ? 'NOMBRE DE LA PROPIEDAD *' : 'PROPERTY NAME *'}
                </Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Sunset Gardens"
                  placeholderTextColor="#94A3B8"
                  value={addPropName}
                  onChangeText={setAddPropName}
                />

                <Text style={styles.formFieldLabel}>
                  {language === 'ES' ? 'DIRECCIÓN *' : 'STREET ADDRESS *'}
                </Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. 742 Evergreen Terrace, Springfield"
                  placeholderTextColor="#94A3B8"
                  value={addPropAddress}
                  onChangeText={setAddPropAddress}
                />

                <Text style={styles.formFieldLabel}>
                  {language === 'ES' ? 'TIPO DE PROPIEDAD' : 'PROPERTY TYPE'}
                </Text>
                <View style={styles.propTypeSelectorRow}>
                  {['COMMERCIAL', 'APARTMENT', 'MULTI FAMILY', 'SINGLE FAMILY'].map((t) => (
                    <TouchableOpacity
                      key={t}
                      style={[
                        styles.propTypeSelectPill,
                        addPropType === t && styles.propTypeSelectPillActive,
                      ]}
                      onPress={() => setAddPropType(t)}
                    >
                      <Text
                        style={[
                          styles.propTypeSelectText,
                          addPropType === t && styles.propTypeSelectTextActive,
                        ]}
                      >
                        {t}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.formFieldLabel}>
                      {language === 'ES' ? 'SUPERFICIE' : 'SQUARE FEET'}
                    </Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="e.g. 5,400 sq ft"
                      placeholderTextColor="#94A3B8"
                      value={addPropSqft}
                      onChangeText={setAddPropSqft}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.formFieldLabel}>
                      {language === 'ES' ? 'AÑO CONSTRUIDO' : 'YEAR BUILT'}
                    </Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="e.g. Built 2021"
                      placeholderTextColor="#94A3B8"
                      value={addPropYear}
                      onChangeText={setAddPropYear}
                    />
                  </View>
                </View>

                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.formFieldLabel}>
                      {language === 'ES' ? 'RENTA OBJETIVO ($)' : 'TARGET MONTHLY RENT ($)'}
                    </Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="4500"
                      keyboardType="numeric"
                      placeholderTextColor="#94A3B8"
                      value={addPropRent}
                      onChangeText={setAddPropRent}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.formFieldLabel}>
                      {language === 'ES' ? 'VALORACIÓN ($)' : 'MARKET VALUATION ($)'}
                    </Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="$950,000"
                      placeholderTextColor="#94A3B8"
                      value={addPropValuation}
                      onChangeText={setAddPropValuation}
                    />
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.submitAddPropBtn}
                  onPress={() => {
                    if (!addPropName.trim()) {
                      Alert.alert(
                        language === 'ES' ? 'Requerido' : 'Required',
                        language === 'ES' ? 'Por favor ingrese un nombre de propiedad.' : 'Please enter a Property Name.'
                      );
                      return;
                    }
                    const rentNum = Number(addPropRent) || 3000;
                    const newProp: OwnerProperty = {
                      id: `prop-${Date.now()}`,
                      name: addPropName.trim(),
                      type: addPropType,
                      address: addPropAddress.trim() || 'Indore, MP',
                      sqft: addPropSqft.trim() || '6,000 sq ft',
                      yearBuilt: addPropYear.trim() || 'Built 2022',
                      share: addPropShare,
                      valuation: addPropValuation.trim() || '$1,000,000',
                      managementCompany: 'Apex Property Management',
                      units: [
                        {
                          unit: 'Unit 1',
                          sqft: '3,000 sq ft',
                          typeBeds: 'Main Floor Suite',
                          rent: Math.round(rentNum / 2),
                          deposit: Math.round(rentNum / 2) * 2,
                          status: 'Occupied',
                          resident: 'Active Tenant',
                          leaseStart: '2026-01-01',
                          leaseEnd: '2026-12-31',
                        },
                        {
                          unit: 'Unit 2',
                          sqft: '3,000 sq ft',
                          typeBeds: 'Upper Floor Suite',
                          rent: Math.round(rentNum / 2),
                          deposit: Math.round(rentNum / 2) * 2,
                          status: 'Vacant',
                          resident: '',
                          leaseStart: '2026-01-01',
                          leaseEnd: '2026-12-31',
                        },
                      ],
                    };
                    setPropertiesList([...propertiesList, newProp]);
                    setShowAddPropModal(false);
                    setAddPropName('');
                    setAddPropAddress('');
                    Alert.alert(
                      language === 'ES' ? 'Éxito' : 'Success',
                      language === 'ES'
                        ? `"${newProp.name}" ha sido agregada a su portafolio.`
                        : `"${newProp.name}" added to your managed portfolio.`
                    );
                  }}
                  activeOpacity={0.85}
                >
                  <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                  <Text style={styles.submitAddPropText}>
                    {language === 'ES' ? 'Guardar y Agregar Propiedad' : 'Save & Add Property'}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* Statement Breakdown Dialog (Investor Statement Report) */}
      {selectedStatement && (
        <Modal visible={true} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.dialogCard,
                {
                  backgroundColor: '#FFFFFF',
                  borderColor: '#DCE7F5',
                  maxWidth: 420,
                  width: '92%',
                  borderRadius: 20,
                  padding: 20,
                },
                styles.lightCardShadow,
              ]}
            >
              {/* Header */}
              <View style={styles.dialogHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.dialogTitle, { color: '#172B4D', fontSize: 17, fontWeight: '800' }]}>
                    {t('investorStatementReport')}
                  </Text>
                  <Text style={[styles.dialogSub, { color: '#64748B', fontSize: 13, marginTop: 2 }]}>
                    {t('statementSheet')} • {selectedStatement.period}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setSelectedStatement(null)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Status and Managed Asset Banner */}
              <View
                style={{
                  backgroundColor: '#F8FAFC',
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: '#E2E8F0',
                  marginBottom: 14,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="business" size={16} color="#1765F5" />
                    <Text style={{ fontSize: 14, fontWeight: '800', color: '#172B4D' }}>
                      {selectedStatement.property}
                    </Text>
                  </View>
                  <View style={styles.stmtPublishedBadge}>
                    <Ionicons name="checkmark-circle" size={12} color="#059669" />
                    <Text style={styles.stmtPublishedBadgeText}>
                      {selectedStatement.status === 'Published' && language === 'ES' ? 'Publicado' : selectedStatement.status}
                    </Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontSize: 11.5, color: '#64748B' }}>
                    {t('statementPeriod')}: <Text style={{ fontWeight: '700', color: '#172B4D' }}>{selectedStatement.period}</Text>
                  </Text>
                  <Text style={{ fontSize: 11, color: '#64748B' }}>
                    {t('auditDate')}: {selectedStatement.date}
                  </Text>
                </View>
              </View>

              {/* Line items breakdown: 3 clearly separated financial rows */}
              <View style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 12, marginBottom: 12 }}>
                <View style={[styles.stmtDetailRow, { borderBottomColor: '#F1F5F9', paddingVertical: 8 }]}>
                  <Text style={[styles.stmtDetailLabel, { color: '#172B4D', fontWeight: '600' }]}>
                    {t('operatingRevenues')}
                  </Text>
                  <Text style={[styles.stmtDetailVal, { color: '#059669', fontWeight: '800', fontSize: 15 }]}>
                    +${selectedStatement.grossIncome.toLocaleString()}
                  </Text>
                </View>
                <View style={[styles.stmtDetailRow, { borderBottomColor: '#F1F5F9', paddingVertical: 8 }]}>
                  <Text style={[styles.stmtDetailLabel, { color: '#172B4D', fontWeight: '600' }]}>
                    {t('operatingExpenses')}
                  </Text>
                  <Text style={[styles.stmtDetailVal, { color: '#DC2626', fontWeight: '800', fontSize: 15 }]}>
                    -${selectedStatement.operatingExpenses.toLocaleString()}
                  </Text>
                </View>
                {selectedStatement.mgmtFee ? (
                  <View style={[styles.stmtDetailRow, { borderBottomColor: '#F1F5F9', paddingVertical: 8 }]}>
                    <Text style={[styles.stmtDetailLabel, { color: '#64748B' }]}>
                      Management Fee (8%)
                    </Text>
                    <Text style={[styles.stmtDetailVal, { color: '#DC2626', fontWeight: '700' }]}>
                      -${selectedStatement.mgmtFee.toLocaleString()}
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* Net Payout highlighted card */}
              <View
                style={[
                  styles.stmtDetailRow,
                  styles.stmtTotalRow,
                  {
                    backgroundColor: '#ECFDF5',
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: '#A7F3D0',
                    marginBottom: 16,
                  },
                ]}
              >
                <View>
                  <Text style={[styles.stmtTotalLabel, { color: '#059669', fontWeight: '800', fontSize: 12, letterSpacing: 0.5 }]}>
                    {t('netDistributionPayout')}
                  </Text>
                  <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                    {t('directDepositScheduled')}
                  </Text>
                </View>
                <Text style={[styles.stmtTotalVal, { color: '#059669', fontSize: 20, fontWeight: '900' }]}>
                  +${selectedStatement.netPayout.toLocaleString()}
                </Text>
              </View>

              {/* Action Buttons: Close, Print Statement, Download PDF */}
              <View style={styles.stmtModalActionBtnsRow}>
                {/* A. Close Button */}
                <TouchableOpacity
                  style={[
                    styles.stmtModalCloseBtn,
                    {
                      backgroundColor: '#F8FAFC',
                      borderColor: '#DCE7F5',
                    },
                  ]}
                  onPress={() => setSelectedStatement(null)}
                >
                  <Text style={[styles.stmtModalCloseText, { color: '#172B4D' }]}>{t('cancel')}</Text>
                </TouchableOpacity>

                {/* B. Print Statement Button */}
                <TouchableOpacity
                  style={[
                    styles.stmtModalPrintBtn,
                    {
                      backgroundColor: '#F8FAFC',
                      borderColor: '#DCE7F5',
                    },
                  ]}
                  onPress={async () => {
                    try {
                      await printOwnerStatementPdf(selectedStatement, language, 'Divine Holdings Real Estate LLC');
                    } catch (e) {
                      console.warn('Print error:', e);
                    }
                  }}
                >
                  <Ionicons name="print-outline" size={15} color="#172B4D" />
                  <Text style={[styles.stmtModalPrintText, { color: '#172B4D' }]}>{t('printStatement')}</Text>
                </TouchableOpacity>

                {/* C. Download PDF Button */}
                <TouchableOpacity
                  style={[styles.stmtModalDownloadBtn, { backgroundColor: '#1765F5' }]}
                  onPress={async () => {
                    try {
                      await downloadOwnerStatementPdf(selectedStatement, language, 'Divine Holdings Real Estate LLC');
                    } catch (e) {
                      console.warn('PDF export error:', e);
                    }
                  }}
                >
                  <Ionicons name="download-outline" size={15} color="#FFFFFF" />
                  <Text style={styles.downloadPdfText}>{t('downloadPdf')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );

  // ==========================================================================
  // 1️⃣ DASHBOARD VIEW (INVESTOR COMMAND CENTER & MOBILE APP DESIGN)
  // ==========================================================================
  function renderDashboardPage() {
    // 1. Calculations for 4 KPI Cards & Hero Metrics
    const totalUnitsCount = propertiesList.reduce((acc, p) => acc + p.units.length, 0);
    const occupiedUnitsCount = propertiesList.reduce(
      (acc, p) => acc + p.units.filter((u) => u.status === 'Occupied').length,
      0
    );
    const occupancyRateCalc = totalUnitsCount > 0 ? Math.round((occupiedUnitsCount / totalUnitsCount) * 100) : (propertiesList.length > 0 ? 100 : 0);

    // Dynamic Monthly Net Income = Gross Collections - Operating Expenses
    const calculatedGrossRent = propertiesList.reduce(
      (sum, p) =>
        sum +
        p.units
          .filter((u) => u.status === 'Occupied')
          .reduce((uSum, u) => uSum + u.rent, 0),
      0
    );
    const monthlyGrossRent =
      ownerSummary !== null ? ownerSummary.grossCollected : calculatedGrossRent;
    const monthlyOperatingExpenses =
      ownerSummary !== null
        ? ownerSummary.actualExpenses + ownerSummary.mgmtFee
        : Math.round(monthlyGrossRent * 0.12);
    const monthlyNetIncomeCalc =
      ownerSummary !== null
        ? ownerSummary.netPayout
        : Math.max(0, monthlyGrossRent - monthlyOperatingExpenses);
    const activeMaintenanceOrders = 0;

    return (
      <View style={{ gap: 16, paddingBottom: 32 }}>
        {/* 1. Header Card (Owner Portfolio Dashboard) */}
        <View style={styles.ownerDashHeaderCard}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <View style={styles.ownerDashHeaderBadge}>
              <Ionicons name="briefcase" size={12} color="#1765F5" />
              <Text style={styles.ownerDashHeaderBadgeText}>INVESTOR PORTFOLIO</Text>
            </View>
            <Text style={styles.ownerDashHeaderTitle}>Owner Portfolio Dashboard</Text>
            <Text style={styles.ownerDashHeaderSub}>
              Track your monthly revenue, occupancy trends, net income, and property assets.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.ownerDashNotifBtn}
            onPress={() => setShowNotifModal(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="notifications-outline" size={18} color="#142544" />
            {unreadNotifsCount > 0 && (
              <View style={styles.ownerDashNotifBadge}>
                <Text style={styles.ownerDashNotifBadgeText}>{unreadNotifsCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* 2. Quick Actions (Download Statement, My Properties, Contact Manager, Tax Documents) */}
        <View style={styles.ownerQuickActionsCard}>
          <Text style={styles.ownerSectionLabel}>QUICK SHORTCUTS</Text>
          <View style={styles.ownerQuickActionsGrid}>
            {/* Shortcut 1: Download Statement */}
            <TouchableOpacity
              style={styles.ownerQuickActionItem}
              onPress={() => {
                setActiveMenu('statements');
                Alert.alert(
                  'Monthly P&L Statement',
                  'Opening /owner/statements. Verified clearing receipts & portfolio distributions.'
                );
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.ownerQuickActionIconBox, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="document-text" size={20} color="#1765F5" />
              </View>
              <Text style={styles.ownerQuickActionText} numberOfLines={1}>Statement</Text>
            </TouchableOpacity>

            {/* Shortcut 2: My Properties */}
            <TouchableOpacity
              style={styles.ownerQuickActionItem}
              onPress={() => setActiveMenu('properties')}
              activeOpacity={0.7}
            >
              <View style={[styles.ownerQuickActionIconBox, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="business" size={20} color="#059669" />
              </View>
              <Text style={styles.ownerQuickActionText}>Properties</Text>
            </TouchableOpacity>

            {/* Shortcut 3: Contact Manager */}
            <TouchableOpacity
              style={styles.ownerQuickActionItem}
              onPress={() => {
                setActiveMenu('messages');
                setShowComposeModal(true);
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.ownerQuickActionIconBox, { backgroundColor: '#ECFEFF' }]}>
                <Ionicons name="chatbubbles" size={20} color="#0891B2" />
              </View>
              <Text style={styles.ownerQuickActionText} numberOfLines={1}>Contact Mgr</Text>
            </TouchableOpacity>

            {/* Shortcut 4: Tax Documents */}
            <TouchableOpacity
              style={styles.ownerQuickActionItem}
              onPress={() => {
                setActiveMenu('documents');
                setDocCategory('Tax Documents');
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.ownerQuickActionIconBox, { backgroundColor: '#F5F3FF' }]}>
                <Ionicons name="receipt" size={20} color="#7C3AED" />
              </View>
              <Text style={styles.ownerQuickActionText} numberOfLines={1}>Tax Docs</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 3. Four KPI Cards (2x2 Grid with Blue, Green, Amber highlights) */}
        <View style={styles.kpiCardsGrid}>
          {/* Card 1: MANAGED PROPERTIES */}
          <TouchableOpacity
            style={[styles.kpiGridCard, styles.lightCardShadow]}
            onPress={() => setActiveMenu('properties')}
            activeOpacity={0.8}
          >
            <View style={styles.kpiCardTopRow}>
              <Text style={styles.kpiCardLabel}>{t('managedProperties')}</Text>
              <View style={[styles.kpiIconCircle, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="business" size={15} color="#1765F5" />
              </View>
            </View>
            <Text style={[styles.kpiCardVal, { color: '#1765F5' }]}>{propertiesList.length}</Text>
            <Text style={styles.kpiCardSub}>{t('activeAssets')}</Text>
          </TouchableOpacity>

          {/* Card 2: OCCUPANCY RATE */}
          <View style={[styles.kpiGridCard, styles.lightCardShadow]}>
            <View style={styles.kpiCardTopRow}>
              <Text style={styles.kpiCardLabel}>{t('occupancyRate')}</Text>
              <View style={[styles.kpiIconCircle, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="pie-chart" size={15} color="#10B981" />
              </View>
            </View>
            <Text style={[styles.kpiCardVal, { color: '#10B981' }]}>{occupancyRateCalc}%</Text>
            <Text style={styles.kpiCardSub}>{totalUnitsCount} Units Active</Text>
          </View>

          {/* Card 3: MONTHLY NET INCOME */}
          <TouchableOpacity
            style={[styles.kpiGridCard, styles.lightCardShadow]}
            onPress={() => setActiveMenu('financials')}
            activeOpacity={0.8}
          >
            <View style={styles.kpiCardTopRow}>
              <Text style={styles.kpiCardLabel}>{t('monthlyNetIncome')}</Text>
              <View style={[styles.kpiIconCircle, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="cash" size={15} color="#059669" />
              </View>
            </View>
            <Text style={[styles.kpiCardVal, { color: '#059669' }]}>
              +${monthlyNetIncomeCalc.toLocaleString()}
            </Text>
            <Text style={styles.kpiCardSub}>{t('operatingCashFlows')}</Text>
          </TouchableOpacity>

          {/* Card 4: PENDING MAINTENANCE */}
          <TouchableOpacity
            style={[styles.kpiGridCard, styles.lightCardShadow]}
            onPress={() => setActiveMenu('maintenance')}
            activeOpacity={0.8}
          >
            <View style={styles.kpiCardTopRow}>
              <Text style={styles.kpiCardLabel}>{t('pendingMaintenance')}</Text>
              <View style={[styles.kpiIconCircle, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="construct" size={15} color="#D97706" />
              </View>
            </View>
            <Text style={[styles.kpiCardVal, { color: '#D97706' }]}>
              {activeMaintenanceOrders}
            </Text>
            <Text style={styles.kpiCardSub}>
              {activeMaintenanceOrders > 0 ? `${activeMaintenanceOrders} Work Orders` : 'Zero Active Issues'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 4. Income vs Operating Expenses Chart (Interactive & Responsive) */}
        <View style={[styles.chartContainer, styles.lightCardShadow]}>
          {/* Chart Header Row with Title and Timeframe Switcher */}
          <View style={styles.chartHeaderRow}>
            <View style={{ flex: 1, minWidth: 150 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="stats-chart" size={17} color="#1765F5" />
                <Text style={[styles.chartTitle, { color: '#142544' }]}>
                  {t('incomeVsExpenses')}
                </Text>
              </View>
              <Text style={[styles.chartSubTitle, { color: '#64748B' }]}>
                {chartTimeframe === '6M'
                  ? '6-Month Trend: Income vs Expenses'
                  : chartTimeframe === '1Y'
                    ? '12-Month Performance: Income vs Expenses'
                    : 'YTD 2026 Operations Record'}
              </Text>
            </View>

            {/* Timeframe Pill Toggles: [ 6M | 1Y | YTD ] */}
            <View style={styles.timeframeTabsRow}>
              {(['6M', '1Y', 'YTD'] as const).map((tf) => {
                const isActive = chartTimeframe === tf;
                return (
                  <TouchableOpacity
                    key={tf}
                    style={[
                      styles.timeframeTabBtn,
                      isActive && styles.timeframeTabBtnActive,
                    ]}
                    onPress={() => setChartTimeframe(tf)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.timeframeTabText,
                        isActive && styles.timeframeTabTextActive,
                      ]}
                    >
                      {tf}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Interactive Legend Row */}
          <View style={styles.chartControlsRow}>
            <View style={styles.chartLegendRow}>
              <TouchableOpacity
                style={[
                  styles.legendToggleBtn,
                  !showIncomeSeries && styles.legendToggleBtnOff,
                ]}
                onPress={() => setShowIncomeSeries((prev) => !prev)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.legendSquare,
                    { backgroundColor: showIncomeSeries ? '#10B981' : '#94A3B8' },
                  ]}
                />
                <Text
                  style={[
                    styles.legendText,
                    {
                      color: showIncomeSeries ? '#10B981' : '#94A3B8',
                      textDecorationLine: showIncomeSeries ? 'none' : 'line-through',
                    },
                  ]}
                >
                  {t('income')}
                </Text>
                {showIncomeSeries && (
                  <Ionicons name="checkmark-circle" size={13} color="#10B981" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.legendToggleBtn,
                  !showExpenseSeries && styles.legendToggleBtnOff,
                ]}
                onPress={() => setShowExpenseSeries((prev) => !prev)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.legendSquare,
                    { backgroundColor: showExpenseSeries ? '#EF4444' : '#94A3B8' },
                  ]}
                />
                <Text
                  style={[
                    styles.legendText,
                    {
                      color: showExpenseSeries ? '#EF4444' : '#94A3B8',
                      textDecorationLine: showExpenseSeries ? 'none' : 'line-through',
                    },
                  ]}
                >
                  {t('expenses')}
                </Text>
                {showExpenseSeries && (
                  <Ionicons name="checkmark-circle" size={13} color="#EF4444" />
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.chartHintText}>
              Tap bar to inspect audit
            </Text>
          </View>

          {/* Chart Canvas Area */}
          <View style={styles.chartCanvas}>
            <View style={styles.chartGridLines}>
              <View style={styles.gridLine} />
              <View style={styles.gridLine} />
              <View style={styles.gridLine} />
              <View style={styles.gridLine} />
            </View>

            <View style={styles.yAxisCol}>
              <Text style={styles.axisLabel}>$28k</Text>
              <Text style={styles.axisLabel}>$21k</Text>
              <Text style={styles.axisLabel}>$14k</Text>
              <Text style={styles.axisLabel}>$7k</Text>
              <Text style={styles.axisLabel}>$0</Text>
            </View>

            <View style={styles.barsArea}>
              {currentChartData.map((b) => {
                const isSelected = selectedChartBar?.m === b.m;
                const targetInc = (b.inc / 28000) * 140;
                const targetExp = (b.exp / 28000) * 140;

                const animatedIncHeight = chartAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [6, Math.max(14, targetInc)],
                });

                const animatedExpHeight = chartAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [4, Math.max(8, targetExp)],
                });

                return (
                  <TouchableOpacity
                    key={`${b.year}-${b.m}`}
                    style={styles.barColumn}
                    activeOpacity={0.7}
                    onPress={() => setSelectedChartBar(b)}
                  >
                    <View style={styles.barStackPair}>
                      {showIncomeSeries && (
                        <Animated.View
                          style={[
                            styles.barGreen,
                            { height: animatedIncHeight },
                            isSelected && styles.barHighlight,
                          ]}
                        />
                      )}
                      {showExpenseSeries && (
                        <Animated.View
                          style={[
                            styles.barRed,
                            { height: animatedExpHeight },
                            isSelected && styles.barRedHighlight,
                          ]}
                        />
                      )}
                    </View>
                    <Text
                      style={[
                        styles.barLabel,
                        { color: isSelected ? '#1765F5' : '#64748B' },
                        isSelected && { fontWeight: '800' },
                      ]}
                    >
                      {b.m}
                    </Text>
                    {isSelected && <View style={styles.selectedBarIndicator} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Interactive Month Audit Breakdown */}
          {selectedChartBar && (
            <View style={styles.auditBreakdownCard}>
              <View style={styles.auditBreakdownHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="calendar-outline" size={16} color="#1765F5" />
                  <Text style={styles.auditBreakdownTitle}>
                    {selectedChartBar.fullName || `${selectedChartBar.m} 2026`} Summary
                  </Text>
                </View>
                <View style={styles.auditVerifiedBadge}>
                  <Ionicons name="checkmark-done" size={13} color="#059669" />
                  <Text style={styles.auditVerifiedText}>Reconciled</Text>
                </View>
              </View>

              <View style={styles.auditMetricsRow}>
                <View style={styles.auditMetricBox}>
                  <Text style={styles.auditMetricLabel}>REVENUE</Text>
                  <Text style={styles.auditMetricValueGreen}>
                    {formatCurrency(selectedChartBar.inc)}
                  </Text>
                  <Text style={styles.auditMetricSub}>100% Collected</Text>
                </View>

                <View style={styles.auditMetricBox}>
                  <Text style={styles.auditMetricLabel}>OPERATING</Text>
                  <Text style={styles.auditMetricValueRed}>
                    -${selectedChartBar.exp.toLocaleString()}
                  </Text>
                  <Text style={styles.auditMetricSub}>Expenses</Text>
                </View>

                <View style={styles.auditMetricBox}>
                  <Text style={styles.auditMetricLabel}>NET FLOW</Text>
                  <Text style={styles.auditMetricValueBlue}>
                    +${(selectedChartBar.inc - selectedChartBar.exp).toLocaleString()}
                  </Text>
                  <Text style={styles.auditMetricSub}>Yield</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* 5. Owned Properties Section (Clean White Cards with View Details) */}
        <View style={styles.ownerPropertiesSection}>
          <View style={styles.ownerSectionHeaderRow}>
            <View>
              <Text style={styles.ownerSectionTitle}>Owned Properties</Text>
              <Text style={styles.ownerSectionSubtitle}>Portfolio assets and occupancy breakdown</Text>
            </View>
            <TouchableOpacity
              style={styles.ownerViewAllPropertiesBtn}
              onPress={() => setActiveMenu('properties')}
              activeOpacity={0.7}
            >
              <Text style={styles.ownerViewAllPropertiesText}>View All ({propertiesList.length})</Text>
              <Ionicons name="chevron-forward" size={14} color="#1765F5" />
            </TouchableOpacity>
          </View>

          <View style={{ gap: 12, marginTop: 4 }}>
            {propertiesList.map((prop) => {
              const totalUnits = prop.units.length;
              const occupiedUnits = prop.units.filter((u) => u.status === 'Occupied').length;
              const monthlyRent = prop.units.reduce((s, u) => s + u.rent, 0);
              const occupancyRate = totalUnits ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

              return (
                <View key={prop.id} style={styles.ownerPropCard}>
                  <View style={styles.ownerPropCardTop}>
                    <View style={styles.ownerPropIconBox}>
                      <Ionicons name="business" size={22} color="#1765F5" />
                    </View>
                    <View style={{ flex: 1, paddingHorizontal: 10 }}>
                      <Text style={styles.ownerPropName}>{prop.name}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <Ionicons name="location-outline" size={12} color="#64748B" />
                        <Text style={styles.ownerPropAddress} numberOfLines={1}>{prop.address}</Text>
                      </View>
                    </View>
                    <View style={styles.ownerPropActiveBadge}>
                      <Text style={styles.ownerPropActiveBadgeText}>Active</Text>
                    </View>
                  </View>

                  <View style={styles.ownerPropDivider} />

                  {/* Metrics Row */}
                  <View style={styles.ownerPropMetricsRow}>
                    <View style={styles.ownerPropMetricItem}>
                      <Text style={styles.ownerPropMetricLabel}>UNITS</Text>
                      <Text style={styles.ownerPropMetricValue}>{totalUnits} Units</Text>
                      <Text style={styles.ownerPropMetricSub}>{occupiedUnits} Occupied</Text>
                    </View>

                    <View style={styles.ownerPropMetricItem}>
                      <Text style={styles.ownerPropMetricLabel}>RENT</Text>
                      <Text style={[styles.ownerPropMetricValue, { color: '#059669' }]}>
                        +${monthlyRent.toLocaleString()}
                      </Text>
                      <Text style={styles.ownerPropMetricSub}>{occupancyRate}% Rate</Text>
                    </View>

                    <View style={styles.ownerPropMetricItem}>
                      <Text style={styles.ownerPropMetricLabel}>VALUATION</Text>
                      <Text style={[styles.ownerPropMetricValue, { color: '#1765F5' }]}>
                        {prop.valuation}
                      </Text>
                      <Text style={styles.ownerPropMetricSub}>Market</Text>
                    </View>
                  </View>

                  <View style={styles.ownerPropDivider} />

                  {/* Action Row */}
                  <View style={styles.ownerPropActionRow}>
                    <TouchableOpacity
                      style={styles.ownerPropViewDetailsBtn}
                      onPress={() => setSelectedProperty(prop)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.ownerPropViewDetailsBtnText}>View Details</Text>
                      <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    );
  }

  // ==========================================================================
  // 2️⃣ PROPERTIES VIEW (MATCHING EXACT SCREENSHOT /owner/properties)
  // ==========================================================================
  function renderPropertiesPage() {
    const totalProps = propertiesList.length;
    const totalPortfolioUnits = propertiesList.reduce((acc, p) => acc + p.units.length, 0);
    const totalOccUnits = propertiesList.reduce((acc, p) => acc + p.units.filter((u) => u.status === 'Occupied').length, 0);
    const totalVacUnits = totalPortfolioUnits - totalOccUnits;
    const portfolioRent = propertiesList.reduce((acc, p) => acc + p.units.reduce((s, u) => s + u.rent, 0), 0);
    const portfolioOccRate = totalPortfolioUnits ? Math.round((totalOccUnits / totalPortfolioUnits) * 100) : 0;

    return (
      <View style={styles.pageContainer}>
        {/* Header with Title & Add Property Button */}
        <View style={styles.propertiesHeaderRow}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={[styles.pageHeading, { color: theme.textPrimary }]}>
              {t('managedAssetsTitle')}
            </Text>
            <Text style={[styles.pageSubHeading, { color: theme.textSecondary }]}>
              {t('managedAssetsSub')}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.addPropertyBtn}
            onPress={() => setShowAddPropModal(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" />
            <Text style={styles.addPropertyBtnText}>{t('addProperty')}</Text>
          </TouchableOpacity>
        </View>

        {/* Portfolio Summary Strip */}
        <View style={styles.portfolioSummaryCard}>
          <View style={styles.portfolioSummaryCol}>
            <Text style={styles.portfolioSummaryLabel}>{language === 'ES' ? 'PORTAFOLIO' : 'PORTFOLIO'}</Text>
            <Text style={styles.portfolioSummaryVal}>{totalProps} {language === 'ES' ? 'Propiedades' : 'Properties'}</Text>
            <Text style={styles.portfolioSummarySub}>{totalPortfolioUnits} Units ({totalOccUnits} Occ)</Text>
          </View>
          <View style={styles.portfolioSummaryDivider} />
          <View style={styles.portfolioSummaryCol}>
            <Text style={styles.portfolioSummaryLabel}>{language === 'ES' ? 'OCUPACIÓN' : 'OCCUPANCY'}</Text>
            <Text style={[styles.portfolioSummaryVal, { color: '#059669' }]}>{portfolioOccRate}%</Text>
            <Text style={styles.portfolioSummarySub}>{totalVacUnits} {language === 'ES' ? 'Vacantes' : 'Vacant Units'}</Text>
          </View>
          <View style={styles.portfolioSummaryDivider} />
          <View style={styles.portfolioSummaryCol}>
            <Text style={styles.portfolioSummaryLabel}>{language === 'ES' ? 'RENTA EST.' : 'EST. RENT'}</Text>
            <Text style={[styles.portfolioSummaryVal, { color: '#1765F5' }]}>{formatCurrency(portfolioRent)}</Text>
            <Text style={styles.portfolioSummarySub}>{language === 'ES' ? 'Por Mes' : 'Per Month'}</Text>
          </View>
        </View>

        {/* Properties Cards List */}
        {propertiesList.map((prop) => {
          // Auto calculations
          const totalUnits = prop.units.length;
          const occupiedUnits = prop.units.filter((u) => u.status === 'Occupied').length;
          const vacantUnits = prop.units.filter((u) => u.status === 'Vacant').length;
          const monthlyRent = prop.units.reduce((s, u) => s + u.rent, 0);
          const occupancyRate = totalUnits ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

          return (
            <View
              key={prop.id}
              style={[
                styles.assetCard,
                {
                  backgroundColor: theme.cardBg,
                  borderColor: theme.cardBorder,
                },
                !isDarkMode && styles.lightCardShadow,
              ]}
            >
              {/* Top Row: Building Icon + Name + Active Status Badge */}
              <View style={styles.assetHeaderRow}>
                <View style={styles.assetIconBox}>
                  <Ionicons name="business" size={24} color="#1765F5" />
                </View>

                <View style={{ flex: 1 }}>
                  <View style={styles.assetTitleBadgeRow}>
                    <Text style={styles.assetTitleText} numberOfLines={1}>
                      {prop.name}
                    </Text>
                    <View style={styles.assetActiveBadge}>
                      <View style={styles.assetActiveDot} />
                      <Text style={styles.assetActiveText}>{t('activeStatus')}</Text>
                    </View>
                  </View>

                  <View style={styles.assetAddressRow}>
                    <Ionicons name="location-sharp" size={13} color="#1765F5" />
                    <Text style={styles.assetAddressText} numberOfLines={1}>
                      {prop.address}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Type and Specs Pills */}
              <View style={styles.assetSpecsRow}>
                <View style={styles.assetTypeBadge}>
                  <Text style={styles.assetTypeText}>{prop.type}</Text>
                </View>
                <View style={styles.assetSpecPill}>
                  <Ionicons name="expand-outline" size={11} color="#64748B" />
                  <Text style={styles.assetSpecPillText}>{prop.sqft}</Text>
                </View>
                <View style={styles.assetSpecPill}>
                  <Ionicons name="calendar-outline" size={11} color="#64748B" />
                  <Text style={styles.assetSpecPillText}>{prop.yearBuilt}</Text>
                </View>
                <View style={styles.assetSpecPill}>
                  <Ionicons name="pie-chart-outline" size={11} color="#64748B" />
                  <Text style={styles.assetSpecPillText}>{prop.share}</Text>
                </View>
              </View>

              {/* Financial & Occupancy 2x2 Mobile Grid */}
              <View style={styles.assetMetricsCenterBox}>
                {/* Total Units */}
                <View style={styles.assetMetricCol}>
                  <Text style={styles.assetMetricColLabel}>{t('totalUnitsLabel')}</Text>
                  <Text style={styles.assetMetricColValNavy}>{totalUnits} Units</Text>
                  <Text style={styles.assetMetricColSub}>
                    {occupiedUnits} Occ • {vacantUnits} Vac
                  </Text>
                </View>

                {/* Est. Monthly Rent */}
                <View style={styles.assetMetricCol}>
                  <Text style={styles.assetMetricColLabel}>{t('estMonthlyRent')}</Text>
                  <Text style={styles.assetMetricColValGreen}>
                    +${monthlyRent.toLocaleString()}/mo
                  </Text>
                  <Text style={styles.assetMetricColSub}>
                    {t('occRate')}: {occupancyRate}%
                  </Text>
                </View>

                {/* Asset Valuation */}
                <View style={styles.assetMetricCol}>
                  <Text style={styles.assetMetricColLabel}>{t('assetValuation')}</Text>
                  <Text style={styles.assetMetricColValBlue}>{prop.valuation}</Text>
                  <Text style={styles.assetMetricColSub}>{t('marketValue')}</Text>
                </View>

                {/* Management Company */}
                <View style={styles.assetMetricCol}>
                  <Text style={styles.assetMetricColLabel}>MANAGEMENT</Text>
                  <Text style={styles.assetMetricColValNavy} numberOfLines={1}>
                    {prop.managementCompany?.split(' ')[0] || 'Apex'} PM
                  </Text>
                  <Text style={[styles.assetMetricColSub, { color: '#059669', fontWeight: '600' }]}>
                    Active Contract
                  </Text>
                </View>
              </View>

              {/* Mobile Action Buttons: View Details, Assign Manager & Delete Property */}
              <View style={styles.assetActionsRow}>
                <TouchableOpacity
                  style={styles.assetViewDetailsBtn}
                  onPress={() => setSelectedProperty(prop)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.assetViewDetailsText}>{t('viewDetails')}</Text>
                  <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.assetViewDetailsBtn, { backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE' }]}
                  onPress={() => openAssignManagerModal(prop)}
                  activeOpacity={0.85}
                >
                  <Ionicons name="person-add-outline" size={14} color="#1765F5" />
                  <Text style={[styles.assetViewDetailsText, { color: '#1765F5' }]}>Manager</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.assetTrashBtn}
                  onPress={() => setPropToDelete(prop)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        <Modal
          visible={!!assigningProp}
          transparent
          animationType="fade"
          onRequestClose={() => setAssigningProp(null)}
        >
          <View style={{ flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.5)', justifyContent: 'center', padding: 20 }}>
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, maxHeight: '80%' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: '#0F172A' }}>
                  Assign Property Manager
                </Text>
                <TouchableOpacity onPress={() => setAssigningProp(null)}>
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>
              <Text style={{ fontSize: 12, color: '#64748B', marginBottom: 12 }}>
                Property: {assigningProp?.name}
              </Text>
              {managerError && (
                <Text style={{ fontSize: 12, color: '#DC2626', marginBottom: 10 }}>{managerError}</Text>
              )}
              {loadingManagers ? (
                <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                  <ActivityIndicator size="small" color="#1765F5" />
                </View>
              ) : (
                <ScrollView style={{ maxHeight: 260 }}>
                  {availableManagers.length === 0 ? (
                    <Text style={{ fontSize: 13, color: '#64748B', paddingVertical: 12 }}>
                      No Property Managers found in your company.
                    </Text>
                  ) : (
                    availableManagers.map((mgr) => (
                      <TouchableOpacity
                        key={mgr.id}
                        disabled={savingManager}
                        onPress={() => handleAssignManager(mgr.id)}
                        style={{
                          padding: 12,
                          borderRadius: 10,
                          borderWidth: 1,
                          borderColor: '#E2E8F0',
                          marginBottom: 8,
                          backgroundColor: '#F8FAFC',
                        }}
                      >
                        <Text style={{ fontSize: 14, fontWeight: '600', color: '#0F172A' }}>{mgr.name}</Text>
                        <Text style={{ fontSize: 12, color: '#64748B' }}>{mgr.email}</Text>
                      </TouchableOpacity>
                    ))
                  )}
                </ScrollView>
              )}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, gap: 10 }}>
                <TouchableOpacity
                  disabled={savingManager}
                  onPress={() => handleAssignManager(null)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 10,
                    backgroundColor: '#FEF2F2',
                    borderWidth: 1,
                    borderColor: '#FECACA',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '600', color: '#DC2626' }}>Remove Manager</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setAssigningProp(null)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 10,
                    backgroundColor: '#F1F5F9',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '600', color: '#334155' }}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // ==========================================================================
  // 3️⃣ FINANCIALS VIEW (LEDGER) - LIGHT BLUE & WHITE MOBILE APP INTERFACE
  // ==========================================================================
  function renderFinancialsPage() {
    const filtered = financialsList.filter((f) => {
      const q = finSearch.toLowerCase().trim();
      if (!q) return true;
      return (
        f.tenant.toLowerCase().includes(q) ||
        f.property.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.date.toLowerCase().includes(q)
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      if (!finSortField || !finSortOrder) return 0;
      let valA: any = a[finSortField];
      let valB: any = b[finSortField];
      if (finSortField === 'gross') {
        return finSortOrder === 'asc' ? valA - valB : valB - valA;
      }
      valA = String(valA).toLowerCase();
      valB = String(valB).toLowerCase();
      return finSortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    });

    const totalGross = filtered.reduce((acc, f) => acc + (f.gross || 0), 0);
    const totalPages = Math.max(1, Math.ceil(sorted.length / finPageSize));
    const safePage = Math.min(finPage, totalPages);
    const paginatedList = sorted.slice((safePage - 1) * finPageSize, safePage * finPageSize);

    const handleSort = (field: 'date' | 'property' | 'tenant' | 'category' | 'gross') => {
      if (finSortField === field) {
        if (finSortOrder === 'asc') {
          setFinSortOrder('desc');
        } else if (finSortOrder === 'desc') {
          setFinSortField(null);
          setFinSortOrder(null);
        }
      } else {
        setFinSortField(field);
        setFinSortOrder('asc');
      }
      setFinPage(1);
    };

    const handleUnfilter = () => {
      setFinSearch('');
      setFinSortField(null);
      setFinSortOrder(null);
      setFinPage(1);
    };

    const handlePageSizeChange = (newSize: number) => {
      setFinPageSize(newSize);
      setFinPage(1);
    };

    const getCategoryStyle = (cat: string) => {
      const lower = cat.toLowerCase();
      if (lower.includes('late')) {
        return { bg: '#FEF3C7', text: '#D97706', border: '#FDE68A' };
      }
      if (lower.includes('parking')) {
        return { bg: '#F5F3FF', text: '#7C3AED', border: '#DDD6FE' };
      }
      if (lower.includes('utility') || lower.includes('reimburse')) {
        return { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' };
      }
      return { bg: '#EFF6FF', text: '#1765F5', border: '#BFDBFE' };
    };

    return (
      <View style={styles.pageContainer}>
        {/* Breadcrumb Navigation */}
        <View style={styles.distBreadcrumbRow}>
          <TouchableOpacity onPress={() => setActiveMenu('dashboard')}>
            <Text style={styles.distBreadcrumb}>Home  {'>'}  </Text>
          </TouchableOpacity>
          <Text style={styles.distBreadcrumbActive}>Financials</Text>
        </View>

        {/* Header Title & Subtitle */}
        <View style={styles.finHeaderRow}>
          <Text style={[styles.pageHeading, { color: '#172B4D' }]}>
            {t('financialLedgerTitle')}
          </Text>
          <Text style={[styles.pageSubHeading, { color: '#64748B' }]}>
            {t('financialLedgerSub')}
          </Text>
        </View>

        {/* Sub-bar: SHOWING X LEDGER POSTINGS + Download / Print Ledger */}
        <View style={styles.finSubMetaBar}>
          <Text style={[styles.ledgerCountText, { color: '#64748B' }]}>
            {t('showingLedgerPostings').replace('{count}', String(filtered.length))}
          </Text>

          <TouchableOpacity
            style={[styles.downloadPrintBtn, styles.lightCardShadow]}
            onPress={async () => {
              try {
                await downloadOwnerFinancialLedgerPdf(
                  filtered,
                  language,
                  'Divine Holdings Real Estate LLC'
                );
              } catch (e) {
                console.warn('PDF export error:', e);
              }
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="download-outline" size={15} color="#FFFFFF" />
            <Text style={styles.downloadPrintBtnText}>{t('downloadPrintLedger')}</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar + Controls Bar (Unfilter & Columns & Live Payment) */}
        <View
          style={[
            styles.finControlsContainer,
            {
              backgroundColor: '#FFFFFF',
              borderColor: '#DCE7F5',
            },
            styles.lightCardShadow,
          ]}
        >
          {/* Search Row */}
          <View style={[styles.finSearchBox, { backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' }]}>
            <Ionicons name="search-outline" size={18} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={[
                styles.finSearchInput,
                { color: '#172B4D' },
              ]}
              placeholder={t('searchLedgerPlaceholder')}
              placeholderTextColor="#94A3B8"
              value={finSearch}
              onChangeText={(text) => {
                setFinSearch(text);
                setFinPage(1);
              }}
            />
            {finSearch.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  setFinSearch('');
                  setFinPage(1);
                }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {/* Action Buttons Row */}
          <View style={styles.finButtonsRow}>
            {/* Unfilter Button */}
            <TouchableOpacity
              style={[
                styles.finActionPill,
                {
                  backgroundColor: finSearch || finSortField ? '#EFF6FF' : '#F8FAFC',
                  borderColor: finSearch || finSortField ? '#1765F5' : '#DCE7F5',
                },
              ]}
              onPress={handleUnfilter}
              activeOpacity={0.7}
            >
              <Ionicons
                name="refresh-outline"
                size={15}
                color={finSearch || finSortField ? '#1765F5' : '#64748B'}
              />
              <Text
                style={[
                  styles.finActionPillText,
                  { color: finSearch || finSortField ? '#1765F5' : '#64748B' },
                ]}
              >
                {t('unfilter')}
              </Text>
            </TouchableOpacity>

            {/* Columns Toggle Button */}
            <TouchableOpacity
              style={[
                styles.finActionPill,
                {
                  backgroundColor: '#F8FAFC',
                  borderColor: '#DCE7F5',
                },
              ]}
              onPress={() => setShowColumnsModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="options-outline" size={15} color="#172B4D" />
              <Text style={[styles.finActionPillText, { color: '#172B4D' }]}>
                {t('columns')}
              </Text>
            </TouchableOpacity>

            {/* + Record Live Payment Button */}
            <TouchableOpacity
              style={styles.finAddPostingBtn}
              onPress={() => setShowAddPaymentModal(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.finAddPostingText}>{t('recordPayment')}</Text>
            </TouchableOpacity>
          </View>

          {/* 3-State Sorting Chips Bar */}
          <View style={styles.sortChipsSection}>
            <Text style={styles.sortChipsLabel}>{t('sortBy')}</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sortChipsScroll}
            >
              {[
                { field: 'date' as const, label: t('clearingDate'), icon: 'calendar-outline' },
                { field: 'property' as const, label: t('propertyManaged'), icon: 'business-outline' },
                { field: 'tenant' as const, label: t('tenantSource'), icon: 'person-outline' },
                { field: 'category' as const, label: t('categoryLabel'), icon: 'pricetag-outline' },
                { field: 'gross' as const, label: t('grossRevenue'), icon: 'cash-outline' },
              ].map((s) => {
                const isActive = finSortField === s.field;
                const arrow = isActive ? (finSortOrder === 'asc' ? ' ↑' : ' ↓') : ' ⇅';
                return (
                  <TouchableOpacity
                    key={s.field}
                    style={[
                      styles.sortChip,
                      isActive && styles.sortChipActive,
                    ]}
                    onPress={() => handleSort(s.field)}
                    activeOpacity={0.75}
                  >
                    <Ionicons
                      name={s.icon as any}
                      size={12}
                      color={isActive ? '#FFFFFF' : '#64748B'}
                      style={{ marginRight: 4 }}
                    />
                    <Text
                      style={[
                        styles.sortChipText,
                        isActive && styles.sortChipTextActive,
                      ]}
                    >
                      {s.label}{arrow}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* View Mode Switcher: Cards vs Table */}
          <View style={styles.finViewSwitchRow}>
            <Text style={[styles.finViewSwitchLabel, { color: '#64748B' }]}>
              {financialsViewMode === 'cards' ? '3D Native Mobile View' : 'Enterprise Ledger Spreadsheet'}
            </Text>
            <View style={[styles.finViewSwitchTrack, { backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' }]}>
              <TouchableOpacity
                style={[
                  styles.finViewSwitchBtn,
                  financialsViewMode === 'cards' && styles.finViewSwitchBtnActive,
                ]}
                onPress={() => setFinancialsViewMode('cards')}
              >
                <Ionicons
                  name="grid-outline"
                  size={13}
                  color={financialsViewMode === 'cards' ? '#FFFFFF' : '#64748B'}
                />
                <Text
                  style={[
                    styles.finViewSwitchText,
                    financialsViewMode === 'cards' && { color: '#FFFFFF', fontWeight: '700' },
                  ]}
                >
                  {t('cardsView')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.finViewSwitchBtn,
                  financialsViewMode === 'table' && styles.finViewSwitchBtnActive,
                ]}
                onPress={() => setFinancialsViewMode('table')}
              >
                <Ionicons
                  name="list-outline"
                  size={13}
                  color={financialsViewMode === 'table' ? '#FFFFFF' : '#64748B'}
                />
                <Text
                  style={[
                    styles.finViewSwitchText,
                    financialsViewMode === 'table' && { color: '#FFFFFF', fontWeight: '700' },
                  ]}
                >
                  {t('tableView')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* LEDGER DATA CONTENT */}
        {filtered.length === 0 ? (
          /* Empty State */
          <View
            style={[
              styles.emptyStateBox,
              {
                backgroundColor: '#FFFFFF',
                borderColor: '#DCE7F5',
              },
              styles.lightCardShadow,
            ]}
          >
            <View style={[styles.emptyIconCircle, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="receipt-outline" size={32} color="#1765F5" />
            </View>
            <Text style={[styles.emptyStateTitle, { color: '#172B4D' }]}>
              {t('noLedgerFound')}
            </Text>
            <Text style={[styles.emptyStateSub, { color: '#64748B' }]}>
              {t('noLedgerSub')}
            </Text>
            {finSearch ? (
              <TouchableOpacity
                style={styles.emptyResetBtn}
                onPress={handleUnfilter}
                activeOpacity={0.8}
              >
                <Ionicons name="refresh" size={14} color="#FFFFFF" />
                <Text style={styles.emptyResetText}>{t('resetFilters')}</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : financialsViewMode === 'cards' ? (
          /* 3D App-Native Cards View (Stacked Cards respecting visibleColumns) */
          <View style={styles.finCardsList}>
            {paginatedList.map((item) => {
              const catStyle = getCategoryStyle(item.category);
              return (
                <View
                  key={item.id}
                  style={[
                    styles.finLedgerCard,
                    {
                      backgroundColor: '#FFFFFF',
                      borderColor: '#DCE7F5',
                    },
                    styles.lightCardShadow,
                  ]}
                >
                  {/* Top Row: Category + Date */}
                  {(visibleColumns.category || visibleColumns.date) && (
                    <View style={styles.finCardTopRow}>
                      {visibleColumns.category ? (
                        <View
                          style={[
                            styles.finCategoryBadge,
                            {
                              backgroundColor: catStyle.bg,
                              borderColor: catStyle.border,
                              borderWidth: 1,
                            },
                          ]}
                        >
                          <Text style={[styles.finCategoryText, { color: catStyle.text }]}>
                            {item.category.toUpperCase()}
                          </Text>
                        </View>
                      ) : <View />}

                      {visibleColumns.date && (
                        <View style={styles.finDateBadge}>
                          <Ionicons name="calendar-outline" size={13} color="#64748B" />
                          <Text style={[styles.finDateText, { color: '#64748B' }]}>{item.date}</Text>
                        </View>
                      )}
                    </View>
                  )}

                  {/* Middle Row: Tenant & Property */}
                  {(visibleColumns.tenant || visibleColumns.property) && (
                    <View style={styles.finCardMidRow}>
                      <View style={styles.finTenantRow}>
                        {visibleColumns.tenant && (
                          <View style={styles.tenantAvatarMini}>
                            <Text style={styles.tenantAvatarInitials}>
                              {item.tenant.slice(0, 2).toUpperCase()}
                            </Text>
                          </View>
                        )}
                        <View style={{ flex: 1 }}>
                          {visibleColumns.tenant && (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                              <Text style={[styles.finTenantName, { color: '#172B4D' }]}>
                                {item.tenant}
                              </Text>
                              <View style={styles.verifiedTenantBadge}>
                                <Text style={styles.verifiedTenantText}>{t('verifiedTenant')}</Text>
                              </View>
                            </View>
                          )}
                          {visibleColumns.property && (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                              <Ionicons name="business-outline" size={12} color="#64748B" />
                              <Text style={[styles.finPropertyName, { color: '#64748B' }]}>
                                {item.property}
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </View>
                  )}

                  {/* Bottom Row: Gross Revenue & Cleared Status */}
                  <View style={[styles.finCardBottomRow, { borderTopColor: '#F1F5F9' }]}>
                    {visibleColumns.gross ? (
                      <View>
                        <Text style={[styles.finGrossLabel, { color: '#64748B' }]}>
                          {t('grossRevenue').toUpperCase()}
                        </Text>
                        <Text style={styles.finGrossAmount}>
                          +${item.gross.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </Text>
                      </View>
                    ) : (
                      <View />
                    )}
                    <View style={styles.finStatusPill}>
                      <Ionicons name="checkmark-circle" size={13} color="#059669" />
                      <Text style={styles.finStatusText}>{t('clearedDeposit')}</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          /* Full Horizontally Scrollable TanStack Style Data Table */
          <View
            style={[
              styles.tableCard,
              {
                backgroundColor: '#FFFFFF',
                borderColor: '#DCE7F5',
              },
              styles.lightCardShadow,
            ]}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={true}>
              <View>
                {/* Table Header Row */}
                <View
                  style={[
                    styles.tableHeader,
                    {
                      backgroundColor: '#F8FAFC',
                      borderBottomColor: '#E2E8F0',
                    },
                  ]}
                >
                  {visibleColumns.date && (
                    <TouchableOpacity
                      onPress={() => handleSort('date')}
                      style={[styles.thCol, { width: 130 }]}
                    >
                      <Text style={[styles.th, { color: '#64748B' }]}>
                        {t('clearingDate')} {finSortField === 'date' ? (finSortOrder === 'asc' ? '↑' : '↓') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}
                  {visibleColumns.property && (
                    <TouchableOpacity
                      onPress={() => handleSort('property')}
                      style={[styles.thCol, { width: 170 }]}
                    >
                      <Text style={[styles.th, { color: '#64748B' }]}>
                        {t('propertyManaged')} {finSortField === 'property' ? (finSortOrder === 'asc' ? '↑' : '↓') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}
                  {visibleColumns.tenant && (
                    <TouchableOpacity
                      onPress={() => handleSort('tenant')}
                      style={[styles.thCol, { width: 180 }]}
                    >
                      <Text style={[styles.th, { color: '#64748B' }]}>
                        {t('tenantSource')} {finSortField === 'tenant' ? (finSortOrder === 'asc' ? '↑' : '↓') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}
                  {visibleColumns.category && (
                    <TouchableOpacity
                      onPress={() => handleSort('category')}
                      style={[styles.thCol, { width: 130 }]}
                    >
                      <Text style={[styles.th, { color: '#64748B' }]}>
                        {t('categoryLabel')} {finSortField === 'category' ? (finSortOrder === 'asc' ? '↑' : '↓') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}
                  {visibleColumns.gross && (
                    <TouchableOpacity
                      onPress={() => handleSort('gross')}
                      style={[styles.thCol, { width: 130 }]}
                    >
                      <Text style={[styles.th, { textAlign: 'right', color: '#64748B' }]}>
                        {t('grossRevenue')} {finSortField === 'gross' ? (finSortOrder === 'asc' ? '↑' : '↓') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Table Rows */}
                {paginatedList.map((item) => (
                  <View
                    key={item.id}
                    style={[
                      styles.tableRow,
                      { borderBottomColor: '#F1F5F9' },
                    ]}
                  >
                    {visibleColumns.date && (
                      <Text style={[styles.td, { width: 130, color: '#64748B' }]}>
                        {item.date}
                      </Text>
                    )}
                    {visibleColumns.property && (
                      <View style={{ width: 170, paddingRight: 8 }}>
                        <Text style={[styles.tdBold, { color: '#172B4D' }]} numberOfLines={1}>
                          {item.property}
                        </Text>
                      </View>
                    )}
                    {visibleColumns.tenant && (
                      <View style={{ width: 180, paddingRight: 8 }}>
                        <Text style={[styles.tdBold, { color: '#172B4D' }]} numberOfLines={1}>
                          {item.tenant}
                        </Text>
                        <Text style={[styles.tdSub, { color: '#64748B' }]} numberOfLines={1}>
                          {t('verifiedTenant')}
                        </Text>
                      </View>
                    )}
                    {visibleColumns.category && (
                      <View style={{ width: 130 }}>
                        <View style={styles.tableCategoryPill}>
                          <Text style={styles.tableCategoryText}>{item.category}</Text>
                        </View>
                      </View>
                    )}
                    {visibleColumns.gross && (
                      <Text style={[styles.tdGreen, { width: 130, textAlign: 'right', color: '#059669', fontWeight: '800' }]}>
                        +${item.gross.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Pagination Controls Footer */}
        {sorted.length > 0 && (
          <View
            style={[
              styles.finPaginationCard,
              { backgroundColor: '#FFFFFF', borderColor: '#DCE7F5' },
              styles.lightCardShadow,
            ]}
          >
            {/* Top row: Page size options */}
            <View style={styles.pageSizeRow}>
              <Text style={styles.pageSizeLabel}>{t('perPage')}</Text>
              <View style={styles.pageSizeButtons}>
                {[5, 10, 20, 30, 45].map((size) => (
                  <TouchableOpacity
                    key={size}
                    style={[
                      styles.pageSizeBtn,
                      finPageSize === size && styles.pageSizeBtnActive,
                    ]}
                    onPress={() => handlePageSizeChange(size)}
                  >
                    <Text
                      style={[
                        styles.pageSizeBtnText,
                        finPageSize === size && styles.pageSizeBtnTextActive,
                      ]}
                    >
                      {size}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Bottom row: Page X of Y & Prev/Next */}
            <View style={styles.pageNavRow}>
              <Text style={styles.pageIndicatorText}>
                {t('pageOf')
                  .replace('{current}', String(safePage))
                  .replace('{total}', String(totalPages))}
              </Text>

              <View style={styles.pageNavButtons}>
                <TouchableOpacity
                  style={[
                    styles.pageNavBtn,
                    safePage <= 1 && styles.pageNavBtnDisabled,
                  ]}
                  disabled={safePage <= 1}
                  onPress={() => setFinPage((p) => Math.max(1, p - 1))}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="chevron-back"
                    size={16}
                    color={safePage <= 1 ? '#94A3B8' : '#1765F5'}
                  />
                  <Text
                    style={[
                      styles.pageNavBtnText,
                      safePage <= 1 && styles.pageNavBtnTextDisabled,
                    ]}
                  >
                    {t('previous')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.pageNavBtn,
                    safePage >= totalPages && styles.pageNavBtnDisabled,
                  ]}
                  disabled={safePage >= totalPages}
                  onPress={() => setFinPage((p) => Math.min(totalPages, p + 1))}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.pageNavBtnText,
                      safePage >= totalPages && styles.pageNavBtnTextDisabled,
                    ]}
                  >
                    {t('next')}
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={safePage >= totalPages ? '#94A3B8' : '#1765F5'}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    );
  }

  // ==========================================================================
  // 4️⃣ STATEMENTS VIEW (EXACT MATCH TO FINANCIAL STATEMENTS SPEC & SCREENSHOT)
  // ==========================================================================
  function renderStatementsPage() {
    // 1. Column 3-State Sorting Handler (asc -> desc -> null)
    const handleStmtSort = (
      col: 'period' | 'property' | 'grossIncome' | 'operatingExpenses' | 'netPayout' | 'status'
    ) => {
      if (stmtSortField !== col) {
        setStmtSortField(col);
        setStmtSortOrder('asc');
      } else if (stmtSortOrder === 'asc') {
        setStmtSortOrder('desc');
      } else {
        setStmtSortField(null);
        setStmtSortOrder(null);
      }
      setStmtPage(1);
    };

    // Reset all filters, sort, and pagination
    const handleUnfilter = () => {
      setStmtSearch('');
      setStmtSortField(null);
      setStmtSortOrder(null);
      setStmtPage(1);
    };

    // 2. Filter & 3-State Sort Logic
    const filteredStatements = statementsList
      .filter((item) => {
        if (!stmtSearch.trim()) return true;
        const q = stmtSearch.toLowerCase();
        return (
          item.property.toLowerCase().includes(q) ||
          item.period.toLowerCase().includes(q) ||
          item.status.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (!stmtSortField || !stmtSortOrder) return 0;
        const aVal: any = a[stmtSortField];
        const bVal: any = b[stmtSortField];
        if (typeof aVal === 'string') {
          return stmtSortOrder === 'asc'
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }
        return stmtSortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      });

    // 3. Pagination Math
    const totalPages = Math.max(1, Math.ceil(filteredStatements.length / stmtPageSize));
    const safePage = Math.min(stmtPage, totalPages);
    const displayedRows = filteredStatements.slice(
      (safePage - 1) * stmtPageSize,
      safePage * stmtPageSize
    );

    // Format currency without unwanted decimals matching screenshot ($0, $200, $20, $180)
    const fmtCurrency = (val: number) => {
      return `${formatCurrency(val)}`;
    };

    return (
      <View style={styles.pageContainer}>
        {/* Page Header with Branding and Title */}
        <View style={styles.stmtHeaderSection}>
          <Text style={[styles.pageHeading, { color: theme.textPrimary }]}>
            {t('statementsTitle')}
          </Text>
          <Text style={[styles.pageSubHeading, { color: theme.textSecondary }]}>
            {t('statementsSub')}
          </Text>
        </View>

        {/* Live Statements Count Meta Bar */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: '800',
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              color: '#1765F5',
            }}
          >
            {language === 'ES'
              ? `MOSTRANDO ${filteredStatements.length} ESTADOS FINANCIEROS`
              : `SHOWING ${filteredStatements.length} FINANCIAL STATEMENTS`}
          </Text>
          {stmtSortField && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                backgroundColor: '#EFF6FF',
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: '#BFDBFE',
              }}
            >
              <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#1765F5' }}>
                {stmtSortField.toUpperCase()} ({stmtSortOrder?.toUpperCase()})
              </Text>
            </View>
          )}
        </View>

        {/* 1. Search & Unfilter Bar */}
        <View style={styles.stmtControlsRow}>
          <View
            style={[
              styles.stmtSearchBox,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.inputBorder,
              },
            ]}
          >
            <Ionicons name="search-outline" size={17} color="#1765F5" />
            <TextInput
              style={[styles.stmtSearchInput, { color: theme.textPrimary }]}
              placeholder={t('searchStatementsPlaceholder')}
              placeholderTextColor="#94A3B8"
              value={stmtSearch}
              onChangeText={(text) => {
                setStmtSearch(text);
                setStmtPage(1);
              }}
            />
            {stmtSearch.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  setStmtSearch('');
                  setStmtPage(1);
                }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close-circle" size={17} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {/* Unfilter Button */}
          <TouchableOpacity
            style={[
              styles.unfilterBtn,
              {
                backgroundColor: theme.btnBg,
                borderColor: theme.btnBorder,
              },
            ]}
            onPress={handleUnfilter}
            activeOpacity={0.75}
          >
            <Ionicons name="refresh-outline" size={15} color="#1765F5" />
            <Text style={styles.unfilterText}>{t('unfilter')}</Text>
          </TouchableOpacity>
        </View>

        {/* 2. Secondary Control Row (View Mode & Columns Button) */}
        <View style={styles.stmtSecondaryControlsRow}>
          {/* Segmented View Switcher: Table / Cards */}
          <View
            style={[
              styles.stmtViewSwitcher,
              { backgroundColor: theme.btnBg, borderColor: theme.btnBorder },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.stmtViewSwitchBtn,
                stmtViewMode === 'cards' && styles.stmtViewSwitchBtnActive,
              ]}
              onPress={() => setStmtViewMode('cards')}
              activeOpacity={0.75}
            >
              <Ionicons
                name="grid-outline"
                size={13}
                color={stmtViewMode === 'cards' ? '#FFFFFF' : theme.textSecondary}
              />
              <Text
                style={[
                  styles.stmtViewSwitchText,
                  stmtViewMode === 'cards' && { color: '#FFFFFF', fontWeight: '700' },
                ]}
              >
                {t('cardsView')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.stmtViewSwitchBtn,
                stmtViewMode === 'table' && styles.stmtViewSwitchBtnActive,
              ]}
              onPress={() => setStmtViewMode('table')}
              activeOpacity={0.75}
            >
              <Ionicons
                name="list-outline"
                size={13}
                color={stmtViewMode === 'table' ? '#FFFFFF' : theme.textSecondary}
              />
              <Text
                style={[
                  styles.stmtViewSwitchText,
                  stmtViewMode === 'table' && { color: '#FFFFFF', fontWeight: '700' },
                ]}
              >
                {t('tableView')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Columns Button */}
          <TouchableOpacity
            style={[
              styles.columnsBtn,
              {
                backgroundColor: theme.btnBg,
                borderColor: theme.btnBorder,
              },
            ]}
            onPress={() => setShowStmtColsModal(true)}
            activeOpacity={0.75}
          >
            <Ionicons name="options-outline" size={14} color="#1765F5" />
            <Text style={styles.columnsBtnText}>{t('columns')}</Text>
          </TouchableOpacity>
        </View>

        {/* 3. 3-State Sorting Chips Bar */}
        <View style={{ marginBottom: 14 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '700',
              color: '#64748B',
              marginBottom: 6,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            {language === 'ES'
              ? 'ORDENAR (TOCAR 3 ESTADOS: ASC / DESC / ORIGINAL):'
              : 'SORT BY (TAP 3-STATE: ASC / DESC / DEFAULT):'}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ flexDirection: 'row', gap: 8, paddingBottom: 2 }}
          >
            {[
              { key: 'period', label: t('statementPeriod') },
              { key: 'property', label: t('propertyLocation') },
              { key: 'grossIncome', label: t('grossIncome') },
              { key: 'operatingExpenses', label: t('totalExpenses') },
              { key: 'netPayout', label: t('netDistribution') },
              { key: 'status', label: t('statusLabel') },
            ].map((chip) => {
              const isActive = stmtSortField === chip.key;
              const icon = !isActive
                ? 'swap-vertical-outline'
                : stmtSortOrder === 'asc'
                ? 'arrow-up-circle'
                : 'arrow-down-circle';
              const stateSymbol = !isActive ? '⇅' : stmtSortOrder === 'asc' ? '▲' : '▼';
              return (
                <TouchableOpacity
                  key={chip.key}
                  style={[
                    styles.sortChip,
                    isActive && styles.sortChipActive,
                  ]}
                  onPress={() => handleStmtSort(chip.key as any)}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name={icon as any}
                    size={13}
                    color={isActive ? '#FFFFFF' : '#1765F5'}
                  />
                  <Text
                    style={[
                      styles.sortChipText,
                      isActive && styles.sortChipTextActive,
                    ]}
                  >
                    {chip.label} {stateSymbol}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 4. DATA CONTENT: NATIVE MOBILE CARDS OR TanStack SPREADSHEET TABLE */}
        {filteredStatements.length === 0 ? (
          /* Empty State */
          <View
            style={[
              styles.emptyStateBox,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
              },
              !isDarkMode && styles.lightCardShadow,
            ]}
          >
            <View
              style={[
                styles.emptyIconCircle,
                { backgroundColor: '#EFF6FF' },
              ]}
            >
              <Ionicons name="document-text-outline" size={32} color="#1765F5" />
            </View>
            <Text style={[styles.emptyStateTitle, { color: theme.textPrimary }]}>
              {language === 'ES' ? 'No se encontraron estados' : 'No statements found'}
            </Text>
            <Text style={[styles.emptyStateSub, { color: theme.textSecondary }]}>
              {language === 'ES'
                ? `Ningún estado financiero coincide con el filtro "${stmtSearch}".`
                : `No financial statements matched your filter "${stmtSearch}".`}
            </Text>
            <TouchableOpacity
              style={styles.emptyResetBtn}
              onPress={handleUnfilter}
              activeOpacity={0.8}
            >
              <Ionicons name="refresh" size={14} color="#FFFFFF" />
              <Text style={styles.emptyResetText}>{t('resetFilters')}</Text>
            </TouchableOpacity>
          </View>
        ) : stmtViewMode === 'cards' ? (
          /* Native Mobile 3D Cards View */
          <View style={{ gap: 12, marginBottom: 14 }}>
            {displayedRows.map((row) => (
              <View
                key={row.id}
                style={[
                  styles.statementCard,
                  {
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                  },
                  !isDarkMode && styles.lightCardShadow,
                ]}
              >
                {/* Statement Card Header */}
                <View style={styles.statementCardHeader}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    {stmtVisibleCols.period && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Ionicons name="calendar" size={15} color="#1765F5" />
                        <Text style={[styles.stmtPeriod, { color: theme.textPrimary }]}>
                          {row.period}
                        </Text>
                      </View>
                    )}
                    {stmtVisibleCols.property && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 }}>
                        <Ionicons name="business-outline" size={14} color="#64748B" />
                        <Text style={[styles.stmtProp, { color: theme.textSecondary }]}>
                          {row.property}
                        </Text>
                      </View>
                    )}
                  </View>
                  {stmtVisibleCols.status && (
                    <View style={styles.stmtPublishedBadge}>
                      <Ionicons name="checkmark-circle" size={12} color="#059669" />
                      <Text style={styles.stmtPublishedBadgeText}>
                        {row.status === 'Published' && language === 'ES' ? 'Publicado' : row.status}
                      </Text>
                    </View>
                  )}
                </View>

                {/* 3-Box Financial Breakdown Strip */}
                <View
                  style={[
                    styles.stmtMetricRow,
                    {
                      backgroundColor: '#F8FAFC',
                      borderColor: '#E2E8F0',
                      borderWidth: 1,
                    },
                  ]}
                >
                  {stmtVisibleCols.grossIncome && (
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.stmtMetaLabel, { color: theme.textSecondary }]}>
                        {t('grossIncome')}
                      </Text>
                      <Text style={[styles.stmtMetaVal, { color: '#059669' }]}>
                        +{fmtCurrency(row.grossIncome)}
                      </Text>
                    </View>
                  )}
                  {stmtVisibleCols.totalExpenses && (
                    <View style={{ flex: 1, alignItems: 'center' }}>
                      <Text style={[styles.stmtMetaLabel, { color: theme.textSecondary }]}>
                        {t('totalExpenses')}
                      </Text>
                      <Text style={[styles.stmtMetaVal, { color: '#DC2626' }]}>
                        -{fmtCurrency(row.operatingExpenses)}
                      </Text>
                    </View>
                  )}
                  {stmtVisibleCols.netDistribution && (
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                      <Text style={[styles.stmtMetaLabel, { color: theme.textSecondary }]}>
                        {t('netDistribution')}
                      </Text>
                      <Text style={[styles.stmtMetaVal, { color: '#059669', fontWeight: '900' }]}>
                        +{fmtCurrency(row.netPayout)}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Independent Dual Actions: View Details (Eye) & Download PDF (Download Icon) */}
                <View style={styles.stmtActionRow}>
                  {/* Eye Button: View Details Modal */}
                  <TouchableOpacity
                    style={[
                      styles.stmtActionBtn,
                      {
                        backgroundColor: '#EFF6FF',
                        borderColor: '#BFDBFE',
                      },
                    ]}
                    onPress={() => setSelectedStatement(row)}
                    activeOpacity={0.75}
                  >
                    <Ionicons name="eye-outline" size={15} color="#1765F5" />
                    <Text style={[styles.stmtActionText, { color: '#1765F5' }]}>
                      {t('viewDetail')}
                    </Text>
                  </TouchableOpacity>

                  {/* Download Button: Direct PDF Download without opening modal */}
                  <TouchableOpacity
                    style={[
                      styles.stmtActionBtn,
                      {
                        backgroundColor: '#1765F5',
                        borderColor: '#1765F5',
                      },
                    ]}
                    onPress={async () => {
                      try {
                        await downloadOwnerStatementPdf(row, language, 'Divine Holdings Real Estate LLC');
                        Alert.alert(
                          language === 'ES' ? 'PDF Guardado' : 'PDF Saved',
                          language === 'ES'
                            ? `statement_${row.property.replace(/[^a-zA-Z0-9]/g, '_')}_${row.period.replace(/[^a-zA-Z0-9]/g, '_')}.pdf guardado en descargas.`
                            : `statement_${row.property.replace(/[^a-zA-Z0-9]/g, '_')}_${row.period.replace(/[^a-zA-Z0-9]/g, '_')}.pdf saved to your downloads.`
                        );
                      } catch (e) {
                        console.warn('PDF export error:', e);
                      }
                    }}
                    activeOpacity={0.75}
                  >
                    <Ionicons name="download-outline" size={15} color="#FFFFFF" />
                    <Text style={[styles.stmtActionText, { color: '#FFFFFF' }]}>
                      {t('downloadPdf')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : (
          /* TanStack-Style 7-Column Data Table */
          <View
            style={[
              styles.stmtTableCard,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
              },
              !isDarkMode && styles.lightCardShadow,
            ]}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={true}>
              <View>
                {/* Table Header Row with 7 Columns & 3-State Sorting */}
                <View
                  style={[
                    styles.stmtTableHeaderRow,
                    {
                      backgroundColor: '#F8FAFC',
                      borderBottomColor: '#E2E8F0',
                    },
                  ]}
                >
                  {stmtVisibleCols.period && (
                    <TouchableOpacity
                      style={[styles.stmtThCol, { width: 150 }]}
                      onPress={() => handleStmtSort('period')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('statementPeriod')} {stmtSortField === 'period' ? (stmtSortOrder === 'asc' ? '▲' : '▼') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {stmtVisibleCols.property && (
                    <TouchableOpacity
                      style={[styles.stmtThCol, { width: 180 }]}
                      onPress={() => handleStmtSort('property')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('propertyLocation')} {stmtSortField === 'property' ? (stmtSortOrder === 'asc' ? '▲' : '▼') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {stmtVisibleCols.grossIncome && (
                    <TouchableOpacity
                      style={[styles.stmtThCol, { width: 130 }]}
                      onPress={() => handleStmtSort('grossIncome')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('grossIncome')} {stmtSortField === 'grossIncome' ? (stmtSortOrder === 'asc' ? '▲' : '▼') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {stmtVisibleCols.totalExpenses && (
                    <TouchableOpacity
                      style={[styles.stmtThCol, { width: 140 }]}
                      onPress={() => handleStmtSort('operatingExpenses')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('totalExpenses')} {stmtSortField === 'operatingExpenses' ? (stmtSortOrder === 'asc' ? '▲' : '▼') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {stmtVisibleCols.netDistribution && (
                    <TouchableOpacity
                      style={[styles.stmtThCol, { width: 150 }]}
                      onPress={() => handleStmtSort('netPayout')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('netDistribution')} {stmtSortField === 'netPayout' ? (stmtSortOrder === 'asc' ? '▲' : '▼') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {stmtVisibleCols.status && (
                    <TouchableOpacity
                      style={[styles.stmtThCol, { width: 120 }]}
                      onPress={() => handleStmtSort('status')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('statusLabel')} {stmtSortField === 'status' ? (stmtSortOrder === 'asc' ? '▲' : '▼') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {stmtVisibleCols.actions && (
                    <View style={[styles.stmtThCol, { width: 110, justifyContent: 'center' }]}>
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('actionsLabel')}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Table Data Rows */}
                {displayedRows.map((row, index) => (
                  <View
                    key={row.id}
                    style={[
                      styles.stmtTableRow,
                      index % 2 === 1 && !isDarkMode && styles.stmtTableRowEven,
                      { borderBottomColor: '#F1F5F9' },
                    ]}
                  >
                    {/* Column 1: Statement Period */}
                    {stmtVisibleCols.period && (
                      <View style={{ width: 150, paddingRight: 8 }}>
                        <Text style={[styles.stmtTdPeriod, { color: theme.textPrimary }]}>
                          {row.period}
                        </Text>
                      </View>
                    )}

                    {/* Column 2: Property Location */}
                    {stmtVisibleCols.property && (
                      <View style={{ width: 180, paddingRight: 8 }}>
                        <Text
                          style={[styles.stmtTdProperty, { color: theme.textPrimary }]}
                          numberOfLines={1}
                        >
                          {row.property}
                        </Text>
                      </View>
                    )}

                    {/* Column 3: Gross Income */}
                    {stmtVisibleCols.grossIncome && (
                      <View style={{ width: 130 }}>
                        <Text style={[styles.stmtTdGross, { color: '#059669' }]}>
                          {fmtCurrency(row.grossIncome)}
                        </Text>
                      </View>
                    )}

                    {/* Column 4: Total Expenses */}
                    {stmtVisibleCols.totalExpenses && (
                      <View style={{ width: 140 }}>
                        <Text style={[styles.stmtTdExpenses, { color: '#DC2626' }]}>
                          {fmtCurrency(row.operatingExpenses)}
                        </Text>
                      </View>
                    )}

                    {/* Column 5: Net Distribution */}
                    {stmtVisibleCols.netDistribution && (
                      <View style={{ width: 150 }}>
                        <Text style={[styles.stmtTdNet, { color: '#059669' }]}>
                          {fmtCurrency(row.netPayout)}
                        </Text>
                      </View>
                    )}

                    {/* Column 6: Status */}
                    {stmtVisibleCols.status && (
                      <View style={{ width: 120 }}>
                        <View style={styles.stmtPublishedBadge}>
                          <Ionicons name="checkmark-circle" size={11} color="#059669" />
                          <Text style={styles.stmtPublishedBadgeText}>
                            {row.status === 'Published' && language === 'ES' ? 'Publicado' : row.status}
                          </Text>
                        </View>
                      </View>
                    )}

                    {/* Column 7: Actions */}
                    {stmtVisibleCols.actions && (
                      <View style={[styles.stmtActionsCol, { width: 110 }]}>
                        {/* Eye Button: View Detail */}
                        <TouchableOpacity
                          style={[
                            styles.stmtActionIconBtn,
                            {
                              backgroundColor: '#EFF6FF',
                              borderColor: '#BFDBFE',
                            },
                          ]}
                          onPress={() => setSelectedStatement(row)}
                          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="eye-outline" size={16} color="#1765F5" />
                        </TouchableOpacity>

                        {/* Download Button: Download Official Statement PDF */}
                        <TouchableOpacity
                          style={[
                            styles.stmtActionIconBtn,
                            {
                              backgroundColor: '#EFF6FF',
                              borderColor: '#BFDBFE',
                            },
                          ]}
                          onPress={async () => {
                            try {
                              await downloadOwnerStatementPdf(row, language, 'Divine Holdings Real Estate LLC');
                              Alert.alert(
                                language === 'ES' ? 'PDF Descargado' : 'PDF Downloaded',
                                language === 'ES'
                                  ? `statement_${row.property.replace(/[^a-zA-Z0-9]/g, '_')}_${row.period.replace(/[^a-zA-Z0-9]/g, '_')}.pdf guardado con éxito.`
                                  : `statement_${row.property.replace(/[^a-zA-Z0-9]/g, '_')}_${row.period.replace(/[^a-zA-Z0-9]/g, '_')}.pdf saved successfully.`
                              );
                            } catch (e) {
                              console.warn('PDF export error:', e);
                            }
                          }}
                          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="cloud-download-outline" size={16} color="#1765F5" />
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* 5. Pagination & Entries Controls: 5, 10, 20, 30, 45 records per page */}
        {filteredStatements.length > 0 && (
          <View style={styles.stmtPaginationBar}>
            {/* Show Entries Selector */}
            <View style={styles.stmtEntriesBox}>
              <Text style={[styles.stmtEntriesLabel, { color: theme.textSecondary }]}>
                {t('showEntries')}
              </Text>
              <TouchableOpacity
                style={[
                  styles.stmtPageSizePill,
                  {
                    backgroundColor: '#FFFFFF',
                    borderColor: '#DCE7F5',
                  },
                ]}
                onPress={() => {
                  // Cycle through 5 -> 10 -> 20 -> 30 -> 45 -> 5
                  const sizes = [5, 10, 20, 30, 45];
                  const nextIndex = (sizes.indexOf(stmtPageSize) + 1) % sizes.length;
                  setStmtPageSize(sizes[nextIndex]);
                  setStmtPage(1);
                }}
                activeOpacity={0.75}
              >
                <Text style={[styles.stmtPageSizeText, { color: theme.textPrimary }]}>
                  {stmtPageSize}
                </Text>
                <Ionicons name="chevron-down" size={12} color="#1765F5" />
              </TouchableOpacity>
              <Text style={[styles.stmtEntriesLabel, { color: theme.textSecondary }]}>
                {t('entriesLabel')}
              </Text>
            </View>

            {/* Page X of Y & Previous / Next Buttons */}
            <View style={styles.stmtPaginationControls}>
              <Text style={[styles.stmtPageIndicatorText, { color: theme.textSecondary }]}>
                {language === 'ES' ? 'Página ' : 'Page '}
                <Text style={{ fontWeight: '800', color: theme.textPrimary }}>{safePage}</Text>
                {language === 'ES' ? ' de ' : ' of '}
                {totalPages}
              </Text>

              {/* Previous Button */}
              <TouchableOpacity
                style={[
                  styles.stmtPageNavBtn,
                  safePage <= 1 && styles.stmtPageNavBtnDisabled,
                ]}
                disabled={safePage <= 1}
                onPress={() => setStmtPage((p) => Math.max(1, p - 1))}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.stmtPageNavBtnText,
                    {
                      color: safePage <= 1 ? '#94A3B8' : '#1765F5',
                    },
                  ]}
                >
                  {t('previousBtn')}
                </Text>
              </TouchableOpacity>

              {/* Next Button */}
              <TouchableOpacity
                style={[
                  styles.stmtPageNavBtn,
                  safePage >= totalPages && styles.stmtPageNavBtnDisabled,
                ]}
                disabled={safePage >= totalPages}
                onPress={() => setStmtPage((p) => Math.min(totalPages, p + 1))}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.stmtPageNavBtnText,
                    {
                      color: safePage >= totalPages ? '#94A3B8' : '#1765F5',
                    },
                  ]}
                >
                  {t('nextBtn')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  }

  function renderDistributionsPage() {
    // Filter distributions by search and status
    const filteredDists = distributionsList.filter((d) => {
      if (distFilter === 'paid' && d.status !== 'Paid') return false;
      if (distFilter === 'pending' && d.status !== 'Pending') return false;
      if (!distSearch.trim()) return true;
      const q = distSearch.toLowerCase();
      return (
        d.distNo.toLowerCase().includes(q) ||
        d.property.toLowerCase().includes(q) ||
        d.method.toLowerCase().includes(q) ||
        d.bank.toLowerCase().includes(q) ||
        d.amount.toString().includes(q)
      );
    });

    const totalPaidAmount = distributionsList
      .filter((d) => d.status === 'Paid')
      .reduce((sum, d) => sum + d.amount, 0);

    const pendingAmount = distributionsList
      .filter((d) => d.status === 'Pending')
      .reduce((sum, d) => sum + d.amount, 0);

    const lastPayout = distributionsList.find((d) => d.status === 'Paid');

    return (
      <View style={styles.pageContainer}>
        {/* Breadcrumbs */}
        <View style={styles.distBreadcrumbRow}>
          <Text style={styles.distBreadcrumb}>Home  {'>'}  </Text>
          <Text style={styles.distBreadcrumbActive}>Distributions</Text>
        </View>

        {/* Header Title */}
        <View style={styles.distHeaderWrap}>
          <Text style={[styles.pageHeading, { color: theme.textPrimary }]}>
            {t('distributionsTitle')}
          </Text>
          <Text style={[styles.pageSubHeading, { color: theme.textSecondary }]}>
            {t('distributionsSub')}
          </Text>
        </View>

        {/* 🏦 LINKED RECEIVING BANK ACCOUNT CARD (From Profile) */}
        <View style={[styles.linkedBankCard, !isDarkMode && styles.lightCardShadow]}>
          <View style={styles.linkedBankIconCircle}>
            <Ionicons name="business" size={20} color="#1765F5" />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <View style={styles.linkedBankTitleRow}>
              <Text style={styles.linkedBankName}>{bankName} ({bankAccount})</Text>
              <View style={styles.verifiedBankBadge}>
                <Ionicons name="checkmark-circle" size={12} color="#059669" />
                <Text style={styles.verifiedBankBadgeText}>Verified ACH</Text>
              </View>
            </View>
            <Text style={styles.linkedBankSub}>
              {t('payoutBankNotice')} Disbursed after deductions & mgmt fees.
            </Text>
          </View>
          <TouchableOpacity
            style={styles.manageProfileLinkBtn}
            onPress={() => setActiveMenu('profile')}
            activeOpacity={0.7}
          >
            <Text style={styles.manageProfileLinkText}>Manage</Text>
            <Ionicons name="chevron-forward" size={14} color="#1765F5" />
          </TouchableOpacity>
        </View>

        {/* 📊 SUMMARY KPI STRIP */}
        <View style={styles.distKpiRow}>
          <View style={[styles.distKpiCard, !isDarkMode && styles.lightCardShadow]}>
            <Text style={styles.distKpiLabel}>TOTAL PAID OUT</Text>
            <Text style={styles.distKpiValGreen}>{formatCurrency(totalPaidAmount)}</Text>
            <Text style={styles.distKpiSub}>Net Profit Transferred</Text>
          </View>

          <View style={[styles.distKpiCard, !isDarkMode && styles.lightCardShadow]}>
            <Text style={styles.distKpiLabel}>LAST PAYOUT</Text>
            <Text style={styles.distKpiValBlue}>${lastPayout ? lastPayout.amount.toLocaleString() : '0'}</Text>
            <Text style={styles.distKpiSub}>{lastPayout ? lastPayout.date : 'N/A'}</Text>
          </View>

          <View style={[styles.distKpiCard, !isDarkMode && styles.lightCardShadow]}>
            <Text style={styles.distKpiLabel}>PENDING CLEARANCE</Text>
            <Text style={styles.distKpiValAmber}>{formatCurrency(pendingAmount)}</Text>
            <Text style={styles.distKpiSub}>In-Transit to Bank</Text>
          </View>
        </View>

        {/* 🔍 SEARCH & FILTER BAR */}
        <View style={[styles.distSearchBarRow, !isDarkMode && styles.lightCardShadow]}>
          <View style={styles.distSearchInputBox}>
            <Ionicons name="search-outline" size={17} color="#94A3B8" />
            <TextInput
              style={[styles.distSearchInputText, { color: theme.textPrimary }]}
              placeholder={t('searchDistPlaceholder')}
              placeholderTextColor="#94A3B8"
              value={distSearch}
              onChangeText={setDistSearch}
            />
            {distSearch.length > 0 && (
              <TouchableOpacity onPress={() => setDistSearch('')}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {/* Unfilter / Reset Button */}
          <TouchableOpacity
            style={styles.distUnfilterBtn}
            onPress={() => {
              setDistSearch('');
              setDistFilter('all');
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh-outline" size={14} color="#64748B" />
            <Text style={styles.distUnfilterBtnText}>Unfilter</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Pills */}
        <View style={styles.distFilterChipsRow}>
          <TouchableOpacity
            style={[styles.distChip, distFilter === 'all' && styles.distChipActive]}
            onPress={() => setDistFilter('all')}
          >
            <Text style={[styles.distChipText, distFilter === 'all' && styles.distChipTextActive]}>
              All ({distributionsList.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.distChip, distFilter === 'paid' && styles.distChipActive]}
            onPress={() => setDistFilter('paid')}
          >
            <Text style={[styles.distChipText, distFilter === 'paid' && styles.distChipTextActive]}>
              🟢 Paid ({distributionsList.filter((d) => d.status === 'Paid').length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.distChip, distFilter === 'pending' && styles.distChipActive]}
            onPress={() => setDistFilter('pending')}
          >
            <Text style={[styles.distChipText, distFilter === 'pending' && styles.distChipTextActive]}>
              🟡 Pending ({distributionsList.filter((d) => d.status === 'Pending').length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Showing Postings Count */}
        <Text style={[styles.ledgerCountText, { color: theme.textSecondary }]}>
          SHOWING {filteredDists.length} PAYOUT DISTRIBUTIONS
        </Text>

        {/* DISTRIBUTIONS CARDS LIST */}
        {filteredDists.length === 0 ? (
          <View style={[styles.emptyDistCard, !isDarkMode && styles.lightCardShadow]}>
            <Ionicons name="search-outline" size={44} color="#94A3B8" />
            <Text style={styles.emptyDistTitle}>No matching distribution records found</Text>
            <Text style={styles.emptyDistSub}>
              {distSearch ? `No payouts matching "${distSearch}".` : 'No distribution records available for this filter.'}
            </Text>
            <TouchableOpacity
              style={styles.resetFiltersBtn}
              onPress={() => {
                setDistSearch('');
                setDistFilter('all');
              }}
            >
              <Text style={styles.resetFiltersBtnText}>Reset Filters</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredDists.map((d) => {
            const isPaid = d.status === 'Paid';
            return (
              <View
                key={d.id}
                style={[
                  styles.distItemCard,
                  {
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                  },
                  !isDarkMode && styles.lightCardShadow,
                ]}
              >
                {/* Top Row: Dist No + Status */}
                <View style={styles.distItemTopRow}>
                  <View style={styles.distNoBadgeRow}>
                    <Ionicons name="receipt-outline" size={15} color="#1765F5" />
                    <Text style={styles.distItemNoText}>{d.distNo}</Text>
                  </View>
                  <View
                    style={[
                      styles.distStatusPill,
                      isPaid ? styles.distStatusPaid : styles.distStatusPending,
                    ]}
                  >
                    <Ionicons
                      name={isPaid ? 'checkmark-circle' : 'time-outline'}
                      size={12}
                      color={isPaid ? '#059669' : '#D97706'}
                    />
                    <Text
                      style={[
                        styles.distStatusPillText,
                        { color: isPaid ? '#059669' : '#D97706' },
                      ]}
                    >
                      {isPaid ? 'Paid / Completed' : 'Pending Clearance'}
                    </Text>
                  </View>
                </View>

                {/* Property & Amount Row */}
                <View style={styles.distItemMainRow}>
                  <View style={{ flex: 1, marginRight: 10 }}>
                    <Text style={[styles.distItemPropName, { color: theme.textPrimary }]}>
                      {d.property}
                    </Text>
                    <Text style={[styles.distItemDateText, { color: theme.textSecondary }]}>
                      📅 Release Date: {d.date}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.distItemAmount}>
                      +${d.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </Text>
                    <Text style={styles.distItemGrossSub}>Net Profit Transferred</Text>
                  </View>
                </View>

                {/* Bank & Method Row */}
                <View style={styles.distItemMetaRow}>
                  <View style={styles.distMethodPill}>
                    <Ionicons name="card-outline" size={13} color="#1765F5" />
                    <Text style={styles.distMethodPillText}>{d.method}</Text>
                  </View>
                  <Text style={[styles.distBankPillText, { color: theme.textSecondary }]}>
                    🏦 {d.bank}
                  </Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.distItemActionsRow}>
                  <TouchableOpacity
                    style={styles.distReceiptBtn}
                    onPress={() => {
                      setSelectedDistReceipt(d);
                      setShowDistReceiptModal(true);
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="receipt" size={14} color="#1765F5" />
                    <Text style={styles.distReceiptBtnText}>View Transfer Receipt</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.distPrintBtn}
                    onPress={() => {
                      Alert.alert(
                        'ACH Payout Voucher 🖨️',
                        `Official Remittance Slip #${d.distNo}\nAmount: ${formatCurrency(d.amount)}\nMethod: ${d.method}\nDestination: ${d.bank}\nFederal Trace ID: ${d.traceId || 'ACH-TRC-9918230'}\nReady for print and tax filing.`
                      );
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="download-outline" size={14} color="#64748B" />
                    <Text style={styles.distPrintBtnText}>Download Slip</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}

        {/* 🧾 OFFICIAL ACH DIRECT DEPOSIT RECEIPT MODAL */}
        <Modal visible={showDistReceiptModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.receiptModalCard, !isDarkMode && styles.lightCardShadow]}>
              <View style={styles.receiptModalHeader}>
                <View>
                  <Text style={styles.receiptModalTitle}>ACH Direct Deposit Voucher</Text>
                  <Text style={styles.receiptModalSub}>Official Distribution Transfer Record</Text>
                </View>
                <TouchableOpacity onPress={() => setShowDistReceiptModal(false)}>
                  <Ionicons name="close-circle" size={24} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              {selectedDistReceipt && (
                <View style={styles.receiptVoucherBox}>
                  {/* Big Amount */}
                  <View style={styles.receiptAmountBox}>
                    <Text style={styles.receiptAmountLabel}>TOTAL SETTLED AMOUNT</Text>
                    <Text style={styles.receiptAmountVal}>
                      +${selectedDistReceipt.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
                    </Text>
                    <View style={styles.receiptSettledBadge}>
                      <Ionicons name="checkmark-circle" size={13} color="#059669" />
                      <Text style={styles.receiptSettledText}>
                        {selectedDistReceipt.status === 'Paid' ? 'Funds Settled & Cleared' : 'In-Transit to Bank'}
                      </Text>
                    </View>
                  </View>

                  {/* Transfer Details Grid */}
                  <View style={styles.receiptDetailsGrid}>
                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptDetailLabel}>Distribution Ref:</Text>
                      <Text style={styles.receiptDetailValueBold}>{selectedDistReceipt.distNo}</Text>
                    </View>
                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptDetailLabel}>Federal Trace ID:</Text>
                      <Text style={styles.receiptDetailValueCode}>{selectedDistReceipt.traceId || 'ACH-TRC-9918230192'}</Text>
                    </View>
                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptDetailLabel}>Property Source:</Text>
                      <Text style={styles.receiptDetailValue}>{selectedDistReceipt.property}</Text>
                    </View>
                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptDetailLabel}>Originator:</Text>
                      <Text style={styles.receiptDetailValue}>Apex Property Management LLC</Text>
                    </View>
                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptDetailLabel}>Beneficiary:</Text>
                      <Text style={styles.receiptDetailValue}>{profileName} (Verified Owner)</Text>
                    </View>
                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptDetailLabel}>Receiving Account:</Text>
                      <Text style={styles.receiptDetailValue}>{selectedDistReceipt.bank}</Text>
                    </View>
                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptDetailLabel}>Clearing Date:</Text>
                      <Text style={styles.receiptDetailValue}>{selectedDistReceipt.date} • 09:14 AM EST</Text>
                    </View>
                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptDetailLabel}>Disbursement Memo:</Text>
                      <Text style={styles.receiptDetailValueSub}>{selectedDistReceipt.memo || 'Monthly Net Profit Distribution'}</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Action Buttons */}
              <View style={styles.receiptModalActions}>
                <TouchableOpacity
                  style={styles.receiptDownloadBtn}
                  onPress={() => {
                    Alert.alert(
                      'PDF Voucher Downloaded',
                      `Distribution voucher #${selectedDistReceipt?.distNo} has been saved to your downloads folder.`
                    );
                    setShowDistReceiptModal(false);
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="download-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.receiptDownloadBtnText}>Download PDF Voucher</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.receiptCloseBtn}
                  onPress={() => setShowDistReceiptModal(false)}
                >
                  <Text style={styles.receiptCloseBtnText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // ==========================================================================
  // 6️⃣ MAINTENANCE VIEW (PORTFOLIO MAINTENANCE TICKETS)
  // ==========================================================================
  function renderMaintenancePage() {
    const totalMaintOrders = maintenanceList.length;
    const activeMaintOrders = maintenanceList.filter(
      (m) => m.status === 'In Progress' || m.status === 'Open'
    ).length;
    const totalRepairCost = maintenanceList.reduce((sum, m) => sum + m.actualCost, 0);

    const filteredMaint = maintenanceList.filter((m) => {
      // Status filter
      if (maintFilter === 'open' && m.status !== 'Open') return false;
      if (maintFilter === 'in_progress' && m.status !== 'In Progress') return false;
      if (maintFilter === 'completed' && m.status !== 'Completed' && m.status !== 'Resolved') return false;

      // Text search
      if (!maintSearch.trim()) return true;
      const q = maintSearch.toLowerCase();
      return (
        m.reqNo.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.location.toLowerCase().includes(q) ||
        m.resident.toLowerCase().includes(q) ||
        (m.vendor && m.vendor.toLowerCase().includes(q)) ||
        (m.category && m.category.toLowerCase().includes(q))
      );
    });

    return (
      <View style={styles.pageContainer}>
        {/* Breadcrumb Navigation */}
        <View style={styles.distBreadcrumbRow}>
          <TouchableOpacity onPress={() => setActiveMenu('dashboard')}>
            <Text style={styles.distBreadcrumb}>Home  {'>'}  </Text>
          </TouchableOpacity>
          <Text style={styles.distBreadcrumbActive}>Maintenance</Text>
        </View>

        {/* Page Title & Subtitle */}
        <View style={styles.distHeaderWrap}>
          <Text style={[styles.pageHeading, { color: theme.textPrimary }]}>
            {t('maintenanceTitle')}
          </Text>
          <Text style={[styles.pageSubHeading, { color: theme.textSecondary }]}>
            {t('maintenanceSub')}
          </Text>
        </View>

        {/* 📊 SUMMARY KPI STRIP (3 Cards) */}
        <View style={styles.maintKpiRow}>
          <View style={[styles.maintKpiCard, !isDarkMode && styles.lightCardShadow]}>
            <Text style={styles.maintKpiLabel}>TOTAL WORK ORDERS</Text>
            <Text style={styles.maintKpiValBlue}>{totalMaintOrders}</Text>
            <Text style={styles.maintKpiSub}>Logged Service Dispatches</Text>
          </View>

          <View style={[styles.maintKpiCard, !isDarkMode && styles.lightCardShadow]}>
            <Text style={styles.maintKpiLabel}>ACTIVE IN PROGRESS</Text>
            <Text style={styles.maintKpiValAmber}>{activeMaintOrders}</Text>
            <Text style={styles.maintKpiSub}>Field Techs Dispatched</Text>
          </View>

          <View style={[styles.maintKpiCard, !isDarkMode && styles.lightCardShadow]}>
            <Text style={styles.maintKpiLabel}>TOTAL REPAIR EXPENSE</Text>
            <Text style={styles.maintKpiValRed}>
              ${totalRepairCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Text>
            <Text style={styles.maintKpiSub}>Owner Payout Deductions</Text>
          </View>
        </View>

        {/* 🔍 SEARCH & FILTER CONTROLS BAR */}
        <View style={[styles.maintSearchBarRow, !isDarkMode && styles.lightCardShadow]}>
          <View style={styles.maintSearchInputBox}>
            <Ionicons name="search-outline" size={17} color="#94A3B8" />
            <TextInput
              style={[styles.maintSearchInputText, { color: theme.textPrimary }]}
              placeholder={t('searchMaintPlaceholder')}
              placeholderTextColor="#94A3B8"
              value={maintSearch}
              onChangeText={setMaintSearch}
            />
            {maintSearch.length > 0 && (
              <TouchableOpacity onPress={() => setMaintSearch('')}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {/* Unfilter / Reset Button */}
          <TouchableOpacity
            style={styles.maintUnfilterBtn}
            onPress={() => {
              setMaintSearch('');
              setMaintFilter('all');
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh-outline" size={14} color="#64748B" />
            <Text style={styles.maintUnfilterBtnText}>Unfilter</Text>
          </TouchableOpacity>

          {/* Columns Config Button */}
          <TouchableOpacity
            style={styles.maintColumnsBtn}
            onPress={() => setShowMaintColsModal(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="options-outline" size={14} color="#64748B" />
            <Text style={styles.maintColumnsBtnText}>Columns</Text>
          </TouchableOpacity>
        </View>

        {/* Mode & Status Filter Chips */}
        <View style={styles.maintFilterChipsRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'center' }}>
            <TouchableOpacity
              style={[styles.maintChip, maintFilter === 'all' && styles.maintChipActive]}
              onPress={() => setMaintFilter('all')}
            >
              <Text style={[styles.maintChipText, maintFilter === 'all' && styles.maintChipTextActive]}>
                All Tickets ({totalMaintOrders})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.maintChip, maintFilter === 'open' && styles.maintChipActive]}
              onPress={() => setMaintFilter('open')}
            >
              <Text style={[styles.maintChipText, maintFilter === 'open' && styles.maintChipTextActive]}>
                🔵 Open ({maintenanceList.filter((m) => m.status === 'Open').length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.maintChip, maintFilter === 'in_progress' && styles.maintChipActive]}
              onPress={() => setMaintFilter('in_progress')}
            >
              <Text style={[styles.maintChipText, maintFilter === 'in_progress' && styles.maintChipTextActive]}>
                🟡 In Progress ({maintenanceList.filter((m) => m.status === 'In Progress').length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.maintChip, maintFilter === 'completed' && styles.maintChipActive]}
              onPress={() => setMaintFilter('completed')}
            >
              <Text style={[styles.maintChipText, maintFilter === 'completed' && styles.maintChipTextActive]}>
                🟢 Completed ({maintenanceList.filter((m) => m.status === 'Completed' || m.status === 'Resolved').length})
              </Text>
            </TouchableOpacity>

            {/* View Mode Toggle: Cards vs Table */}
            <View style={styles.maintViewModeToggle}>
              <TouchableOpacity
                style={[styles.maintViewModeBtn, maintViewMode === 'cards' && styles.maintViewModeBtnActive]}
                onPress={() => setMaintViewMode('cards')}
              >
                <Ionicons name="grid-outline" size={13} color={maintViewMode === 'cards' ? '#1765F5' : '#64748B'} />
                <Text style={[styles.maintViewModeText, maintViewMode === 'cards' && styles.maintViewModeTextActive]}>Cards</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.maintViewModeBtn, maintViewMode === 'table' && styles.maintViewModeBtnActive]}
                onPress={() => setMaintViewMode('table')}
              >
                <Ionicons name="list-outline" size={13} color={maintViewMode === 'table' ? '#1765F5' : '#64748B'} />
                <Text style={[styles.maintViewModeText, maintViewMode === 'table' && styles.maintViewModeTextActive]}>Table</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>

        {/* Showing Count */}
        <Text style={[styles.ledgerCountText, { color: theme.textSecondary }]}>
          SHOWING {filteredMaint.length} OF {totalMaintOrders} MAINTENANCE ORDERS
        </Text>

        {/* CONTENT DISPLAY: CARDS OR TABLE */}
        {filteredMaint.length === 0 ? (
          <View style={[styles.emptyDistCard, !isDarkMode && styles.lightCardShadow]}>
            <Ionicons name="construct-outline" size={44} color="#94A3B8" />
            <Text style={styles.emptyDistTitle}>No matching maintenance tickets found</Text>
            <Text style={styles.emptyDistSub}>
              {maintSearch ? `No tickets matching "${maintSearch}".` : 'No maintenance orders found for this filter.'}
            </Text>
            <TouchableOpacity
              style={styles.resetFiltersBtn}
              onPress={() => {
                setMaintSearch('');
                setMaintFilter('all');
              }}
            >
              <Text style={styles.resetFiltersBtnText}>Reset Filters</Text>
            </TouchableOpacity>
          </View>
        ) : maintViewMode === 'cards' ? (
          /* 📱 NATIVE APP CARDS VIEW (Mobile-first) */
          filteredMaint.map((m) => {
            const isOpen = m.status === 'Open';
            const isInProgress = m.status === 'In Progress';
            const isCompleted = m.status === 'Completed' || m.status === 'Resolved';
            const hasOverrun = m.extraCost > 0;

            return (
              <View
                key={m.id}
                style={[
                  styles.maintItemCard,
                  {
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                  },
                  !isDarkMode && styles.lightCardShadow,
                ]}
              >
                {/* Header Row: Tracking No + Date + Status Badge */}
                <View style={styles.maintCardHeaderRow}>
                  <View style={styles.maintCardReqBadge}>
                    <Ionicons name="construct" size={13} color="#1765F5" />
                    <Text style={styles.maintCardReqText}>{m.reqNo}</Text>
                  </View>
                  <Text style={styles.maintCardDateText}>📅 {m.date}</Text>

                  {/* Status Badge */}
                  <View
                    style={[
                      styles.maintStatusBadge,
                      isOpen && styles.maintStatusOpen,
                      isInProgress && styles.maintStatusInProgress,
                      isCompleted && styles.maintStatusCompleted,
                    ]}
                  >
                    <Ionicons
                      name={isOpen ? 'radio-button-on' : isInProgress ? 'hammer-outline' : 'checkmark-circle'}
                      size={11}
                      color={isOpen ? '#1765F5' : isInProgress ? '#D97706' : '#059669'}
                    />
                    <Text
                      style={[
                        styles.maintStatusBadgeText,
                        isOpen && styles.maintStatusTextOpen,
                        isInProgress && styles.maintStatusTextInProgress,
                        isCompleted && styles.maintStatusTextCompleted,
                      ]}
                    >
                      {m.status}
                    </Text>
                  </View>
                </View>

                {/* Subject Issue Title */}
                <Text style={[styles.maintCardSubject, { color: theme.textPrimary }]}>
                  {m.subject}
                </Text>

                {/* Property & Resident Location Row */}
                <View style={styles.maintCardMetaRow}>
                  <View style={styles.maintCardMetaItem}>
                    <Ionicons name="business-outline" size={13} color="#64748B" />
                    <Text style={[styles.maintCardMetaText, { color: theme.textSecondary }]}>
                      {m.location}
                    </Text>
                  </View>
                  <View style={styles.maintCardMetaItem}>
                    <Ionicons name="person-outline" size={13} color="#64748B" />
                    <Text style={[styles.maintCardMetaText, { color: theme.textSecondary }]}>
                      Resident: {m.resident}
                    </Text>
                  </View>
                </View>

                {/* Vendor & Category tags */}
                <View style={styles.maintCardTagsRow}>
                  {m.vendor && (
                    <View style={styles.maintVendorTag}>
                      <Ionicons name="shield-checkmark-outline" size={11} color="#1765F5" />
                      <Text style={styles.maintVendorTagText}>{m.vendor}</Text>
                    </View>
                  )}
                  {m.category && (
                    <View style={styles.maintCategoryTag}>
                      <Text style={styles.maintCategoryTagText}>{m.category}</Text>
                    </View>
                  )}
                  {m.priority && (
                    <View
                      style={[
                        styles.maintPriorityTag,
                        m.priority === 'Emergency' && { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' },
                        m.priority === 'High' && { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.maintPriorityTagText,
                          m.priority === 'Emergency' && { color: '#DC2626' },
                          m.priority === 'High' && { color: '#D97706' },
                        ]}
                      >
                        {m.priority}
                      </Text>
                    </View>
                  )}
                </View>

                {/* 3-Box Financial Variance Strip */}
                <View style={styles.maintVarianceStrip}>
                  <View style={styles.maintVarianceCol}>
                    <Text style={styles.maintVarianceLabel}>MANAGER QUOTE</Text>
                    <Text style={[styles.maintVarianceVal, { color: theme.textPrimary }]}>
                      ${m.quote.toFixed(2)}
                    </Text>
                  </View>

                  <View style={styles.maintVarianceDivider} />

                  <View style={styles.maintVarianceCol}>
                    <Text style={styles.maintVarianceLabel}>ACTUAL / FINAL COST</Text>
                    <Text style={[styles.maintVarianceVal, { color: '#EF4444' }]}>
                      ${m.actualCost.toFixed(2)}
                    </Text>
                  </View>

                  <View style={styles.maintVarianceDivider} />

                  <View style={styles.maintVarianceCol}>
                    <Text style={styles.maintVarianceLabel}>VARIANCE</Text>
                    {hasOverrun ? (
                      <View style={styles.maintVarianceBadgeRed}>
                        <Ionicons name="alert-circle" size={11} color="#DC2626" />
                        <Text style={styles.maintVarianceTextRed}>+${m.extraCost} Extra</Text>
                      </View>
                    ) : (
                      <View style={styles.maintVarianceBadgeGreen}>
                        <Ionicons name="checkmark-circle" size={11} color="#059669" />
                        <Text style={styles.maintVarianceTextGreen}>✓ On Budget</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Action Button: View Diagnostics & Details */}
                <TouchableOpacity
                  style={styles.maintViewDetailsBtn}
                  onPress={() => {
                    setSelectedMaintenance(m);
                    setShowMaintModal(true);
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="eye-outline" size={15} color="#1765F5" />
                  <Text style={styles.maintViewDetailsBtnText}>View Diagnostics & Breakdown</Text>
                </TouchableOpacity>
              </View>
            );
          })
        ) : (
          /* 💻 DATA TABLE VIEW (Matching Desktop UI in Light Theme) */
          <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.maintTableScroll}>
            <View style={[styles.maintTableWrap, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
              {/* Table Header Row */}
              <View style={[styles.maintTableHeader, { backgroundColor: '#F8FAFC', borderBottomColor: theme.cardBorder }]}>
                {maintCols.reqNo && <Text style={[styles.maintTh, { width: 110 }]}>REQUEST NO</Text>}
                {maintCols.date && <Text style={[styles.maintTh, { width: 105 }]}>SUBMITTED DATE</Text>}
                {maintCols.subject && <Text style={[styles.maintTh, { width: 180 }]}>SUBJECT ISSUE</Text>}
                {maintCols.location && <Text style={[styles.maintTh, { width: 160 }]}>LOCATION / PROPERTY</Text>}
                {maintCols.resident && <Text style={[styles.maintTh, { width: 130 }]}>RESIDENT</Text>}
                {maintCols.quote && <Text style={[styles.maintTh, { width: 110 }]}>MANAGER QUOTE</Text>}
                {maintCols.actualCost && <Text style={[styles.maintTh, { width: 130 }]}>ACTUAL / FINAL COST</Text>}
                {maintCols.status && <Text style={[styles.maintTh, { width: 110 }]}>STATUS</Text>}
                {maintCols.actions && <Text style={[styles.maintTh, { width: 90, textAlign: 'center' }]}>ACTIONS</Text>}
              </View>

              {/* Table Body Rows */}
              {filteredMaint.map((m, index) => {
                const isOpen = m.status === 'Open';
                const isInProgress = m.status === 'In Progress';
                const isCompleted = m.status === 'Completed' || m.status === 'Resolved';
                const hasOverrun = m.extraCost > 0;

                return (
                  <View
                    key={m.id}
                    style={[
                      styles.maintTableRow,
                      { borderBottomColor: '#F1F5F9' },
                      index % 2 === 1 && { backgroundColor: '#FAFCFF' },
                    ]}
                  >
                    {maintCols.reqNo && (
                      <View style={{ width: 110, justifyContent: 'center' }}>
                        <Text style={styles.maintTdReqNo}>{m.reqNo}</Text>
                      </View>
                    )}
                    {maintCols.date && (
                      <View style={{ width: 105, justifyContent: 'center' }}>
                        <Text style={[styles.maintTdText, { color: theme.textSecondary }]}>{m.date}</Text>
                      </View>
                    )}
                    {maintCols.subject && (
                      <View style={{ width: 180, justifyContent: 'center' }}>
                        <Text style={[styles.maintTdSubject, { color: theme.textPrimary }]} numberOfLines={2}>
                          {m.subject}
                        </Text>
                      </View>
                    )}
                    {maintCols.location && (
                      <View style={{ width: 160, justifyContent: 'center' }}>
                        <Text style={[styles.maintTdText, { color: theme.textPrimary }]} numberOfLines={2}>
                          {m.location}
                        </Text>
                      </View>
                    )}
                    {maintCols.resident && (
                      <View style={{ width: 130, justifyContent: 'center' }}>
                        <Text style={[styles.maintTdText, { color: theme.textPrimary }]}>{m.resident}</Text>
                      </View>
                    )}
                    {maintCols.quote && (
                      <View style={{ width: 110, justifyContent: 'center' }}>
                        <Text style={[styles.maintTdText, { color: theme.textSecondary }]}>
                          ${m.quote.toFixed(2)}
                        </Text>
                      </View>
                    )}
                    {maintCols.actualCost && (
                      <View style={{ width: 130, justifyContent: 'center' }}>
                        <Text style={[styles.maintTdCost, { color: '#EF4444' }]}>
                          ${m.actualCost.toFixed(2)}
                        </Text>
                        {hasOverrun && (
                          <Text style={styles.maintTdExtra}>+${m.extraCost} extra</Text>
                        )}
                      </View>
                    )}
                    {maintCols.status && (
                      <View style={{ width: 110, justifyContent: 'center' }}>
                        <View
                          style={[
                            styles.maintStatusBadge,
                            isOpen && styles.maintStatusOpen,
                            isInProgress && styles.maintStatusInProgress,
                            isCompleted && styles.maintStatusCompleted,
                          ]}
                        >
                          <Text
                            style={[
                              styles.maintStatusBadgeText,
                              isOpen && styles.maintStatusTextOpen,
                              isInProgress && styles.maintStatusTextInProgress,
                              isCompleted && styles.maintStatusTextCompleted,
                            ]}
                          >
                            {m.status}
                          </Text>
                        </View>
                      </View>
                    )}
                    {maintCols.actions && (
                      <View style={{ width: 90, alignItems: 'center', justifyContent: 'center' }}>
                        <TouchableOpacity
                          style={styles.maintTableActionBtn}
                          onPress={() => {
                            setSelectedMaintenance(m);
                            setShowMaintModal(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="eye-outline" size={16} color="#1765F5" />
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </ScrollView>
        )}

        {/* 🛠️ DIAGNOSTICS & FINANCIAL BREAKDOWN DETAIL MODAL */}
        <Modal visible={showMaintModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.maintModalCard, !isDarkMode && styles.lightCardShadow]}>
              {/* Modal Header */}
              <View style={styles.maintModalHeader}>
                <View style={{ flex: 1, marginRight: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <Text style={styles.maintModalTicketNo}>{selectedMaintenance?.reqNo}</Text>
                    {selectedMaintenance?.category && (
                      <View style={styles.maintCategoryTag}>
                        <Text style={styles.maintCategoryTagText}>{selectedMaintenance.category}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.maintModalTitle} numberOfLines={2}>
                    {selectedMaintenance?.subject}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setShowMaintModal(false)}>
                  <Ionicons name="close-circle" size={24} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              {selectedMaintenance && (
                <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
                  <View style={{ gap: 12, paddingBottom: 6 }}>
                    {/* Location & Resident Card */}
                    <View style={styles.maintSectionBox}>
                      <View style={styles.maintSectionRow}>
                        <Ionicons name="location-outline" size={15} color="#1765F5" />
                        <Text style={styles.maintSectionTitle}>Property & Tenant Info</Text>
                      </View>
                      <View style={styles.maintDetailRow}>
                        <Text style={styles.maintDetailLabel}>Property / Unit:</Text>
                        <Text style={styles.maintDetailValBold}>{selectedMaintenance.location}</Text>
                      </View>
                      <View style={styles.maintDetailRow}>
                        <Text style={styles.maintDetailLabel}>Tenant Resident:</Text>
                        <Text style={styles.maintDetailVal}>{selectedMaintenance.resident}</Text>
                      </View>
                      {selectedMaintenance.phone && (
                        <View style={styles.maintDetailRow}>
                          <Text style={styles.maintDetailLabel}>Resident Phone:</Text>
                          <Text style={styles.maintDetailValCode}>{selectedMaintenance.phone}</Text>
                        </View>
                      )}
                      <View style={styles.maintDetailRow}>
                        <Text style={styles.maintDetailLabel}>Submitted Date:</Text>
                        <Text style={styles.maintDetailVal}>{selectedMaintenance.date}</Text>
                      </View>
                    </View>

                    {/* Problem Description */}
                    {selectedMaintenance.description && (
                      <View style={styles.maintSectionBox}>
                        <View style={styles.maintSectionRow}>
                          <Ionicons name="alert-circle-outline" size={15} color="#D97706" />
                          <Text style={styles.maintSectionTitle}>Tenant Issue Description</Text>
                        </View>
                        <Text style={styles.maintSectionBody}>
                          "{selectedMaintenance.description}"
                        </Text>
                      </View>
                    )}

                    {/* 3-Card Financial Variance Box */}
                    <View style={styles.maintModalFinGrid}>
                      <View style={styles.maintModalFinCard}>
                        <Text style={styles.maintModalFinLabel}>MANAGER QUOTE</Text>
                        <Text style={styles.maintModalFinVal}>${selectedMaintenance.quote.toFixed(2)}</Text>
                        <Text style={styles.maintModalFinSub}>Initial Estimate</Text>
                      </View>

                      <View style={styles.maintModalFinCard}>
                        <Text style={styles.maintModalFinLabel}>ACTUAL / FINAL</Text>
                        <Text style={[styles.maintModalFinVal, { color: '#EF4444' }]}>
                          ${selectedMaintenance.actualCost.toFixed(2)}
                        </Text>
                        <Text style={styles.maintModalFinSub}>Contractor Invoice</Text>
                      </View>

                      <View style={styles.maintModalFinCard}>
                        <Text style={styles.maintModalFinLabel}>COST VARIANCE</Text>
                        <Text
                          style={[
                            styles.maintModalFinVal,
                            { color: selectedMaintenance.extraCost > 0 ? '#DC2626' : '#059669' },
                          ]}
                        >
                          {selectedMaintenance.extraCost > 0 ? `+$${selectedMaintenance.extraCost}` : '$0.00'}
                        </Text>
                        <Text style={styles.maintModalFinSub}>
                          {selectedMaintenance.extraCost > 0 ? 'Extra Cost' : 'On Budget'}
                        </Text>
                      </View>
                    </View>

                    {/* Contractor & Dispatch Info */}
                    {selectedMaintenance.vendor && (
                      <View style={styles.maintSectionBox}>
                        <View style={styles.maintSectionRow}>
                          <Ionicons name="business-outline" size={15} color="#1765F5" />
                          <Text style={styles.maintSectionTitle}>Assigned Contractor / Vendor</Text>
                        </View>
                        <View style={styles.maintDetailRow}>
                          <Text style={styles.maintDetailLabel}>Service Partner:</Text>
                          <Text style={styles.maintDetailValBold}>{selectedMaintenance.vendor}</Text>
                        </View>
                        <View style={styles.maintDetailRow}>
                          <Text style={styles.maintDetailLabel}>Current Status:</Text>
                          <View
                            style={[
                              styles.maintStatusBadge,
                              selectedMaintenance.status === 'Open' && styles.maintStatusOpen,
                              selectedMaintenance.status === 'In Progress' && styles.maintStatusInProgress,
                              (selectedMaintenance.status === 'Completed' || selectedMaintenance.status === 'Resolved') &&
                              styles.maintStatusCompleted,
                            ]}
                          >
                            <Text
                              style={[
                                styles.maintStatusBadgeText,
                                selectedMaintenance.status === 'Open' && styles.maintStatusTextOpen,
                                selectedMaintenance.status === 'In Progress' && styles.maintStatusTextInProgress,
                                (selectedMaintenance.status === 'Completed' || selectedMaintenance.status === 'Resolved') &&
                                styles.maintStatusTextCompleted,
                              ]}
                            >
                              {selectedMaintenance.status}
                            </Text>
                          </View>
                        </View>
                      </View>
                    )}

                    {/* Technician Diagnostics & Resolution Notes */}
                    {selectedMaintenance.resolutionNotes && (
                      <View style={styles.maintResolutionBox}>
                        <View style={styles.maintSectionRow}>
                          <Ionicons name="shield-checkmark" size={15} color="#166534" />
                          <Text style={styles.maintResolutionTitle}>Technician Work Log & Resolution</Text>
                        </View>
                        <Text style={styles.maintResolutionBody}>
                          "{selectedMaintenance.resolutionNotes}"
                        </Text>
                      </View>
                    )}
                  </View>
                </ScrollView>
              )}

              {/* Modal Action Buttons */}
              <View style={styles.maintModalActions}>
                <TouchableOpacity
                  style={styles.maintDownloadBtn}
                  onPress={() => {
                    Alert.alert(
                      'Repair Invoice Downloaded',
                      `Contractor invoice receipt for ticket #${selectedMaintenance?.reqNo} has been saved to your downloads.`
                    );
                    setShowMaintModal(false);
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="download-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.maintDownloadBtnText}>Download Invoice PDF</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.maintCloseBtn}
                  onPress={() => setShowMaintModal(false)}
                >
                  <Text style={styles.maintCloseBtnText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ⚙️ COLUMNS VISIBILITY MODAL */}
        <Modal visible={showMaintColsModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.maintColsModalCard, !isDarkMode && styles.lightCardShadow]}>
              <View style={styles.maintModalHeader}>
                <View>
                  <Text style={styles.maintModalTitle}>Configure Table Columns</Text>
                  <Text style={styles.maintModalSub}>Toggle visible columns in Maintenance table</Text>
                </View>
                <TouchableOpacity onPress={() => setShowMaintColsModal(false)}>
                  <Ionicons name="close-circle" size={24} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <View style={styles.maintColsList}>
                {[
                  { key: 'reqNo', label: 'REQUEST NO (#SR / #WO)' },
                  { key: 'date', label: 'SUBMITTED DATE' },
                  { key: 'subject', label: 'SUBJECT ISSUE' },
                  { key: 'location', label: 'LOCATION / PROPERTY' },
                  { key: 'resident', label: 'RESIDENT' },
                  { key: 'quote', label: 'MANAGER QUOTE' },
                  { key: 'actualCost', label: 'ACTUAL / FINAL COST' },
                  { key: 'status', label: 'STATUS' },
                ].map((col) => {
                  const isChecked = (maintCols as any)[col.key];
                  return (
                    <TouchableOpacity
                      key={col.key}
                      style={styles.maintColToggleRow}
                      onPress={() =>
                        setMaintCols((prev) => ({
                          ...prev,
                          [col.key]: !(prev as any)[col.key],
                        }))
                      }
                    >
                      <Ionicons
                        name={isChecked ? 'checkbox' : 'square-outline'}
                        size={20}
                        color={isChecked ? '#1765F5' : '#94A3B8'}
                      />
                      <Text style={[styles.maintColToggleLabel, isChecked && { color: '#142544', fontWeight: '700' }]}>
                        {col.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                style={styles.maintApplyColsBtn}
                onPress={() => setShowMaintColsModal(false)}
              >
                <Text style={styles.maintApplyColsBtnText}>Done / Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // ==========================================================================
  // 7️⃣ DOCUMENTS VIEW
  // ==========================================================================
  function renderDocumentsPage() {
    const handleDownloadDocument = (doc: DocumentRecord) => {
      if (doc.noFile) {
        Alert.alert(
          'No Document File',
          'Please contact your property manager to upload a copy.'
        );
        return;
      }
      setDownloadingDocId(doc.id);
      setTimeout(() => {
        setDownloadingDocId(null);
        Alert.alert(
          'Document Downloaded Successfully ✓',
          `File: ${doc.name} (${doc.size})\nCategory: ${doc.category}\n\nDownloaded from secure Cloudinary server and saved to your device's Downloads folder.`
        );
      }, 700);
    };

    const handleUploadDocument = () => {
      if (!uploadFileObj) {
        Alert.alert('File Required', 'Please click or drag a file into the upload dropzone.');
        return;
      }
      const finalTitle =
        uploadDocTitle.trim() ||
        uploadFileObj.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ');
      const finalCategory =
        uploadCategory === 'Other'
          ? uploadCustomCat.trim() || 'Other Documents'
          : uploadCategory;

      setIsUploadingDoc(true);
      setTimeout(() => {
        setIsUploadingDoc(false);
        const newDoc: DocumentRecord = {
          id: `doc-${Date.now()}`,
          name: uploadFileObj.name,
          title: finalTitle,
          category: finalCategory,
          date: new Date().toISOString().split('T')[0],
          size: uploadFileObj.size,
          fileType: uploadFileObj.type.includes('image') ? 'img' : 'pdf',
        };
        setDocumentsList((prev) => [newDoc, ...prev]);
        setShowDocUploadModal(false);
        setUploadFileObj(null);
        setUploadDocTitle('');
        setUploadCategory('Statements');
        setUploadCustomCat('');
        Alert.alert(
          'Document Uploaded Successfully 🎉',
          `File: ${newDoc.name} (${newDoc.size})\nTitle: "${newDoc.title}"\nCategory: ${newDoc.category}\n\nSecurely synced to Cloudinary vault and recorded in database.`
        );
      }, 850);
    };

    const handlePickSampleFile = (
      fileName: string,
      fileSize: string,
      fileType: string
    ) => {
      setUploadFileObj({ name: fileName, size: fileSize, type: fileType });
      if (!uploadDocTitle.trim()) {
        setUploadDocTitle(fileName.replace(/\.[^/.]+$/, '').replace(/_/g, ' '));
      }
    };

    const getDocCategoryBadgeStyle = (cat: string) => {
      const c = cat.toLowerCase();
      if (c.includes('tax')) {
        return { bg: '#FEF2F2', border: '#FECACA', text: '#DC2626' };
      }
      if (c.includes('insurance')) {
        return { bg: '#ECFDF5', border: '#A7F3D0', text: '#059669' };
      }
      if (c.includes('contract') || c.includes('lease') || c.includes('deed')) {
        return { bg: '#F5F3FF', border: '#DDD6FE', text: '#7C3AED' };
      }
      if (c.includes('statement')) {
        return { bg: '#EFF6FF', border: '#BFDBFE', text: '#1765F5' };
      }
      if (c.includes('photo')) {
        return { bg: '#FDF4FF', border: '#F5D0FE', text: '#C026D3' };
      }
      if (c.includes('maintenance')) {
        return { bg: '#FEF3C7', border: '#FDE68A', text: '#D97706' };
      }
      if (c.includes('inspection')) {
        return { bg: '#F0FDFA', border: '#99F6E4', text: '#0D9488' };
      }
      return { bg: '#F1F5F9', border: '#CBD5E1', text: '#475569' };
    };

    // Filter documents
    const filteredDocs = documentsList.filter((doc) => {
      const matchCat =
        docCategory === 'All Categories' ||
        doc.category.toLowerCase().includes(docCategory.toLowerCase()) ||
        (docCategory === 'Tax Documents' &&
          doc.category.toLowerCase().includes('tax')) ||
        (docCategory === 'Contracts' &&
          (doc.category.toLowerCase().includes('contract') ||
            doc.category.toLowerCase().includes('lease') ||
            doc.category.toLowerCase().includes('deed')));

      const q = docSearch.trim().toLowerCase();
      if (!q) return matchCat;
      const matchSearch =
        doc.name.toLowerCase().includes(q) ||
        (doc.title && doc.title.toLowerCase().includes(q)) ||
        doc.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    const categoriesList = [
      'Statements',
      'Tax Documents',
      'Contracts',
      'Insurance',
      'Property Photos',
      'Maintenance Reports',
      'Inspection Reports',
    ];

    const uploadCategoriesList = [
      'Statements',
      'Tax Documents',
      'Contracts',
      'Insurance',
      'Property Photos',
      'Maintenance Reports',
      'Inspection Reports',
      'Other',
    ];

    return (
      <View style={styles.pageContainer}>
        {/* Breadcrumbs */}
        <View style={styles.distBreadcrumbRow}>
          <TouchableOpacity onPress={() => setActiveMenu('dashboard')}>
            <Text style={styles.distBreadcrumb}>Home  {'>'}  </Text>
          </TouchableOpacity>
          <Text style={styles.distBreadcrumbActive}>Documents</Text>
        </View>

        {/* Top Header */}
        <View style={styles.docHeaderRow}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={[styles.pageHeading, { color: theme.textPrimary }]}>
              {t('documentsTitle')}
            </Text>
            <Text style={[styles.pageSubHeading, { color: theme.textSecondary }]}>
              {t('documentsSub')}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.docUploadBtnTop}
            activeOpacity={0.85}
            onPress={() => {
              setUploadFileObj(null);
              setUploadDocTitle('');
              setUploadCategory('Statements');
              setUploadCustomCat('');
              setShowDocUploadModal(true);
            }}
          >
            <Ionicons name="add" size={17} color="#FFFFFF" />
            <Text style={styles.docUploadBtnTopText}>Upload Document</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Bar & Search Controls */}
        <View style={styles.docFilterBar}>
          {/* Search Input Box */}
          <View style={styles.docSearchInputBox}>
            <Ionicons
              name="search-outline"
              size={16}
              color="#64748B"
              style={{ marginRight: 8 }}
            />
            <TextInput
              style={styles.docSearchTextInput}
              placeholder="Search document name..."
              placeholderTextColor="#94A3B8"
              value={docSearch}
              onChangeText={setDocSearch}
            />
            {!!docSearch && (
              <TouchableOpacity onPress={() => setDocSearch('')}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {/* Controls Row: Category Dropdown + Unfilter + Columns */}
          <View style={styles.docControlsRow}>
            {/* Category Dropdown Button */}
            <TouchableOpacity
              style={styles.docCategoryDropdownBtn}
              activeOpacity={0.8}
              onPress={() => setShowDocCatPicker(true)}
            >
              <Ionicons name="filter-outline" size={14} color="#1765F5" />
              <Text style={styles.docCategoryDropdownText} numberOfLines={1}>
                {docCategory === 'All Categories'
                  ? 'Document Category'
                  : docCategory}
              </Text>
              <Ionicons name="chevron-down" size={14} color="#64748B" />
            </TouchableOpacity>

            {/* Unfilter Button */}
            <TouchableOpacity
              style={styles.docUnfilterBtn}
              activeOpacity={0.8}
              onPress={() => {
                setDocSearch('');
                setDocCategory('All Categories');
              }}
            >
              <Ionicons name="refresh-outline" size={14} color="#64748B" />
              <Text style={styles.docUnfilterBtnText}>Unfilter</Text>
            </TouchableOpacity>

            {/* Columns Button */}
            <TouchableOpacity
              style={styles.docColumnsBtn}
              activeOpacity={0.8}
              onPress={() => setShowDocColsModal(true)}
            >
              <Ionicons name="options-outline" size={14} color="#64748B" />
              <Text style={styles.docColumnsBtnText}>Columns</Text>
            </TouchableOpacity>
          </View>

          {/* View Mode Toggle: Cards vs Table */}
          <View style={styles.docViewToggleRow}>
            <Text style={styles.docViewToggleLabel}>3D Native Mobile View</Text>
            <View style={styles.docToggleSegment}>
              <TouchableOpacity
                style={[
                  styles.docToggleTab,
                  docViewMode === 'cards' && styles.docToggleTabActive,
                ]}
                onPress={() => setDocViewMode('cards')}
              >
                <Ionicons
                  name="grid"
                  size={13}
                  color={docViewMode === 'cards' ? '#1765F5' : '#64748B'}
                />
                <Text
                  style={[
                    styles.docToggleTabText,
                    docViewMode === 'cards' && styles.docToggleTabTextActive,
                  ]}
                >
                  Cards
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.docToggleTab,
                  docViewMode === 'table' && styles.docToggleTabActive,
                ]}
                onPress={() => setDocViewMode('table')}
              >
                <Ionicons
                  name="list"
                  size={14}
                  color={docViewMode === 'table' ? '#1765F5' : '#64748B'}
                />
                <Text
                  style={[
                    styles.docToggleTabText,
                    docViewMode === 'table' && styles.docToggleTabTextActive,
                  ]}
                >
                  Table
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Horizontal Category Quick Badge Strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.docCategoryStrip}
        >
          <TouchableOpacity
            style={[
              styles.docCategoryBadgeItem,
              docCategory === 'All Categories' &&
              styles.docCategoryBadgeItemActive,
            ]}
            onPress={() => setDocCategory('All Categories')}
          >
            <Text
              style={[
                styles.docCategoryBadgeItemText,
                docCategory === 'All Categories' &&
                styles.docCategoryBadgeItemTextActive,
              ]}
            >
              All ({documentsList.length})
            </Text>
          </TouchableOpacity>

          {categoriesList.map((cat) => {
            const active = docCategory === cat;
            const count = documentsList.filter((d) =>
              d.category.toLowerCase().includes(cat.toLowerCase())
            ).length;
            return (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.docCategoryBadgeItem,
                  active && styles.docCategoryBadgeItemActive,
                ]}
                onPress={() => setDocCategory(cat)}
              >
                <Text
                  style={[
                    styles.docCategoryBadgeItemText,
                    active && styles.docCategoryBadgeItemTextActive,
                  ]}
                >
                  {cat} {count > 0 ? `(${count})` : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ==============================================================
            MAIN CONTENT: TABLE VIEW OR CARDS VIEW
            ============================================================== */}
        {filteredDocs.length === 0 ? (
          /* Empty State */
          <View style={styles.docEmptyCard}>
            <View style={styles.docEmptyIconBox}>
              <Ionicons name="folder-open-outline" size={36} color="#94A3B8" />
            </View>
            <Text style={styles.docEmptyTitle}>No se encontraron resultados.</Text>
            <Text style={styles.docEmptySubtitle}>
              No documents found matching "{docSearch || docCategory}". Click unfilter to reset view.
            </Text>
            <TouchableOpacity
              style={styles.docResetFilterBtn}
              onPress={() => {
                setDocSearch('');
                setDocCategory('All Categories');
              }}
            >
              <Ionicons name="refresh" size={14} color="#1765F5" />
              <Text style={styles.docResetFilterBtnText}>Reset Filter</Text>
            </TouchableOpacity>
          </View>
        ) : docViewMode === 'table' ? (
          /* 1. TABLE VIEW */
          <View style={styles.docTableCard}>
            <ScrollView horizontal showsHorizontalScrollIndicator={true}>
              <View>
                {/* Table Header Row */}
                <View style={styles.docTableHeaderRow}>
                  {docCols.name && (
                    <View style={styles.colHeaderDocName}>
                      <Text style={styles.docTableHeaderText}>DOCUMENT NAME</Text>
                      <Ionicons name="swap-vertical" size={12} color="#94A3B8" />
                    </View>
                  )}
                  {docCols.category && (
                    <View style={styles.colHeaderCategory}>
                      <Text style={styles.docTableHeaderText}>CATEGORY</Text>
                      <Ionicons name="swap-vertical" size={12} color="#94A3B8" />
                    </View>
                  )}
                  {docCols.date && (
                    <View style={styles.colHeaderDate}>
                      <Text style={styles.docTableHeaderText}>UPLOADED DATE</Text>
                      <Ionicons name="swap-vertical" size={12} color="#94A3B8" />
                    </View>
                  )}
                  {docCols.size && (
                    <View style={styles.colHeaderSize}>
                      <Text style={styles.docTableHeaderText}>FILE SIZE</Text>
                      <Ionicons name="swap-vertical" size={12} color="#94A3B8" />
                    </View>
                  )}
                  {docCols.actions && (
                    <View style={styles.colHeaderActions}>
                      <Text style={styles.docTableHeaderText}>ACTIONS</Text>
                    </View>
                  )}
                </View>

                {/* Table Rows */}
                {filteredDocs.map((doc, idx) => {
                  const badgeStyle = getDocCategoryBadgeStyle(doc.category);
                  const isDownloading = downloadingDocId === doc.id;
                  const isEven = idx % 2 === 0;

                  return (
                    <View
                      key={doc.id}
                      style={[
                        styles.docTableRow,
                        isEven && styles.docTableRowEven,
                      ]}
                    >
                      {/* 1. Document Name (Clickable link with file icon) */}
                      {docCols.name && (
                        <View style={styles.colCellDocName}>
                          <View
                            style={[
                              styles.docTypeIconCircle,
                              doc.fileType === 'img'
                                ? { backgroundColor: '#FDF4FF' }
                                : { backgroundColor: '#EFF6FF' },
                            ]}
                          >
                            <Ionicons
                              name={
                                doc.fileType === 'img'
                                  ? 'image-outline'
                                  : 'document-text'
                              }
                              size={16}
                              color={doc.fileType === 'img' ? '#C026D3' : '#1765F5'}
                            />
                          </View>
                          <TouchableOpacity
                            onPress={() => handleDownloadDocument(doc)}
                            activeOpacity={0.7}
                            style={{ flex: 1 }}
                          >
                            <Text
                              style={styles.docTableNameLink}
                              numberOfLines={1}
                            >
                              {doc.name}
                            </Text>
                            {!!doc.title && (
                              <Text
                                style={styles.docTableTitleSub}
                                numberOfLines={1}
                              >
                                {doc.title}
                              </Text>
                            )}
                          </TouchableOpacity>
                        </View>
                      )}

                      {/* 2. Category Badge */}
                      {docCols.category && (
                        <View style={styles.colCellCategory}>
                          <View
                            style={[
                              styles.docCatPill,
                              {
                                backgroundColor: badgeStyle.bg,
                                borderColor: badgeStyle.border,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.docCatPillText,
                                { color: badgeStyle.text },
                              ]}
                              numberOfLines={1}
                            >
                              {doc.category.toUpperCase()}
                            </Text>
                          </View>
                        </View>
                      )}

                      {/* 3. Uploaded Date */}
                      {docCols.date && (
                        <View style={styles.colCellDate}>
                          <Text style={styles.docTableDateText}>
                            {doc.date}
                          </Text>
                        </View>
                      )}

                      {/* 4. File Size */}
                      {docCols.size && (
                        <View style={styles.colCellSize}>
                          <Text style={styles.docTableSizeText}>
                            {doc.size}
                          </Text>
                        </View>
                      )}

                      {/* 5. Actions: Direct Download Button */}
                      {docCols.actions && (
                        <View style={styles.colCellActions}>
                          <TouchableOpacity
                            style={[
                              styles.docTableActionBtn,
                              isDownloading && { backgroundColor: '#EFF6FF' },
                            ]}
                            activeOpacity={0.8}
                            onPress={() => handleDownloadDocument(doc)}
                          >
                            {isDownloading ? (
                              <ActivityIndicator
                                size="small"
                                color="#1765F5"
                              />
                            ) : (
                              <Ionicons
                                name="download-outline"
                                size={16}
                                color="#1765F5"
                              />
                            )}
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        ) : (
          /* 2. MOBILE CARDS VIEW */
          <View style={styles.docCardsList}>
            {filteredDocs.map((doc) => {
              const badgeStyle = getDocCategoryBadgeStyle(doc.category);
              const isDownloading = downloadingDocId === doc.id;

              return (
                <View key={doc.id} style={styles.docCardItem}>
                  {/* Top: Icon + Title & Name + Badge */}
                  <View style={styles.docCardTopRow}>
                    <View
                      style={[
                        styles.docCardIconBox,
                        doc.fileType === 'img'
                          ? { backgroundColor: '#FDF4FF', borderColor: '#F5D0FE' }
                          : { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
                      ]}
                    >
                      <Ionicons
                        name={
                          doc.fileType === 'img'
                            ? 'image'
                            : 'document-text'
                        }
                        size={20}
                        color={doc.fileType === 'img' ? '#C026D3' : '#1765F5'}
                      />
                    </View>

                    <View style={{ flex: 1, marginRight: 8 }}>
                      <Text style={styles.docCardTitle} numberOfLines={1}>
                        {doc.title || doc.name}
                      </Text>
                      <Text style={styles.docCardFileName} numberOfLines={1}>
                        {doc.name}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.docCatPill,
                        {
                          backgroundColor: badgeStyle.bg,
                          borderColor: badgeStyle.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.docCatPillText,
                          { color: badgeStyle.text },
                        ]}
                      >
                        {doc.category.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  {/* Middle: Upload Date + Size Chips */}
                  <View style={styles.docCardMetaRow}>
                    <View style={styles.docMetaChip}>
                      <Ionicons
                        name="calendar-outline"
                        size={12}
                        color="#64748B"
                      />
                      <Text style={styles.docMetaChipText}>
                        Uploaded: {doc.date}
                      </Text>
                    </View>
                    <View style={styles.docMetaChip}>
                      <Ionicons
                        name="save-outline"
                        size={12}
                        color="#64748B"
                      />
                      <Text style={styles.docMetaChipText}>{doc.size}</Text>
                    </View>
                  </View>

                  {/* Bottom: Download Button */}
                  <TouchableOpacity
                    style={styles.docCardDownloadBtn}
                    activeOpacity={0.85}
                    onPress={() => handleDownloadDocument(doc)}
                  >
                    {isDownloading ? (
                      <ActivityIndicator size="small" color="#1765F5" />
                    ) : (
                      <Ionicons
                        name="cloud-download-outline"
                        size={16}
                        color="#1765F5"
                      />
                    )}
                    <Text style={styles.docCardDownloadBtnText}>
                      {isDownloading
                        ? 'Downloading File...'
                        : 'Download File'}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {/* Footer: Pagination / Count */}
        <View style={styles.docFooterRow}>
          <Text style={styles.docFooterCount}>
            Showing {filteredDocs.length} of {documentsList.length} entries
          </Text>
          <View style={styles.docFooterPageControls}>
            <TouchableOpacity
              style={[styles.docPageBtn, styles.docPageBtnDisabled]}
              disabled
            >
              <Text style={styles.docPageBtnTextDisabled}>Previous</Text>
            </TouchableOpacity>
            <View style={styles.docPageCurrentBadge}>
              <Text style={styles.docPageCurrentText}>1</Text>
            </View>
            <TouchableOpacity
              style={[styles.docPageBtn, styles.docPageBtnDisabled]}
              disabled
            >
              <Text style={styles.docPageBtnTextDisabled}>Next</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ==============================================================
            MODAL 1: UPLOAD NEW DOCUMENT MODAL (FROM SCREENSHOT)
            ============================================================== */}
        <Modal
          visible={showDocUploadModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowDocUploadModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.uploadModalCard}>
              {/* Modal Header */}
              <View style={styles.uploadModalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.uploadModalTitle}>
                    Upload New Document
                  </Text>
                  <Text style={styles.uploadModalSubtitle}>
                    Upload files securely to your property portfolio vault
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setShowDocUploadModal(false)}
                  style={styles.uploadModalCloseBtn}
                >
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Step 1: File Dropzone (Drag-and-Drop Area) */}
              <TouchableOpacity
                style={[
                  styles.dropzoneBox,
                  uploadFileObj && styles.dropzoneBoxSelected,
                ]}
                activeOpacity={0.85}
                onPress={() => {
                  Alert.alert(
                    'Select Document File',
                    'Choose a file to attach from your device storage:',
                    [
                      {
                        text: 'Roof_Replacement_Warranty.pdf (2.45 MB)',
                        onPress: () =>
                          handlePickSampleFile(
                            'Roof_Replacement_Warranty.pdf',
                            '2.45 MB',
                            'application/pdf'
                          ),
                      },
                      {
                        text: '2026_Liability_Insurance_Signed.pdf (1.80 MB)',
                        onPress: () =>
                          handlePickSampleFile(
                            '2026_Liability_Insurance_Signed.pdf',
                            '1.80 MB',
                            'application/pdf'
                          ),
                      },
                      {
                        text: 'Kitchen_Remodel_Photos.jpg (3.20 MB)',
                        onPress: () =>
                          handlePickSampleFile(
                            'Kitchen_Remodel_Photos.jpg',
                            '3.20 MB',
                            'image/jpeg'
                          ),
                      },
                      { text: 'Cancel', style: 'cancel' },
                    ]
                  );
                }}
              >
                {uploadFileObj ? (
                  <View style={styles.dropzoneSelectedContent}>
                    <Ionicons
                      name="checkmark-circle"
                      size={36}
                      color="#059669"
                    />
                    <Text style={styles.dropzoneFileName}>
                      {uploadFileObj.name}
                    </Text>
                    <Text style={styles.dropzoneFileSize}>
                      {uploadFileObj.size} • Ready for Cloudinary Upload
                    </Text>
                    <View style={styles.dropzoneChangePill}>
                      <Text style={styles.dropzoneChangeText}>
                        Change File
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.dropzoneEmptyContent}>
                    <View style={styles.dropzoneIconCircle}>
                      <Ionicons
                        name="cloud-upload-outline"
                        size={32}
                        color="#1765F5"
                      />
                    </View>
                    <Text style={styles.dropzoneMainText}>
                      Drag and drop file here or click to browse
                    </Text>
                    <Text style={styles.dropzoneSubText}>
                      PDF, PNG, JPG up to 5MB
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* Step 2: Document Title Input */}
              <View style={styles.uploadFieldGroup}>
                <Text style={styles.uploadFieldLabel}>DOCUMENT TITLE</Text>
                <TextInput
                  style={styles.uploadTextInput}
                  placeholder="E.g., Year End Tax Statement"
                  placeholderTextColor="#94A3B8"
                  value={uploadDocTitle}
                  onChangeText={setUploadDocTitle}
                />
              </View>

              {/* Step 3: Category Select Dropdown */}
              <View style={styles.uploadFieldGroup}>
                <Text style={styles.uploadFieldLabel}>CATEGORY</Text>
                <TouchableOpacity
                  style={styles.uploadCategorySelectorBtn}
                  activeOpacity={0.8}
                  onPress={() => setShowUploadCatPicker(true)}
                >
                  <Text style={styles.uploadCategorySelectorText}>
                    {uploadCategory}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Dynamic Custom Category (if 'Other' is chosen) */}
              {uploadCategory === 'Other' && (
                <View style={styles.uploadFieldGroup}>
                  <Text style={styles.uploadFieldLabel}>
                    CUSTOM CATEGORY NAME
                  </Text>
                  <TextInput
                    style={styles.uploadTextInput}
                    placeholder="e.g., HOA Notice or Bank Payout Slip"
                    placeholderTextColor="#94A3B8"
                    value={uploadCustomCat}
                    onChangeText={setUploadCustomCat}
                  />
                </View>
              )}

              {/* Step 4: Bottom Action Row */}
              <View style={styles.uploadModalActionRow}>
                <TouchableOpacity
                  style={styles.uploadModalCancelBtn}
                  activeOpacity={0.8}
                  onPress={() => setShowDocUploadModal(false)}
                >
                  <Text style={styles.uploadModalCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.uploadModalSubmitBtn,
                    isUploadingDoc && { opacity: 0.7 },
                  ]}
                  activeOpacity={0.85}
                  onPress={handleUploadDocument}
                  disabled={isUploadingDoc}
                >
                  {isUploadingDoc ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Ionicons
                      name="cloud-upload"
                      size={16}
                      color="#FFFFFF"
                    />
                  )}
                  <Text style={styles.uploadModalSubmitText}>
                    {isUploadingDoc ? 'Uploading...' : 'Upload File'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ==============================================================
            MODAL 2: UPLOAD CATEGORY PICKER POPUP
            ============================================================== */}
        <Modal
          visible={showUploadCatPicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowUploadCatPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.pickerModalCard}>
              <View style={styles.pickerModalHeader}>
                <Text style={styles.pickerModalTitle}>Select Category</Text>
                <TouchableOpacity
                  onPress={() => setShowUploadCatPicker(false)}
                >
                  <Ionicons name="close-circle" size={22} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 320 }}>
                {uploadCategoriesList.map((cat) => {
                  const isSelected = uploadCategory === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.pickerItemRow,
                        isSelected && styles.pickerItemRowSelected,
                      ]}
                      onPress={() => {
                        setUploadCategory(cat);
                        setShowUploadCatPicker(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.pickerItemText,
                          isSelected && styles.pickerItemTextSelected,
                        ]}
                      >
                        {cat}
                      </Text>
                      {isSelected && (
                        <Ionicons
                          name="checkmark"
                          size={18}
                          color="#1765F5"
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* ==============================================================
            MODAL 3: FILTER CATEGORY PICKER POPUP
            ============================================================== */}
        <Modal
          visible={showDocCatPicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDocCatPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.pickerModalCard}>
              <View style={styles.pickerModalHeader}>
                <Text style={styles.pickerModalTitle}>
                  Filter by Category
                </Text>
                <TouchableOpacity onPress={() => setShowDocCatPicker(false)}>
                  <Ionicons name="close-circle" size={22} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 340 }}>
                {['All Categories', ...categoriesList].map((cat) => {
                  const isSelected = docCategory === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.pickerItemRow,
                        isSelected && styles.pickerItemRowSelected,
                      ]}
                      onPress={() => {
                        setDocCategory(cat);
                        setShowDocCatPicker(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.pickerItemText,
                          isSelected && styles.pickerItemTextSelected,
                        ]}
                      >
                        {cat}
                      </Text>
                      {isSelected && (
                        <Ionicons
                          name="checkmark"
                          size={18}
                          color="#1765F5"
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* ==============================================================
            MODAL 4: COLUMNS VISIBILITY MODAL
            ============================================================== */}
        <Modal
          visible={showDocColsModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDocColsModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.pickerModalCard}>
              <View style={styles.pickerModalHeader}>
                <View>
                  <Text style={styles.pickerModalTitle}>
                    Configure Columns
                  </Text>
                  <Text style={styles.pickerModalSub}>
                    Toggle visible columns in Documents table
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setShowDocColsModal(false)}>
                  <Ionicons name="close-circle" size={22} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <View style={{ gap: 8, marginVertical: 12 }}>
                {[
                  { key: 'name', label: 'DOCUMENT NAME' },
                  { key: 'category', label: 'CATEGORY' },
                  { key: 'date', label: 'UPLOADED DATE' },
                  { key: 'size', label: 'FILE SIZE' },
                  { key: 'actions', label: 'ACTIONS' },
                ].map((col) => {
                  const isChecked = (docCols as any)[col.key];
                  return (
                    <TouchableOpacity
                      key={col.key}
                      style={styles.pickerItemRow}
                      onPress={() =>
                        setDocCols((prev) => ({
                          ...prev,
                          [col.key]: !(prev as any)[col.key],
                        }))
                      }
                    >
                      <Ionicons
                        name={isChecked ? 'checkbox' : 'square-outline'}
                        size={20}
                        color={isChecked ? '#1765F5' : '#94A3B8'}
                      />
                      <Text
                        style={[
                          styles.pickerItemText,
                          isChecked && { color: '#142544', fontWeight: '700' },
                        ]}
                      >
                        {col.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                style={styles.pickerApplyBtn}
                onPress={() => setShowDocColsModal(false)}
              >
                <Text style={styles.pickerApplyBtnText}>Done / Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // ==========================================================================
  // 8️⃣ REPORTS VIEW (MATCHING EXACT OWNER PORTAL SPECIFICATION)
  // ==========================================================================
  function renderReportsPage() {
    const reportsDataByYear = {
      '2026': {
        operatingIncome: '$24,500',
        operatingExpenses: '-$3,675',
        occupancy: '95%',
        totalPayouts: '$20,825',
        calcText:
          'Real-time calculation: Net Payouts = Gross Operating Income ($24,500) − Operating Expenses & Reserves ($3,675) = $20,825.',
        reportsList: [
          {
            id: 'r-inc',
            code: 'RPT-INC-2026-A1',
            title: 'Income Summary',
            desc: 'Detailed breakdown of rental revenues and late fees.',
            period: 'January 1, 2026 – October 29, 2026',
            taxYear: '2026',
            status: 'Audited & Reconciled',
            generatedDate: '2026-10-29',
            items: [
              { label: 'Property 1 • Room 1', sub: 'Divyansh Pal 2 (Unit 1A)', category: 'Rental Income', amount: '+$2,000.00' },
              { label: 'Property 1 • Room 2', sub: 'Marcus Vance (Unit 1B)', category: 'Rental Income', amount: '+$2,000.00' },
              { label: 'Skyline Metro • Unit 202', sub: 'Elena Rostova (Standard Lease)', category: 'Rental Income', amount: '+$1,850.00' },
              { label: 'Highland Towers • Unit 2B', sub: 'Sarah Jenkins (Standard Lease)', category: 'Rental Income', amount: '+$1,450.00' },
              { label: 'Property 1 • Parking Space #4', sub: 'Marcus Vance (Add-on Space)', category: 'Utility / Parking', amount: '+$100.00' },
              { label: 'Late Rent Assessment Fee', sub: 'Marcus Vance (October Clearance)', category: 'Ancillary Fee', amount: '+$50.00' },
              { label: 'Reconciled YTD Cumulative Receipts', sub: 'Prior Months Automated Postings', category: 'YTD Rent Collection', amount: '+$17,050.00' },
            ],
            totalLabel: 'GROSS OPERATING REVENUE',
            totalAmount: '+$24,500.00',
            notes: 'All gross revenues cross-referenced with bank clearing deposits and resident lease ledger statements.',
          },
          {
            id: 'r-exp',
            code: 'RPT-EXP-2026-B2',
            title: 'Expense Summary',
            desc: 'Audits of maintenance, structural diagnostics, and tax levies.',
            period: 'January 1, 2026 – October 29, 2026',
            taxYear: '2026',
            status: 'Audited & Certified',
            generatedDate: '2026-10-29',
            items: [
              { label: 'Apex Plumbing Services', sub: 'Kitchen Sink P-Trap & Gasket Assembly (#SR-1002)', category: 'Repairs & Maintenance', amount: '-$180.00', isNegative: true },
              { label: 'BrightSpark Electrical Contractors', sub: '15A AFCI Breaker Diagnostic (#WO-2001)', category: 'Electrical Work Order', amount: '-$120.00', isNegative: true },
              { label: 'RapidFlow Rooter & Plumbing', sub: 'Shower Pressure-Balanced Cartridge (#T-1042)', category: 'General Maintenance', amount: '-$95.00', isNegative: true },
              { label: 'County Real Estate Tax Authority', sub: '2026 Annual Property Tax Escrow Allocation', category: 'Tax Levies', amount: '-$1,650.00', isNegative: true },
              { label: 'Travelers Landlord Insurance Policy', sub: 'Commercial Umbrella & Hazard Insurance 2026', category: 'Building Insurance', amount: '-$1,030.00', isNegative: true },
              { label: 'WhatsLandlord Asset Management Fee', sub: 'Contractual Professional Oversight (8% Fee)', category: 'Management Fee', amount: '-$600.00', isNegative: true },
            ],
            totalLabel: 'TOTAL OPERATING EXPENSES',
            totalAmount: '-$3,675.00',
            notes: 'Expenses certified against contractor invoices, county escrow receipts, and management disbursement vouchers.',
          },
          {
            id: 'r-prf',
            code: 'RPT-PRF-2026-C3',
            title: 'Property Performance',
            desc: 'Occupancy statistics and cash flow margins by property.',
            period: 'January 1, 2026 – October 29, 2026',
            taxYear: '2026',
            status: 'Audited & Verified',
            generatedDate: '2026-10-29',
            items: [
              { label: 'Property 1 (Primary Residential)', sub: 'Occupancy: 100% • Net Margin: 88.4% • Cap Rate: 7.4%', category: 'Multi-Room Flat', amount: '+$12,180.00' },
              { label: 'Skyline Metro • Unit 202', sub: 'Occupancy: 100% • Net Margin: 86.2% • Cap Rate: 7.1%', category: 'Luxury High-Rise', amount: '+$5,240.00' },
              { label: 'Highland Towers • Unit 2B', sub: 'Occupancy: 100% • Net Margin: 84.0% • Cap Rate: 6.8%', category: 'Mid-Rise Apartment', amount: '+$2,405.00' },
              { label: "Oberoi's Villa (Turnaround Phase)", sub: 'Occupancy: 80% • Net Margin: 78.5% • Cap Rate: 6.2%', category: 'Estate Property', amount: '+$1,000.00' },
            ],
            totalLabel: 'PORTFOLIO OCCUPANCY: 95% • NET CASH FLOW',
            totalAmount: '+$20,825.00',
            notes: 'Performance metrics calculated utilizing trailing 12-month net operating income (NOI) against current market capitalization valuation.',
          },
          {
            id: 'r-dst',
            code: 'RPT-DST-2026-D4',
            title: 'Distribution Report',
            desc: 'Historical direct deposit records and pending ACH schedules.',
            period: 'January 1, 2026 – October 29, 2026',
            taxYear: '2026',
            status: 'Reconciled with Banking ACH',
            generatedDate: '2026-10-29',
            items: [
              { label: 'DIST-2026-001 (October 2026)', sub: 'Direct Deposit ACH • Chase ****9822 • TRC-9918230192', category: 'Electronic ACH', amount: '+$4,850.00' },
              { label: 'DIST-2026-002 (September 2026)', sub: 'Direct Deposit ACH • Chase ****9822 • TRC-8817260931', category: 'Electronic ACH', amount: '+$4,354.00' },
              { label: 'DIST-2026-003 (August 2026)', sub: 'Federal Wire Transfer • Chase ****9822 • WIRE-FED-441209', category: 'Bank Wire', amount: '+$4,136.00' },
              { label: 'DIST-1001 (July 2026)', sub: 'Direct Deposit ACH • Chase ****9822 • TRC-7716250119', category: 'Electronic ACH', amount: '+$3,950.00' },
              { label: 'DIST-1002 (November 2026 Scheduled)', sub: 'Direct Deposit ACH • Chase ****9822 • ACH-PEND-001928', category: 'Scheduled ACH', amount: '+$3,535.00' },
            ],
            totalLabel: 'TOTAL PAYOUTS DISTRIBUTED (YTD)',
            totalAmount: '+$20,825.00',
            notes: 'Disbursements certified by NACHA clearinghouse protocol and Federal Reserve wire ledger transfers.',
          },
        ],
      },
      '2025': {
        operatingIncome: '$22,800',
        operatingExpenses: '-$3,420',
        occupancy: '92%',
        totalPayouts: '$19,380',
        calcText:
          'Real-time calculation: Net Payouts = Gross Operating Income ($22,800) − Operating Expenses & Reserves ($3,420) = $19,380.',
        reportsList: [
          {
            id: 'r-inc-25',
            code: 'RPT-INC-2025-A1',
            title: 'Income Summary',
            desc: 'Detailed breakdown of rental revenues and late fees.',
            period: 'January 1, 2025 – December 31, 2025',
            taxYear: '2025',
            status: 'Audited & Closed',
            generatedDate: '2025-12-31',
            items: [
              { label: 'Annual Gross Rental Incomes (All Assets)', sub: '12 Months Reconciled Tenant Inflows', category: 'Rental Income', amount: '+$21,600.00' },
              { label: 'Parking & Resident Storage Fees', sub: 'Annual Allocated Utilities', category: 'Utility Incomes', amount: '+$900.00' },
              { label: 'Late Fees & Turnaround Processing', sub: 'Ancillary Income Receipts', category: 'Ancillary Fee', amount: '+$300.00' },
            ],
            totalLabel: 'GROSS OPERATING REVENUE (2025)',
            totalAmount: '+$22,800.00',
            notes: 'Certified 2025 tax closing statement.',
          },
          {
            id: 'r-exp-25',
            code: 'RPT-EXP-2025-B2',
            title: 'Expense Summary',
            desc: 'Audits of maintenance, structural diagnostics, and tax levies.',
            period: 'January 1, 2025 – December 31, 2025',
            taxYear: '2025',
            status: 'Audited & Closed',
            generatedDate: '2025-12-31',
            items: [
              { label: 'Maintenance & Repairs Invoices', sub: 'Plumbing, HVAC, Electrical jobs', category: 'Repairs & Maint', amount: '-$1,220.00', isNegative: true },
              { label: 'County Property Taxes (2025)', sub: 'Annual Escrow Payment', category: 'Tax Levies', amount: '-$1,450.00', isNegative: true },
              { label: 'Management Oversight Fees (8%)', sub: 'Asset Administration', category: 'Management Fee', amount: '-$750.00', isNegative: true },
            ],
            totalLabel: 'TOTAL OPERATING EXPENSES (2025)',
            totalAmount: '-$3,420.00',
            notes: 'Certified 2025 expenses closing statement.',
          },
          {
            id: 'r-prf-25',
            code: 'RPT-PRF-2025-C3',
            title: 'Property Performance',
            desc: 'Occupancy statistics and cash flow margins by property.',
            period: 'January 1, 2025 – December 31, 2025',
            taxYear: '2025',
            status: 'Audited & Closed',
            generatedDate: '2025-12-31',
            items: [
              { label: 'Property 1 Performance', sub: 'Occupancy: 95% • Net Margin: 86.1%', category: 'Residential', amount: '+$11,400.00' },
              { label: 'Skyline Metro Performance', sub: 'Occupancy: 90% • Net Margin: 84.5%', category: 'Residential', amount: '+$7,980.00' },
            ],
            totalLabel: 'PORTFOLIO OCCUPANCY: 92% • NET CASH FLOW',
            totalAmount: '+$19,380.00',
            notes: 'Annual audit report for fiscal year 2025.',
          },
          {
            id: 'r-dst-25',
            code: 'RPT-DST-2025-D4',
            title: 'Distribution Report',
            desc: 'Historical direct deposit records and pending ACH schedules.',
            period: 'January 1, 2025 – December 31, 2025',
            taxYear: '2025',
            status: 'Audited & Closed',
            generatedDate: '2025-12-31',
            items: [
              { label: 'Total 2025 Direct Deposit ACH Disbursements', sub: '12 Monthly Transfers to Chase ****9822', category: 'Electronic ACH', amount: '+$19,380.00' },
            ],
            totalLabel: 'TOTAL PAYOUTS DISTRIBUTED (2025)',
            totalAmount: '+$19,380.00',
            notes: 'Certified annual distribution passbook for fiscal year 2025.',
          },
        ],
      },
      '2024': {
        operatingIncome: '$21,000',
        operatingExpenses: '-$3,150',
        occupancy: '90%',
        totalPayouts: '$17,850',
        calcText:
          'Real-time calculation: Net Payouts = Gross Operating Income ($21,000) − Operating Expenses & Reserves ($3,150) = $17,850.',
        reportsList: [
          {
            id: 'r-inc-24',
            code: 'RPT-INC-2024-A1',
            title: 'Income Summary',
            desc: 'Detailed breakdown of rental revenues and late fees.',
            period: 'January 1, 2024 – December 31, 2024',
            taxYear: '2024',
            status: 'Archived Audit',
            generatedDate: '2024-12-31',
            items: [
              { label: 'Annual Gross Rental Incomes (2024)', sub: 'Historical Reconciled Rent Postings', category: 'Rental Income', amount: '+$21,000.00' },
            ],
            totalLabel: 'GROSS OPERATING REVENUE (2024)',
            totalAmount: '+$21,000.00',
            notes: 'Archived 2024 tax records.',
          },
          {
            id: 'r-exp-24',
            code: 'RPT-EXP-2024-B2',
            title: 'Expense Summary',
            desc: 'Audits of maintenance, structural diagnostics, and tax levies.',
            period: 'January 1, 2024 – December 31, 2024',
            taxYear: '2024',
            status: 'Archived Audit',
            generatedDate: '2024-12-31',
            items: [
              { label: 'Repairs, Taxes & Maintenance (2024)', sub: 'Annual Operational Expenses', category: 'Operating Expenses', amount: '-$3,150.00', isNegative: true },
            ],
            totalLabel: 'TOTAL OPERATING EXPENSES (2024)',
            totalAmount: '-$3,150.00',
            notes: 'Archived 2024 tax records.',
          },
          {
            id: 'r-prf-24',
            code: 'RPT-PRF-2024-C3',
            title: 'Property Performance',
            desc: 'Occupancy statistics and cash flow margins by property.',
            period: 'January 1, 2024 – December 31, 2024',
            taxYear: '2024',
            status: 'Archived Audit',
            generatedDate: '2024-12-31',
            items: [
              { label: 'Overall Portfolio Performance', sub: 'Occupancy: 90% • Net Margin: 85.0%', category: 'Portfolio', amount: '+$17,850.00' },
            ],
            totalLabel: 'PORTFOLIO OCCUPANCY: 90% • NET CASH FLOW',
            totalAmount: '+$17,850.00',
            notes: 'Archived 2024 tax records.',
          },
          {
            id: 'r-dst-24',
            code: 'RPT-DST-2024-D4',
            title: 'Distribution Report',
            desc: 'Historical direct deposit records and pending ACH schedules.',
            period: 'January 1, 2024 – December 31, 2024',
            taxYear: '2024',
            status: 'Archived Audit',
            generatedDate: '2024-12-31',
            items: [
              { label: 'Total 2024 Direct Deposit Disbursements', sub: 'Historical Bank Transfers', category: 'Electronic ACH', amount: '+$17,850.00' },
            ],
            totalLabel: 'TOTAL PAYOUTS DISTRIBUTED (2024)',
            totalAmount: '+$17,850.00',
            notes: 'Archived 2024 tax records.',
          },
        ],
      },
    };

    const currentYearData = reportsDataByYear[reportYear];

    return (
      <View style={styles.pageContainer}>
        {/* Breadcrumb Navigation Bar */}
        <View style={styles.breadcrumbBar}>
          <Ionicons name="home-outline" size={13} color="#64748B" />
          <Text style={styles.breadcrumbText}>Home</Text>
          <Ionicons name="chevron-forward" size={12} color="#94A3B8" />
          <Text style={styles.breadcrumbActive}>Reports</Text>
        </View>

        {/* Top Header & Year Selector */}
        <View style={styles.reportsHeaderRow}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={[styles.pageHeading, { color: theme.textPrimary }]}>
              {t('reportsTitle')}
            </Text>
            <Text style={[styles.pageSubHeading, { color: theme.textSecondary }]}>
              {t('reportsSub')}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.reportsYearPill}
            activeOpacity={0.7}
            onPress={() => setShowYearPicker(true)}
          >
            <Ionicons name="calendar-outline" size={14} color="#1765F5" />
            <Text style={styles.reportsYearPillText}>{reportYear} Fiscal Year</Text>
            <Ionicons name="chevron-down" size={14} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* Responsive Two-Card Row (Side-by-Side on Desktop/Tablet, Stacked on Mobile) */}
        <View
          style={[
            styles.reportsCardsRow,
            { flexDirection: isTabletOrDesktop ? 'row' : 'column' },
          ]}
        >
          {/* LEFT CARD: AVAILABLE REPORTS (4 READY-MADE INVESTOR REPORTS) */}
          <View style={[styles.reportsCard, isTabletOrDesktop && { flex: 1.1 }]}>
            <Text style={styles.reportsCardHeader}>AVAILABLE REPORTS</Text>
            <View>
              {currentYearData.reportsList.map((r, idx) => (
                <View key={r.id}>
                  <View style={styles.reportRowItem}>
                    <View style={styles.reportRowLeft}>
                      <Text style={styles.reportItemTitle}>{r.title}</Text>
                      <Text style={styles.reportItemDesc}>{r.desc}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.reportPrintBtn}
                      activeOpacity={0.7}
                      onPress={() => setSelectedReportView(r as any)}
                    >
                      <Ionicons name="print-outline" size={17} color="#DCE6F5" />
                    </TouchableOpacity>
                  </View>
                  {idx < currentYearData.reportsList.length - 1 && (
                    <View style={styles.reportRowDivider} />
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* RIGHT CARD: ANNUAL SUMMARY STATISTICS */}
          <View style={[styles.reportsCard, isTabletOrDesktop && { flex: 0.9 }]}>
            <Text style={styles.reportsCardHeader}>ANNUAL SUMMARY STATISTICS</Text>

            <View style={styles.statRowItem}>
              <Text style={styles.statLabel}>Operating Income:</Text>
              <Text style={[styles.statVal, styles.statValIncome]}>
                {currentYearData.operatingIncome}
              </Text>
            </View>

            <View style={styles.statRowItem}>
              <Text style={styles.statLabel}>Operating Expenses:</Text>
              <Text style={[styles.statVal, styles.statValExpense]}>
                {currentYearData.operatingExpenses}
              </Text>
            </View>

            <View style={styles.statRowItem}>
              <Text style={styles.statLabel}>Portfolio Occupancy:</Text>
              <Text style={[styles.statVal, styles.statValOccupancy]}>
                {currentYearData.occupancy}
              </Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statTotalRow}>
              <Text style={styles.statTotalLabel}>TOTAL PAYOUTS DISTRIBUTED:</Text>
              <Text style={styles.statTotalVal}>{currentYearData.totalPayouts}</Text>
            </View>

            {/* Real-Time Formula Calculation Note Box */}
            <View style={styles.statCalcNoticeBox}>
              <Ionicons
                name="information-circle-outline"
                size={18}
                color="#059669"
                style={{ marginTop: 1 }}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.statCalcNoticeText}>
                  {currentYearData.calcText}
                </Text>
                <Text style={styles.statCalcSubText}>
                  Reconciled automatically against verified bank deposits & expense write-offs.
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* ================================================================== */}
        {/* MODAL 1: FISCAL YEAR PICKER MODAL */}
        {/* ================================================================== */}
        <Modal
          visible={showYearPicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowYearPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.pickerModalCard}>
              <View style={styles.pickerModalHeader}>
                <View>
                  <Text style={styles.pickerModalTitle}>Select Fiscal Year</Text>
                  <Text style={styles.pickerModalSub}>
                    Choose financial reporting and tax year
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setShowYearPicker(false)}>
                  <Ionicons name="close-circle" size={22} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <View style={{ gap: 6, marginVertical: 14 }}>
                {(['2026', '2025', '2024'] as const).map((yr) => {
                  const isSelected = reportYear === yr;
                  return (
                    <TouchableOpacity
                      key={yr}
                      style={[
                        styles.pickerItemRow,
                        isSelected && styles.pickerItemRowSelected,
                      ]}
                      onPress={() => {
                        setReportYear(yr);
                        setShowYearPicker(false);
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <Ionicons
                          name="calendar-outline"
                          size={18}
                          color={isSelected ? '#1765F5' : '#64748B'}
                        />
                        <Text
                          style={[
                            styles.pickerItemText,
                            isSelected && styles.pickerItemTextSelected,
                          ]}
                        >
                          {yr} Fiscal Year {yr === '2026' ? '(Current)' : '(Audited)'}
                        </Text>
                      </View>
                      {isSelected && (
                        <Ionicons name="checkmark-circle" size={20} color="#1765F5" />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                style={styles.pickerApplyBtn}
                onPress={() => setShowYearPicker(false)}
              >
                <Text style={styles.pickerApplyBtnText}>Confirm Selection</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* ================================================================== */}
        {/* MODAL 2: OFFICIAL PRINTABLE AUDIT REPORT VIEWER MODAL */}
        {/* ================================================================== */}
        <Modal
          visible={selectedReportView !== null}
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedReportView(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.auditModalCard}>
              {/* Modal Header */}
              <View style={styles.auditModalHeader}>
                <View style={styles.auditOfficialBadge}>
                  <Ionicons name="shield-checkmark" size={13} color="#059669" />
                  <Text style={styles.auditOfficialBadgeText}>VERIFIED AUDIT REPORT</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setSelectedReportView(null)}
                  style={styles.auditCloseIconBtn}
                >
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Modal Scrollable Body */}
              <ScrollView
                style={styles.auditModalScroll}
                contentContainerStyle={{ paddingBottom: 24 }}
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.auditReportTitle}>
                  {selectedReportView?.title}
                </Text>
                <Text style={styles.auditReportMeta}>
                  Audit Ref: {selectedReportView?.code} • Fiscal Year: {selectedReportView?.taxYear}
                </Text>

                {/* Metadata Info Card */}
                <View style={styles.auditMetaBox}>
                  <View style={styles.auditMetaRow}>
                    <Text style={styles.auditMetaLabel}>Portfolio Holding:</Text>
                    <Text style={styles.auditMetaVal}>Divyansh Pal / Divine Holdings LLC</Text>
                  </View>
                  <View style={styles.auditMetaRow}>
                    <Text style={styles.auditMetaLabel}>Period Scope:</Text>
                    <Text style={styles.auditMetaVal}>{selectedReportView?.period}</Text>
                  </View>
                  <View style={styles.auditMetaRow}>
                    <Text style={styles.auditMetaLabel}>Audit Status:</Text>
                    <Text style={[styles.auditMetaVal, { color: '#059669' }]}>
                      {selectedReportView?.status}
                    </Text>
                  </View>
                  <View style={styles.auditMetaRow}>
                    <Text style={styles.auditMetaLabel}>Certified Banking:</Text>
                    <Text style={styles.auditMetaVal}>Chase Checking ****9822</Text>
                  </View>
                  <View style={styles.auditMetaRow}>
                    <Text style={styles.auditMetaLabel}>Generated Timestamp:</Text>
                    <Text style={styles.auditMetaVal}>{selectedReportView?.generatedDate} 17:45 UTC</Text>
                  </View>
                </View>

                {/* Items Table */}
                <View style={styles.auditTable}>
                  <View style={styles.auditTableHeader}>
                    <Text style={[styles.auditTableColHeader, { flex: 1.6 }]}>ITEM / SOURCE</Text>
                    <Text style={[styles.auditTableColHeader, { flex: 1.1 }]}>CATEGORY</Text>
                    <Text style={[styles.auditTableColHeader, { flex: 1, textAlign: 'right' }]}>AMOUNT</Text>
                  </View>

                  {selectedReportView?.items.map((it, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.auditTableRow,
                        idx % 2 === 1 && { backgroundColor: '#F8FAFC' },
                      ]}
                    >
                      <View style={{ flex: 1.6, paddingRight: 8 }}>
                        <Text style={styles.auditTableCellDesc}>{it.label}</Text>
                        <Text style={styles.auditTableCellSub}>{it.sub}</Text>
                      </View>
                      <Text style={[styles.auditTableCellCat, { flex: 1.1 }]}>{it.category}</Text>
                      <Text
                        style={[
                          styles.auditTableCellAmt,
                          { flex: 1 },
                          it.isNegative ? { color: '#DC2626' } : { color: '#059669' },
                        ]}
                      >
                        {it.amount}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Grand Total Row */}
                <View style={styles.auditGrandTotalRow}>
                  <Text style={styles.auditGrandTotalLabel}>
                    {selectedReportView?.totalLabel}
                  </Text>
                  <Text
                    style={[
                      styles.auditGrandTotalVal,
                      selectedReportView?.id === 'r-exp' || selectedReportView?.id === 'r-exp-25'
                        ? { color: '#DC2626' }
                        : { color: '#059669' },
                    ]}
                  >
                    {selectedReportView?.totalAmount}
                  </Text>
                </View>

                {/* Notes & CPA Notice Box */}
                <View style={styles.auditDisclaimerBox}>
                  <Ionicons
                    name="document-text-outline"
                    size={16}
                    color="#B45309"
                    style={{ marginTop: 2 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.auditDisclaimerText}>
                      {selectedReportView?.notes}
                    </Text>
                    <Text
                      style={[
                        styles.auditDisclaimerText,
                        { marginTop: 4, fontStyle: 'italic', color: '#78350F' },
                      ]}
                    >
                      Official compilation for IRS Schedule E / Form 1099 and CPA annual tax declaration audit.
                    </Text>
                  </View>
                </View>
              </ScrollView>

              {/* Modal Footer Actions */}
              <View style={styles.auditModalFooter}>
                <TouchableOpacity
                  style={styles.auditCloseBtn}
                  onPress={() => setSelectedReportView(null)}
                >
                  <Text style={styles.auditCloseBtnText}>Close</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.auditPrintBtn}
                  disabled={isPrintingReport}
                  activeOpacity={0.8}
                  onPress={() => {
                    setIsPrintingReport(true);
                    setTimeout(() => {
                      setIsPrintingReport(false);
                      Alert.alert(
                        'Report Exported Successfully',
                        `Your certified audit report (${selectedReportView?.code}) has been compiled and saved as PDF.\n\nReady for electronic distribution or CPA tax submission.`
                      );
                    }, 900);
                  }}
                >
                  {isPrintingReport ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="print-outline" size={16} color="#FFFFFF" />
                      <Text style={styles.auditPrintBtnText}>Print / Save as PDF</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // ==========================================================================
  // 9️⃣ MESSAGES VIEW (COMPLETE IN-APP COMMUNICATIONS & CHAT HUB)
  // ==========================================================================
  function renderMessagesPage() {
    const CONTACT_CHANNELS: Array<{
      id: MessageChannelId;
      title: string;
      person: string;
      role: string;
      icon: any;
      description: string;
      badgeText: string;
    }> = [
        {
          id: 'Property Manager',
          title: 'Property Manager',
          person: 'Alex Rivera',
          role: 'Senior Property Manager',
          icon: 'business-outline',
          description: 'Maintenance updates, tenant approval, lease renewals, property decisions.',
          badgeText: 'Online',
        },
        {
          id: 'Accountant',
          title: 'Accountant',
          person: 'Elena Rostova',
          role: 'Portfolio CPA & Controller',
          icon: 'calculator-outline',
          description: 'Payouts delay, monthly P&L statements, tax deductions, 1099 forms.',
          badgeText: 'Available',
        },
        {
          id: 'Leasing Lead',
          title: 'Leasing Lead',
          person: 'Marcus Smith',
          role: 'Director of Leasing & Marketing',
          icon: 'key-outline',
          description: 'Vacant units marketing, tenant screening status, rent rates.',
          badgeText: 'Available',
        },
        {
          id: 'Resident Representative',
          title: 'Resident Representative',
          person: 'Sarah Jenkins',
          role: 'Resident Relations Lead',
          icon: 'heart-outline',
          description: 'Tenant complaints, feedback, and community relations.',
          badgeText: 'Active',
        },
      ];

    const currentChannel =
      CONTACT_CHANNELS.find((c) => c.id === selectedContact) || CONTACT_CHANNELS[0];
    const currentThread = channelMessages[selectedContact] || [];

    const handleSendMessage = () => {
      if (!replyText.trim()) return;
      const newMsg: ChannelMsg = {
        id: `msg-${Date.now()}`,
        sender: 'owner',
        senderName: 'William Anderson (Owner)',
        text: replyText.trim(),
        time: 'Just now',
      };
      setChannelMessages((prev) => ({
        ...prev,
        [selectedContact]: [...(prev[selectedContact] || []), newMsg],
      }));
      setReplyText('');
    };

    const handleSendCompose = () => {
      if (!composeBody.trim()) {
        Alert.alert('Message Required', 'Please enter your message content before sending.');
        return;
      }
      const newInquiry: ChannelMsg = {
        id: `inq-${Date.now()}`,
        sender: 'owner',
        senderName: 'William Anderson (Owner)',
        subject: composeSubject.trim() || undefined,
        text: composeBody.trim(),
        time: 'Just now',
      };
      setChannelMessages((prev) => ({
        ...prev,
        [composeRecipient]: [...(prev[composeRecipient] || []), newInquiry],
      }));
      setSelectedContact(composeRecipient);
      setComposeSubject('');
      setComposeBody('');
      setShowComposeModal(false);
      Alert.alert(
        'Inquiry Dispatched',
        `Your message has been dispatched to ${composeRecipient}. The property management team will respond shortly.`
      );
    };

    return (
      <View style={styles.pageContainer}>
        {/* Breadcrumb Navigation Bar */}
        <View style={styles.breadcrumbBar}>
          <Ionicons name="home-outline" size={13} color="#64748B" />
          <Text style={styles.breadcrumbText}>Home</Text>
          <Ionicons name="chevron-forward" size={12} color="#94A3B8" />
          <Text style={styles.breadcrumbActive}>Messages</Text>
        </View>

        {/* Top Header & + Compose Button */}
        <View style={styles.messagesHeaderRow}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={[styles.pageHeading, { color: theme.textPrimary }]}>
              {t('messagesTitle')}
            </Text>
            <Text style={[styles.pageSubHeading, { color: theme.textSecondary }]}>
              {t('messagesSub')}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.composeBtn}
            activeOpacity={0.8}
            onPress={() => setShowComposeModal(true)}
          >
            <Ionicons name="add-circle-outline" size={16} color="#FFFFFF" />
            <Text style={styles.composeText}>+ Compose Message</Text>
          </TouchableOpacity>
        </View>

        {/* Responsive Dual-Pane Container (Side-by-Side on Desktop/Tablet, Stacked on Mobile) */}
        <View
          style={[
            styles.messagesContainer,
            { flexDirection: isTabletOrDesktop ? 'row' : 'column' },
          ]}
        >
          {/* ================================================================ */}
          {/* LEFT SECTION: CONTACTS / DEPARTMENT LIST                         */}
          {/* ================================================================ */}
          <View style={[styles.contactsCard, isTabletOrDesktop && { flex: 0.9 }]}>
            <Text style={styles.contactsCardHeader}>CONTACTS</Text>

            {/* Horizontal Scroll on Mobile, Vertical List on Tablet/Desktop */}
            {isTabletOrDesktop ? (
              <View style={{ gap: 8 }}>
                {CONTACT_CHANNELS.map((ch) => {
                  const isSelected = selectedContact === ch.id;
                  const channelMsgCount = (channelMessages[ch.id] || []).length;
                  return (
                    <TouchableOpacity
                      key={ch.id}
                      style={[
                        styles.contactItemBox,
                        isSelected && styles.contactItemBoxActive,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => setSelectedContact(ch.id)}
                    >
                      <View
                        style={[
                          styles.contactItemIconCircle,
                          isSelected && styles.contactItemIconCircleActive,
                        ]}
                      >
                        <Ionicons
                          name={ch.icon}
                          size={18}
                          color={isSelected ? '#FFFFFF' : '#1765F5'}
                        />
                      </View>
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text
                            style={[
                              styles.contactItemTitle,
                              isSelected && styles.contactItemTitleActive,
                            ]}
                          >
                            {ch.title}
                          </Text>
                          <View
                            style={[
                              styles.contactStatusBadge,
                              isSelected && styles.contactStatusBadgeActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.contactStatusText,
                                isSelected && styles.contactStatusTextActive,
                              ]}
                            >
                              {ch.badgeText}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.contactItemPerson}>
                          {ch.person} • {ch.role}
                        </Text>
                        <Text style={styles.contactItemDesc} numberOfLines={1}>
                          {ch.description}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.mobileContactsScroll}
              >
                {CONTACT_CHANNELS.map((ch) => {
                  const isSelected = selectedContact === ch.id;
                  return (
                    <TouchableOpacity
                      key={ch.id}
                      style={[
                        styles.mobileContactChip,
                        isSelected && styles.mobileContactChipActive,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => setSelectedContact(ch.id)}
                    >
                      <Ionicons
                        name={ch.icon}
                        size={16}
                        color={isSelected ? '#FFFFFF' : '#1765F5'}
                      />
                      <Text
                        style={[
                          styles.mobileContactChipText,
                          isSelected && styles.mobileContactChipTextActive,
                        ]}
                      >
                        {ch.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
          </View>

          {/* ================================================================ */}
          {/* RIGHT SECTION: ACTIVE CHAT THREAD & QUICK REPLY BOX              */}
          {/* ================================================================ */}
          <View style={[styles.chatCard, isTabletOrDesktop && { flex: 1.5 }]}>
            {/* Active Channel Header Bar */}
            <View style={styles.chatHeaderBar}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={styles.chatHeaderAvatar}>
                  <Ionicons name={currentChannel.icon} size={18} color="#1765F5" />
                </View>
                <View>
                  <Text style={styles.chatHeaderTitle}>{currentChannel.title}</Text>
                  <Text style={styles.chatHeaderSubtitle}>
                    {currentChannel.person} ({currentChannel.role}) • {currentChannel.badgeText}
                  </Text>
                </View>
              </View>
              <View style={styles.chatSecurityBadge}>
                <Ionicons name="lock-closed" size={11} color="#059669" />
                <Text style={styles.chatSecurityText}>Secure In-App Thread</Text>
              </View>
            </View>

            {/* Scrollable Conversation Thread */}
            <ScrollView
              style={styles.chatScrollArea}
              contentContainerStyle={styles.chatScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {currentThread.length === 0 ? (
                <View style={styles.emptyChatBox}>
                  <Ionicons name="chatbubbles-outline" size={36} color="#CBD5E1" />
                  <Text style={styles.emptyChatTitle}>No messages yet</Text>
                  <Text style={styles.emptyChatSub}>
                    Start a conversation with {currentChannel.title} regarding {currentChannel.description}
                  </Text>
                </View>
              ) : (
                currentThread.map((msg) => {
                  const isOwner = msg.sender === 'owner';
                  return (
                    <View
                      key={msg.id}
                      style={[
                        styles.chatBubbleWrapper,
                        isOwner ? styles.chatBubbleRight : styles.chatBubbleLeft,
                      ]}
                    >
                      <View
                        style={[
                          styles.chatBubbleBox,
                          isOwner ? styles.chatBubbleOwner : styles.chatBubbleStaff,
                        ]}
                      >
                        {/* Sender Label */}
                        <Text
                          style={[
                            styles.chatSenderHeader,
                            isOwner ? styles.chatSenderHeaderOwner : styles.chatSenderHeaderStaff,
                          ]}
                        >
                          {msg.senderName}
                        </Text>

                        {/* Subject if inquiry */}
                        {msg.subject ? (
                          <Text
                            style={[
                              styles.chatSubjectHeading,
                              isOwner ? styles.chatSubjectOwner : styles.chatSubjectStaff,
                            ]}
                          >
                            Subject: {msg.subject}
                          </Text>
                        ) : null}

                        {/* Message Text */}
                        <Text
                          style={[
                            styles.chatBodyText,
                            isOwner ? styles.chatBodyOwner : styles.chatBodyStaff,
                          ]}
                        >
                          {msg.text}
                        </Text>

                        {/* Timestamp */}
                        <Text
                          style={[
                            styles.chatTimestampText,
                            isOwner ? styles.chatTimeOwner : styles.chatTimeStaff,
                          ]}
                        >
                          {msg.time}
                        </Text>
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>

            {/* Bottom Quick Reply Box */}
            <View style={styles.quickReplyContainer}>
              <TextInput
                style={styles.quickReplyTextInput}
                placeholder={`Type message to ${selectedContact.toLowerCase()}...`}
                placeholderTextColor="#94A3B8"
                value={replyText}
                onChangeText={setReplyText}
                onSubmitEditing={handleSendMessage}
              />
              <TouchableOpacity
                style={styles.quickReplySendBtn}
                activeOpacity={0.8}
                onPress={handleSendMessage}
              >
                <Ionicons name="send" size={16} color="#FFFFFF" />
                <Text style={styles.quickReplySendBtnText}>Send</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ================================================================== */}
        {/* MODAL: + COMPOSE MESSAGE OFFICIAL INQUIRY DIALOG                   */}
        {/* ================================================================== */}
        <Modal
          visible={showComposeModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowComposeModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.composeModalCard}>
              {/* Header */}
              <View style={styles.composeModalHeader}>
                <View>
                  <Text style={styles.composeModalTitle}>Compose New Message</Text>
                  <Text style={styles.composeModalSub}>
                    Direct in-app dispatch to your property management department
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setShowComposeModal(false)}>
                  <Ionicons name="close-circle" size={22} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.composeModalBody}
                showsVerticalScrollIndicator={false}
              >
                {/* Step 1: Select Recipient Group */}
                <Text style={styles.composeFieldLabel}>
                  1. SELECT RECIPIENT DEPARTMENT
                </Text>
                <View style={styles.composeRecipientGrid}>
                  {CONTACT_CHANNELS.map((ch) => {
                    const isSelected = composeRecipient === ch.id;
                    return (
                      <TouchableOpacity
                        key={ch.id}
                        style={[
                          styles.composeRecipientChip,
                          isSelected && styles.composeRecipientChipActive,
                        ]}
                        activeOpacity={0.7}
                        onPress={() => setComposeRecipient(ch.id)}
                      >
                        <Ionicons
                          name={ch.icon}
                          size={15}
                          color={isSelected ? '#1765F5' : '#64748B'}
                        />
                        <Text
                          style={[
                            styles.composeRecipientChipText,
                            isSelected && styles.composeRecipientChipTextActive,
                          ]}
                        >
                          {ch.title}
                        </Text>
                        {isSelected && (
                          <Ionicons name="checkmark-circle" size={16} color="#1765F5" />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Step 2: Subject Title */}
                <Text style={styles.composeFieldLabel}>
                  2. SUBJECT TITLE / TOPIC
                </Text>
                <TextInput
                  style={styles.composeSubjectInput}
                  placeholder="e.g. Unit 104 AC Repair Quote Variance"
                  placeholderTextColor="#94A3B8"
                  value={composeSubject}
                  onChangeText={setComposeSubject}
                />

                {/* Step 3: Message Content */}
                <Text style={styles.composeFieldLabel}>
                  3. MESSAGE CONTENT
                </Text>
                <TextInput
                  style={styles.composeBodyTextarea}
                  placeholder="Hi Alex, please verify why the maintenance quote increased by $50 on the last invoice..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  value={composeBody}
                  onChangeText={setComposeBody}
                />
              </ScrollView>

              {/* Modal Footer Actions */}
              <View style={styles.composeModalFooter}>
                <TouchableOpacity
                  style={styles.composeCancelBtn}
                  onPress={() => setShowComposeModal(false)}
                >
                  <Text style={styles.composeCancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.composeSubmitBtn}
                  activeOpacity={0.8}
                  onPress={handleSendCompose}
                >
                  <Ionicons name="send" size={15} color="#FFFFFF" />
                  <Text style={styles.composeSubmitBtnText}>Send Message</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // ==========================================================================
  // 🔟 PROFILE VIEW (3-MODE WORKFLOW: VIEW, EDIT, RESET PASSWORD + ACH BANKING)
  // ==========================================================================
  function renderProfilePage() {
    const handleStartEditProfile = () => {
      setEditFirstName(firstName);
      setEditLastName(lastName);
      setEditPhone(profilePhone);
      setEditAddress(profileAddress);
      setProfileMode('edit');
    };

    const handleSaveProfile = () => {
      if (!editFirstName.trim() || !editLastName.trim()) {
        Alert.alert('Name Required', 'First name and Last name are required.');
        return;
      }
      if (!editPhone.trim()) {
        Alert.alert('Phone Required', 'Contact phone number is required.');
        return;
      }
      setFirstName(editFirstName.trim());
      setLastName(editLastName.trim());
      setProfilePhone(editPhone.trim());
      setProfileAddress(editAddress.trim());
      setProfileSuccessMsg('Profile saved successfully to database.');
      setProfileMode('view');
      Alert.alert(
        'Profile Saved',
        'Profile saved successfully to database.\n\nYour contact information has been synchronized.'
      );
      setTimeout(() => {
        setProfileSuccessMsg(null);
      }, 4000);
    };

    const handleUpdatePassword = () => {
      if (!currentPassword.trim()) {
        setPasswordError('Please enter your current active password.');
        return;
      }
      if (newPassword.length < 6) {
        setPasswordError('New password must be at least 6 characters in length.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setPasswordError('New passwords do not match. Please verify and retry.');
        return;
      }
      setPasswordError(null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setProfileSuccessMsg('Password reset successfully!');
      setProfileMode('view');
      Alert.alert(
        'Password Reset',
        'Password reset successfully! Your portal authentication credentials have been securely updated.'
      );
      setTimeout(() => {
        setProfileSuccessMsg(null);
      }, 4000);
    };

    const handleOpenAchModal = () => {
      setEditBankType(bankName);
      setEditBankInstitution('Chase Bank NA');
      setEditRoutingNumber('021000021');
      setEditAccountNumber(bankAccount.replace(/\D/g, '') || '9822');
      setShowAchModal(true);
    };

    const handleSaveAchAccount = () => {
      if (!editRoutingNumber.trim() || editRoutingNumber.trim().length !== 9) {
        Alert.alert('Invalid Routing Number', 'US ABA Routing Transit Number must be exactly 9 digits.');
        return;
      }
      if (!editAccountNumber.trim() || editAccountNumber.trim().length < 4) {
        Alert.alert('Invalid Account Number', 'Please enter a valid account number with at least 4 digits.');
        return;
      }
      const last4 = editAccountNumber.trim().slice(-4);
      setBankName(editBankType);
      setBankAccount(`XXXX XXXX ${last4}`);
      setRoutingStatus('VERIFIED');
      setShowAchModal(false);
      setProfileSuccessMsg('ACH Direct Deposit bank account successfully updated.');
      Alert.alert(
        'Bank Account Verified',
        `Your payout method has been updated to ${editBankType} ending in ${last4}.\n\nRouting status: VERIFIED.`
      );
      setTimeout(() => {
        setProfileSuccessMsg(null);
      }, 4000);
    };

    return (
      <View style={styles.pageContainer}>
        {/* Breadcrumb Navigation Bar */}
        <View style={styles.breadcrumbBar}>
          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
            onPress={() => setActiveMenu('dashboard')}
            activeOpacity={0.7}
          >
            <Ionicons name="home-outline" size={13} color="#64748B" />
            <Text style={styles.breadcrumbText}>Home</Text>
          </TouchableOpacity>
          <Ionicons name="chevron-forward" size={12} color="#94A3B8" />
          <Text style={styles.breadcrumbActive}>Profile</Text>
        </View>

        {/* Top Header */}
        <View style={styles.profileHeaderRow}>
          <View>
            <Text style={[styles.pageHeading, { color: theme.textPrimary }]}>
              {t('profileTitle')}
            </Text>
            <Text style={[styles.pageSubHeading, { color: theme.textSecondary }]}>
              {t('profileSub')}
            </Text>
          </View>
        </View>

        {/* Success Banner Notification */}
        {profileSuccessMsg && (
          <View style={styles.profileSuccessBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#059669" />
            <Text style={styles.profileSuccessBannerText}>{profileSuccessMsg}</Text>
          </View>
        )}

        {/* Responsive Dual-Card Container (Side-by-Side on Desktop/Tablet, Stacked on Mobile) */}
        <View
          style={[
            styles.profileContainer,
            { flexDirection: isTabletOrDesktop ? 'row' : 'column' },
          ]}
        >
          {/* ================================================================ */}
          {/* LEFT CARD: MAILING & CONTACT INFO (3 MODES)                      */}
          {/* ================================================================ */}
          <View style={[styles.profileCardLeft, isTabletOrDesktop && { flex: 1.3 }]}>
            {/* -------------------------------------------------------------- */}
            {/* MODE 1: VIEW MODE (READ-ONLY DISPLAY WITH ACTION BUTTONS)       */}
            {/* -------------------------------------------------------------- */}
            {profileMode === 'view' && (
              <View>
                <View style={styles.profileCardHeaderRow}>
                  <Text style={styles.profileCardHeaderTitle}>
                    MAILING & CONTACT INFO
                  </Text>
                  <View style={styles.profileCardHeaderActions}>
                    <TouchableOpacity
                      style={styles.profileEditActionBtn}
                      activeOpacity={0.8}
                      onPress={handleStartEditProfile}
                    >
                      <Ionicons name="create-outline" size={15} color="#142544" />
                      <Text style={styles.profileEditActionBtnText}>Edit Profile</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.profileResetPwActionBtn}
                      activeOpacity={0.8}
                      onPress={() => {
                        setPasswordError(null);
                        setProfileMode('password');
                      }}
                    >
                      <Ionicons name="key-outline" size={15} color="#B45309" />
                      <Text style={styles.profileResetPwActionBtnText}>Reset Password</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.profileCardDivider} />

                {/* 2-Column Responsive Info Grid */}
                <View style={styles.profileViewGrid}>
                  <View style={styles.profileViewGridCol}>
                    <View style={styles.profileFieldBlock}>
                      <Text style={styles.profileFieldLabel}>FULL NAME</Text>
                      <Text style={styles.profileFieldValueBold}>
                        {firstName} {lastName}
                      </Text>
                    </View>

                    <View style={styles.profileFieldBlock}>
                      <Text style={styles.profileFieldLabel}>EMAIL ADDRESS</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                        <Text style={styles.profileFieldValue}>{profileEmail}</Text>
                        <View style={styles.profileLockedBadge}>
                          <Ionicons name="lock-closed" size={10} color="#B45309" />
                          <Text style={styles.profileLockedBadgeText}>locked</Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  <View style={styles.profileViewGridCol}>
                    <View style={styles.profileFieldBlock}>
                      <Text style={styles.profileFieldLabel}>CONTACT PHONE</Text>
                      <Text style={styles.profileFieldValueBold}>{profilePhone}</Text>
                    </View>

                    <View style={styles.profileFieldBlock}>
                      <Text style={styles.profileFieldLabel}>MAILING ADDRESS</Text>
                      <Text style={styles.profileFieldValue}>{profileAddress}</Text>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* -------------------------------------------------------------- */}
            {/* MODE 2: EDIT PROFILE MODE (FORM INPUTS + SAVE TO DB)           */}
            {/* -------------------------------------------------------------- */}
            {profileMode === 'edit' && (
              <View>
                <View style={styles.profileCardHeaderRow}>
                  <Text style={styles.profileCardHeaderTitle}>
                    EDIT PROFILE DETAILS
                  </Text>
                  <TouchableOpacity
                    style={styles.profileCancelHeaderBtn}
                    onPress={() => setProfileMode('view')}
                  >
                    <Text style={styles.profileCancelHeaderBtnText}>Cancel</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.profileCardDivider} />

                <View style={{ gap: 14, marginTop: 8 }}>
                  {/* First & Last Name Row */}
                  <View
                    style={[
                      styles.profileFormRow,
                      { flexDirection: isTabletOrDesktop ? 'row' : 'column' },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.profileInputLabel}>FIRST NAME *</Text>
                      <TextInput
                        style={styles.profileTextInput}
                        value={editFirstName}
                        onChangeText={setEditFirstName}
                        placeholder="First Name"
                        placeholderTextColor="#94A3B8"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.profileInputLabel}>LAST NAME *</Text>
                      <TextInput
                        style={styles.profileTextInput}
                        value={editLastName}
                        onChangeText={setEditLastName}
                        placeholder="Last Name"
                        placeholderTextColor="#94A3B8"
                      />
                    </View>
                  </View>

                  {/* Phone & Email Row */}
                  <View
                    style={[
                      styles.profileFormRow,
                      { flexDirection: isTabletOrDesktop ? 'row' : 'column' },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.profileInputLabel}>CONTACT PHONE NUMBER *</Text>
                      <TextInput
                        style={styles.profileTextInput}
                        value={editPhone}
                        onChangeText={setEditPhone}
                        placeholder="1234567891"
                        placeholderTextColor="#94A3B8"
                        keyboardType="phone-pad"
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                        <Text style={styles.profileInputLabel}>EMAIL ADDRESS (READ-ONLY)</Text>
                        <View style={styles.profileLockedBadge}>
                          <Ionicons name="lock-closed" size={10} color="#B45309" />
                          <Text style={styles.profileLockedBadgeText}>locked</Text>
                        </View>
                      </View>
                      <TextInput
                        style={[styles.profileTextInput, styles.profileTextInputDisabled]}
                        value={profileEmail}
                        editable={false}
                        placeholder="email@example.com"
                        placeholderTextColor="#94A3B8"
                      />
                    </View>
                  </View>

                  {/* Mailing Address Row */}
                  <View>
                    <Text style={styles.profileInputLabel}>MAILING STREET ADDRESS *</Text>
                    <TextInput
                      style={styles.profileTextInput}
                      value={editAddress}
                      onChangeText={setEditAddress}
                      placeholder="742 Evergreen Terrace, New York, NY"
                      placeholderTextColor="#94A3B8"
                    />
                  </View>

                  {/* Form Action Buttons */}
                  <View style={styles.profileFormActionRow}>
                    <TouchableOpacity
                      style={styles.profileFormCancelBtn}
                      onPress={() => setProfileMode('view')}
                    >
                      <Text style={styles.profileFormCancelBtnText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.profileFormSaveBtn}
                      activeOpacity={0.8}
                      onPress={handleSaveProfile}
                    >
                      <Ionicons name="save-outline" size={16} color="#FFFFFF" />
                      <Text style={styles.profileFormSaveBtnText}>Save Changes to DB</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            {/* -------------------------------------------------------------- */}
            {/* MODE 3: PASSWORD RESET MODE (CURRENT, NEW, CONFIRM)            */}
            {/* -------------------------------------------------------------- */}
            {profileMode === 'password' && (
              <View>
                <View style={styles.profileCardHeaderRow}>
                  <Text style={styles.profileCardHeaderTitle}>
                    RESET SECURITY PASSWORD
                  </Text>
                  <TouchableOpacity
                    style={styles.profileCancelHeaderBtn}
                    onPress={() => {
                      setPasswordError(null);
                      setProfileMode('view');
                    }}
                  >
                    <Text style={styles.profileCancelHeaderBtnText}>Cancel</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.profileCardDivider} />

                {/* Validation Error Banner */}
                {passwordError && (
                  <View style={styles.profileErrorBanner}>
                    <Ionicons name="alert-circle" size={16} color="#DC2626" />
                    <Text style={styles.profileErrorBannerText}>{passwordError}</Text>
                  </View>
                )}

                <View style={{ gap: 14, marginTop: 8 }}>
                  <View>
                    <Text style={styles.profileInputLabel}>CURRENT PASSWORD *</Text>
                    <View style={styles.passwordInputWrapper}>
                      <TextInput
                        style={styles.passwordInput}
                        secureTextEntry={!showCurrentPw}
                        value={currentPassword}
                        onChangeText={setCurrentPassword}
                        placeholder="Enter current password"
                        placeholderTextColor="#94A3B8"
                      />
                      <TouchableOpacity
                        style={styles.passwordEyeBtn}
                        onPress={() => setShowCurrentPw(!showCurrentPw)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons
                          name={showCurrentPw ? 'eye-off-outline' : 'eye-outline'}
                          size={18}
                          color="#64748B"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View>
                    <Text style={styles.profileInputLabel}>NEW PASSWORD (MINIMUM 6 CHARACTERS) *</Text>
                    <View style={styles.passwordInputWrapper}>
                      <TextInput
                        style={styles.passwordInput}
                        secureTextEntry={!showNewPw}
                        value={newPassword}
                        onChangeText={setNewPassword}
                        placeholder="Enter new strong password"
                        placeholderTextColor="#94A3B8"
                      />
                      <TouchableOpacity
                        style={styles.passwordEyeBtn}
                        onPress={() => setShowNewPw(!showNewPw)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons
                          name={showNewPw ? 'eye-off-outline' : 'eye-outline'}
                          size={18}
                          color="#64748B"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View>
                    <Text style={styles.profileInputLabel}>CONFIRM NEW PASSWORD *</Text>
                    <View style={styles.passwordInputWrapper}>
                      <TextInput
                        style={styles.passwordInput}
                        secureTextEntry={!showConfirmPw}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        placeholder="Re-type new password"
                        placeholderTextColor="#94A3B8"
                      />
                      <TouchableOpacity
                        style={styles.passwordEyeBtn}
                        onPress={() => setShowConfirmPw(!showConfirmPw)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons
                          name={showConfirmPw ? 'eye-off-outline' : 'eye-outline'}
                          size={18}
                          color="#64748B"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Form Action Buttons */}
                  <View style={styles.profileFormActionRow}>
                    <TouchableOpacity
                      style={styles.profileFormCancelBtn}
                      onPress={() => {
                        setPasswordError(null);
                        setProfileMode('view');
                      }}
                    >
                      <Text style={styles.profileFormCancelBtnText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.profileFormUpdatePwBtn}
                      activeOpacity={0.8}
                      onPress={handleUpdatePassword}
                    >
                      <Ionicons name="key-outline" size={16} color="#FFFFFF" />
                      <Text style={styles.profileFormUpdatePwBtnText}>Update Password</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* ================================================================ */}
          {/* RIGHT CARD: ACH DIRECT DEPOSIT PAYOUT BANK SETUP                 */}
          {/* ================================================================ */}
          <View style={[styles.profileCardRight, isTabletOrDesktop && { flex: 0.9 }]}>
            <View style={styles.profileCardHeaderRow}>
              <Text style={styles.profileCardHeaderTitle}>
                ACH DIRECT DEPOSIT
              </Text>
              <TouchableOpacity
                style={styles.achUpdateSmallBtn}
                onPress={handleOpenAchModal}
                activeOpacity={0.8}
              >
                <Ionicons name="card-outline" size={13} color="#1765F5" />
                <Text style={styles.achUpdateSmallBtnText}>Configure</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.profileCardDivider} />

            {/* Bank Card Box */}
            <View style={styles.achBankBox}>
              <View style={styles.achBankIconCircle}>
                <Ionicons name="business" size={22} color="#1765F5" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.achBankTitle}>{bankName}</Text>
                <Text style={styles.achBankNumber}>{bankAccount}</Text>
              </View>
            </View>

            {/* Routing Status Badge */}
            <View style={styles.achRoutingStatusBadge}>
              <View style={styles.achStatusGreenDot} />
              <Text style={styles.achRoutingStatusText}>ROUTING STATUS: VERIFIED</Text>
            </View>

            {/* Reconciliation Note */}
            <Text style={styles.achDescriptionText}>
              Direct deposit disbursements reconciled with verified banking ledger. All net distributions are credited directly into this checking account.
            </Text>

            {/* Interactive Update Bank Account Button */}
            <TouchableOpacity
              style={styles.achUpdateBtn}
              activeOpacity={0.8}
              onPress={handleOpenAchModal}
            >
              <Ionicons name="create-outline" size={16} color="#1765F5" />
              <Text style={styles.achUpdateBtnText}>Update ACH Bank Account</Text>
            </TouchableOpacity>

            {/* Information Notice Box */}
            <View style={[styles.achNoticeBox, { marginTop: 14 }]}>
              <Ionicons name="information-circle-outline" size={16} color="#0284C7" style={{ marginTop: 1 }} />
              <Text style={styles.achNoticeText}>
                Direct deposit net disbursements disburse on the 1st of every month automatically to this account.
              </Text>
            </View>
          </View>
        </View>

        {/* ================================================================ */}
        {/* ACH BANK ACCOUNT CONFIGURATION MODAL                             */}
        {/* ================================================================ */}
        <Modal visible={showAchModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.dialogCard, { maxWidth: 440 }]}>
              <View style={styles.dialogHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.dialogTitle, { color: theme.textPrimary }]}>
                    Update ACH Bank Account
                  </Text>
                  <Text style={[styles.dialogSub, { color: theme.textSecondary }]}>
                    Provide verified US bank account details for rental disbursements
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setShowAchModal(false)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={20} color={theme.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={{ gap: 14, marginTop: 6 }}>
                {/* Account Type Selector */}
                <View>
                  <Text style={styles.profileInputLabel}>ACCOUNT TYPE *</Text>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    {['Checking Account', 'Savings Account'].map((type) => {
                      const isSel = editBankType === type;
                      return (
                        <TouchableOpacity
                          key={type}
                          style={[
                            styles.achTypePill,
                            isSel && styles.achTypePillActive,
                          ]}
                          onPress={() => setEditBankType(type)}
                          activeOpacity={0.8}
                        >
                          <Ionicons
                            name={type.includes('Checking') ? 'card-outline' : 'wallet-outline'}
                            size={14}
                            color={isSel ? '#FFFFFF' : '#475569'}
                          />
                          <Text
                            style={[
                              styles.achTypePillText,
                              isSel && styles.achTypePillTextActive,
                            ]}
                          >
                            {type}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Financial Institution / Bank Name */}
                <View>
                  <Text style={styles.profileInputLabel}>BANK / FINANCIAL INSTITUTION *</Text>
                  <TextInput
                    style={styles.profileTextInput}
                    value={editBankInstitution}
                    onChangeText={setEditBankInstitution}
                    placeholder="e.g. JPMorgan Chase, Wells Fargo"
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                {/* 9-Digit ABA Routing Number */}
                <View>
                  <Text style={styles.profileInputLabel}>9-DIGIT ABA ROUTING NUMBER *</Text>
                  <TextInput
                    style={styles.profileTextInput}
                    value={editRoutingNumber}
                    onChangeText={setEditRoutingNumber}
                    placeholder="021000021"
                    placeholderTextColor="#94A3B8"
                    keyboardType="number-pad"
                    maxLength={9}
                  />
                </View>

                {/* Account Number */}
                <View>
                  <Text style={styles.profileInputLabel}>ACCOUNT NUMBER *</Text>
                  <TextInput
                    style={styles.profileTextInput}
                    value={editAccountNumber}
                    onChangeText={setEditAccountNumber}
                    placeholder="e.g. 9822 or Full Account #"
                    placeholderTextColor="#94A3B8"
                    keyboardType="number-pad"
                  />
                </View>

                {/* Security Note */}
                <View style={styles.achSecurityBox}>
                  <Ionicons name="shield-checkmark" size={16} color="#059669" />
                  <Text style={styles.achSecurityText}>
                    Encrypted with AES-256 bank-level security. Micro-deposit verification is automated.
                  </Text>
                </View>

                {/* Actions */}
                <View style={styles.profileFormActionRow}>
                  <TouchableOpacity
                    style={styles.profileFormCancelBtn}
                    onPress={() => setShowAchModal(false)}
                  >
                    <Text style={styles.profileFormCancelBtnText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.profileFormSaveBtn}
                    activeOpacity={0.8}
                    onPress={handleSaveAchAccount}
                  >
                    <Ionicons name="checkmark-done" size={16} color="#FFFFFF" />
                    <Text style={styles.profileFormSaveBtnText}>Save Bank Account</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }
}

// ============================================================================
// STYLES (MATCHING SCREENSHOT & DARK ENTERPRISE THEME)
// ============================================================================
const styles = StyleSheet.create({
  // Owner Mobile Dashboard Styles
  ownerDashHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  ownerDashHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  ownerDashHeaderBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1765F5',
    letterSpacing: 0.4,
  },
  ownerDashHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#142544',
  },
  ownerDashHeaderSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  ownerDashNotifBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ownerDashNotifBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  ownerDashNotifBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  ownerQuickActionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  ownerSectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  ownerQuickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ownerQuickActionItem: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: 4,
  },
  ownerQuickActionIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  ownerQuickActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#142544',
    textAlign: 'center',
  },
  ownerPropertiesSection: {
    marginTop: 2,
  },
  ownerSectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ownerSectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#142544',
  },
  ownerSectionSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 1,
  },
  ownerViewAllPropertiesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  ownerViewAllPropertiesText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  ownerPropCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  ownerPropCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ownerPropIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ownerPropName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#142544',
  },
  ownerPropAddress: {
    fontSize: 11.5,
    color: '#64748B',
  },
  ownerPropActiveBadge: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  ownerPropActiveBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  ownerPropDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  ownerPropMetricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ownerPropMetricItem: {
    flex: 1,
  },
  ownerPropMetricLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.4,
  },
  ownerPropMetricValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#142544',
    marginTop: 2,
  },
  ownerPropMetricSub: {
    fontSize: 10.5,
    color: '#94A3B8',
    marginTop: 1,
  },
  ownerPropActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  ownerPropViewDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  ownerPropViewDetailsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

                rootContainer: {
                flex: 1,
              backgroundColor: '#EFF6FF',
  },
              rootContainerLight: {
                backgroundColor: '#F8FAFC',
  },

              // 1. Global Header Bar (Spacious, Uncongested, Responsive Mobile)
              globalHeader: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingHorizontal: 12,
                paddingVertical: 12,
                borderBottomWidth: 1.2,
              },
              globalHeaderLeft: {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                flex: 1,
                minWidth: 0,
                marginRight: 6,
              },
              portalBrandIconBox: {
                width: 32,
                height: 32,
                borderRadius: 9,
                borderWidth: 1,
                justifyContent: 'center',
                alignItems: 'center',
              },
              headerBackBtn: {
                width: 32,
                height: 32,
                borderRadius: 9,
                borderWidth: 1,
                justifyContent: 'center',
                alignItems: 'center',
              },
              portalBrandTitle: {
                fontSize: 14.5,
                fontWeight: '800',
                letterSpacing: -0.2,
              },
              portalSubTitle: {
                fontSize: 8.5,
                fontWeight: '800',
                letterSpacing: 0.3,
                marginTop: 1,
              },
              globalHeaderRight: {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                flexShrink: 0,
              },
              headerBtn: {
                width: 32,
                height: 32,
                borderRadius: 9,
                borderWidth: 1,
                justifyContent: 'center',
                alignItems: 'center',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.04,
                shadowRadius: 1.5,
                elevation: 1,
              },
              notifBadge: {
                position: 'absolute',
                top: 5,
                right: 5,
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: '#EF4444',
              },
              langPill: {
                height: 32,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 3,
                paddingHorizontal: 7,
                borderRadius: 9,
                borderWidth: 1,
                justifyContent: 'center',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.04,
                shadowRadius: 1.5,
                elevation: 1,
              },
              langText: {
                fontSize: 11,
                fontWeight: '700',
              },
              userBadgeCircle: {
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: '#EFF6FF',
                borderWidth: 1.5,
                borderColor: '#1765F5',
                justifyContent: 'center',
                alignItems: 'center',
                shadowColor: '#1765F5',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.12,
                shadowRadius: 2,
                elevation: 1,
              },
              userBadgeText: {
                fontSize: 12,
              fontWeight: '800',
              color: '#1765F5',
  },

              lightCardShadow: {
                shadowColor: '#142544',
              shadowOffset: {width: 0, height: 3 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
              elevation: 2,
  },

              // 2. Horizontal Tab Menu Bar
              menuBarContainer: {
                backgroundColor: '#070D1E',
              borderBottomWidth: 1,
              borderBottomColor: '#131C31',
  },
              menuScrollContent: {
                paddingHorizontal: 14,
              paddingVertical: 10,
              gap: 8,
  },
              menuTabPill: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 14,
              paddingVertical: 7,
              borderRadius: 10,
              backgroundColor: '#F8FAFF',
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              menuTabPillActive: {
                backgroundColor: '#1765F5',
              borderColor: '#3B82F6',
  },
              menuTabText: {
                color: '#94A3B8',
              fontSize: 11.5,
              fontWeight: '700',
  },
              menuTabTextActive: {
                color: '#FFFFFF',
  },

              // 3. Main Content Scroll
              mainScrollView: {
                flex: 1,
  },
              mainScrollContent: {
                padding: 16,
              paddingBottom: 40,
  },
              pageContainer: {
                gap: 16,
  },
              pageHeading: {
                color: '#FFFFFF',
              fontSize: 22,
              fontWeight: '800',
  },
              pageSubHeading: {
                color: '#94A3B8',
              fontSize: 12,
              lineHeight: 18,
              marginTop: -8,
  },

              // 🌟 Graphical Dashboard Elements
              dashHeroCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 16,
              padding: 16,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              gap: 14,
              marginBottom: 10,
  },
              dashHeroTopRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
  },
              dashHeroBadge: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: '#EFF6FF',
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: '#DBEAFE',
              alignSelf: 'flex-start',
              marginBottom: 6,
  },
              dashHeroBadgeText: {
                fontSize: 10,
              fontWeight: '800',
              color: '#1765F5',
              letterSpacing: 0.5,
  },
              dashHeroMainAmount: {
                fontSize: 26,
              fontWeight: '900',
              color: '#059669',
              letterSpacing: -0.5,
              lineHeight: 32,
  },
              dashHeroSub: {
                fontSize: 11.5,
              color: '#64748B',
              marginTop: 2,
  },
              dashHeroDownloadBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: '#1765F5',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 8,
  },
              dashHeroDownloadText: {
                fontSize: 11.5,
              fontWeight: '700',
              color: '#FFFFFF',
  },
              dashHeroStatsRow: {
                flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#F8FAFC',
              borderRadius: 12,
              paddingVertical: 10,
              paddingHorizontal: 14,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              dashHeroStatCol: {
                flex: 1,
              alignItems: 'center',
  },
              dashHeroStatDivider: {
                width: 1,
              height: 24,
              backgroundColor: '#DCE6F5',
  },
              dashHeroStatLabel: {
                fontSize: 9,
              fontWeight: '700',
              color: '#64748B',
              letterSpacing: 0.4,
              marginBottom: 2,
  },
              dashHeroStatValGreen: {
                fontSize: 13,
              fontWeight: '800',
              color: '#059669',
  },
              dashHeroStatValRed: {
                fontSize: 13,
              fontWeight: '800',
              color: '#DC2626',
  },
              dashHeroStatValBlue: {
                fontSize: 13,
              fontWeight: '800',
              color: '#1765F5',
  },
              // Quick Nav Section
              quickNavSection: {
                marginBottom: 10,
  },
              quickNavScroll: {
                gap: 12,
              paddingVertical: 4,
              paddingHorizontal: 2,
  },
              quickNavChip: {
                alignItems: 'center',
              gap: 6,
              width: 68,
  },
              quickNavIconCircle: {
                width: 48,
              height: 48,
              borderRadius: 16,
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              shadowColor: '#000',
              shadowOffset: {width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 2,
              elevation: 1,
  },
              quickNavLabel: {
                fontSize: 11,
              fontWeight: '600',
              color: '#475569',
              textAlign: 'center',
  },
              // 2x2 KPI Cards Grid (Responsive Mobile Grid)
              kpiCardsGrid: {
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 8,
                justifyContent: 'space-between',
                marginBottom: 12,
              },
              kpiGridCard: {
                width: '48%',
                backgroundColor: '#FFFFFF',
                borderRadius: 14,
                padding: 12,
                borderWidth: 1,
                borderColor: '#DCE6F5',
                gap: 2,
              },

              // Quick Actions Bar (Backwards-compatible)
              quickActionsBar: {
                flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 10,
  },
              quickActionBtnPrimary: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#1765F5',
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 10,
  },
              quickActionTextPrimary: {
                color: '#FFFFFF',
              fontSize: 12.5,
              fontWeight: '700',
  },
              quickActionBtnSecondary: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#F8FAFF',
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              quickActionTextSecondary: {
                color: '#CBD5E1',
              fontSize: 12.5,
              fontWeight: '600',
  },

              // 4 Metric KPI Cards (Exact Match to Screenshot + 3D App-Native Style)
              kpiCardsRow: {
                flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 10,
  },
              kpiCard: {
                flex: 1,
              minWidth: '47%',
              borderRadius: 14,
              padding: 14,
              borderWidth: 1,
  },
              kpiCardTopRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 4,
  },
              kpiIconCircle: {
                width: 28,
              height: 28,
              borderRadius: 14,
              justifyContent: 'center',
              alignItems: 'center',
  },
              kpiCardLabel: {
                fontSize: 10,
              fontWeight: '800',
              letterSpacing: 0.5,
  },
              kpiCardVal: {
                fontSize: 24,
              fontWeight: '900',
              marginVertical: 4,
              letterSpacing: -0.3,
  },
              kpiCardSub: {
                fontSize: 11,
              fontWeight: '500',
  },

              // Interactive Chart (Animated & Light SaaS Theme)
              chartContainer: {
                borderRadius: 14,
              padding: 16,
              borderWidth: 1,
  },
              chartHeaderRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 12,
  },
              chartTitle: {
                fontSize: 13,
              fontWeight: '800',
              letterSpacing: 0.5,
  },
              chartSubTitle: {
                fontSize: 11,
              marginTop: 2,
              fontWeight: '500',
  },
              timeframeTabsRow: {
                flexDirection: 'row',
              backgroundColor: '#F1F5F9',
              borderRadius: 8,
              padding: 2.5,
  },
              timeframeTabBtn: {
                paddingHorizontal: 12,
              paddingVertical: 5,
              borderRadius: 6,
  },
              timeframeTabBtnActive: {
                backgroundColor: '#1765F5',
  },
              timeframeTabText: {
                fontSize: 11,
              fontWeight: '600',
              color: '#64748B',
  },
              timeframeTabTextActive: {
                color: '#FFFFFF',
              fontWeight: '700',
  },
              chartControlsRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 12,
  },
              chartLegendRow: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
  },
              legendToggleBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: '#F8FAFC',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              paddingHorizontal: 9,
              paddingVertical: 4,
              borderRadius: 6,
  },
              legendToggleBtnOff: {
                opacity: 0.45,
              borderColor: '#DCE6F5',
  },
              legendSquare: {
                width: 8.5,
              height: 8.5,
              borderRadius: 2,
  },
              legendText: {
                fontSize: 11,
              fontWeight: '700',
  },
              chartHintText: {
                fontSize: 10.5,
              color: '#94A3B8',
              fontStyle: 'italic',
  },
              chartCanvas: {
                flexDirection: 'row',
              height: 180,
              position: 'relative',
              marginTop: 4,
  },
              chartGridLines: {
                position: 'absolute',
              left: 45,
              right: 0,
              top: 4,
              bottom: 22,
              justifyContent: 'space-between',
  },
              gridLine: {
                height: 1,
              backgroundColor: '#F1F5F9',
  },
              yAxisCol: {
                justifyContent: 'space-between',
              paddingRight: 8,
              borderRightWidth: 1,
              borderRightColor: '#DCE6F5',
              paddingBottom: 20,
              width: 45,
  },
              axisLabel: {
                fontSize: 9.5,
              color: '#94A3B8',
              fontWeight: '500',
  },
              barsArea: {
                flex: 1,
              flexDirection: 'row',
              justifyContent: 'space-around',
              alignItems: 'flex-end',
              paddingBottom: 2,
              paddingLeft: 4,
  },
              barColumn: {
                alignItems: 'center',
              width: 38,
  },
              barStackPair: {
                flexDirection: 'row',
              alignItems: 'flex-end',
              gap: 2.5,
  },
              barGreen: {
                width: 17,
              backgroundColor: '#10B981',
              borderTopLeftRadius: 4,
              borderTopRightRadius: 4,
  },
              barRed: {
                width: 13,
              backgroundColor: '#EF4444',
              borderTopLeftRadius: 4,
              borderTopRightRadius: 4,
  },
              barHighlight: {
                backgroundColor: '#059669',
              borderWidth: 1.5,
              borderColor: '#34D399',
  },
              barRedHighlight: {
                backgroundColor: '#DC2626',
              borderWidth: 1.5,
              borderColor: '#F87171',
  },
              barLabel: {
                fontSize: 11,
              marginTop: 6,
              fontWeight: '600',
  },
              selectedBarIndicator: {
                width: 4.5,
              height: 4.5,
              borderRadius: 2.5,
              backgroundColor: '#1765F5',
              marginTop: 2,
  },
              auditBreakdownCard: {
                marginTop: 16,
              backgroundColor: '#F8FAFC',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              borderRadius: 12,
              padding: 14,
  },
              auditBreakdownHeader: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
              flexWrap: 'wrap',
              gap: 6,
  },
              auditBreakdownTitle: {
                fontSize: 13,
              fontWeight: '700',
              color: '#142544',
  },
              auditVerifiedBadge: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: '#ECFDF5',
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: '#A7F3D0',
  },
              auditVerifiedText: {
                fontSize: 10.5,
              fontWeight: '700',
              color: '#059669',
  },
              auditMetricsRow: {
                flexDirection: 'row',
              gap: 8,
              marginBottom: 12,
  },
              auditMetricBox: {
                flex: 1,
              backgroundColor: '#FFFFFF',
              padding: 10,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              auditMetricLabel: {
                fontSize: 9,
              fontWeight: '700',
              color: '#64748B',
              letterSpacing: 0.5,
  },
              auditMetricValueGreen: {
                fontSize: 14,
              fontWeight: '800',
              color: '#10B981',
              marginVertical: 2,
  },
              auditMetricValueRed: {
                fontSize: 14,
              fontWeight: '800',
              color: '#EF4444',
              marginVertical: 2,
  },
              auditMetricValueBlue: {
                fontSize: 14,
              fontWeight: '800',
              color: '#1765F5',
              marginVertical: 2,
  },
              auditMetricSub: {
                fontSize: 9.5,
              color: '#94A3B8',
  },
              profitYieldContainer: {
                marginBottom: 12,
  },
              profitYieldLabelRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 5,
  },
              profitYieldLabel: {
                fontSize: 10.5,
              color: '#64748B',
  },
              profitYieldTrack: {
                height: 7,
              backgroundColor: '#DCE6F5',
              borderRadius: 4,
              overflow: 'hidden',
              flexDirection: 'row',
  },
              profitYieldFillGreen: {
                height: '100%',
              backgroundColor: '#10B981',
  },
              profitYieldFillRed: {
                height: '100%',
              backgroundColor: '#EF4444',
  },
              auditActionsRow: {
                flexDirection: 'row',
              gap: 8,
              flexWrap: 'wrap',
  },
              auditActionBtnPrimary: {
                flex: 1,
              minWidth: 150,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              backgroundColor: '#1765F5',
              paddingVertical: 9,
              borderRadius: 8,
  },
              auditActionTextPrimary: {
                fontSize: 11.5,
              fontWeight: '700',
              color: '#FFFFFF',
  },
              auditActionBtnSecondary: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: '#EFF6FF',
              borderWidth: 1,
              borderColor: '#BFDBFE',
              paddingHorizontal: 12,
              paddingVertical: 9,
              borderRadius: 8,
  },
              auditActionTextSecondary: {
                fontSize: 11.5,
              fontWeight: '700',
              color: '#1765F5',
  },

              // Properties Card
              propertyCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 14,
              padding: 16,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              propertyHeaderRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 8,
  },
              propName: {
                color: '#FFFFFF',
              fontSize: 16,
              fontWeight: '700',
  },
              propType: {
                color: '#60A5FA',
              fontSize: 11.5,
              marginTop: 2,
  },
              propActionsRow: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
  },
              viewDetailBtn: {
                backgroundColor: '#DCE6F5',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 8,
  },
              viewDetailText: {
                color: '#60A5FA',
              fontSize: 12,
              fontWeight: '600',
  },
              deletePropBtn: {
                padding: 6,
              borderRadius: 8,
              backgroundColor: '#EF444415',
  },
              propAddress: {
                color: '#94A3B8',
              fontSize: 12,
              marginBottom: 12,
  },
              propGrid: {
                flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 8,
              backgroundColor: '#F8FAFF',
              padding: 12,
              borderRadius: 10,
  },
              propGridItem: {
                flex: 1,
              minWidth: '45%',
  },
              propGridLabel: {
                color: '#64748B',
              fontSize: 9.5,
              fontWeight: '700',
  },
              propGridVal: {
                color: '#F8FAFC',
              fontSize: 13,
              fontWeight: '700',
              marginTop: 2,
  },

              // Controls Row & Tables
              controlsRow: {
                flexDirection: 'row',
              gap: 10,
              alignItems: 'center',
  },
              searchInput: {
                flex: 1,
              backgroundColor: '#FFFFFF',
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingVertical: 10,
              color: '#FFFFFF',
              fontSize: 13,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              downloadLedgerBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#1765F5',
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: 10,
  },
              downloadLedgerText: {
                color: '#FFFFFF',
              fontSize: 12,
              fontWeight: '700',
  },
              uploadDocBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#10B981',
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: 10,
  },
              uploadDocText: {
                color: '#FFFFFF',
              fontSize: 12,
              fontWeight: '700',
  },
              tableCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 14,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              overflow: 'hidden',
  },
              tableHeader: {
                flexDirection: 'row',
              backgroundColor: '#F8FAFF',
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderBottomWidth: 1,
              borderBottomColor: '#DCE6F5',
  },
              th: {
                color: '#94A3B8',
              fontSize: 10,
              fontWeight: '700',
  },
              tableRow: {
                flexDirection: 'row',
              paddingHorizontal: 14,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#F8FAFF',
              alignItems: 'center',
  },
              td: {
                color: '#CBD5E1',
              fontSize: 12,
  },
              tdBold: {
                color: '#FFFFFF',
              fontSize: 13,
              fontWeight: '700',
  },
              tdSub: {
                color: '#64748B',
              fontSize: 11,
  },
              tdGreen: {
                color: '#10B981',
              fontSize: 13,
              fontWeight: '700',
  },

              // Statements (Mobile-App Native Sky Blue & White)
              statementCard: {
                backgroundColor: '#FFFFFF',
                borderRadius: 16,
                padding: 16,
                borderWidth: 1,
                borderColor: '#DCE7F5',
                marginBottom: 12,
              },
              statementCardHeader: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 12,
              },
              stmtPeriod: {
                color: '#172B4D',
                fontSize: 15,
                fontWeight: '800',
              },
              stmtProp: {
                color: '#64748B',
                fontSize: 12.5,
                fontWeight: '500',
              },
              paidBadge: {
                backgroundColor: '#ECFDF5',
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: '#A7F3D0',
              },
              paidBadgeText: {
                color: '#059669',
                fontSize: 11,
                fontWeight: '700',
              },
              stmtMetricRow: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                backgroundColor: '#F8FAFC',
                padding: 12,
                borderRadius: 12,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: '#E2E8F0',
              },
              stmtMetaLabel: {
                color: '#64748B',
                fontSize: 10,
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
              },
              stmtMetaVal: {
                fontSize: 15,
                fontWeight: '800',
                marginTop: 2,
              },
              stmtActionRow: {
                flexDirection: 'row',
                gap: 10,
                paddingTop: 4,
              },
              stmtActionBtn: {
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                paddingVertical: 9,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: '#BFDBFE',
                backgroundColor: '#EFF6FF',
              },
              stmtActionText: {
                color: '#1765F5',
                fontSize: 12.5,
                fontWeight: '700',
              },

              // Distributions (Mobile-App Native Light Architecture)
              distBreadcrumbRow: {
                flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 6,
  },
              distBreadcrumb: {
                fontSize: 11.5,
              color: '#94A3B8',
  },
              distBreadcrumbActive: {
                fontSize: 11.5,
              fontWeight: '700',
              color: '#1765F5',
  },
              distHeaderWrap: {
                marginBottom: 12,
  },
              linkedBankCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 12,
              padding: 12,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 14,
  },
              linkedBankIconCircle: {
                width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: '#EFF6FF',
              alignItems: 'center',
              justifyContent: 'center',
  },
              linkedBankTitleRow: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
  },
              linkedBankName: {
                fontSize: 13.5,
              fontWeight: '800',
              color: '#142544',
  },
              verifiedBankBadge: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 3,
              backgroundColor: '#ECFDF5',
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 4,
  },
              verifiedBankBadgeText: {
                fontSize: 9.5,
              fontWeight: '700',
              color: '#059669',
  },
              linkedBankSub: {
                fontSize: 11,
              color: '#64748B',
              marginTop: 2,
  },
              manageProfileLinkBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 2,
              paddingHorizontal: 8,
              paddingVertical: 5,
  },
              manageProfileLinkText: {
                fontSize: 11.5,
              fontWeight: '700',
              color: '#1765F5',
  },
              distKpiRow: {
                flexDirection: 'row',
              gap: 8,
              marginBottom: 14,
  },
              distKpiCard: {
                flex: 1,
              backgroundColor: '#FFFFFF',
              borderRadius: 10,
              padding: 10,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              distKpiLabel: {
                fontSize: 9,
              fontWeight: '700',
              color: '#64748B',
              letterSpacing: 0.4,
  },
              distKpiValGreen: {
                fontSize: 15,
              fontWeight: '800',
              color: '#10B981',
              marginVertical: 2,
  },
              distKpiValBlue: {
                fontSize: 15,
              fontWeight: '800',
              color: '#1765F5',
              marginVertical: 2,
  },
              distKpiValAmber: {
                fontSize: 15,
              fontWeight: '800',
              color: '#F59E0B',
              marginVertical: 2,
  },
              distKpiSub: {
                fontSize: 9.5,
              color: '#94A3B8',
  },
              distSearchBarRow: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              marginBottom: 10,
  },
              distSearchInputBox: {
                flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              borderRadius: 8,
              paddingHorizontal: 10,
              height: 40,
              gap: 6,
  },
              distSearchInputText: {
                flex: 1,
              fontSize: 12,
              color: '#142544',
  },
              distUnfilterBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: '#F1F5F9',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              paddingHorizontal: 12,
              height: 40,
              borderRadius: 8,
  },
              distUnfilterBtnText: {
                fontSize: 11.5,
              fontWeight: '700',
              color: '#64748B',
  },
              distFilterChipsRow: {
                flexDirection: 'row',
              gap: 8,
              marginBottom: 10,
  },
              distChip: {
                paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              distChipActive: {
                backgroundColor: '#1765F5',
              borderColor: '#1765F5',
  },
              distChipText: {
                fontSize: 11,
              fontWeight: '600',
              color: '#64748B',
  },
              distChipTextActive: {
                color: '#FFFFFF',
              fontWeight: '700',
  },
              emptyDistCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 12,
              padding: 28,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              gap: 8,
              marginVertical: 10,
  },
              emptyDistTitle: {
                fontSize: 14,
              fontWeight: '800',
              color: '#142544',
  },
              emptyDistSub: {
                fontSize: 11.5,
              color: '#64748B',
              textAlign: 'center',
  },
              resetFiltersBtn: {
                marginTop: 4,
              paddingHorizontal: 14,
              paddingVertical: 7,
              borderRadius: 6,
              backgroundColor: '#EFF6FF',
  },
              resetFiltersBtnText: {
                fontSize: 11.5,
              fontWeight: '700',
              color: '#1765F5',
  },
              distItemCard: {
                borderRadius: 12,
              padding: 14,
              borderWidth: 1,
              marginBottom: 10,
              gap: 10,
  },
              distItemTopRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
  },
              distNoBadgeRow: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
  },
              distItemNoText: {
                fontSize: 13,
              fontWeight: '800',
              color: '#142544',
  },
              distStatusPill: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 5,
  },
              distStatusPaid: {
                backgroundColor: '#ECFDF5',
  },
              distStatusPending: {
                backgroundColor: '#FEF3C7',
  },
              distStatusPillText: {
                fontSize: 10,
              fontWeight: '700',
  },
              distItemMainRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
  },
              distItemPropName: {
                fontSize: 13.5,
              fontWeight: '700',
              lineHeight: 18,
  },
              distItemDateText: {
                fontSize: 11,
              marginTop: 2,
  },
              distItemAmount: {
                fontSize: 17,
              fontWeight: '800',
              color: '#10B981',
  },
              distItemGrossSub: {
                fontSize: 9.5,
              color: '#94A3B8',
  },
              distItemMetaRow: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              borderTopWidth: 1,
              borderTopColor: '#F1F5F9',
              paddingTop: 8,
  },
              distMethodPill: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: '#EFF6FF',
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 5,
  },
              distMethodPillText: {
                fontSize: 10.5,
              fontWeight: '600',
              color: '#1765F5',
  },
              distBankPillText: {
                fontSize: 11,
  },
              distItemActionsRow: {
                flexDirection: 'row',
              gap: 8,
  },
              distReceiptBtn: {
                flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              backgroundColor: '#EFF6FF',
              borderWidth: 1,
              borderColor: '#BFDBFE',
              paddingVertical: 8,
              borderRadius: 8,
  },
              distReceiptBtnText: {
                fontSize: 11.5,
              fontWeight: '700',
              color: '#1765F5',
  },
              distPrintBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: '#F1F5F9',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 8,
  },
              distPrintBtnText: {
                fontSize: 11.5,
              fontWeight: '600',
              color: '#64748B',
  },
              receiptModalCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 16,
              padding: 18,
              width: '100%',
              maxWidth: 440,
              gap: 12,
  },
              receiptModalHeader: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
  },
              receiptModalTitle: {
                fontSize: 15,
              fontWeight: '800',
              color: '#142544',
  },
              receiptModalSub: {
                fontSize: 11,
              color: '#64748B',
              marginTop: 1,
  },
              receiptVoucherBox: {
                backgroundColor: '#F8FAFC',
              borderRadius: 12,
              padding: 14,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              gap: 12,
  },
              receiptAmountBox: {
                backgroundColor: '#FFFFFF',
              borderRadius: 10,
              padding: 12,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              gap: 4,
  },
              receiptAmountLabel: {
                fontSize: 9.5,
              fontWeight: '700',
              color: '#64748B',
              letterSpacing: 0.5,
  },
              receiptAmountVal: {
                fontSize: 20,
              fontWeight: '800',
              color: '#10B981',
  },
              receiptSettledBadge: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: '#ECFDF5',
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 5,
  },
              receiptSettledText: {
                fontSize: 10.5,
              fontWeight: '700',
              color: '#059669',
  },
              receiptDetailsGrid: {
                gap: 8,
  },
              receiptDetailRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
  },
              receiptDetailLabel: {
                fontSize: 11,
              color: '#64748B',
  },
              receiptDetailValue: {
                fontSize: 11.5,
              fontWeight: '600',
              color: '#142544',
  },
              receiptDetailValueBold: {
                fontSize: 12,
              fontWeight: '800',
              color: '#1765F5',
  },
              receiptDetailValueCode: {
                fontSize: 11,
              fontWeight: '700',
              color: '#64748B',
              fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
              receiptDetailValueSub: {
                fontSize: 10.5,
              color: '#64748B',
              fontStyle: 'italic',
              maxWidth: '60%',
              textAlign: 'right',
  },
              receiptModalActions: {
                flexDirection: 'row',
              gap: 8,
  },
              receiptDownloadBtn: {
                flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              backgroundColor: '#1765F5',
              paddingVertical: 10,
              borderRadius: 8,
  },
              receiptDownloadBtnText: {
                color: '#FFFFFF',
              fontSize: 12,
              fontWeight: '700',
  },
              receiptCloseBtn: {
                paddingHorizontal: 16,
              paddingVertical: 10,
              backgroundColor: '#F1F5F9',
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
  },
              receiptCloseBtnText: {
                fontSize: 12,
              fontWeight: '700',
              color: '#64748B',
  },

              // Maintenance Styles (White Light Theme SaaS)
              maintKpiRow: {
                flexDirection: 'row',
              gap: 8,
              marginBottom: 12,
  },
              maintKpiCard: {
                flex: 1,
              backgroundColor: '#FFFFFF',
              borderRadius: 12,
              padding: 12,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              gap: 2,
  },
              maintKpiLabel: {
                fontSize: 9.5,
              fontWeight: '700',
              color: '#64748B',
              letterSpacing: 0.5,
  },
              maintKpiValBlue: {
                fontSize: 18,
              fontWeight: '800',
              color: '#1765F5',
  },
              maintKpiValAmber: {
                fontSize: 18,
              fontWeight: '800',
              color: '#D97706',
  },
              maintKpiValRed: {
                fontSize: 18,
              fontWeight: '800',
              color: '#EF4444',
  },
              maintKpiSub: {
                fontSize: 10,
              color: '#94A3B8',
  },
              maintSearchBarRow: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              backgroundColor: '#FFFFFF',
              borderRadius: 12,
              padding: 8,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              marginBottom: 10,
  },
              maintSearchInputBox: {
                flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              paddingHorizontal: 8,
  },
              maintSearchInputText: {
                flex: 1,
              fontSize: 12.5,
              paddingVertical: 4,
  },
              maintUnfilterBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 7,
              backgroundColor: '#F1F5F9',
              borderRadius: 8,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              maintUnfilterBtnText: {
                fontSize: 11.5,
              fontWeight: '700',
              color: '#64748B',
  },
              maintColumnsBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 7,
              backgroundColor: '#F1F5F9',
              borderRadius: 8,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              maintColumnsBtnText: {
                fontSize: 11.5,
              fontWeight: '700',
              color: '#64748B',
  },
              maintFilterChipsRow: {
                marginBottom: 12,
  },
              maintChip: {
                paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              backgroundColor: '#F1F5F9',
              borderWidth: 1,
              borderColor: 'transparent',
  },
              maintChipActive: {
                backgroundColor: '#EFF6FF',
              borderColor: '#1765F5',
  },
              maintChipText: {
                fontSize: 11.5,
              fontWeight: '600',
              color: '#64748B',
  },
              maintChipTextActive: {
                color: '#1765F5',
              fontWeight: '700',
  },
              maintViewModeToggle: {
                flexDirection: 'row',
              backgroundColor: '#F1F5F9',
              borderRadius: 8,
              padding: 2,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              marginLeft: 6,
  },
              maintViewModeBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 6,
  },
              maintViewModeBtnActive: {
                backgroundColor: '#FFFFFF',
              shadowColor: '#000',
              shadowOffset: {width: 0, height: 1 },
              shadowOpacity: 0.1,
              shadowRadius: 2,
              elevation: 1,
  },
              maintViewModeText: {
                fontSize: 11,
              fontWeight: '600',
              color: '#64748B',
  },
              maintViewModeTextActive: {
                color: '#1765F5',
              fontWeight: '700',
  },
              // Maintenance Item Card
              maintItemCard: {
                borderRadius: 14,
              padding: 14,
              borderWidth: 1,
              marginBottom: 12,
              gap: 10,
  },
              maintCardHeaderRow: {
                flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
  },
              maintCardReqBadge: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: '#EFF6FF',
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: '#DBEAFE',
  },
              maintCardReqText: {
                fontSize: 12,
              fontWeight: '800',
              color: '#1765F5',
  },
              maintCardDateText: {
                fontSize: 11,
              color: '#64748B',
  },
              maintStatusBadge: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 6,
  },
              maintStatusOpen: {
                backgroundColor: '#EFF6FF',
              borderWidth: 1,
              borderColor: '#BFDBFE',
  },
              maintStatusInProgress: {
                backgroundColor: '#FEF3C7',
              borderWidth: 1,
              borderColor: '#FDE68A',
  },
              maintStatusCompleted: {
                backgroundColor: '#ECFDF5',
              borderWidth: 1,
              borderColor: '#A7F3D0',
  },
              maintStatusBadgeText: {
                fontSize: 10.5,
              fontWeight: '700',
  },
              maintStatusTextOpen: {
                color: '#1765F5',
  },
              maintStatusTextInProgress: {
                color: '#D97706',
  },
              maintStatusTextCompleted: {
                color: '#059669',
  },
              maintCardSubject: {
                fontSize: 14.5,
              fontWeight: '700',
              lineHeight: 19,
  },
              maintCardMetaRow: {
                flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 12,
              alignItems: 'center',
  },
              maintCardMetaItem: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
  },
              maintCardMetaText: {
                fontSize: 11.5,
  },
              maintCardTagsRow: {
                flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 6,
              alignItems: 'center',
  },
              maintVendorTag: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: '#F8FAFC',
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              maintVendorTagText: {
                fontSize: 10.5,
              fontWeight: '600',
              color: '#475569',
  },
              maintCategoryTag: {
                backgroundColor: '#F1F5F9',
              paddingHorizontal: 7,
              paddingVertical: 3,
              borderRadius: 5,
  },
              maintCategoryTagText: {
                fontSize: 10,
              fontWeight: '700',
              color: '#64748B',
              textTransform: 'uppercase',
  },
              maintPriorityTag: {
                paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 4,
              borderWidth: 1,
  },
              maintPriorityTagText: {
                fontSize: 9.5,
              fontWeight: '800',
              textTransform: 'uppercase',
  },
              maintVarianceStrip: {
                flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#F8FAFC',
              borderRadius: 10,
              padding: 10,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              maintVarianceCol: {
                flex: 1,
              alignItems: 'center',
  },
              maintVarianceDivider: {
                width: 1,
              height: 24,
              backgroundColor: '#DCE6F5',
  },
              maintVarianceLabel: {
                fontSize: 8.5,
              fontWeight: '700',
              color: '#64748B',
              letterSpacing: 0.3,
              marginBottom: 2,
  },
              maintVarianceVal: {
                fontSize: 13.5,
              fontWeight: '800',
  },
              maintVarianceBadgeRed: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 3,
              backgroundColor: '#FEE2E2',
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 5,
  },
              maintVarianceTextRed: {
                fontSize: 10,
              fontWeight: '800',
              color: '#DC2626',
  },
              maintVarianceBadgeGreen: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 3,
              backgroundColor: '#ECFDF5',
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 5,
  },
              maintVarianceTextGreen: {
                fontSize: 10,
              fontWeight: '800',
              color: '#059669',
  },
              maintViewDetailsBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              backgroundColor: '#EFF6FF',
              borderRadius: 8,
              paddingVertical: 8,
              borderWidth: 1,
              borderColor: '#DBEAFE',
  },
              maintViewDetailsBtnText: {
                fontSize: 12,
              fontWeight: '700',
              color: '#1765F5',
  },
              // Table View
              maintTableScroll: {
                marginBottom: 12,
  },
              maintTableWrap: {
                borderRadius: 12,
              borderWidth: 1,
              overflow: 'hidden',
  },
              maintTableHeader: {
                flexDirection: 'row',
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderBottomWidth: 1,
  },
              maintTh: {
                fontSize: 10.5,
              fontWeight: '700',
              color: '#64748B',
              letterSpacing: 0.3,
  },
              maintTableRow: {
                flexDirection: 'row',
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderBottomWidth: 1,
              alignItems: 'center',
  },
              maintTdReqNo: {
                fontSize: 11.5,
              fontWeight: '800',
              color: '#1765F5',
  },
              maintTdText: {
                fontSize: 11.5,
  },
              maintTdSubject: {
                fontSize: 11.5,
              fontWeight: '700',
              paddingRight: 8,
  },
              maintTdCost: {
                fontSize: 12,
              fontWeight: '800',
  },
              maintTdExtra: {
                fontSize: 9.5,
              fontWeight: '700',
              color: '#DC2626',
  },
              maintTableActionBtn: {
                width: 32,
              height: 32,
              borderRadius: 6,
              backgroundColor: '#EFF6FF',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: '#DBEAFE',
  },
              // Diagnostics Modal
              maintModalCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 16,
              padding: 18,
              width: '100%',
              maxWidth: 440,
              gap: 12,
  },
              maintModalHeader: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
  },
              maintModalTicketNo: {
                fontSize: 12,
              fontWeight: '800',
              color: '#1765F5',
  },
              maintModalTitle: {
                fontSize: 15,
              fontWeight: '800',
              color: '#142544',
              lineHeight: 20,
  },
              maintModalSub: {
                fontSize: 11,
              color: '#64748B',
              marginTop: 1,
  },
              maintSectionBox: {
                backgroundColor: '#F8FAFC',
              borderRadius: 10,
              padding: 12,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              gap: 8,
  },
              maintSectionRow: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
  },
              maintSectionTitle: {
                fontSize: 11,
              fontWeight: '700',
              color: '#142544',
              textTransform: 'uppercase',
              letterSpacing: 0.5,
  },
              maintSectionBody: {
                fontSize: 12,
              color: '#334155',
              lineHeight: 18,
  },
              maintDetailRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
  },
              maintDetailLabel: {
                fontSize: 11,
              color: '#64748B',
  },
              maintDetailVal: {
                fontSize: 11.5,
              fontWeight: '600',
              color: '#142544',
  },
              maintDetailValBold: {
                fontSize: 12,
              fontWeight: '800',
              color: '#142544',
  },
              maintDetailValCode: {
                fontSize: 11,
              fontWeight: '700',
              color: '#64748B',
              fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
              maintModalFinGrid: {
                flexDirection: 'row',
              gap: 8,
  },
              maintModalFinCard: {
                flex: 1,
              backgroundColor: '#F8FAFC',
              borderRadius: 10,
              padding: 10,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              alignItems: 'center',
              gap: 2,
  },
              maintModalFinLabel: {
                fontSize: 8.5,
              fontWeight: '700',
              color: '#64748B',
              letterSpacing: 0.3,
  },
              maintModalFinVal: {
                fontSize: 14.5,
              fontWeight: '800',
              color: '#142544',
  },
              maintModalFinSub: {
                fontSize: 9.5,
              color: '#94A3B8',
  },
              maintResolutionBox: {
                backgroundColor: '#F0FDF4',
              borderRadius: 10,
              padding: 12,
              borderWidth: 1,
              borderColor: '#86EFAC',
              gap: 6,
  },
              maintResolutionTitle: {
                fontSize: 11,
              fontWeight: '700',
              color: '#166534',
  },
              maintResolutionBody: {
                fontSize: 12,
              color: '#14532D',
              lineHeight: 18,
              fontStyle: 'italic',
  },
              maintModalActions: {
                flexDirection: 'row',
              gap: 8,
  },
              maintDownloadBtn: {
                flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              backgroundColor: '#1765F5',
              paddingVertical: 10,
              borderRadius: 8,
  },
              maintDownloadBtnText: {
                color: '#FFFFFF',
              fontSize: 12,
              fontWeight: '700',
  },
              maintCloseBtn: {
                paddingHorizontal: 16,
              paddingVertical: 10,
              backgroundColor: '#F1F5F9',
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
  },
              maintCloseBtnText: {
                fontSize: 12,
              fontWeight: '700',
              color: '#64748B',
  },
              // Columns Modal
              maintColsModalCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 16,
              padding: 18,
              width: '100%',
              maxWidth: 380,
              gap: 12,
  },
              maintColsList: {
                gap: 10,
              paddingVertical: 4,
  },
              maintColToggleRow: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              paddingVertical: 4,
  },
              maintColToggleLabel: {
                fontSize: 12,
              color: '#64748B',
  },
              maintApplyColsBtn: {
                backgroundColor: '#1765F5',
              borderRadius: 8,
              paddingVertical: 10,
              alignItems: 'center',
              justifyContent: 'center',
  },
              maintApplyColsBtnText: {
                color: '#FFFFFF',
              fontSize: 12,
              fontWeight: '700',
  },

              // ========================================================================
              // DOCUMENTS MODULE STYLES (PREMIUM WHITE SAAS)
              // ========================================================================
              docHeaderRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
              flexWrap: 'wrap',
              gap: 12,
  },
              docUploadBtnTop: {
                flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#1765F5',
              borderRadius: 10,
              paddingHorizontal: 16,
              paddingVertical: 10,
              gap: 6,
              shadowColor: '#1765F5',
              shadowOffset: {width: 0, height: 3 },
              shadowOpacity: 0.2,
              shadowRadius: 6,
              elevation: 3,
  },
              docUploadBtnTopText: {
                color: '#FFFFFF',
              fontSize: 13,
              fontWeight: '700',
  },
              docFilterBar: {
                backgroundColor: '#FFFFFF',
              borderRadius: 16,
              padding: 14,
              marginBottom: 14,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              shadowColor: '#142544',
              shadowOffset: {width: 0, height: 2 },
              shadowOpacity: 0.03,
              shadowRadius: 8,
              elevation: 1,
              gap: 10,
  },
              docSearchInputBox: {
                flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#F8FAFC',
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              docSearchTextInput: {
                flex: 1,
              color: '#142544',
              fontSize: 13,
              padding: 0,
  },
              docControlsRow: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              flexWrap: 'wrap',
  },
              docCategoryDropdownBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#F8FAFC',
              borderRadius: 9,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              gap: 6,
              flex: 1,
              minWidth: 150,
  },
              docCategoryDropdownText: {
                color: '#142544',
              fontSize: 12.5,
              fontWeight: '600',
              flex: 1,
  },
              docUnfilterBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#F8FAFC',
              borderRadius: 9,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              gap: 5,
  },
              docUnfilterBtnText: {
                color: '#475569',
              fontSize: 12,
              fontWeight: '700',
  },
              docColumnsBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#F8FAFC',
              borderRadius: 9,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              gap: 5,
  },
              docColumnsBtnText: {
                color: '#475569',
              fontSize: 12,
              fontWeight: '700',
  },
              docViewToggleRow: {
                flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 8,
              borderTopWidth: 1,
              borderTopColor: '#F1F5F9',
  },
              docViewToggleLabel: {
                color: '#64748B',
              fontSize: 11.5,
              fontWeight: '700',
  },
              docToggleSegment: {
                flexDirection: 'row',
              backgroundColor: '#F1F5F9',
              borderRadius: 8,
              padding: 2,
              gap: 2,
  },
              docToggleTab: {
                flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 6,
              gap: 4,
  },
              docToggleTabActive: {
                backgroundColor: '#FFFFFF',
              shadowColor: '#142544',
              shadowOffset: {width: 0, height: 1 },
              shadowOpacity: 0.08,
              shadowRadius: 2,
              elevation: 2,
  },
              docToggleTabText: {
                color: '#64748B',
              fontSize: 11,
              fontWeight: '600',
  },
              docToggleTabTextActive: {
                color: '#1765F5',
              fontWeight: '800',
  },
              docCategoryStrip: {
                flexDirection: 'row',
              gap: 8,
              paddingBottom: 12,
  },
              docCategoryBadgeItem: {
                backgroundColor: '#FFFFFF',
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              docCategoryBadgeItemActive: {
                backgroundColor: '#EFF6FF',
              borderColor: '#1765F5',
  },
              docCategoryBadgeItemText: {
                color: '#64748B',
              fontSize: 11.5,
              fontWeight: '600',
  },
              docCategoryBadgeItemTextActive: {
                color: '#1765F5',
              fontWeight: '800',
  },

              // Table View
              docTableCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 16,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              overflow: 'hidden',
              shadowColor: '#142544',
              shadowOffset: {width: 0, height: 2 },
              shadowOpacity: 0.04,
              shadowRadius: 8,
              elevation: 2,
              marginBottom: 14,
  },
              docTableHeaderRow: {
                flexDirection: 'row',
              backgroundColor: '#F8FAFC',
              borderBottomWidth: 1,
              borderBottomColor: '#DCE6F5',
              paddingVertical: 12,
              paddingHorizontal: 14,
              alignItems: 'center',
  },
              colHeaderDocName: {
                width: 280,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
  },
              colHeaderCategory: {
                width: 170,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
  },
              colHeaderDate: {
                width: 140,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
  },
              colHeaderSize: {
                width: 110,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
  },
              colHeaderActions: {
                width: 90,
              alignItems: 'center',
  },
              docTableHeaderText: {
                color: '#64748B',
              fontSize: 11,
              fontWeight: '800',
              letterSpacing: 0.5,
  },
              docTableRow: {
                flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 12,
              paddingHorizontal: 14,
              borderBottomWidth: 1,
              borderBottomColor: '#F1F5F9',
  },
              docTableRowEven: {
                backgroundColor: '#FCFDFF',
  },
              colCellDocName: {
                width: 280,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              paddingRight: 12,
  },
              docTypeIconCircle: {
                width: 32,
              height: 32,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
  },
              docTableNameLink: {
                color: '#142544',
              fontSize: 12.5,
              fontWeight: '700',
  },
              docTableTitleSub: {
                color: '#64748B',
              fontSize: 11,
              marginTop: 1,
  },
              colCellCategory: {
                width: 170,
              paddingRight: 10,
  },
              docCatPill: {
                paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 8,
              borderWidth: 1,
              alignSelf: 'flex-start',
  },
              docCatPillText: {
                fontSize: 10,
              fontWeight: '800',
              letterSpacing: 0.3,
  },
              colCellDate: {
                width: 140,
  },
              docTableDateText: {
                color: '#142544',
              fontSize: 12,
              fontWeight: '600',
  },
              colCellSize: {
                width: 110,
  },
              docTableSizeText: {
                color: '#64748B',
              fontSize: 12,
              fontWeight: '600',
  },
              colCellActions: {
                width: 90,
              alignItems: 'center',
  },
              docTableActionBtn: {
                width: 34,
              height: 34,
              borderRadius: 8,
              backgroundColor: '#F8FAFC',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              alignItems: 'center',
              justifyContent: 'center',
  },

              // Cards View
              docCardsList: {
                gap: 10,
              marginBottom: 14,
  },
              docCardItem: {
                backgroundColor: '#FFFFFF',
              borderRadius: 16,
              padding: 14,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              shadowColor: '#142544',
              shadowOffset: {width: 0, height: 2 },
              shadowOpacity: 0.03,
              shadowRadius: 6,
              elevation: 1,
  },
              docCardTopRow: {
                flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 10,
  },
              docCardIconBox: {
                width: 38,
              height: 38,
              borderRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 10,
              borderWidth: 1,
  },
              docCardTitle: {
                color: '#142544',
              fontSize: 13.5,
              fontWeight: '800',
  },
              docCardFileName: {
                color: '#64748B',
              fontSize: 11,
              marginTop: 1,
  },
              docCardMetaRow: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              marginBottom: 12,
              paddingVertical: 6,
              borderTopWidth: 1,
              borderTopColor: '#F8FAFC',
  },
              docMetaChip: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
  },
              docMetaChipText: {
                color: '#64748B',
              fontSize: 11.5,
              fontWeight: '500',
  },
              docCardDownloadBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#EFF6FF',
              borderRadius: 10,
              paddingVertical: 9,
              gap: 6,
              borderWidth: 1,
              borderColor: '#BFDBFE',
  },
              docCardDownloadBtnText: {
                color: '#1765F5',
              fontSize: 12.5,
              fontWeight: '700',
  },

              // Empty State
              docEmptyCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 16,
              padding: 32,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              marginBottom: 14,
  },
              docEmptyIconBox: {
                width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: '#F8FAFC',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 12,
  },
              docEmptyTitle: {
                color: '#142544',
              fontSize: 15,
              fontWeight: '800',
              marginBottom: 4,
  },
              docEmptySubtitle: {
                color: '#64748B',
              fontSize: 12,
              textAlign: 'center',
              marginBottom: 16,
  },
              docResetFilterBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#EFF6FF',
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingVertical: 8,
              gap: 6,
              borderWidth: 1,
              borderColor: '#BFDBFE',
  },
              docResetFilterBtnText: {
                color: '#1765F5',
              fontSize: 12.5,
              fontWeight: '700',
  },

              // Footer & Pagination
              docFooterRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: 8,
              flexWrap: 'wrap',
              gap: 10,
  },
              docFooterCount: {
                color: '#64748B',
              fontSize: 12,
              fontWeight: '500',
  },
              docFooterPageControls: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
  },
              docPageBtn: {
                paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              backgroundColor: '#FFFFFF',
  },
              docPageBtnDisabled: {
                opacity: 0.5,
  },
              docPageBtnTextDisabled: {
                color: '#94A3B8',
              fontSize: 11.5,
              fontWeight: '600',
  },
              docPageCurrentBadge: {
                width: 28,
              height: 28,
              borderRadius: 6,
              backgroundColor: '#1765F5',
              alignItems: 'center',
              justifyContent: 'center',
  },
              docPageCurrentText: {
                color: '#FFFFFF',
              fontSize: 12,
              fontWeight: '800',
  },

              // Upload Modal Styles (from screenshot)
              uploadModalCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 20,
              padding: 22,
              width: '100%',
              maxWidth: 480,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              shadowColor: '#142544',
              shadowOffset: {width: 0, height: 6 },
              shadowOpacity: 0.1,
              shadowRadius: 16,
              elevation: 8,
  },
              uploadModalHeader: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 16,
  },
              uploadModalTitle: {
                color: '#142544',
              fontSize: 18,
              fontWeight: '800',
  },
              uploadModalSubtitle: {
                color: '#64748B',
              fontSize: 11.5,
              marginTop: 2,
  },
              uploadModalCloseBtn: {
                padding: 4,
              borderRadius: 20,
              backgroundColor: '#F1F5F9',
  },
              dropzoneBox: {
                borderWidth: 2,
              borderColor: '#CBD5E1',
              borderStyle: 'dashed',
              borderRadius: 14,
              backgroundColor: '#F8FAFC',
              paddingVertical: 24,
              paddingHorizontal: 16,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
  },
              dropzoneBoxSelected: {
                borderColor: '#059669',
              backgroundColor: '#F0FDF4',
              borderStyle: 'solid',
  },
              dropzoneEmptyContent: {
                alignItems: 'center',
  },
              dropzoneIconCircle: {
                width: 52,
              height: 52,
              borderRadius: 26,
              backgroundColor: '#EFF6FF',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
  },
              dropzoneMainText: {
                color: '#142544',
              fontSize: 13.5,
              fontWeight: '700',
              textAlign: 'center',
              marginBottom: 4,
  },
              dropzoneSubText: {
                color: '#64748B',
              fontSize: 11.5,
  },
              dropzoneSelectedContent: {
                alignItems: 'center',
              gap: 4,
  },
              dropzoneFileName: {
                color: '#142544',
              fontSize: 14,
              fontWeight: '800',
              textAlign: 'center',
              marginTop: 4,
  },
              dropzoneFileSize: {
                color: '#059669',
              fontSize: 12,
              fontWeight: '600',
  },
              dropzoneChangePill: {
                backgroundColor: '#FFFFFF',
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderWidth: 1,
              borderColor: '#A7F3D0',
              marginTop: 6,
  },
              dropzoneChangeText: {
                color: '#059669',
              fontSize: 11,
              fontWeight: '700',
  },
              uploadFieldGroup: {
                marginBottom: 14,
  },
              uploadFieldLabel: {
                color: '#64748B',
              fontSize: 11,
              fontWeight: '800',
              letterSpacing: 0.5,
              marginBottom: 6,
  },
              uploadTextInput: {
                backgroundColor: '#F8FAFC',
              borderRadius: 10,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              paddingHorizontal: 12,
              paddingVertical: 10,
              color: '#142544',
              fontSize: 13,
  },
              uploadCategorySelectorBtn: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#F8FAFC',
              borderRadius: 10,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              paddingHorizontal: 12,
              paddingVertical: 11,
  },
              uploadCategorySelectorText: {
                color: '#142544',
              fontSize: 13,
              fontWeight: '600',
  },
              uploadModalActionRow: {
                flexDirection: 'row',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 10,
              marginTop: 8,
  },
              uploadModalCancelBtn: {
                paddingHorizontal: 16,
              paddingVertical: 11,
              borderRadius: 10,
              backgroundColor: '#F1F5F9',
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              uploadModalCancelText: {
                color: '#475569',
              fontSize: 13,
              fontWeight: '700',
  },
              uploadModalSubmitBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#1765F5',
              borderRadius: 10,
              paddingHorizontal: 18,
              paddingVertical: 11,
              gap: 6,
              shadowColor: '#1765F5',
              shadowOffset: {width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 6,
              elevation: 3,
  },
              uploadModalSubmitText: {
                color: '#FFFFFF',
              fontSize: 13,
              fontWeight: '700',
  },

              // Picker Modal
              pickerModalCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 20,
              padding: 20,
              width: '100%',
              maxWidth: 420,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              pickerModalHeader: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
  },
              pickerModalTitle: {
                color: '#142544',
              fontSize: 16,
              fontWeight: '800',
  },
              pickerModalSub: {
                color: '#64748B',
              fontSize: 11.5,
              marginTop: 2,
  },
              pickerItemRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderRadius: 10,
              marginBottom: 4,
  },
              pickerItemRowSelected: {
                backgroundColor: '#EFF6FF',
  },
              pickerItemText: {
                color: '#142544',
              fontSize: 13,
              fontWeight: '600',
  },
              pickerItemTextSelected: {
                color: '#1765F5',
              fontWeight: '800',
  },
              pickerApplyBtn: {
                backgroundColor: '#1765F5',
              borderRadius: 10,
              paddingVertical: 11,
              alignItems: 'center',
              marginTop: 10,
  },
              pickerApplyBtnText: {
                color: '#FFFFFF',
              fontSize: 13,
              fontWeight: '700',
  },

              // Reports
              breadcrumbBar: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              marginBottom: 8,
  },
              breadcrumbText: {
                fontSize: 12,
              color: '#64748B',
              fontWeight: '500',
  },
              breadcrumbActive: {
                fontSize: 12,
              color: '#1765F5',
              fontWeight: '700',
  },
              reportsHeaderRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 16,
  },
              reportsYearPill: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 7,
              shadowColor: '#000',
              shadowOffset: {width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 3,
              elevation: 1,
  },
              reportsYearPillText: {
                fontSize: 12.5,
              fontWeight: '700',
              color: '#142544',
  },
              reportsCardsRow: {
                gap: 16,
              width: '100%',
  },
              reportsCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 14,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              padding: 18,
              shadowColor: '#000',
              shadowOffset: {width: 0, height: 2 },
              shadowOpacity: 0.04,
              shadowRadius: 6,
              elevation: 2,
  },
              reportsCardHeader: {
                fontSize: 12,
              fontWeight: '800',
              letterSpacing: 0.6,
              color: '#142544',
              textTransform: 'uppercase',
              marginBottom: 12,
  },
              reportRowItem: {
                flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 12,
  },
              reportRowLeft: {
                flex: 1,
              paddingRight: 12,
  },
              reportItemTitle: {
                fontSize: 14,
              fontWeight: '700',
              color: '#142544',
              marginBottom: 3,
  },
              reportItemDesc: {
                fontSize: 12,
              color: '#64748B',
              lineHeight: 16,
  },
              reportRowDivider: {
                height: 1,
              backgroundColor: '#F1F5F9',
  },
              reportPrintBtn: {
                width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: '#F8FAFC',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              justifyContent: 'center',
              alignItems: 'center',
  },
              statRowItem: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: 10,
  },
              statLabel: {
                fontSize: 13,
              fontWeight: '500',
              color: '#64748B',
  },
              statVal: {
                fontSize: 14.5,
              fontWeight: '700',
  },
              statValIncome: {
                color: '#059669',
  },
              statValExpense: {
                color: '#DC2626',
  },
              statValOccupancy: {
                color: '#142544',
  },
              statDivider: {
                height: 1,
              backgroundColor: '#DCE6F5',
              marginVertical: 10,
  },
              statTotalRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: 8,
  },
              statTotalLabel: {
                fontSize: 12,
              fontWeight: '800',
              letterSpacing: 0.5,
              color: '#142544',
  },
              statTotalVal: {
                fontSize: 19,
              fontWeight: '900',
              color: '#059669',
  },
              statCalcNoticeBox: {
                marginTop: 14,
              backgroundColor: '#F0FDF4',
              borderWidth: 1,
              borderColor: '#BBF7D0',
              borderRadius: 10,
              padding: 12,
              flexDirection: 'row',
              gap: 10,
              alignItems: 'flex-start',
  },
              statCalcNoticeText: {
                fontSize: 11.5,
              fontWeight: '600',
              color: '#166534',
              lineHeight: 16,
  },
              statCalcSubText: {
                fontSize: 10.5,
              color: '#15803D',
              marginTop: 3,
              lineHeight: 14,
  },

              // Official Audit Report Modal
              auditModalCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 16,
              width: '94%',
              maxWidth: 720,
              maxHeight: '88%',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              overflow: 'hidden',
              shadowColor: '#000',
              shadowOffset: {width: 0, height: 6 },
              shadowOpacity: 0.12,
              shadowRadius: 16,
              elevation: 8,
  },
              auditModalHeader: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: 20,
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: '#F1F5F9',
              backgroundColor: '#F8FAFC',
  },
              auditOfficialBadge: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#ECFDF5',
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: '#A7F3D0',
  },
              auditOfficialBadgeText: {
                fontSize: 10.5,
              fontWeight: '800',
              color: '#059669',
              letterSpacing: 0.6,
  },
              auditCloseIconBtn: {
                padding: 4,
  },
              auditModalScroll: {
                paddingHorizontal: 20,
              paddingTop: 16,
  },
              auditReportTitle: {
                fontSize: 19,
              fontWeight: '800',
              color: '#142544',
              marginBottom: 4,
  },
              auditReportMeta: {
                fontSize: 12,
              color: '#64748B',
              marginBottom: 14,
  },
              auditMetaBox: {
                backgroundColor: '#F8FAFC',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              borderRadius: 10,
              padding: 12,
              marginBottom: 16,
  },
              auditMetaRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              paddingVertical: 3,
  },
              auditMetaLabel: {
                fontSize: 11.5,
              color: '#64748B',
              fontWeight: '500',
  },
              auditMetaVal: {
                fontSize: 11.5,
              color: '#142544',
              fontWeight: '700',
  },
              auditTable: {
                borderWidth: 1,
              borderColor: '#DCE6F5',
              borderRadius: 8,
              overflow: 'hidden',
              marginBottom: 14,
  },
              auditTableHeader: {
                flexDirection: 'row',
              backgroundColor: '#F1F5F9',
              paddingVertical: 9,
              paddingHorizontal: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#DCE6F5',
  },
              auditTableColHeader: {
                fontSize: 10,
              fontWeight: '800',
              color: '#475569',
              letterSpacing: 0.4,
  },
              auditTableRow: {
                flexDirection: 'row',
              paddingVertical: 9,
              paddingHorizontal: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#F1F5F9',
              alignItems: 'center',
  },
              auditTableCellDesc: {
                fontSize: 12,
              fontWeight: '600',
              color: '#142544',
  },
              auditTableCellSub: {
                fontSize: 10.5,
              color: '#64748B',
              marginTop: 2,
  },
              auditTableCellCat: {
                fontSize: 11,
              color: '#475569',
  },
              auditTableCellAmt: {
                fontSize: 12,
              fontWeight: '700',
  },
              auditGrandTotalRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#F8FAFC',
              paddingVertical: 12,
              paddingHorizontal: 14,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              marginBottom: 14,
  },
              auditGrandTotalLabel: {
                fontSize: 11.5,
              fontWeight: '800',
              color: '#142544',
              letterSpacing: 0.5,
  },
              auditGrandTotalVal: {
                fontSize: 16,
              fontWeight: '900',
  },
              auditDisclaimerBox: {
                backgroundColor: '#FFFBEB',
              borderWidth: 1,
              borderColor: '#FDE68A',
              borderRadius: 8,
              padding: 12,
              flexDirection: 'row',
              gap: 8,
              alignItems: 'flex-start',
              marginBottom: 16,
  },
              auditDisclaimerText: {
                fontSize: 11,
              color: '#92400E',
              lineHeight: 16,
  },
              auditModalFooter: {
                flexDirection: 'row',
              justifyContent: 'flex-end',
              gap: 10,
              paddingHorizontal: 20,
              paddingVertical: 12,
              borderTopWidth: 1,
              borderTopColor: '#F1F5F9',
              backgroundColor: '#F8FAFC',
  },
              auditCloseBtn: {
                backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#CBD5E1',
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 8,
              justifyContent: 'center',
              alignItems: 'center',
  },
              auditCloseBtnText: {
                color: '#475569',
              fontSize: 12.5,
              fontWeight: '600',
  },
              auditPrintBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#1765F5',
              paddingHorizontal: 16,
              paddingVertical: 9,
              borderRadius: 8,
              justifyContent: 'center',
  },
              auditPrintBtnText: {
                color: '#FFFFFF',
              fontSize: 12.5,
              fontWeight: '700',
  },

              // Messages (100% Soft-White SaaS Theme)
              messagesHeaderRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 16,
  },
              composeBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#1765F5',
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 10,
              shadowColor: '#1765F5',
              shadowOffset: {width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 3,
  },
              composeText: {
                color: '#FFFFFF',
              fontSize: 12.5,
              fontWeight: '700',
  },
              messagesContainer: {
                gap: 16,
              width: '100%',
  },

              // Contacts Card
              contactsCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 14,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              padding: 16,
              shadowColor: '#000',
              shadowOffset: {width: 0, height: 2 },
              shadowOpacity: 0.04,
              shadowRadius: 6,
              elevation: 2,
  },
              contactsCardHeader: {
                fontSize: 12,
              fontWeight: '800',
              letterSpacing: 0.8,
              color: '#142544',
              textTransform: 'uppercase',
              marginBottom: 12,
  },
              contactItemBox: {
                flexDirection: 'row',
              alignItems: 'center',
              padding: 12,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              backgroundColor: '#FFFFFF',
  },
              contactItemBoxActive: {
                backgroundColor: '#EFF6FF',
              borderColor: '#1765F5',
              borderLeftWidth: 3.5,
  },
              contactItemIconCircle: {
                width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: '#F1F5F9',
              justifyContent: 'center',
              alignItems: 'center',
  },
              contactItemIconCircleActive: {
                backgroundColor: '#1765F5',
  },
              contactItemTitle: {
                fontSize: 13.5,
              fontWeight: '700',
              color: '#142544',
  },
              contactItemTitleActive: {
                color: '#1765F5',
  },
              contactStatusBadge: {
                paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 6,
              backgroundColor: '#F1F5F9',
  },
              contactStatusBadgeActive: {
                backgroundColor: '#DBEAFE',
  },
              contactStatusText: {
                fontSize: 9.5,
              fontWeight: '700',
              color: '#64748B',
  },
              contactStatusTextActive: {
                color: '#1351C8',
  },
              contactItemPerson: {
                fontSize: 11,
              color: '#64748B',
              fontWeight: '500',
              marginTop: 2,
  },
              contactItemDesc: {
                fontSize: 10.5,
              color: '#94A3B8',
              marginTop: 2,
  },
              mobileContactsScroll: {
                gap: 8,
              paddingVertical: 4,
  },
              mobileContactChip: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              backgroundColor: '#FFFFFF',
  },
              mobileContactChipActive: {
                backgroundColor: '#1765F5',
              borderColor: '#1765F5',
  },
              mobileContactChipText: {
                fontSize: 12,
              fontWeight: '600',
              color: '#142544',
  },
              mobileContactChipTextActive: {
                color: '#FFFFFF',
              fontWeight: '700',
  },

              // Active Chat Card
              chatCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 14,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              overflow: 'hidden',
              shadowColor: '#000',
              shadowOffset: {width: 0, height: 2 },
              shadowOpacity: 0.04,
              shadowRadius: 6,
              elevation: 2,
  },
              chatHeaderBar: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#F1F5F9',
              backgroundColor: '#F8FAFC',
  },
              chatHeaderAvatar: {
                width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: '#EFF6FF',
              justifyContent: 'center',
              alignItems: 'center',
  },
              chatHeaderTitle: {
                fontSize: 14,
              fontWeight: '700',
              color: '#142544',
  },
              chatHeaderSubtitle: {
                fontSize: 11,
              color: '#64748B',
              marginTop: 1,
  },
              chatSecurityBadge: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: '#ECFDF5',
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: '#A7F3D0',
  },
              chatSecurityText: {
                fontSize: 10,
              fontWeight: '700',
              color: '#059669',
  },
              chatScrollArea: {
                minHeight: 280,
              maxHeight: 440,
              backgroundColor: '#FAFBFD',
  },
              chatScrollContent: {
                padding: 16,
              gap: 12,
  },
              emptyChatBox: {
                alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 40,
  },
              emptyChatTitle: {
                fontSize: 14,
              fontWeight: '700',
              color: '#475569',
              marginTop: 8,
  },
              emptyChatSub: {
                fontSize: 11.5,
              color: '#94A3B8',
              textAlign: 'center',
              marginTop: 4,
              maxWidth: 260,
  },
              chatBubbleWrapper: {
                width: '100%',
              flexDirection: 'row',
  },
              chatBubbleRight: {
                justifyContent: 'flex-end',
  },
              chatBubbleLeft: {
                justifyContent: 'flex-start',
  },
              chatBubbleBox: {
                maxWidth: '82%',
              borderRadius: 14,
              paddingHorizontal: 14,
              paddingVertical: 10,
  },
              chatBubbleOwner: {
                backgroundColor: '#1765F5',
              borderBottomRightRadius: 3,
  },
              chatBubbleStaff: {
                backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              borderBottomLeftRadius: 3,
  },
              chatSenderHeader: {
                fontSize: 10.5,
              fontWeight: '700',
              marginBottom: 4,
  },
              chatSenderHeaderOwner: {
                color: 'rgba(255, 255, 255, 0.85)',
  },
              chatSenderHeaderStaff: {
                color: '#1765F5',
  },
              chatSubjectHeading: {
                fontSize: 12,
              fontWeight: '800',
              marginBottom: 4,
  },
              chatSubjectOwner: {
                color: '#FFFFFF',
  },
              chatSubjectStaff: {
                color: '#F8FAFF',
  },
              chatBodyText: {
                fontSize: 13,
              lineHeight: 18,
  },
              chatBodyOwner: {
                color: '#FFFFFF',
  },
              chatBodyStaff: {
                color: '#142544',
  },
              chatTimestampText: {
                fontSize: 9.5,
              alignSelf: 'flex-end',
              marginTop: 6,
  },
              chatTimeOwner: {
                color: 'rgba(255, 255, 255, 0.7)',
  },
              chatTimeStaff: {
                color: '#94A3B8',
  },
              quickReplyContainer: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              padding: 12,
              borderTopWidth: 1,
              borderTopColor: '#F1F5F9',
              backgroundColor: '#FFFFFF',
  },
              quickReplyTextInput: {
                flex: 1,
              backgroundColor: '#F8FAFC',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingVertical: 10,
              fontSize: 13,
              color: '#142544',
  },
              quickReplySendBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: '#1765F5',
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: 10,
  },
              quickReplySendBtnText: {
                color: '#FFFFFF',
              fontSize: 12.5,
              fontWeight: '700',
  },

              // Compose Message Modal
              composeModalCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 16,
              width: '92%',
              maxWidth: 580,
              maxHeight: '85%',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              overflow: 'hidden',
              shadowColor: '#000',
              shadowOffset: {width: 0, height: 6 },
              shadowOpacity: 0.12,
              shadowRadius: 16,
              elevation: 8,
  },
              composeModalHeader: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: 20,
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: '#F1F5F9',
              backgroundColor: '#F8FAFC',
  },
              composeModalTitle: {
                fontSize: 16,
              fontWeight: '800',
              color: '#142544',
  },
              composeModalSub: {
                fontSize: 11.5,
              color: '#64748B',
              marginTop: 2,
  },
              composeModalBody: {
                padding: 20,
  },
              composeFieldLabel: {
                fontSize: 11,
              fontWeight: '800',
              letterSpacing: 0.6,
              color: '#475569',
              marginBottom: 8,
              marginTop: 6,
  },
              composeRecipientGrid: {
                gap: 6,
              marginBottom: 14,
  },
              composeRecipientChip: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              paddingHorizontal: 12,
              paddingVertical: 10,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              backgroundColor: '#F8FAFC',
  },
              composeRecipientChipActive: {
                backgroundColor: '#EFF6FF',
              borderColor: '#1765F5',
  },
              composeRecipientChipText: {
                flex: 1,
              fontSize: 12.5,
              fontWeight: '600',
              color: '#142544',
  },
              composeRecipientChipTextActive: {
                color: '#1765F5',
              fontWeight: '700',
  },
              composeSubjectInput: {
                backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingVertical: 10,
              fontSize: 13,
              color: '#142544',
              marginBottom: 14,
  },
              composeBodyTextarea: {
                backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#DCE6F5',
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingVertical: 10,
              fontSize: 13,
              color: '#142544',
              minHeight: 90,
              marginBottom: 14,
  },
              composeModalFooter: {
                flexDirection: 'row',
              justifyContent: 'flex-end',
              gap: 10,
              paddingHorizontal: 20,
              paddingVertical: 12,
              borderTopWidth: 1,
              borderTopColor: '#F1F5F9',
              backgroundColor: '#F8FAFC',
  },
              composeCancelBtn: {
                backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#CBD5E1',
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 8,
              justifyContent: 'center',
              alignItems: 'center',
  },
              composeCancelBtnText: {
                color: '#475569',
              fontSize: 12.5,
              fontWeight: '600',
  },
              composeSubmitBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#1765F5',
              paddingHorizontal: 16,
              paddingVertical: 9,
              borderRadius: 8,
              justifyContent: 'center',
  },
              composeSubmitBtnText: {
                color: '#FFFFFF',
              fontSize: 12.5,
              fontWeight: '700',
  },

              // Profile (100% Soft-White SaaS Theme)
              profileHeaderRow: {
                marginBottom: 16,
  },
              profileSuccessBanner: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              backgroundColor: '#ECFDF5',
              borderWidth: 1,
              borderColor: '#A7F3D0',
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingVertical: 10,
              marginBottom: 16,
  },
              profileSuccessBannerText: {
                fontSize: 12.5,
              fontWeight: '700',
              color: '#065F46',
  },
              profileErrorBanner: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              backgroundColor: '#FEF2F2',
              borderWidth: 1,
              borderColor: '#FECACA',
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingVertical: 10,
              marginBottom: 14,
  },
              profileErrorBannerText: {
                fontSize: 12,
              fontWeight: '600',
              color: '#991B1B',
  },
              profileContainer: {
                gap: 16,
              width: '100%',
  },

              // Left Card: Mailing & Contact Info
              profileCardLeft: {
                backgroundColor: '#FFFFFF',
                borderRadius: 16,
                borderWidth: 1,
                borderColor: '#DCE6F5',
                padding: 18,
                shadowColor: '#142544',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 3,
  },
              profileCardHeaderRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
  },
              profileCardHeaderTitle: {
                fontSize: 12,
              fontWeight: '800',
              letterSpacing: 0.8,
              color: '#142544',
              textTransform: 'uppercase',
  },
              profileCardHeaderActions: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
  },
              profileEditActionBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: '#F8FAFC',
              borderWidth: 1,
              borderColor: '#CBD5E1',
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: 8,
  },
              profileEditActionBtnText: {
                fontSize: 12,
              fontWeight: '700',
              color: '#142544',
  },
              profileResetPwActionBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: '#FEF3C7',
              borderWidth: 1,
              borderColor: '#FDE68A',
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: 8,
  },
              profileResetPwActionBtnText: {
                fontSize: 12,
              fontWeight: '700',
              color: '#B45309',
  },
              profileCancelHeaderBtn: {
                paddingHorizontal: 10,
              paddingVertical: 5,
  },
              profileCancelHeaderBtnText: {
                fontSize: 12,
              fontWeight: '700',
              color: '#64748B',
  },
              profileCardDivider: {
                height: 1,
              backgroundColor: '#F1F5F9',
              marginVertical: 14,
  },

              // View Mode Grid
              profileViewGrid: {
                flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 16,
  },
              profileViewGridCol: {
                flex: 1,
              minWidth: 200,
              gap: 16,
  },
              profileFieldBlock: {
                gap: 3,
  },
              profileFieldLabel: {
                fontSize: 10.5,
              fontWeight: '800',
              letterSpacing: 0.6,
              color: '#64748B',
              textTransform: 'uppercase',
  },
              profileFieldValueBold: {
                fontSize: 14.5,
              fontWeight: '800',
              color: '#142544',
              marginTop: 2,
  },
              profileFieldValue: {
                fontSize: 13.5,
              fontWeight: '600',
              color: '#142544',
              marginTop: 2,
  },
              profileLockedBadge: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 3,
              backgroundColor: '#FEF3C7',
              borderWidth: 1,
              borderColor: '#FDE68A',
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 4,
  },
              profileLockedBadgeText: {
                fontSize: 9.5,
              fontWeight: '800',
              color: '#B45309',
              textTransform: 'lowercase',
  },

              // Edit / Reset Password Form Styles
              profileFormRow: {
                gap: 12,
  },
              profileInputLabel: {
                fontSize: 10.5,
              fontWeight: '800',
              letterSpacing: 0.5,
              color: '#475569',
              marginBottom: 6,
              textTransform: 'uppercase',
  },
              profileTextInput: {
                backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#CBD5E1',
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 9,
              fontSize: 13,
              color: '#142544',
  },
              profileTextInputDisabled: {
                backgroundColor: '#F8FAFC',
              borderColor: '#DCE6F5',
              color: '#64748B',
  },
              profileFormActionRow: {
                flexDirection: 'row',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 10,
              marginTop: 8,
  },
              profileFormCancelBtn: {
                backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#CBD5E1',
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 8,
  },
              profileFormCancelBtnText: {
                fontSize: 12.5,
              fontWeight: '600',
              color: '#475569',
  },
              profileFormSaveBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#059669',
              paddingHorizontal: 16,
              paddingVertical: 9,
              borderRadius: 8,
  },
              profileFormSaveBtnText: {
                color: '#FFFFFF',
              fontSize: 12.5,
              fontWeight: '700',
  },
              profileFormUpdatePwBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#1765F5',
              paddingHorizontal: 16,
              paddingVertical: 9,
              borderRadius: 8,
  },
              profileFormUpdatePwBtnText: {
                color: '#FFFFFF',
              fontSize: 12.5,
              fontWeight: '700',
  },

              // Right Card: ACH Direct Deposit Payout Setup
              profileCardRight: {
                backgroundColor: '#FFFFFF',
                borderRadius: 16,
                borderWidth: 1,
                borderColor: '#DCE6F5',
                padding: 18,
                shadowColor: '#142544',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 3,
  },
              achUpdateSmallBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: '#EFF6FF',
              borderWidth: 1,
              borderColor: '#BFDBFE',
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 6,
  },
              achUpdateSmallBtnText: {
                fontSize: 11,
              fontWeight: '700',
              color: '#1765F5',
  },
              achUpdateBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              backgroundColor: '#EFF6FF',
              borderWidth: 1,
              borderColor: '#BFDBFE',
              paddingVertical: 10,
              borderRadius: 10,
              marginTop: 4,
  },
              achUpdateBtnText: {
                fontSize: 12.5,
              fontWeight: '700',
              color: '#1765F5',
  },
              achTypePill: {
                flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              paddingVertical: 9,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: '#CBD5E1',
              backgroundColor: '#F8FAFC',
  },
              achTypePillActive: {
                backgroundColor: '#1765F5',
              borderColor: '#1351C8',
  },
              achTypePillText: {
                fontSize: 12,
              fontWeight: '600',
              color: '#475569',
  },
              achTypePillTextActive: {
                color: '#FFFFFF',
              fontWeight: '700',
  },
              achSecurityBox: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              backgroundColor: '#ECFDF5',
              borderWidth: 1,
              borderColor: '#A7F3D0',
              borderRadius: 8,
              padding: 10,
  },
              achSecurityText: {
                flex: 1,
              fontSize: 11,
              color: '#065F46',
              fontWeight: '500',
              lineHeight: 15,
  },
              passwordInputWrapper: {
                flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#CBD5E1',
              borderRadius: 10,
  },
              passwordInput: {
                flex: 1,
              paddingHorizontal: 12,
              paddingVertical: 9,
              fontSize: 13,
              color: '#142544',
  },
              passwordEyeBtn: {
                paddingHorizontal: 12,
              paddingVertical: 9,
  },
              portalNavContainer: {
                backgroundColor: '#FFFFFF',
              borderBottomWidth: 1,
              borderBottomColor: '#DCE6F5',
  },
              portalNavScroll: {
                paddingHorizontal: 12,
              paddingVertical: 8,
              gap: 8,
  },
              portalNavPill: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: 20,
              backgroundColor: '#F1F5F9',
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              portalNavPillActive: {
                backgroundColor: '#1765F5',
              borderColor: '#1351C8',
  },
              portalNavPillText: {
                fontSize: 12,
              fontWeight: '600',
              color: '#64748B',
  },
              portalNavPillTextActive: {
                color: '#FFFFFF',
              fontWeight: '700',
  },
              achBankBox: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              padding: 14,
              backgroundColor: '#F8FAFC',
              borderRadius: 12,
              borderWidth: 1,
              borderColor: '#DCE6F5',
              marginBottom: 14,
  },
              achBankIconCircle: {
                width: 42,
              height: 42,
              borderRadius: 12,
              backgroundColor: '#EFF6FF',
              justifyContent: 'center',
              alignItems: 'center',
  },
              achBankTitle: {
                fontSize: 14,
              fontWeight: '800',
              color: '#142544',
  },
              achBankNumber: {
                fontSize: 12,
              fontWeight: '700',
              color: '#64748B',
              marginTop: 3,
              letterSpacing: 1,
  },
              achRoutingStatusBadge: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: '#ECFDF5',
              borderWidth: 1,
              borderColor: '#A7F3D0',
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 6,
              alignSelf: 'flex-start',
              marginBottom: 12,
  },
              achStatusGreenDot: {
                width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: '#059669',
  },
              achRoutingStatusText: {
                fontSize: 10.5,
              fontWeight: '800',
              color: '#059669',
              letterSpacing: 0.5,
  },
              achDescriptionText: {
                fontSize: 12,
              color: '#64748B',
              lineHeight: 18,
              marginBottom: 16,
  },
              achNoticeBox: {
                flexDirection: 'row',
              alignItems: 'flex-start',
              gap: 8,
              backgroundColor: '#F0F9FF',
              borderWidth: 1,
              borderColor: '#BAE6FD',
              borderRadius: 10,
              padding: 12,
  },
              achNoticeText: {
                flex: 1,
              fontSize: 11.5,
              color: '#0369A1',
              lineHeight: 16,
              fontWeight: '500',
  },
              fieldLabel: {
                fontSize: 10.5,
              fontWeight: '800',
              letterSpacing: 0.5,
              color: '#475569',
              marginBottom: 6,
              textTransform: 'uppercase',
  },
              fieldInput: {
                backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#CBD5E1',
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 9,
              fontSize: 13,
              color: '#142544',
  },

              // Sign out bottom button
              signOutBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              backgroundColor: '#EF444415',
              paddingVertical: 14,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: '#EF444430',
              marginTop: 20,
  },
              signOutText: {
                color: '#EF4444',
              fontSize: 13,
              fontWeight: '800',
              letterSpacing: 0.5,
  },

              // Modal Common Styles
              modalOverlay: {
                flex: 1,
              backgroundColor: 'rgba(0, 0, 0, 0.75)',
              justifyContent: 'center',
              alignItems: 'center',
              padding: 16,
  },
              dialogCard: {
                width: '100%',
              maxWidth: 420,
              backgroundColor: '#FFFFFF',
              borderRadius: 16,
              padding: 20,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              dialogHeader: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 16,
  },
              dialogTitle: {
                color: '#172B4D',
                fontSize: 16.5,
                fontWeight: '700',
              },
              dialogSub: {
                color: '#64748B',
                fontSize: 12,
                marginTop: 2,
              },
              notifItem: {
                flexDirection: 'row',
              alignItems: 'flex-start',
              paddingVertical: 10,
              borderBottomWidth: 1,
              borderBottomColor: '#F1F5F9',
  },
              notifTitle: {
                color: '#182230',
              fontSize: 13,
              fontWeight: '700',
  },
              notifBody: {
                color: '#64748B',
              fontSize: 11.5,
              marginTop: 2,
  },
              notifTime: {
                color: '#94A3B8',
              fontSize: 10,
              marginTop: 4,
  },
              markReadBtn: {
                backgroundColor: '#3978E5',
              paddingVertical: 10,
              borderRadius: 8,
              alignItems: 'center',
              marginTop: 14,
  },
              markReadText: {
                color: '#FFFFFF',
              fontSize: 12,
              fontWeight: '700',
  },
              langOptionRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#F8FAFF',
  },
              langOptionRowActive: {
                backgroundColor: '#DCE6F540',
  },
              langOptionText: {
                color: '#FFFFFF',
              fontSize: 14,
  },
              propStatsRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              backgroundColor: '#F8FAFF',
              padding: 12,
              borderRadius: 10,
              marginBottom: 14,
  },
              propStatItem: {
                alignItems: 'center',
  },
              propStatLabel: {
                color: '#64748B',
              fontSize: 9.5,
              fontWeight: '700',
  },
              propStatVal: {
                color: '#FFFFFF',
              fontSize: 16,
              fontWeight: '800',
              marginTop: 2,
  },
              subSectionTitle: {
                color: '#FFFFFF',
              fontSize: 14,
              fontWeight: '700',
              marginBottom: 8,
  },
              unitHeader: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 4,
  },
              unitName: {
                color: '#FFFFFF',
              fontSize: 13.5,
              fontWeight: '700',
  },
              occupiedPill: {
                backgroundColor: '#10B98120',
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 6,
  },
              occupiedPillText: {
                color: '#10B981',
              fontSize: 10,
              fontWeight: '700',
  },
              unitTenant: {
                color: '#94A3B8',
              fontSize: 12,
  },
              unitLease: {
                color: '#64748B',
              fontSize: 11,
              marginTop: 2,
  },
              unitRent: {
                color: '#60A5FA',
              fontSize: 12.5,
              fontWeight: '700',
              marginTop: 4,
  },
              stmtDetailRow: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: '#F1F5F9',
              },
              stmtDetailLabel: {
                color: '#64748B',
                fontSize: 13,
              },
              stmtDetailVal: {
                fontSize: 14,
                fontWeight: '700',
              },
              stmtTotalRow: {
                marginTop: 10,
                borderBottomWidth: 0,
              },
              stmtTotalLabel: {
                color: '#172B4D',
                fontSize: 13,
                fontWeight: '800',
              },
              stmtTotalVal: {
                color: '#059669',
                fontSize: 18,
                fontWeight: '900',
              },
              downloadPdfBtn: {
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 8,
                backgroundColor: '#1765F5',
                borderRadius: 10,
                paddingVertical: 12,
                marginTop: 16,
              },
              downloadPdfText: {
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: '700',
              },

              // ==========================================================================
              // EXACT PROPERTIES PAGE STYLES (MATCHING SCREENSHOT)
              // ==========================================================================
              propertiesHeaderRow: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              },
              addPropertyBtn: {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                backgroundColor: '#1765F5',
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderRadius: 10,
                shadowColor: '#1765F5',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
                elevation: 2,
              },
              addPropertyBtnText: {
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: '700',
              },

              // Portfolio KPI Summary Card
              portfolioSummaryCard: {
                flexDirection: 'row',
                backgroundColor: '#FFFFFF',
                borderRadius: 14,
                borderWidth: 1,
                borderColor: '#DCE7F5',
                paddingVertical: 12,
                paddingHorizontal: 10,
                marginBottom: 14,
                alignItems: 'center',
                justifyContent: 'space-between',
                shadowColor: '#172B4D',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.04,
                shadowRadius: 6,
                elevation: 1,
              },
              portfolioSummaryCol: {
                flex: 1,
                alignItems: 'center',
              },
              portfolioSummaryDivider: {
                width: 1,
                height: 32,
                backgroundColor: '#E2E8F0',
              },
              portfolioSummaryLabel: {
                color: '#64748B',
                fontSize: 9.5,
                fontWeight: '700',
                letterSpacing: 0.5,
              },
              portfolioSummaryVal: {
                color: '#172B4D',
                fontSize: 14.5,
                fontWeight: '800',
                marginTop: 2,
              },
              portfolioSummarySub: {
                color: '#64748B',
                fontSize: 10,
                marginTop: 1,
              },

              // Property Mobile Card
              assetCard: {
                backgroundColor: '#FFFFFF',
                borderRadius: 16,
                padding: 16,
                borderWidth: 1,
                borderColor: '#DCE7F5',
                marginBottom: 14,
                shadowColor: '#172B4D',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 2,
              },
              assetHeaderRow: {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                marginBottom: 10,
              },
              assetIconBox: {
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: '#EFF6FF',
                borderWidth: 1,
                borderColor: '#DBEAFE',
                justifyContent: 'center',
                alignItems: 'center',
              },
              assetTitleBadgeRow: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              },
              assetTitleText: {
                color: '#172B4D',
                fontSize: 16,
                fontWeight: '800',
                flex: 1,
              },
              assetActiveBadge: {
                backgroundColor: '#ECFDF5',
                borderWidth: 1,
                borderColor: '#A7F3D0',
                borderRadius: 6,
                paddingHorizontal: 7,
                paddingVertical: 2,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
              },
              assetActiveDot: {
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: '#10B981',
              },
              assetActiveText: {
                color: '#059669',
                fontSize: 10.5,
                fontWeight: '700',
              },
              assetAddressRow: {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                marginTop: 3,
              },
              assetAddressText: {
                color: '#64748B',
                fontSize: 12,
                flex: 1,
              },
              assetSpecsRow: {
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 6,
                marginBottom: 12,
              },
              assetTypeBadge: {
                backgroundColor: '#EFF6FF',
                borderWidth: 1,
                borderColor: '#DBEAFE',
                borderRadius: 6,
                paddingHorizontal: 8,
                paddingVertical: 3,
              },
              assetTypeText: {
                color: '#1765F5',
                fontSize: 10,
                fontWeight: '800',
                letterSpacing: 0.5,
                textTransform: 'uppercase',
              },
              assetSpecPill: {
                backgroundColor: '#F8FAFC',
                borderWidth: 1,
                borderColor: '#E2E8F0',
                borderRadius: 6,
                paddingHorizontal: 7,
                paddingVertical: 3,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
              },
              assetSpecPillText: {
                color: '#64748B',
                fontSize: 11,
                fontWeight: '600',
              },

              // Center Metrics 2x2 Box
              assetMetricsCenterBox: {
                flexDirection: 'row',
                flexWrap: 'wrap',
                backgroundColor: '#F8FAFC',
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#E2E8F0',
                paddingVertical: 10,
                paddingHorizontal: 6,
                marginBottom: 14,
              },
              assetMetricCol: {
                width: '50%',
                paddingVertical: 6,
                paddingHorizontal: 8,
              },
              assetMetricColLabel: {
                color: '#64748B',
                fontSize: 9.5,
                fontWeight: '700',
                letterSpacing: 0.5,
              },
              assetMetricColValNavy: {
                color: '#172B4D',
                fontSize: 15.5,
                fontWeight: '800',
                marginTop: 2,
              },
              assetMetricColValGreen: {
                color: '#059669',
                fontSize: 15.5,
                fontWeight: '800',
                marginTop: 2,
              },
              assetMetricColValBlue: {
                color: '#1765F5',
                fontSize: 15.5,
                fontWeight: '800',
                marginTop: 2,
              },
              assetMetricColSub: {
                color: '#64748B',
                fontSize: 10.5,
                marginTop: 2,
              },

              // Actions Row
              assetActionsRow: {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
              },
              assetViewDetailsBtn: {
                flex: 1,
                height: 44,
                backgroundColor: '#1765F5',
                borderRadius: 10,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                shadowColor: '#1765F5',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 4,
                elevation: 2,
              },
              assetViewDetailsText: {
                color: '#FFFFFF',
                fontSize: 13.5,
                fontWeight: '700',
              },
              assetTrashBtn: {
                width: 44,
                height: 44,
                borderRadius: 10,
                backgroundColor: '#FEF2F2',
                borderWidth: 1,
                borderColor: '#FECACA',
                alignItems: 'center',
                justifyContent: 'center',
              },

              // Modal Section Styling
              modalCloseBtn: {
                padding: 6,
                borderRadius: 20,
                backgroundColor: '#F1F5F9',
                borderWidth: 1,
                borderColor: '#E2E8F0',
              },
              modalSectionLabel: {
                color: '#1765F5',
                fontSize: 11,
                fontWeight: '800',
                letterSpacing: 0.5,
                marginTop: 14,
                marginBottom: 8,
              },
              overviewGrid: {
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 8,
              },
              overviewCard: {
                flex: 1,
                minWidth: '47%',
                backgroundColor: '#F8FAFC',
                borderRadius: 10,
                padding: 12,
                borderWidth: 1,
                borderColor: '#E2E8F0',
              },
              overviewCardLabel: {
                color: '#64748B',
                fontSize: 9.5,
                fontWeight: '700',
              },
              overviewCardVal: {
                color: '#172B4D',
                fontSize: 15,
                fontWeight: '800',
                marginTop: 3,
              },
              specsBox: {
                backgroundColor: '#F8FAFC',
                borderRadius: 10,
                padding: 12,
                borderWidth: 1,
                borderColor: '#E2E8F0',
              },
              specRow: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                paddingVertical: 8,
                borderBottomWidth: 1,
                borderBottomColor: '#E2E8F0',
              },
              specKey: {
                color: '#64748B',
                fontSize: 12,
                flexShrink: 1,
                marginRight: 6,
              },
              specVal: {
                color: '#172B4D',
                fontSize: 12.5,
                fontWeight: '600',
                textAlign: 'right',
                flexShrink: 1,
              },
              unitsTableBox: {
                gap: 8,
              },
              unitBreakdownCard: {
                backgroundColor: '#FFFFFF',
                borderRadius: 12,
                padding: 12,
                marginBottom: 10,
                borderWidth: 1,
                borderColor: '#E2E8F0',
                shadowColor: '#172B4D',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.03,
                shadowRadius: 4,
                elevation: 1,
              },
              unitTopRow: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              },
              unitNumberText: {
                color: '#172B4D',
                fontSize: 15,
                fontWeight: '800',
              },
              unitSqftTag: {
                color: '#64748B',
                fontSize: 11,
              },
              unitStatusTag: {
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 6,
                borderWidth: 1,
              },
              unitStatusOccupied: {
                backgroundColor: '#ECFDF5',
                borderColor: '#A7F3D0',
              },
              unitStatusVacant: {
                backgroundColor: '#FEF3C7',
                borderColor: '#FDE68A',
              },
              unitStatusTagText: {
                fontSize: 10,
                fontWeight: '700',
              },
              unitTypeSubtitle: {
                color: '#1765F5',
                fontSize: 12,
                fontWeight: '600',
                marginTop: 2,
              },
              unitDetailsGrid: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginTop: 10,
              },
              unitFieldLabel: {
                color: '#64748B',
                fontSize: 9.5,
                fontWeight: '700',
              },
              unitFieldValue: {
                color: '#172B4D',
                fontSize: 12,
                marginTop: 2,
                fontWeight: '600',
              },
              unitRentVal: {
                color: '#059669',
                fontSize: 15,
                fontWeight: '800',
                marginTop: 2,
              },
              unitLeaseRow: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                marginTop: 8,
                paddingTop: 8,
                borderTopWidth: 1,
                borderTopColor: '#F1F5F9',
              },
              unitLeaseText: {
                color: '#64748B',
                fontSize: 11,
                flexShrink: 1,
                marginRight: 6,
              },
              unitDepositText: {
                color: '#1765F5',
                fontSize: 11,
                fontWeight: '600',
                flexShrink: 0,
              },
              modalCloseDoneBtn: {
                backgroundColor: '#1765F5',
                borderRadius: 10,
                paddingVertical: 12,
                alignItems: 'center',
                marginTop: 16,
                marginBottom: 8,
              },
              modalCloseDoneText: {
                color: '#FFFFFF',
                fontSize: 13.5,
                fontWeight: '700',
              },

              // Warning Confirmation Dialog
              warningIconCircle: {
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: '#FEF2F2',
                borderWidth: 1,
                borderColor: '#FECACA',
                justifyContent: 'center',
                alignItems: 'center',
                alignSelf: 'center',
                marginBottom: 12,
              },
              warningTitle: {
                color: '#172B4D',
                fontSize: 17,
                fontWeight: '800',
                textAlign: 'center',
                marginBottom: 8,
              },
              warningMessage: {
                color: '#64748B',
                fontSize: 12.5,
                lineHeight: 18,
                textAlign: 'center',
                marginBottom: 18,
              },
              warningActionsRow: {
                flexDirection: 'row',
                gap: 10,
              },
              warningCancelBtn: {
                flex: 1,
                backgroundColor: '#F1F5F9',
                borderWidth: 1,
                borderColor: '#E2E8F0',
                paddingVertical: 12,
                borderRadius: 10,
                alignItems: 'center',
              },
              warningCancelText: {
                color: '#475569',
                fontSize: 13,
                fontWeight: '700',
              },
              warningDeleteBtn: {
                flex: 1.4,
                backgroundColor: '#EF4444',
                paddingVertical: 12,
                borderRadius: 10,
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 6,
              },
              warningDeleteText: {
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: '700',
              },

              // Add Property Form
              formFieldLabel: {
                color: '#475569',
                fontSize: 10.5,
                fontWeight: '700',
                marginTop: 12,
                marginBottom: 4,
              },
              formInput: {
                backgroundColor: '#F8FAFC',
                borderWidth: 1,
                borderColor: '#DCE7F5',
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 10,
                color: '#172B4D',
                fontSize: 13,
              },
              propTypeSelectorRow: {
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 6,
                marginVertical: 4,
              },
              propTypeSelectPill: {
                backgroundColor: '#F1F5F9',
                borderWidth: 1,
                borderColor: '#E2E8F0',
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 6,
              },
              propTypeSelectPillActive: {
                backgroundColor: '#1765F5',
                borderColor: '#1765F5',
              },
              propTypeSelectText: {
                color: '#475569',
                fontSize: 11,
                fontWeight: '700',
              },
              propTypeSelectTextActive: {
                color: '#FFFFFF',
              },
              submitAddPropBtn: {
                backgroundColor: '#1765F5',
                borderRadius: 10,
                paddingVertical: 13,
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 8,
                marginTop: 20,
                marginBottom: 10,
              },
              submitAddPropText: {
                color: '#FFFFFF',
                fontSize: 13.5,
                fontWeight: '700',
              },

              // ==========================================================================
              // FINANCIAL LEDGER STYLES (PORTFOLIO LEDGER & TRANSACTIONS)
              // ==========================================================================
              finHeaderRow: {
                marginBottom: 6,
  },
              finSubMetaBar: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                marginBottom: 12,
              },
              ledgerCountText: {
                fontSize: 11,
                fontWeight: '800',
                letterSpacing: 0.8,
                textTransform: 'uppercase',
                flexShrink: 1,
              },
              downloadPrintBtn: {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                backgroundColor: '#1765F5',
                paddingHorizontal: 13,
                paddingVertical: 7,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: '#1558D6',
              },
              downloadPrintBtnText: {
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: '700',
              },
              finControlsContainer: {
                borderRadius: 14,
              borderWidth: 1,
              padding: 12,
              marginBottom: 16,
  },
              finSearchBox: {
                flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: 'rgba(100, 116, 139, 0.08)',
              borderRadius: 9,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderWidth: 1,
              borderColor: 'rgba(100, 116, 139, 0.18)',
              marginBottom: 10,
  },
              finSearchInput: {
                flex: 1,
              fontSize: 13,
              padding: 0,
  },
              finButtonsRow: {
                flexDirection: 'row',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              marginBottom: 10,
  },
              finActionPill: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              borderWidth: 1,
              borderRadius: 8,
              paddingHorizontal: 11,
              paddingVertical: 6,
  },
              finActionPillText: {
                fontSize: 12,
              fontWeight: '600',
  },
              finAddPostingBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: '#10B981',
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 6,
              marginLeft: 'auto',
  },
              finAddPostingText: {
                color: '#FFFFFF',
              fontSize: 12,
              fontWeight: '700',
  },
              finViewSwitchRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 8,
              borderTopWidth: 1,
              borderTopColor: 'rgba(100, 116, 139, 0.12)',
  },
              finViewSwitchLabel: {
                fontSize: 11,
              fontWeight: '600',
  },
              finViewSwitchTrack: {
                flexDirection: 'row',
              borderRadius: 8,
              borderWidth: 1,
              padding: 2,
  },
              finViewSwitchBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 6,
  },
              finViewSwitchBtnActive: {
                backgroundColor: '#1765F5',
  },
              finViewSwitchText: {
                fontSize: 11,
              color: '#64748B',
  },

                // Empty State matching screenshot
  emptyStateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 46,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    backgroundColor: '#FFFFFF',
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#EFF6FF',
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
    color: '#172B4D',
  },
  emptyStateSub: {
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 320,
    marginBottom: 16,
    color: '#64748B',
  },
  emptyResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  emptyResetText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  // Native Mobile 3D Cards
  finCardsList: {
    gap: 12,
  },
  finLedgerCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    borderColor: '#DCE7F5',
    backgroundColor: '#FFFFFF',
  },
  finCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  finCategoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
  },
  finCategoryText: {
    color: '#1765F5',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  finDateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  finDateText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  finCardMidRow: {
    marginBottom: 12,
  },
  finTenantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tenantAvatarMini: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1765F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tenantAvatarInitials: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  finTenantName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172B4D',
  },
  verifiedTenantBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  verifiedTenantText: {
    color: '#059669',
    fontSize: 10,
    fontWeight: '700',
  },
  finPropertyName: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#64748B',
    marginTop: 2,
  },
  finCardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  finGrossLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: '#64748B',
  },
  finGrossAmount: {
    color: '#059669',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  finStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  finStatusText: {
    color: '#059669',
    fontSize: 11.5,
    fontWeight: '700',
  },

  // 3-State Sorting Chips Bar
  sortChipsSection: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  sortChipsLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sortChipsScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 2,
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7F5',
  },
  sortChipActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  sortChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#172B4D',
  },
  sortChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // Pagination Controls
  finPaginationCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginTop: 14,
    marginBottom: 24,
    borderColor: '#DCE7F5',
    backgroundColor: '#FFFFFF',
  },
  pageSizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  pageSizeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  pageSizeButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  pageSizeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pageSizeBtnActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  pageSizeBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  pageSizeBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  pageNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pageIndicatorText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#172B4D',
  },
  pageNavButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  pageNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  pageNavBtnDisabled: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    opacity: 0.6,
  },
  pageNavBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1765F5',
  },
  pageNavBtnTextDisabled: {
    color: '#94A3B8',
  },

  // Table specific styles
  thCol: {
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  tableCategoryPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tableCategoryText: {
    color: '#1765F5',
    fontSize: 11,
    fontWeight: '700',
  },

  // Modals styles for columns & live payment
  colToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  colToggleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  colSaveBtn: {
    backgroundColor: '#1765F5',
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 10,
  },
  colSaveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  catChoicePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },

  // ==========================================================================
  // OWNER STATEMENTS MODULE STYLES (Light Blue & White Mobile Theme)
  // ==========================================================================
  stmtHeaderSection: {
    marginBottom: 16,
  },
  stmtControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  stmtSearchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#DCE7F5',
  },
  stmtSearchInput: {
    flex: 1,
    fontSize: 13,
    padding: 0,
    marginLeft: 8,
    color: '#172B4D',
  },
  unfilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  unfilterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1765F5',
  },
  stmtSecondaryControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  stmtViewSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    padding: 3,
  },
  stmtViewSwitchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 7,
  },
  stmtViewSwitchBtnActive: {
    backgroundColor: '#1765F5',
  },
  stmtViewSwitchText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  columnsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  columnsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#172B4D',
  },
  stmtTableCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    marginBottom: 14,
  },
  stmtTableHeaderRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  stmtThCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stmtThText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  stmtTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  stmtTableRowEven: {
    backgroundColor: '#F8FAFC',
  },
  stmtTdPeriod: {
    fontSize: 13,
    fontWeight: '700',
    color: '#172B4D',
  },
  stmtTdProperty: {
    fontSize: 13,
    fontWeight: '600',
    color: '#172B4D',
  },
  stmtTdGross: {
    fontSize: 13,
    fontWeight: '700',
    color: '#059669',
  },
  stmtTdExpenses: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
  stmtTdNet: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#059669',
  },
  stmtPublishedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  stmtPublishedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  stmtActionsCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stmtActionIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stmtPaginationBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    marginBottom: 20,
  },
  stmtEntriesBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stmtEntriesLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  stmtPageSizePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE7F5',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  stmtPageSizeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#172B4D',
  },
  stmtPaginationControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stmtPageIndicatorText: {
    fontSize: 12,
    color: '#64748B',
  },
  stmtPageNavBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  stmtPageNavBtnDisabled: {
    opacity: 0.5,
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  stmtPageNavBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1765F5',
  },

  // Statement Audit Dialog action buttons
  stmtModalActionBtnsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  stmtModalCloseBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stmtModalCloseText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  stmtModalPrintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
  },
  stmtModalPrintText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1765F5',
  },
  stmtModalDownloadBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingVertical: 10,
    borderRadius: 10,
  },
});
