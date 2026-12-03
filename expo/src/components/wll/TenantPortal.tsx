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
  Linking,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { roleStore, TenantPortalMenu } from '@/store/roleStore';
import { drawerStore } from '@/store/drawerStore';
import { FontFamilies } from '@/constants/theme';
import { i18nStore, t as i18nT, TranslationKey, TenantLangCode } from '@/utils/i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTenants, useRentInvoices, useRentLedger, useUnits, pmStore } from '@/store/pmStore';
import { formatCurrency, useCurrency } from '@/store/currencyStore';
import { apiFetch } from '@/config/api';
import {
  downloadLeaseAgreementPdf,
  downloadPaymentReceiptPdf,
  downloadTenantLedgerPdf,
  downloadTenantDocumentPdf,
  downloadMaintenanceWorkOrderPdf,
  DEFAULT_TENANT_INFO,
  TenantPdfInfo,
} from '@/utils/pdfGenerator';


const HERO_BG = require('@/../assets/images/tenant-hero-bg.jpg');

// ============================================================================
// TENANT PORTAL TYPES & DATA MODELS
// ============================================================================

export interface TenantNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  type: 'rent' | 'package' | 'maintenance' | 'community' | 'lease';
  statusBadge: 'Info' | 'Warning' | 'Success' | 'Urgent';
  targetUnit?: string;
  targetResident?: string;
}

export interface TicketComment {
  id: string;
  sender: 'tenant' | 'manager' | 'tech';
  senderName: string;
  text: string;
  time: string;
}

export interface MaintenanceTicketItem {
  id: string;
  title: string;
  category: 'Plumbing' | 'Electrical' | 'HVAC' | 'Appliances' | 'Carpentry' | 'Other';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent' | 'Emergency';
  status: 'New' | 'Assigned' | 'In Progress' | 'Completed';
  preferredWindow: string;
  techName: string;
  eta: string;
  date: string;
  desc: string;
  location: string;
  resolutionNotes?: string;
  comments: TicketComment[];
  urgency?: 'Standard' | 'Urgent' | 'Emergency';
  stage?: 'submitted' | 'in_progress' | 'resolved';
}

export interface PaymentReceipt {
  id: string;
  date: string;
  amount: string;
  method: string;
  status: 'Paid' | 'Processing';
  refNumber: string;
  period: string;
}

export interface TenantLedgerEntry {
  id: string;
  date: string;
  type: 'Invoice' | 'Payment';
  description: string;
  referenceNumber: string;
  invoiceAmount: string;
  paymentAmount: string;
  additionalCharge: string;
  runningBalance: string;
  status: 'Paid' | 'Cleared' | 'Pending';
}

export type MessageDepartment =
  | 'Property Manager Office'
  | 'Leasing Office'
  | 'Maintenance Team'
  | 'Accounting Office';

export interface DepartmentChatItem {
  id: string;
  sender: 'tenant' | 'office';
  senderName: string;
  subject?: string;
  text: string;
  time: string;
}

export interface VisitorPass {
  id: string;
  guestName: string;
  vehiclePlate: string;
  validDate: string;
  pin: string;
  status: 'Active' | 'Expired';
}

export interface PackageItem {
  id: string;
  carrier: string;
  tracking: string;
  lockerNumber: string;
  pinCode: string;
  receivedDate: string;
  status: 'Awaiting Pickup' | 'Picked Up';
}

export interface TenantDoc {
  id: string;
  title: string;
  category: string;
  size: string;
  date: string;
  fileType: string;
  hasFile?: boolean;
}

// Initial Mock Datasets
const INITIAL_NOTIFICATIONS: TenantNotification[] = [
  {
    id: 'notif-1',
    title: 'Upcoming Rent Payment Due',
    body: 'Your monthly rent of $1,850.00 for Unit 202 is due on the 1st of next month.',
    time: '2026-10-28 09:00 AM',
    read: false,
    type: 'rent',
    statusBadge: 'Warning',
    targetUnit: '202',
    targetResident: 'Divyansh Pal',
  },
  {
    id: 'notif-2',
    title: 'Package Delivered to Smart Locker #14',
    body: 'FedEx delivered 1 parcel. Use PIN code 8821 to retrieve your parcel.',
    time: 'Today 11:30 AM',
    read: false,
    type: 'package',
    statusBadge: 'Info',
    targetUnit: '202',
    targetResident: 'Divyansh Pal',
  },
  {
    id: 'notif-3',
    title: 'Upcoming Water Line Maintenance',
    body: 'Scheduled preventive water valve inspection on Thursday between 10 AM - 1 PM. Please ensure taps are closed.',
    time: '2026-10-27 02:15 PM',
    read: false,
    type: 'maintenance',
    statusBadge: 'Urgent',
    targetUnit: '202',
    targetResident: 'Divyansh Pal',
  },
  {
    id: 'notif-4',
    title: 'ACH Rent Payment Cleared & Settled',
    body: 'Official payment receipt #RCP-847291-ZTR confirmed for October 2026 rent ($1,850.00). Balance is $0.00.',
    time: '2026-10-01 09:30 AM',
    read: true,
    type: 'rent',
    statusBadge: 'Success',
    targetUnit: '202',
    targetResident: 'Divyansh Pal',
  },
  {
    id: 'notif-5',
    title: 'Rooftop Pool & Lounge Extended Hours',
    body: 'The outdoor rooftop pool and fitness center are now open until 10:00 PM on weekends for all residents.',
    time: '2026-10-20 11:00 AM',
    read: true,
    type: 'community',
    statusBadge: 'Info',
    targetUnit: '202',
    targetResident: 'Divyansh Pal',
  },
  {
    id: 'notif-6',
    title: 'Lease Renewal Option Available',
    body: 'Your 12-month lock-in renewal rate for Unit 202 is ready. Review your contract addendum under Lease.',
    time: '2026-10-25 04:00 PM',
    read: false,
    type: 'lease',
    statusBadge: 'Info',
    targetUnit: '202',
    targetResident: 'Divyansh Pal',
  },
];

const INITIAL_TICKETS: MaintenanceTicketItem[] = [
  {
    id: 'REQ-5021',
    title: 'test new fan',
    category: 'Electrical',
    priority: 'Medium',
    status: 'In Progress',
    preferredWindow: 'Mon/Wed Morning',
    date: '2026-10-31',
    desc: 'Testing high-speed ceiling fan installation, motor balance, and wall regulator wiring.',
    techName: 'Marcus Vance (Senior Maintenance Specialist)',
    eta: 'Today, 2:00 PM – 4:00 PM',
    location: 'Stark 007 • Unit Room2',
    comments: [
      {
        id: 'tc-fan-1',
        sender: 'manager',
        senderName: 'Property Manager',
        text: 'Request accepted. Technician Marcus Vance scheduled for ceiling fan testing today.',
        time: '2026-10-31 09:30 AM',
      },
      {
        id: 'tc-fan-2',
        sender: 'tech',
        senderName: 'Marcus Vance (Senior Maintenance Specialist)',
        text: 'Arriving at Unit Room2 with test meter and blade balancing kit at 2:00 PM.',
        time: '2026-10-31 11:15 AM',
      },
      {
        id: 'tc-fan-3',
        sender: 'tenant',
        senderName: 'Divyansh Pal (Resident)',
        text: 'Sounds great Marcus! The apartment will be open.',
        time: '2026-10-31 11:30 AM',
      },
    ],
    urgency: 'Standard',
    stage: 'in_progress',
  },
  {
    id: 'REQ-5018',
    title: 'Fan fitt',
    category: 'Electrical',
    priority: 'Medium',
    status: 'Completed',
    preferredWindow: 'Monday (Morning 8am - 12pm)',
    date: '2026-10-31',
    desc: 'Ceiling fan mounting bracket and electrical wiring installation for bedroom 2.',
    techName: 'Alex Morgan (Maintenance Tech)',
    eta: 'Completed 2026-10-31',
    location: 'Stark 007 • Unit Room2',
    resolutionNotes: 'Installed ceiling fan bracket securely, balanced fan blades, connected speed controller, and verified silent oscillation.',
    comments: [
      {
        id: 'tc-fit-1',
        sender: 'tech',
        senderName: 'Alex Morgan (Maintenance Tech)',
        text: 'Ceiling fan mounting and wiring completed. Verified rotation speed and noise levels.',
        time: '2026-10-31 03:30 PM',
      },
      {
        id: 'tc-fit-2',
        sender: 'tenant',
        senderName: 'Divyansh Pal (Resident)',
        text: 'Thank you Alex! Working smoothly and quiet.',
        time: '2026-10-31 03:45 PM',
      },
    ],
    urgency: 'Standard',
    stage: 'resolved',
  },
  {
    id: 'REQ-4402',
    title: 'Kitchen sink pipe leaking under counter',
    category: 'Plumbing',
    priority: 'Urgent',
    status: 'In Progress',
    preferredWindow: 'Monday (Morning 8am - 12pm)',
    date: '2026-10-28',
    desc: 'Since yesterday evening, cold water pipe is dripping heavily and filling up a bucket under the counter. Needs urgent P-trap or washer replacement.',
    techName: 'Marcus Vance (Senior Maintenance Specialist)',
    eta: 'Today, 2:00 PM – 4:00 PM',
    location: 'Unit 202 - Apt 4B • Skyline Metro Apartments',
    comments: [
      {
        id: 'tc-1',
        sender: 'manager',
        senderName: 'Alex Rivera (Property Manager)',
        text: 'Hi Divyansh, Marcus Vance has been assigned to your ticket and dispatched with plumbing spares.',
        time: 'Oct 28 10:30 AM',
      },
      {
        id: 'tc-2',
        sender: 'tenant',
        senderName: 'Divyansh Pal (Resident)',
        text: 'Thanks! I placed a bucket underneath. Please knock first as I work from home.',
        time: 'Oct 28 10:45 AM',
      },
      {
        id: 'tc-3',
        sender: 'tech',
        senderName: 'Marcus Vance (Senior Maintenance Specialist)',
        text: 'Understood Divyansh. ETA is around 2:15 PM today with P-trap replacement parts.',
        time: 'Oct 28 11:20 AM',
      },
    ],
    urgency: 'Urgent',
    stage: 'in_progress',
  },
  {
    id: 'REQ-4389',
    title: 'Living Room AC Cooling Failure & Low Airflow',
    category: 'HVAC',
    priority: 'High',
    status: 'Assigned',
    preferredWindow: 'Tuesday (Afternoon 12pm - 5pm)',
    date: '2026-10-24',
    desc: 'AC unit turns on and blower runs, but blowing ambient air without cooling. Temperature staying at 78°F.',
    techName: 'David Chen (HVAC Certified Specialist)',
    eta: 'Tomorrow, 1:00 PM – 3:30 PM',
    location: 'Unit 202 - Apt 4B • Skyline Metro Apartments',
    comments: [
      {
        id: 'tc-4',
        sender: 'manager',
        senderName: 'Alex Rivera (Property Manager)',
        text: 'HVAC specialist David Chen assigned. Checking refrigerant levels and rooftop compressor.',
        time: 'Oct 24 02:00 PM',
      },
    ],
    urgency: 'Standard',
    stage: 'in_progress',
  },
  {
    id: 'REQ-4310',
    title: 'Smoke detector periodic chirp in master bedroom',
    category: 'Electrical',
    priority: 'Medium',
    status: 'Completed',
    preferredWindow: 'Anytime / Emergency',
    date: '2026-10-14',
    desc: 'Ceiling detector chirps every 45 seconds indicating low 9V battery voltage.',
    techName: 'Alex Morgan (Maintenance Tech)',
    eta: 'Completed Oct 14',
    location: 'Unit 202 - Apt 4B • Skyline Metro Apartments',
    resolutionNotes: 'Replaced the 9V backup lithium battery and tested audio decibel levels. Smoke sensor calibrated and operational.',
    comments: [
      {
        id: 'tc-5',
        sender: 'tech',
        senderName: 'Alex Morgan',
        text: 'Battery replaced and sensor passed fire safety test successfully.',
        time: 'Oct 14 04:15 PM',
      },
      {
        id: 'tc-6',
        sender: 'tenant',
        senderName: 'Divyansh Pal (Resident)',
        text: 'All quiet now, thank you for the quick resolution!',
        time: 'Oct 14 04:30 PM',
      },
    ],
    urgency: 'Standard',
    stage: 'resolved',
  },
  {
    id: 'REQ-4450',
    title: 'Patio sliding glass door latch loose',
    category: 'Carpentry',
    priority: 'Low',
    status: 'New',
    preferredWindow: 'Weekend (Flexible)',
    date: '2026-10-29',
    desc: 'Sliding patio glass door lock mechanism requires jiggling to lock properly from inside.',
    techName: 'Pending Dispatch',
    eta: 'Scheduled for weekend inspection',
    location: 'Unit 202 - Apt 4B • Skyline Metro Apartments',
    comments: [
      {
        id: 'tc-7',
        sender: 'manager',
        senderName: 'Alex Rivera (Property Manager)',
        text: 'Request registered. Reviewing weekend maintenance team schedule.',
        time: 'Oct 29 09:10 AM',
      },
    ],
    urgency: 'Standard',
    stage: 'submitted',
  },
];

const INITIAL_RECEIPTS: PaymentReceipt[] = [
  { id: 'pay-01', date: '2026-10-01', amount: '$1,850.00', method: 'Visa ending in 4242', status: 'Paid', refNumber: 'WLL-PAY-88910', period: 'October 2026 Rent' },
  { id: 'pay-02', date: '2026-09-01', amount: '$1,850.00', method: 'Chase ACH (****9182)', status: 'Paid', refNumber: 'WLL-PAY-77124', period: 'September 2026 Rent' },
  { id: 'pay-03', date: '2026-08-01', amount: '$1,850.00', method: 'Visa ending in 4242', status: 'Paid', refNumber: 'WLL-PAY-66519', period: 'August 2026 Rent' },
];

const INITIAL_LEDGER_ENTRIES: TenantLedgerEntry[] = [
  {
    id: 'led-1',
    date: '2026-10-01',
    type: 'Payment',
    description: 'ACH Direct Rent Payment (Ref #RCP-847291-ZTR)',
    referenceNumber: '#RCP-847291-ZTR',
    invoiceAmount: '$0.00',
    paymentAmount: '$1,850.00',
    additionalCharge: '$0.00',
    runningBalance: '$0.00',
    status: 'Cleared',
  },
  {
    id: 'led-2',
    date: '2026-10-01',
    type: 'Invoice',
    description: 'Monthly Rent Assessment (Oct 2026)',
    referenceNumber: '#INV-2026-10-01',
    invoiceAmount: '$1,850.00',
    paymentAmount: '$0.00',
    additionalCharge: '$0.00',
    runningBalance: '$1,850.00',
    status: 'Paid',
  },
  {
    id: 'led-3',
    date: '2026-09-01',
    type: 'Payment',
    description: 'ACH Direct Rent Payment (Ref #RCP-739102-AQ)',
    referenceNumber: '#RCP-739102-AQ',
    invoiceAmount: '$0.00',
    paymentAmount: '$1,850.00',
    additionalCharge: '$0.00',
    runningBalance: '$0.00',
    status: 'Cleared',
  },
  {
    id: 'led-4',
    date: '2026-09-01',
    type: 'Invoice',
    description: 'Monthly Rent Assessment (Sep 2026)',
    referenceNumber: '#INV-2026-09-01',
    invoiceAmount: '$1,850.00',
    paymentAmount: '$0.00',
    additionalCharge: '$0.00',
    runningBalance: '$1,850.00',
    status: 'Paid',
  },
  {
    id: 'led-5',
    date: '2026-08-01',
    type: 'Payment',
    description: 'Initial Move-in & Rent Clearance (Ref #RCP-612984-MN)',
    referenceNumber: '#RCP-612984-MN',
    invoiceAmount: '$0.00',
    paymentAmount: '$1,850.00',
    additionalCharge: '$0.00',
    runningBalance: '$0.00',
    status: 'Cleared',
  },
  {
    id: 'led-6',
    date: '2026-08-01',
    type: 'Invoice',
    description: 'Monthly Rent Assessment (Aug 2026)',
    referenceNumber: '#INV-2026-08-01',
    invoiceAmount: '$1,850.00',
    paymentAmount: '$0.00',
    additionalCharge: '$0.00',
    runningBalance: '$1,850.00',
    status: 'Paid',
  },
];

const INITIAL_VISITOR_PASSES: VisitorPass[] = [
  { id: 'vp-1', guestName: 'David Miller', vehiclePlate: 'NY-CAMRY-49', validDate: '2026-10-29', pin: '4912', status: 'Active' },
];

const INITIAL_PACKAGES: PackageItem[] = [
  { id: 'pkg-1', carrier: 'FedEx Express', tracking: 'FX-88910244', lockerNumber: 'Locker #14', pinCode: '8821', receivedDate: 'Today 11:30 AM', status: 'Awaiting Pickup' },
];

const INITIAL_DOCS: TenantDoc[] = [
  { id: 'doc-1', title: 'Signed_Lease_Agreement.pdf', category: 'Rental Agreement', size: '1.5 MB', date: 'Oct 31, 2026', fileType: 'pdf', hasFile: true },
  { id: 'doc-2', title: 'Aadhaar_Card.pdf', category: 'Identity Proof (Govt ID)', size: '842 KB', date: 'Oct 25, 2026', fileType: 'image', hasFile: true },
  { id: 'doc-3', title: 'Renters_Insurance_Policy.pdf', category: "Renter's Insurance", size: '1.4 MB', date: 'Oct 20, 2026', fileType: 'pdf', hasFile: true },
  { id: 'doc-4', title: 'Official_Rent_Receipt_Oct.pdf', category: 'Receipts', size: '420 KB', date: 'Oct 01, 2026', fileType: 'pdf', hasFile: true },
  { id: 'doc-5', title: 'Community_Rules_Handbook.pdf', category: 'Community Documents', size: '1.2 MB', date: 'Sep 15, 2026', fileType: 'pdf', hasFile: true },
  { id: 'doc-6', title: 'Move_In_Inspection_Report.pdf', category: 'Inspection Reports', size: '1.1 MB', date: 'Aug 15, 2026', fileType: 'pdf', hasFile: true },
  { id: 'doc-7', title: 'Annual_HVAC_Safety_Notice.pdf', category: 'Notices', size: '310 KB', date: 'Jul 10, 2026', fileType: 'pdf', hasFile: true },
  { id: 'doc-8', title: 'Pending_Draft_Addendum.pdf', category: 'Rental Agreement', size: '0 KB', date: 'Jun 20, 2026', fileType: 'pdf', hasFile: false },
];

// type TenantLangCode from @/utils/i18n

const TENANT_I18N = {
  EN: {
    brandTitle: 'Tenant Portal',
    brandSub: 'TENANT SELF-SERVICE',
    dashboard: 'DASHBOARD',
    lease: 'LEASE',
    payments: 'PAYMENTS',
    maintenance: 'MAINTENANCE',
    documents: 'DOCUMENTS',
    messages: 'MESSAGES',
    notifications: 'NOTIFICATIONS',
    profile: 'PROFILE',
    pageHeading: 'Resident Dashboard',
    pageSubHeading: 'Verify monthly rent balances, lease expiration milestones, packages arrivals, and maintenance dispatches.',
    payRent: 'Pay Rent',
    submitRepair: 'Submit Repair Request',
    contactMgmt: 'Contact Management',
    viewLease: 'View Lease Terms',
    currentRentDue: 'CURRENT RENT DUE',
    outstandingBalance: 'OUTSTANDING BALANCE',
    activeVisitorPasses: 'ACTIVE VISITOR PASSES',
    waitingPackages: 'WAITING PACKAGES',
    activeLeaseRenewal: 'ACTIVE LEASE RENEWAL OPTION',
    reviewRenewal: 'REVIEW RENEWAL',
    aiConcierge: '24/7 AI Concierge',
    signOut: 'SIGN OUT',
  },
  ES: {
    brandTitle: 'Portal del Inquilino',
    brandSub: 'AUTOSERVICIO DEL INQUILINO',
    dashboard: 'PANEL',
    lease: 'CONTRATO',
    payments: 'PAGOS',
    maintenance: 'MANTENIMIENTO',
    documents: 'DOCUMENTOS',
    messages: 'MENSAJES',
    notifications: 'NOTIFICACIONES',
    profile: 'PERFIL',
    pageHeading: 'Panel del Residente',
    pageSubHeading: 'Verifique saldo de renta, vencimiento de contrato, entrega de paquetes y reparaciones.',
    payRent: 'Pagar Renta',
    submitRepair: 'Solicitar Reparación',
    contactMgmt: 'Contactar Administración',
    viewLease: 'Ver Contrato',
    currentRentDue: 'RENTA ACTUAL DEBIDA',
    outstandingBalance: 'SALDO PENDIENTE',
    activeVisitorPasses: 'PASES DE VISITANTES',
    waitingPackages: 'PAQUETES EN ESPERA',
    activeLeaseRenewal: 'OPCIÓN DE RENOVACIÓN DE CONTRATO',
    reviewRenewal: 'REVISAR RENOVACIÓN',
    aiConcierge: 'Conserje IA 24/7',
    signOut: 'CERRAR SESIÓN',
  },
};

// ============================================================================
// MAIN TENANT PORTAL COMPONENT
// ============================================================================

export function TenantPortalContent({
  initialMenu = 'dashboard',
}: {
  initialMenu?: TenantPortalMenu;
}) {
  useCurrency();
  const { width: windowWidth } = useWindowDimensions();
  const isTabletOrDesktop = windowWidth >= 768;

  // Active Menu State
  const [activeMenu, setActiveMenuState] = useState<TenantPortalMenu>(
    initialMenu || roleStore.getTenantMenu()
  );

  useEffect(() => {
    if (initialMenu) {
      setActiveMenuState(initialMenu);
      roleStore.setTenantMenu(initialMenu);
    }
  }, [initialMenu]);

  useEffect(() => {
    return roleStore.subscribeTenantMenu((newMenu) => {
      setActiveMenuState(newMenu);
    });
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const cachedUserRaw = await AsyncStorage.getItem('@whatslandlord_user');
        if (cachedUserRaw) {
          setLoggedInUser(JSON.parse(cachedUserRaw));
        }
      } catch {
        // Ignore cache read error
      }

      try {
        const [leaseRes, invRes, payRes, maintRes, notifRes, meRes, tenantMeRes] = await Promise.all([
          apiFetch('/api/v1/leases'),
          apiFetch('/api/v1/invoices'),
          apiFetch('/api/v1/payments'),
          apiFetch('/api/v1/maintenance'),
          apiFetch('/api/v1/notifications'),
          apiFetch('/api/v1/auth/me'),
          apiFetch('/api/v1/tenants/me'),
        ]);

        if (meRes.ok) {
          const meData = await meRes.json();
          if (meData) {
            setLoggedInUser(meData);
            AsyncStorage.setItem('@whatslandlord_user', JSON.stringify(meData)).catch(() => {});
          }
        }

        if (tenantMeRes.ok) {
          const tData = await tenantMeRes.json();
          if (tData && tData.id) {
            setTenantMeProfile(tData);
            if (tData.name) setTenantName(String(tData.name));
            if (tData.phone) setTenantPhone(String(tData.phone));
          }
        }

        if (leaseRes.ok) {
          const leasesData = await leaseRes.json();
          if (Array.isArray(leasesData) && leasesData.length > 0) {
            const firstActive = leasesData.find((l: any) => l.status === 'ACTIVE') || leasesData[0];
            if (firstActive?.unit?.property?.id) {
              setTenantPropertyId(String(firstActive.unit.property.id));
            }
            if (firstActive?.monthlyRent !== undefined) {
              const formatted = `$${Number(firstActive.monthlyRent).toLocaleString()}`;
              setCurrentRentAmount(formatted);
            }
          }
        }

        if (maintRes.ok) {
          const mRows = await maintRes.json();
          if (Array.isArray(mRows)) {
            setTickets(
              mRows.map((m: any) => ({
                id: m.id,
                title: m.title || 'Maintenance Request',
                category: m.category || 'General',
                priority: m.priority === 'URGENT' ? 'Urgent' : m.priority === 'HIGH' ? 'High' : m.priority === 'LOW' ? 'Low' : 'Medium',
                status: m.status === 'COMPLETED' ? 'Completed' : m.status === 'IN_PROGRESS' ? 'In Progress' : m.status === 'SCHEDULED' ? 'Assigned' : 'New',
                preferredWindow: 'Standard Hours',
                date: m.createdAt ? String(m.createdAt).slice(0, 10) : '',
                desc: m.description || '',
                techName: m.workOrders?.[0]?.assignedUser?.fullName || 'Pending Dispatch',
                eta: 'Scheduled',
                location: m.propertyName || m.property?.name || 'Property',
                comments: [],
                urgency: m.priority === 'URGENT' ? 'Urgent' : 'Standard',
                stage: m.status === 'COMPLETED' ? 'completed' : 'submitted',
              }) as unknown as MaintenanceTicketItem)
            );
          }
        }

        if (notifRes.ok) {
          const notifs = await notifRes.json();
          const notifArray = Array.isArray(notifs?.items)
            ? notifs.items
            : Array.isArray(notifs)
              ? notifs
              : [];
          setNotifications(
            notifArray.map((n: any) => ({
              id: n.id,
              title: n.title || 'Notification',
              message: n.message || '',
              time: n.createdAt ? String(n.createdAt).slice(0, 10) : '',
              read: Boolean(n.read),
              type: n.type || 'info',
            }) as unknown as TenantNotification)
          );
        }

        if (payRes.ok) {
          const pays = await payRes.json();
          if (Array.isArray(pays)) {
            setReceiptsList(
              pays.map((p: any, idx: number) => ({
                id: p.id,
                receiptNo: p.referenceNo || `RCP-${1000 + idx}`,
                refNumber: p.referenceNo || p.id,
                period: p.paidDate ? String(p.paidDate).slice(0, 7) : 'Current',
                date: p.paidDate || '',
                amount: Number(p.amount || 0),
                method: p.method || 'ACH',
                status: p.status === 'PENDING' ? 'Pending' : 'Paid',
                description: p.invoiceNo ? `Invoice ${p.invoiceNo}` : 'Rent Payment',
              }) as unknown as PaymentReceipt)
            );
          }
        }

        if (invRes.ok) {
          const invs = await invRes.json();
          if (Array.isArray(invs)) {
            setLedgerEntries(
              invs.map((inv: any) => ({
                id: inv.id,
                date: inv.dueDate || '',
                referenceNumber: inv.invoiceNo || inv.id.slice(0, 6),
                description: `Invoice ${inv.invoiceNo || inv.id.slice(0, 6)}`,
                type: 'Charge',
                invoiceAmount: Number(inv.amount || 0),
                paymentAmount: Number(inv.paidAmount || 0),
                additionalCharge: 0,
                runningBalance: Number(inv.balanceDue ?? inv.amount ?? 0),
                amount: Number(inv.amount || 0),
                balance: Number(inv.balanceDue ?? inv.amount ?? 0),
                status: inv.status === 'PAID' ? 'Paid' : 'Due',
              }) as unknown as TenantLedgerEntry)
            );
          }
        }
      } catch {
        // Keep local fallback when offline
      }
    })();
  }, []);

  const setActiveMenu = (menu: TenantPortalMenu) => {
    setActiveMenuState(menu);
    roleStore.setTenantMenu(menu);
  };

  // Language & Global Header State
  const [language, setLanguageState] = useState<TenantLangCode>(roleStore.getLanguage());

  useEffect(() => {
    return roleStore.subscribeLanguage((newLang) => {
      setLanguageState(newLang);
    });
  }, []);

  const setLanguage = (lang: TenantLangCode) => {
    setLanguageState(lang);
    roleStore.setLanguage(lang);
  };

  const isES = language === 'ES';

  const t = (key: TranslationKey | keyof typeof TENANT_I18N.EN): string => {
    return i18nStore.t(key as any, language) || (TENANT_I18N as any)[language]?.[key] || (TENANT_I18N as any).EN?.[key] || String(key);
  };

  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifications, setNotifications] = useState<TenantNotification[]>([]);
  const [loggedInUser, setLoggedInUser] = useState<{
    id?: string;
    email?: string;
    fullName?: string;
    phone?: string;
    tenantProfile?: { id?: string } | null;
  } | null>(null);
  const [tenantMeProfile, setTenantMeProfile] = useState<any>(null);
  const [tenantPropertyId, setTenantPropertyId] = useState<string>('');

  // pmStore synchronization with strict tenant data isolation
  const [storeTenants] = useTenants();
  const [storeInvoices] = useRentInvoices();
  const [storeLedger] = useRentLedger();
  const [storeUnits] = useUnits();

  const activeTenant = React.useMemo(() => {
    const userEmail = (loggedInUser?.email || '').trim().toLowerCase();
    const profileId = loggedInUser?.tenantProfile?.id;

    if (storeTenants && storeTenants.length > 0 && (userEmail || profileId)) {
      const matched = storeTenants.find(
        (t) =>
          (profileId && t.id === profileId) ||
          (userEmail && (t.email || '').trim().toLowerCase() === userEmail)
      );
      if (matched) return matched;
    }

    if (loggedInUser?.fullName || loggedInUser?.email) {
      const fullName = (loggedInUser.fullName || 'Resident').trim();
      const parts = fullName.split(/\s+/).filter(Boolean);
      const firstName = parts[0] || fullName;
      const lastName = parts.slice(1).join(' ');
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
          : fullName.slice(0, 2).toUpperCase();

      return {
        id: profileId || loggedInUser.id || 'tenant-self',
        firstName,
        lastName,
        fullName,
        initials,
        email: loggedInUser.email || '',
        phone: loggedInUser.phone || '',
        property: 'Unassigned',
        unitNumber: 'N/A',
        status: 'Active',
      } as any;
    }

    if (!storeTenants || storeTenants.length === 0) return null;
    const active = storeTenants.find((t) => t.status === 'Active' && t.property && t.unitNumber);
    return active || storeTenants[0];
  }, [storeTenants, loggedInUser]);

  const activeUnit = React.useMemo(() => {
    if (!activeTenant) return null;
    return storeUnits.find(
      (u) =>
        u.property.trim().toLowerCase() === activeTenant.property.trim().toLowerCase() &&
        u.unitNumber.trim().toLowerCase() === activeTenant.unitNumber.trim().toLowerCase()
    );
  }, [activeTenant, storeUnits]);

  // AI Rent Notice Alert Banner State
  const [rentNoticeDismissed, setRentNoticeDismissed] = useState(false);

  // Financial & Rent States
  const [isRentPaid, setIsRentPaid] = useState(false);
  const [currentRentAmount, setCurrentRentAmount] = useState('$1,850.00');
  const [outstandingBalance, setOutstandingBalance] = useState('$0.00');
  const [dueDateText, setDueDateText] = useState('Due on November 1, 2026');
  const [receiptsList, setReceiptsList] = useState<PaymentReceipt[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<TenantLedgerEntry[]>([]);

  // Sub-tabs for Payments screen:
  const [paymentsTab, setPaymentsTab] = useState<'overview' | 'ledger'>('overview');
  const [isAutopayEnabled, setIsAutopayEnabled] = useState(true);
  const [searchLedger, setSearchLedger] = useState('');
  const [searchPayments, setSearchPayments] = useState('');
  const [ledgerViewMode, setLedgerViewMode] = useState<'cards' | 'table'>('cards');
  const [showPrintStatementModal, setShowPrintStatementModal] = useState(false);

  // 3-Step Rent Payment Modal States:
  const [showPayRentModal, setShowPayRentModal] = useState(false);
  const [payModalStep, setPayModalStep] = useState<'form' | 'processing' | 'receipt'>('form');
  const [payOption, setPayOption] = useState<'full' | 'partial'>('full');
  const [payAmountInput, setPayAmountInput] = useState('1850.00');
  const [payMethod, setPayMethod] = useState<'ach' | 'credit' | 'debit'>('ach');
  const [processingMsg, setProcessingMsg] = useState('Initializing SSL handshaking...');
  const [lastPaymentResult, setLastPaymentResult] = useState<{
    receiptNumber: string;
    methodLabel: string;
    paidAmount: string;
    convenienceFee: string;
    totalCharged: string;
    date: string;
    authCode: string;
  } | null>(null);

  // ACH Bank Inputs
  const [achHolderName, setAchHolderName] = useState('Divyansh Pal');
  const [achBank, setAchBank] = useState('Chase');
  const [achAccountType, setAchAccountType] = useState<'Checking' | 'Savings'>('Checking');
  const [achRouting, setAchRouting] = useState('021000021');
  const [achAccount, setAchAccount] = useState('9822184910');

  // Card Inputs
  const [cardHolder, setCardHolder] = useState('Divyansh Pal');
  const [cardNum, setCardNum] = useState('4242 4242 4242 4242');
  const [cardExp, setCardExp] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('883');
  const [cardZip, setCardZip] = useState('10001');

  // Dynamic calculations
  const numericPayAmount = parseFloat(payAmountInput) || 0;
  const convenienceFee =
    payMethod === 'ach'
      ? 0
      : payMethod === 'credit'
      ? numericPayAmount * 0.029
      : 4.99;
  const totalCharged = numericPayAmount + convenienceFee;
  const remainingAfterPayment = Math.max(0, 1850 - numericPayAmount);

  // Screening Status State
  const [screeningStatus, setScreeningStatus] = useState<'Approved' | 'Action Required' | 'Processing'>('Approved');
  const [showScreeningModal, setShowScreeningModal] = useState(false);

  // Visitor Passes State
  const [visitorPasses, setVisitorPasses] = useState<VisitorPass[]>([]);
  const [showVisitorModal, setShowVisitorModal] = useState(false);
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestPlate, setNewGuestPlate] = useState('');

  // Packages State
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [showPackageModal, setShowPackageModal] = useState(false);

  // Lease Renewal & Move-Out States
  const [showRenewalModal, setShowRenewalModal] = useState(false);
  const [selectedRenewalTerm, setSelectedRenewalTerm] = useState<'12mo' | '24mo' | 'mtm'>('12mo');
  const [showRenewalOfferBanner, setShowRenewalOfferBanner] = useState(true);
  const [selectedOfferTerm, setSelectedOfferTerm] = useState<'3mo' | '6mo' | '9mo' | '12mo'>('12mo');
  const [showMoveOutModal, setShowMoveOutModal] = useState(false);
  const [moveOutDate, setMoveOutDate] = useState('2027-10-31');
  const [moveOutReason, setMoveOutReason] = useState('Relocation for employment');
  const [leaseAiQuestion, setLeaseAiQuestion] = useState('');
  const [leaseAiAnswer, setLeaseAiAnswer] = useState<string | null>(null);

  // AI Concierge Chatbot State
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiChatLog, setAiChatLog] = useState<Array<{ sender: 'user' | 'ai'; text: string; time: string }>>([
    {
      sender: 'ai',
      text: 'Hello Divyansh! I am your 24/7 Resident AI Concierge. How can I help you with your apartment or building amenities today?',
      time: 'Just now',
    },
  ]);

  // Maintenance Tickets State
  const [tickets, setTickets] = useState<MaintenanceTicketItem[]>(INITIAL_TICKETS);
  const [showSubmitRepairModal, setShowSubmitRepairModal] = useState(false);
  const [searchMaintenance, setSearchMaintenance] = useState('');
  const [maintenanceViewMode, setMaintenanceViewMode] = useState<'cards' | 'table'>('cards');
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState<'All' | 'Emergency' | 'High' | 'Medium' | 'Low'>('All');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'All' | 'In Progress' | 'Completed' | 'Assigned' | 'New'>('All');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showPriorityPickerModal, setShowPriorityPickerModal] = useState(false);
  const [showWindowPickerModal, setShowWindowPickerModal] = useState(false);

  // Create Ticket Form State
  const [repairTitle, setRepairTitle] = useState('');
  const [repairPriority, setRepairPriority] = useState<'Low' | 'Medium' | 'High' | 'Urgent' | 'Emergency'>('Medium');
  const [repairPreferredWindow, setRepairPreferredWindow] = useState('Monday (Morning 8am - 12pm)');
  const [repairDesc, setRepairDesc] = useState('');
  const [showAiDiyTips, setShowAiDiyTips] = useState(false);
  const [aiDiyTipsList, setAiDiyTipsList] = useState<string[]>([]);
  const [isGeneratingAiTips, setIsGeneratingAiTips] = useState(false);
  const [hasPhotoAttached, setHasPhotoAttached] = useState(false);

  // Ticket Detail & In-Ticket Chat State
  const [selectedTicketForDetail, setSelectedTicketForDetail] = useState<MaintenanceTicketItem | null>(null);
  const [showTicketDetailModal, setShowTicketDetailModal] = useState(false);
  const [ticketNewCommentText, setTicketNewCommentText] = useState('');

  // Documents Locker State
  const [documentsList, setDocumentsList] = useState<TenantDoc[]>(INITIAL_DOCS);
  const [searchDocs, setSearchDocs] = useState('');
  const [selectedDocCategory, setSelectedDocCategory] = useState<string>('All');
  const [docsViewMode, setDocsViewMode] = useState<'cards' | 'table'>('cards');
  const [showUploadDocModal, setShowUploadDocModal] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showUploadCategoryPicker, setShowUploadCategoryPicker] = useState(false);
  const [uploadSuccessToast, setUploadSuccessToast] = useState<string | null>(null);
  const [downloadStartedToast, setDownloadStartedToast] = useState<string | null>(null);

  // Upload Form State
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocCategory, setNewDocCategory] = useState("Renter's Insurance");
  const [customDocCategory, setCustomDocCategory] = useState('');
  const [selectedFileName, setSelectedFileName] = useState<string | null>('Renter_Insurance.pdf');
  const [selectedFileSize, setSelectedFileSize] = useState<string | null>('1.4 MB');
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);

  // In-App Communications & Messages State
  const [selectedDepartment, setSelectedDepartment] = useState<MessageDepartment>('Property Manager Office');
  const [mobileChatViewActive, setMobileChatViewActive] = useState(false);
  const [departmentThreads, setDepartmentThreads] = useState<Record<MessageDepartment, DepartmentChatItem[]>>({
    'Property Manager Office': [
      { id: 'pmo-1', sender: 'office', senderName: 'Property Manager', text: 'Hello! How can we help you today?', time: '11:15 AM' },
      { id: 'pmo-2', sender: 'tenant', senderName: 'You', text: 'I would like to inquire about extending my parking slot.', time: '11:18 AM' },
      { id: 'pmo-3', sender: 'office', senderName: 'Property Manager', text: 'Sure, we will check and get back to you shortly.', time: '11:20 AM' },
    ],
    'Leasing Office': [
      { id: 'lso-1', sender: 'office', senderName: 'Leasing Lead', text: 'Hi Tenant, your 12-month lock-in rate is ready under the Lease menu.', time: 'Oct 28 02:15 PM' },
      { id: 'lso-2', sender: 'tenant', senderName: 'You', text: 'Thank you! Does this include renewal of my tandem parking spot?', time: 'Oct 28 02:40 PM' },
      { id: 'lso-3', sender: 'office', senderName: 'Leasing Lead', text: 'Yes, all terms and addendums remain locked at existing rate with 0% increase.', time: 'Oct 28 03:00 PM' },
    ],
    'Maintenance Team': [
      { id: 'mnt-1', sender: 'office', senderName: 'Maintenance Specialist', text: 'Hi! Regarding request #REQ-4402, our technician will arrive today between 2:00 PM - 4:00 PM.', time: 'Today 10:15 AM' },
      { id: 'mnt-2', sender: 'tenant', senderName: 'You', text: 'Thank you Marcus, I will be home to give access to the technician.', time: 'Today 10:30 AM' },
    ],
    'Accounting Office': [
      { id: 'acc-1', sender: 'office', senderName: 'Accounting Manager', text: 'November rent invoice for $1,850.00 is posted. Account balance is currently $0.00.', time: 'Nov 01 09:00 AM' },
      { id: 'acc-2', sender: 'tenant', senderName: 'You', text: 'Payment submitted via Auto-Debit ACH. Thanks Sarah!', time: 'Nov 01 09:20 AM' },
    ],
  });
  const [tenantReplyText, setTenantReplyText] = useState('');

  // + Compose Message Dialog State
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [composeRecipient, setComposeRecipient] = useState<MessageDepartment>('Property Manager Office');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeContent, setComposeContent] = useState('');
  const [showRecipientDropdown, setShowRecipientDropdown] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Profile & Permits Form States
  const [tenantFirstName, setTenantFirstName] = useState('Divyansh');
  const [tenantLastName, setTenantLastName] = useState('Pal');
  const [tenantName, setTenantName] = useState('Divyansh Pal');
  const [tenantEmail, setTenantEmail] = useState('dd1@gmail.com');
  const [tenantPhone, setTenantPhone] = useState('123456789');
  const [tenantLanguage, setTenantLanguage] = useState('English (US)');
  const [emergencyContact, setEmergencyContact] = useState('Robert Pal • (555) 918-0021');
  const [vehicleInfo, setVehicleInfo] = useState('Toyota Camry (2022)');

  // 3-Mode State Flow: 'view' | 'edit' | 'password'
  const [profileMode, setProfileMode] = useState<'view' | 'edit' | 'password'>('view');

  // Temporary Edit Form States
  const [editFirstName, setEditFirstName] = useState('Divyansh');
  const [editLastName, setEditLastName] = useState('Pal');
  const [editPhone, setEditPhone] = useState('123456789');
  const [editLanguage, setEditLanguage] = useState('English (US)');

  // Password Reset Form States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Permits State (Right Card)
  const [registeredVehicle, setRegisteredVehicle] = useState('Toyota Camry (2022)');
  const [registeredPet, setRegisteredPet] = useState('Golden Retriever (Dog)');
  const [permitsLanguage, setPermitsLanguage] = useState('English (US)');
  const [isEditingPermits, setIsEditingPermits] = useState(false);
  const [permitsSuccessMsg, setPermitsSuccessMsg] = useState<string | null>(null);

  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;
  const activeVisitorCount = visitorPasses.filter((v) => v.status === 'Active').length;
  const waitingPackageCount = packages.filter((p) => p.status === 'Awaiting Pickup').length;

  const currentTenantPdfInfo: TenantPdfInfo = React.useMemo(
    () => ({
      tenantName: tenantName || activeTenant?.fullName || 'Resident',
      tenantEmail: tenantEmail || activeTenant?.email || 'resident@skylineapartments.com',
      tenantPhone: tenantPhone || activeTenant?.phone || '(555) 000-0000',
      propertyName: activeTenant?.property || 'Skyline Apartments',
      propertyAddress: activeTenant
        ? `${activeTenant.property}, Unit ${activeTenant.unitNumber}`
        : '102 Ocean View Blvd, Miami, FL',
      unit: activeTenant ? `Unit ${activeTenant.unitNumber}` : 'Unit 1',
      monthlyRent: currentRentAmount,
      securityDeposit: activeTenant?.securityDeposit
        ? `${formatCurrency(activeTenant.securityDeposit)}`
        : currentRentAmount,
      leaseStart: activeTenant?.leaseStart || 'November 1, 2026',
      leaseEnd: activeTenant?.leaseEnd || 'October 31, 2027',
    }),
    [tenantName, tenantEmail, tenantPhone, activeTenant, currentRentAmount]
  );

  useEffect(() => {
    if (activeTenant) {
      setTenantFirstName(activeTenant.firstName || '');
      setTenantLastName(activeTenant.lastName || '');
      setTenantName(
        activeTenant.fullName || `${activeTenant.firstName} ${activeTenant.lastName}`.trim()
      );
      setTenantEmail(activeTenant.email || '');
      setTenantPhone(activeTenant.phone || '');
      setEditFirstName(activeTenant.firstName || '');
      setEditLastName(activeTenant.lastName || '');
      setEditPhone(activeTenant.phone || '');

      if (activeTenant.emergencyName) {
        setEmergencyContact(
          `${activeTenant.emergencyName} • ${activeTenant.emergencyPhone || ''}`
        );
      }
      if (activeTenant.vehicles && activeTenant.vehicles.length > 0) {
        const v = activeTenant.vehicles[0];
        setVehicleInfo(`${v.make} ${v.model} (${v.plate || ''})`);
        setRegisteredVehicle(`${v.make} ${v.model}`);
      }
      if (activeTenant.pets && activeTenant.pets.length > 0) {
        setRegisteredPet(
          `${activeTenant.pets[0].breed || ''} (${activeTenant.pets[0].type})`
        );
      }

      const bal = activeTenant.balanceDue || 0;
      const rent = activeTenant.monthlyRent || 1500;
      setCurrentRentAmount(`${formatCurrency(rent)}`);
      setOutstandingBalance(`${formatCurrency(bal)}`);
      setIsRentPaid(bal <= 0);
      setPayAmountInput(String(bal > 0 ? bal : rent));
      setDueDateText(
        bal > 0
          ? `Outstanding Balance: ${formatCurrency(bal)}`
          : `Due on Day ${activeTenant.rentDueDay || 1} of month`
      );

      // Scoped Ledger strictly for this tenant
      const myLedger = storeLedger.filter(
        (l) => l.resident.trim().toLowerCase() === activeTenant.fullName.trim().toLowerCase()
      );
      if (myLedger.length > 0) {
        setLedgerEntries(
          myLedger.map((l) => ({
            id: l.id,
            date: l.date,
            type: (l.entryType.includes('PAYMENT') || l.payment > 0
              ? 'Payment'
              : 'Invoice') as 'Invoice' | 'Payment',
            description: l.description,
            referenceNumber: l.refInvoiceNo || `REF-${l.id.slice(-6)}`,
            invoiceAmount: l.charge > 0 ? `$${l.charge.toFixed(2)}` : '$0.00',
            paymentAmount: l.payment > 0 ? `$${l.payment.toFixed(2)}` : '$0.00',
            additionalCharge: '$0.00',
            runningBalance: `$${l.balance.toFixed(2)}`,
            status: (l.payment > 0 ? 'Cleared' : 'Pending') as
              | 'Paid'
              | 'Cleared'
              | 'Pending',
          }))
        );
      }
    }
  }, [activeTenant, storeLedger]);

  // Handlers
  const handleOpenPayRent = () => {
    setPayModalStep('form');
    setPayOption('full');
    setPayAmountInput(isRentPaid ? '0.00' : '1850.00');
    setShowPayRentModal(true);
  };

  const handleClosePayModal = () => {
    setShowPayRentModal(false);
    setPayModalStep('form');
  };

  const handlePayRentSubmit = () => {
    if (numericPayAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid payment amount greater than $0.00.');
      return;
    }
    setPayModalStep('processing');
    setProcessingMsg('Initializing SSL handshaking...');

    setTimeout(() => {
      setProcessingMsg('Verifying payment signature with secure gateway (Stripe)...');
    }, 900);

    setTimeout(() => {
      setProcessingMsg('Settling ACH direct debit / card transaction with banking rails...');
    }, 1800);

    setTimeout(() => {
      const generatedReceipt = `RCP-${Math.floor(100000 + Math.random() * 900000)}-ZTR`;
      const generatedAuth = `AUTH-${Math.floor(100000 + Math.random() * 900000)}`;
      const now = new Date();
      const dateFormatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      const dateShort = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

      const methodLabel =
        payMethod === 'ach'
          ? `ACH Direct Transfer (${achBank} •••• ${achAccount.slice(-4) || '9822'})`
          : payMethod === 'credit'
          ? `Credit Card (•••• ${cardNum.slice(-4) || '4242'})`
          : `Debit Card (•••• ${cardNum.slice(-4) || '4242'})`;

      setLastPaymentResult({
        receiptNumber: generatedReceipt,
        methodLabel,
        paidAmount: `$${numericPayAmount.toFixed(2)}`,
        convenienceFee: `$${convenienceFee.toFixed(2)}`,
        totalCharged: `$${totalCharged.toFixed(2)}`,
        date: dateFormatted,
        authCode: generatedAuth,
      });

      // Update balances
      if (payOption === 'full' || remainingAfterPayment === 0) {
        setIsRentPaid(true);
        setCurrentRentAmount('$0.00');
        setOutstandingBalance('$0.00');
        setDueDateText('Paid in Full • Thank You!');
        setRentNoticeDismissed(true);
      } else {
        setCurrentRentAmount(`$${remainingAfterPayment.toFixed(2)}`);
        setOutstandingBalance(`$${remainingAfterPayment.toFixed(2)}`);
        setDueDateText(`Partial balance remaining: $${remainingAfterPayment.toFixed(2)}`);
      }

      // Prepend to Ledger
      const newLedgerItem: TenantLedgerEntry = {
        id: `led-${Date.now()}`,
        date: dateShort,
        type: 'Payment',
        description: `${methodLabel} Rent Payment (Ref #${generatedReceipt})`,
        referenceNumber: `#${generatedReceipt}`,
        invoiceAmount: '$0.00',
        paymentAmount: `$${numericPayAmount.toFixed(2)}`,
        additionalCharge: `$${convenienceFee.toFixed(2)}`,
        runningBalance: `$${remainingAfterPayment.toFixed(2)}`,
        status: 'Cleared',
      };
      setLedgerEntries((prev) => [newLedgerItem, ...prev]);

      // Prepend to Receipts
      const newReceiptItem: PaymentReceipt = {
        id: `pay-${Date.now()}`,
        date: dateShort,
        amount: `$${numericPayAmount.toFixed(2)}`,
        method: methodLabel,
        status: 'Paid',
        refNumber: generatedReceipt,
        period: `${now.toLocaleString('default', { month: 'long' })} ${now.getFullYear()} Rent`,
      };
      setReceiptsList((prev) => [newReceiptItem, ...prev]);

      setPayModalStep('receipt');
    }, 2600);
  };

  const handleGetAiDiyTips = () => {
    if (!repairTitle.trim() && !repairDesc.trim()) {
      Alert.alert('Describe Issue', 'Please enter a problem summary or description so AI can provide troubleshooting tips.');
      return;
    }
    setIsGeneratingAiTips(true);
    setTimeout(() => {
      const q = (repairTitle + ' ' + repairDesc).toLowerCase();
      let tips: string[] = [];
      if (q.includes('leak') || q.includes('water') || q.includes('sink') || q.includes('pipe') || q.includes('faucet') || q.includes('drain')) {
        tips = [
          'Step 1: Inspect the primary water shutoff valve directly under the fixture and turn clockwise to stop pressurized dripping.',
          'Step 2: Check the P-trap slip-joint nut and rubber washer; hand-tighten firmly if loose.',
          'Step 3: Clear any foreign objects or hair caught in the disposal blade or drain trap.',
        ];
      } else if (q.includes('ac') || q.includes('cool') || q.includes('heat') || q.includes('hvac') || q.includes('air')) {
        tips = [
          'Step 1: Check that the wall thermostat is switched to "COOL" at least 3 degrees below room temp.',
          'Step 2: Inspect the return air filter and vacuum or replace if clogged with dust lint.',
          'Step 3: Wait 5 minutes for the safety compressor circuit delay to recycle.',
        ];
      } else if (q.includes('light') || q.includes('power') || q.includes('electric') || q.includes('smoke') || q.includes('alarm') || q.includes('chirp')) {
        tips = [
          'Step 1: For smoke detectors, open the battery hatch and firmly reseat a fresh 9V lithium battery.',
          'Step 2: Check the apartment main breaker panel to verify if any circuit breaker has tripped.',
          'Step 3: Press and hold the circular detector test button for 5 seconds until you hear a reset chirp.',
        ];
      } else {
        tips = [
          'Step 1: Check if the dedicated power cord or electrical switch is firmly connected.',
          'Step 2: Clean any visible debris or dust obstructing the mechanism or hinges.',
          'Step 3: Reset power by turning off the appliance breaker switch for 60 seconds.',
        ];
      }
      setAiDiyTipsList(tips);
      setShowAiDiyTips(true);
      setIsGeneratingAiTips(false);
    }, 600);
  };

  const handleResolveWithAiTips = () => {
    setShowSubmitRepairModal(false);
    setShowAiDiyTips(false);
    setRepairTitle('');
    setRepairDesc('');
    Alert.alert(
      'Issue Fixed via AI DIY Tips! 🎉',
      'Congratulations! You fixed the issue yourself. Your ticket has been cancelled, saving time for you and the maintenance team.'
    );
  };

  const handleCreateRepairTicket = async () => {
    if (!repairTitle.trim()) {
      Alert.alert('Problem Summary Required', 'Please enter a problem summary title.');
      return;
    }
    const resolvedPropId =
      tenantPropertyId || tenantMeProfile?.leases?.[0]?.unit?.propertyId || '';
    if (!resolvedPropId) {
      Alert.alert('No Active Lease', 'An active lease on a property is required to submit a repair request.');
      return;
    }

    const priorityMap: Record<string, string> = {
      Low: 'LOW',
      Medium: 'MEDIUM',
      High: 'HIGH',
      Urgent: 'URGENT',
      Emergency: 'URGENT',
    };

    try {
      const res = await apiFetch('/api/v1/maintenance', {
        method: 'POST',
        body: JSON.stringify({
          propertyId: resolvedPropId,
          title: repairTitle.trim(),
          priority: priorityMap[repairPriority] || 'MEDIUM',
          description: repairDesc.trim() || `Preferred Window: ${repairPreferredWindow}`,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg = Array.isArray(err?.message) ? err.message[0] : err?.message || 'Could not submit repair request.';
        Alert.alert('Request Failed', msg);
        return;
      }
      const saved = await res.json();
      const newTicket: MaintenanceTicketItem = {
        id: saved.id,
        title: saved.title || repairTitle.trim(),
        category: saved.category || 'GENERAL',
        priority: repairPriority,
        status: 'New',
        preferredWindow: repairPreferredWindow,
        date: saved.createdAt ? String(saved.createdAt).slice(0, 10) : new Date().toISOString().slice(0, 10),
        desc: saved.description || repairDesc.trim() || 'No additional details provided.',
        techName: 'Pending Dispatch',
        eta: 'Scheduled within 24 hours',
        location: tenantMeProfile?.leases?.[0]?.unit?.property?.name || 'Leased Property',
        comments: [],
        urgency: repairPriority === 'Emergency' || repairPriority === 'Urgent' ? 'Urgent' : 'Standard',
        stage: 'submitted',
      };

      setTickets((prev) => [newTicket, ...prev]);
      setShowSubmitRepairModal(false);
      setShowAiDiyTips(false);
      setRepairTitle('');
      setRepairDesc('');
      setHasPhotoAttached(false);

      Alert.alert(
        'Service Request Registered!',
        `Ticket #${String(saved.id).slice(0, 8).toUpperCase()} has been persisted and sent to maintenance.`
      );
    } catch {
      Alert.alert('Network Error', 'Could not reach server to submit repair request.');
    }
  };

  const handleSendTicketComment = () => {
    if (!ticketNewCommentText.trim() || !selectedTicketForDetail) return;
    const newComment: TicketComment = {
      id: `tc-${Date.now()}`,
      sender: 'tenant',
      senderName: `${tenantName} (Resident)`,
      text: ticketNewCommentText.trim(),
      time: 'Just now',
    };
    const updatedTicket: MaintenanceTicketItem = {
      ...selectedTicketForDetail,
      comments: [...selectedTicketForDetail.comments, newComment],
    };
    setSelectedTicketForDetail(updatedTicket);
    setTickets((prev) =>
      prev.map((t) => (t.id === updatedTicket.id ? updatedTicket : t))
    );
    setTicketNewCommentText('');
  };

  const handleDownloadDoc = async (doc: TenantDoc) => {
    if (doc.hasFile === false) {
      Alert.alert(
        isES ? 'Archivo no disponible' : 'No Document File',
        isES
          ? 'Comuníquese con el administrador de su propiedad para cargar una copia.'
          : 'Please contact your property manager to upload a copy.'
      );
      return;
    }
    // Show top toast banner: Download Started
    setDownloadStartedToast(
      isES ? 'Descarga Iniciada • Por favor revise sus descargas.' : 'Download Started • Please check your downloads.'
    );
    setTimeout(() => {
      setDownloadStartedToast(null);
    }, 4500);

    // Actual PDF generation and download
    await downloadTenantDocumentPdf(doc, currentTenantPdfInfo);
  };

  const handlePickFile = () => {
    Alert.alert(
      'Select Document to Upload',
      'Supported formats: PDF, PNG, JPG, JPEG (Max 5 MB)',
      [
        {
          text: '📄 Renter_Insurance.pdf (1.4 MB)',
          onPress: () => {
            setSelectedFileName('Renter_Insurance.pdf');
            setSelectedFileSize('1.4 MB');
            if (!newDocTitle) setNewDocTitle('Renter Insurance Policy');
            setNewDocCategory("Renter's Insurance");
          },
        },
        {
          text: '🖼️ Aadhaar_Card.jpg (842 KB)',
          onPress: () => {
            setSelectedFileName('Aadhaar_Card.jpg');
            setSelectedFileSize('842 KB');
            if (!newDocTitle) setNewDocTitle('Aadhaar Card');
            setNewDocCategory('Identity Proof (Govt ID)');
          },
        },
        {
          text: '📄 Vehicle_RC_Certificate.pdf (1.2 MB)',
          onPress: () => {
            setSelectedFileName('Vehicle_RC_Certificate.pdf');
            setSelectedFileSize('1.2 MB');
            if (!newDocTitle) setNewDocTitle('Vehicle RC Certificate');
            setNewDocCategory('Other');
            setCustomDocCategory('Vehicle Documents');
          },
        },
        {
          text: '📄 Salary_Pay_Slip_Oct.pdf (920 KB)',
          onPress: () => {
            setSelectedFileName('Salary_Pay_Slip_Oct.pdf');
            setSelectedFileSize('920 KB');
            if (!newDocTitle) setNewDocTitle('Salary Slip Pay Stub');
            setNewDocCategory('Proof of Income');
          },
        },
        {
          text: '📄 Utility_Electricity_Bill.pdf (610 KB)',
          onPress: () => {
            setSelectedFileName('Utility_Electricity_Bill.pdf');
            setSelectedFileSize('610 KB');
            if (!newDocTitle) setNewDocTitle('Electricity Utility Bill');
            setNewDocCategory('Utility Bills');
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleUploadSubmit = () => {
    // 1. Validate file selected
    if (!selectedFileName) {
      Alert.alert('File Required', 'Please drag & drop or click to browse a document file (PDF, PNG, JPG up to 5MB).');
      return;
    }
    // 2. If title is empty, use original filename as document title (Rule 5.B)
    const effectiveTitle = newDocTitle.trim() || selectedFileName;

    // 3. Category & dynamic Other category (Rule 5.D)
    const finalCategory =
      newDocCategory === 'Other'
        ? (customDocCategory.trim() || 'Other')
        : newDocCategory;

    setIsUploadingDoc(true);
    setTimeout(() => {
      const fileName = selectedFileName;
      const fileSize = selectedFileSize || '1.4 MB';

      const newDoc: TenantDoc = {
        id: `doc-${Date.now()}`,
        title: fileName,
        category: finalCategory,
        size: fileSize,
        date: 'Nov 02, 2026',
        fileType: fileName.endsWith('.jpg') || fileName.endsWith('.png') || fileName.endsWith('.jpeg') ? 'image' : 'pdf',
        hasFile: true,
      };

      // Put newly uploaded document at top of the list (Rule 6.12)
      setDocumentsList((prev) => [newDoc, ...prev]);
      setIsUploadingDoc(false);
      setShowUploadDocModal(false);
      setNewDocTitle('');
      setSelectedFileName(null);
      setSelectedFileSize(null);
      setCustomDocCategory('');

      // Show top upload success banner (Panel 5)
      setUploadSuccessToast('Document uploaded successfully!');
      setTimeout(() => {
        setUploadSuccessToast(null);
      }, 4500);
    }, 900);
  };

    const handleSendDepartmentMessage = () => {
    if (!tenantReplyText.trim()) return;

    const now = new Date();
    const hours = now.getHours();
    const mins = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const timeStr = `${formattedHours}:${mins} ${ampm}`;

    const newMsg: DepartmentChatItem = {
      id: `reply-${Date.now()}`,
      sender: 'tenant',
      senderName: 'You',
      text: tenantReplyText.trim(),
      time: timeStr,
    };

    setDepartmentThreads((prev) => ({
      ...prev,
      [selectedDepartment]: [...(prev[selectedDepartment] || []), newMsg],
    }));
    setTenantReplyText('');
  };

  const handleComposeSubmit = () => {
    if (!composeSubject.trim()) {
      Alert.alert('Subject Required', 'Please enter an inquiry subject title.');
      return;
    }
    if (!composeContent.trim()) {
      Alert.alert('Message Required', 'Please enter your message inquiry.');
      return;
    }

    setIsSendingMessage(true);
    setTimeout(() => {
      const now = new Date();
      const hours = now.getHours();
      const mins = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const formattedHours = hours % 12 || 12;
      const timeStr = `${formattedHours}:${mins} ${ampm}`;

      const newMsg: DepartmentChatItem = {
        id: `msg-${Date.now()}`,
        sender: 'tenant',
        senderName: 'You',
        subject: composeSubject.trim(),
        text: composeContent.trim(),
        time: timeStr,
      };

      setDepartmentThreads((prev) => ({
        ...prev,
        [composeRecipient]: [...(prev[composeRecipient] || []), newMsg],
      }));
      setSelectedDepartment(composeRecipient);
      setMobileChatViewActive(true);
      setIsSendingMessage(false);
      setShowComposeModal(false);
      setComposeSubject('');
      setComposeContent('');
      setShowRecipientDropdown(false);
      Alert.alert(
        'Message Sent! ✉️',
        `Your inquiry has been dispatched to ${composeRecipient}. A notification has been triggered for the on-duty management desk.`
      );
    }, 600);
  };

  const handleOpenDirectSMS = (phoneNumber = '5550199') => {
    const url = `sms:${phoneNumber}`;
    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          Alert.alert('SMS Dispatch 💬', `Opening device SMS app to ${phoneNumber} (Apex Property Management Desk).`);
        }
      })
      .catch(() => {
        Alert.alert('SMS Dispatch 💬', `Opening device SMS app to ${phoneNumber} (Apex Property Management Desk).`);
      });
  };

  const handleOpenDirectEmail = (email = 'manager@apexpm.com') => {
    const url = `mailto:${email}?subject=Tenant%20Inquiry%20Unit%20202&body=Hello%20Apex%20Management%2C%0A%0A`;
    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          Alert.alert('Email Dispatch ✉️', `Opening mail client to ${email}.`);
        }
      })
      .catch(() => {
        Alert.alert('Email Dispatch ✉️', `Opening mail client to ${email}.`);
      });
  };

  const handleOpenDirectWhatsApp = (phone = '15555550199') => {
    const text = encodeURIComponent('Hi Property Manager, contacting you from Tenant Portal.');
    const url = `https://wa.me/${phone}?text=${text}`;
    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          Alert.alert('WhatsApp Dispatch 🟢', `Opening WhatsApp chat with Property Manager (+${phone}).`);
        }
      })
      .catch(() => {
        Alert.alert('WhatsApp Dispatch 🟢', `Opening WhatsApp chat with Property Manager (+${phone}).`);
      });
  };

  const isNoticeForTenant = (n: TenantNotification) => {
    const unitMatch = !n.targetUnit || n.targetUnit === '202';
    const residentMatch =
      !n.targetResident ||
      n.targetResident.toLowerCase().includes('divyansh') ||
      n.targetResident === tenantName;
    return unitMatch && residentMatch;
  };

  const handleNotificationTap = async (n: TenantNotification) => {
    // Mark selected notification as read on backend + local state
    setNotifications((prev) =>
      prev.map((item) => (item.id === n.id ? { ...item, read: true } : item))
    );
    setShowNotifModal(false);

    try {
      await apiFetch(`/api/v1/notifications/${n.id}/read`, { method: 'PATCH' });
    } catch {
      // Non-blocking: UI already optimistic and redirect continues
    }

    // Smart auto-redirect action to target module
    if (n.type === 'rent') {
      setActiveMenu('payments');
    } else if (n.type === 'maintenance') {
      setActiveMenu('maintenance');
    } else if (n.type === 'package') {
      setShowPackageModal(true);
    } else if (n.type === 'lease' || (n.title && n.title.toLowerCase().includes('lease'))) {
      setActiveMenu('lease');
    } else if (n.type === 'community') {
      setActiveMenu('documents');
    }
  };

  const handleMarkSingleNotificationRead = async (id: string, e?: any) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const prevSnapshot = notifications;
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
    try {
      const res = await apiFetch(`/api/v1/notifications/${id}/read`, { method: 'PATCH' });
      if (!res.ok) {
        setNotifications(prevSnapshot);
      }
    } catch {
      setNotifications(prevSnapshot);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    const prevSnapshot = notifications;
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      const res = await apiFetch('/api/v1/notifications/read-all', { method: 'PATCH' });
      if (!res.ok) {
        setNotifications(prevSnapshot);
        Alert.alert('Update Failed', 'Could not mark all notifications as read.');
        return;
      }
      Alert.alert('All Marked as Read ✓', 'All residency notifications have been marked as seen.');
    } catch {
      setNotifications(prevSnapshot);
      Alert.alert('Network Error', 'Unable to reach server to mark notifications as read.');
    }
  };

  const handleClearAllReadNotifications = () => {
    const unreadOnly = notifications.filter((n) => !n.read);
    const readCount = notifications.length - unreadOnly.length;
    if (readCount === 0) {
      Alert.alert('No Read Alerts', 'There are no read notifications to clear.');
      return;
    }
    setNotifications(unreadOnly);
    Alert.alert('Notifications Cleared 🗑️', `${readCount} archived notification(s) have been cleared.`);
  };

  const handleClearAllNotifications = () => {
    if (notifications.length === 0) {
      Alert.alert('No Alerts', 'Notification inbox is already empty.');
      return;
    }
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to remove all alerts from your residency notification center?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            // DELETE /portal/tenant/notifications
            setNotifications([]);
            Alert.alert('Notifications Cleared 🗑️', 'All residency alerts have been cleared.');
          },
        },
      ]
    );
  };

  const handleDeleteNotification = (id: string, e?: any) => {
    if (e && e.stopPropagation) e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleRestoreSampleNotifications = () => {
    setNotifications(INITIAL_NOTIFICATIONS);
    Alert.alert('Alerts Restored 🔔', 'Sample residency alerts have been reloaded.');
  };

    // Profile 3-Mode & Permits Handlers
  const handleStartEditProfile = () => {
    setEditFirstName(tenantFirstName);
    setEditLastName(tenantLastName);
    setEditPhone(tenantPhone);
    setEditLanguage(tenantLanguage);
    setProfileMode('edit');
  };

  const handleSaveProfile = async () => {
    if (!editFirstName.trim() || !editLastName.trim()) {
      Alert.alert('Required Fields', 'First Name and Last Name are required.');
      return;
    }
    if (!editPhone.trim()) {
      Alert.alert('Required Field', 'Phone number is required for emergency dispatch.');
      return;
    }

    const fullName = `${editFirstName.trim()} ${editLastName.trim()}`;
    try {
      const res = await apiFetch('/api/v1/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName,
          phone: editPhone.trim(),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        Alert.alert('Update Failed', err?.message || 'Could not update profile.');
        return;
      }
      setTenantFirstName(editFirstName.trim());
      setTenantLastName(editLastName.trim());
      setTenantName(fullName);
      setTenantPhone(editPhone.trim());
      setTenantLanguage(editLanguage);

      setProfileSuccessMsg('Tenant profile details updated successfully.');
      Alert.alert('Profile Saved', 'Tenant profile details updated successfully.');
      setProfileMode('view');

      setTimeout(() => {
        setProfileSuccessMsg(null);
      }, 4000);
    } catch {
      Alert.alert('Network Error', 'Could not reach server to update profile.');
    }
  };

  const handleStartResetPassword = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError(null);
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setProfileMode('password');
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword.trim()) {
      setPasswordError('Please enter your current active password.');
      return;
    }
    if (newPassword.trim().length < 8) {
      setPasswordError('New password must be at least 8 characters in length.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match. Please verify.');
      return;
    }

    try {
      const res = await apiFetch('/api/v1/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: currentPassword.trim(),
          newPassword: newPassword.trim(),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setPasswordError(err?.message || 'Password reset failed.');
        return;
      }
      setPasswordError(null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setProfileSuccessMsg('Password reset successfully!');
      Alert.alert('Password Updated', 'Your security password has been updated successfully.');

      setTimeout(() => {
        setProfileMode('view');
        setProfileSuccessMsg(null);
      }, 2500);
    } catch {
      setPasswordError('Network error updating password.');
    }
  };

  const handleSavePermits = () => {
    setIsEditingPermits(false);
    setVehicleInfo(registeredVehicle);
    setPermitsSuccessMsg('Permits and gate registration updated successfully.');
    Alert.alert('Permits Updated 🚗', 'Vehicle and pet records updated successfully.');
    setTimeout(() => {
      setPermitsSuccessMsg(null);
    }, 4000);
  };

  const handleCreateVisitorPass = async () => {
    if (!newGuestName.trim()) {
      Alert.alert('Guest Name Required', 'Please enter your guest name.');
      return;
    }
    try {
      const res = await apiFetch('/api/v1/tenants/services/gate-passes', {
        method: 'POST',
        body: JSON.stringify({
          visitorName: newGuestName.trim(),
          purpose: newGuestPlate.trim() ? `Vehicle: ${newGuestPlate.trim()}` : undefined,
          visitDate: new Date().toISOString().slice(0, 10),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg = Array.isArray(err?.message) ? err.message[0] : err?.message || 'Could not issue visitor pass.';
        Alert.alert('Visitor Pass Failed', msg);
        return;
      }
      const saved = await res.json();
      const newPass: VisitorPass = {
        id: saved.id,
        guestName: saved.visitorName || newGuestName.trim(),
        vehiclePlate: newGuestPlate.trim() || 'No Vehicle',
        validDate: saved.visitDate ? String(saved.visitDate).slice(0, 10) : 'Today (Valid 24h)',
        pin: saved.passCode || 'GP-PASS',
        status: 'Active',
      };
      setVisitorPasses((prev) => [newPass, ...prev]);
      setNewGuestName('');
      setNewGuestPlate('');
      Alert.alert(
        'Visitor Pass Issued!',
        `Guest: ${newPass.guestName}\nGate Code: ${newPass.pin}`
      );
    } catch {
      Alert.alert('Network Error', 'Could not reach server to issue visitor pass.');
    }
  };

  const handleAiAsk = (query: string) => {
    if (!query.trim()) return;
    const userMsg = { sender: 'user' as const, text: query.trim(), time: 'Just now' };
    let reply = "I'm checking our building resident handbook for you...";

    const q = query.toLowerCase();
    if (q.includes('gym') || q.includes('pool') || q.includes('hour')) {
      reply = 'The resident fitness center is open 24/7 using your smart door key fob. The rooftop swimming pool and sundeck are open daily from 7:00 AM to 10:00 PM.';
    } else if (q.includes('late') || q.includes('due') || q.includes('policy')) {
      reply = 'Rent is due on the 1st of every month. You receive a 5-day grace period until the 5th at 11:59 PM. On the 6th, a standard $50 late fee is automatically assessed.';
    } else if (q.includes('package') || q.includes('parcel') || q.includes('locker')) {
      reply = `You have ${waitingPackageCount} package awaiting pickup in Smart Parcel Locker #14. Your one-time access code is 8821.`;
    } else if (q.includes('visitor') || q.includes('parking') || q.includes('guest')) {
      reply = 'Guest parking spaces are located on Level P1 (spots marked G1-G20). Visitor passes are valid for 24 hours. Tap "Active Visitor Passes" on your dashboard to generate a gate PIN.';
    } else if (q.includes('maintenance') || q.includes('emergency') || q.includes('repair')) {
      reply = 'For emergency repairs (gas leak, flooding, electrical fire), please call the 24/7 on-call dispatcher at (555) 911-3829 immediately. For standard repairs, tap "Submit Repair Request" on your dashboard.';
    } else {
      reply = `Thank you for your question about "${query}". I have logged this request with your property manager Alex Rivera, and someone will follow up via in-app Messages shortly!`;
    }

    const aiMsg = { sender: 'ai' as const, text: reply, time: 'Just now' };
    setAiChatLog((prev) => [...prev, userMsg, aiMsg]);
    setAiInput('');
  };

  return (
    <View style={styles.rootContainer}>
      {/* ====================================================================
          1. TOP HERO & HEADER BAR (MATCHING SCREENSHOT)
          ==================================================================== */}
      {activeMenu === 'dashboard' ? (
        <View style={styles.heroBackground}>
          <Image
            source={HERO_BG}
            style={[StyleSheet.absoluteFill, styles.heroBackgroundImage]}
            resizeMode="cover"
          />
          <View style={styles.heroContentContainer}>
            {/* Header Bar with Global Drawer Trigger */}
            <View style={styles.heroHeaderBar}>
              <View style={styles.headerLeft}>
                <TouchableOpacity
                  onPress={() => drawerStore.open('Tenants')}
                  activeOpacity={0.7}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={{ marginRight: 6 }}
                >
                  <Ionicons name="menu" size={22} color="#1765F5" />
                </TouchableOpacity>
                <View style={styles.brandContainerRow}>
                  <View style={styles.brandBuildingIcon}>
                    <Ionicons name="business" size={20} color="#1765F5" />
                  </View>
                  <View style={{ marginLeft: 6 }}>
                    <Text style={styles.brandTitleText}>WhatsLandlord</Text>
                    <Text style={styles.brandSubtitleText}>{t('brandTitle')}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.headerRight}>
                {/* Notification Bell with Red Badge */}
                <TouchableOpacity
                  style={styles.heroIconButton}
                  onPress={() => setShowNotifModal(true)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="notifications-outline" size={18} color="#142544" />
                  {unreadNotifsCount > 0 && (
                    <View style={styles.heroNotifBadge}>
                      <Text style={styles.heroNotifBadgeText}>{unreadNotifsCount}</Text>
                    </View>
                  )}
                </TouchableOpacity>

                {/* User Profile Avatar Circle */}
                <TouchableOpacity
                  style={styles.heroAvatarCircle}
                  onPress={() => setActiveMenu('profile')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.heroAvatarText}>{activeTenant?.initials || 'DP'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Welcome Back Glassmorphic Card */}
            <View style={styles.welcomeGlassCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={styles.welcomeHomeIconWrap}>
                  <Ionicons name="home" size={22} color="#1765F5" />
                </View>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={styles.welcomeSub}>Welcome Back,</Text>
                  <Text style={styles.welcomeName}>{tenantName || 'Resident'}</Text>
                  <Text style={styles.welcomeNote} numberOfLines={1}>
                    {activeTenant
                      ? `${activeTenant.property} • Unit ${activeTenant.unitNumber}`
                      : "Here's your latest rental information and updates."}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      ) : (
        /* Subpages Top Header */
        <View style={styles.tenantSubHeaderBar}>
          <View style={styles.brandContainerRow}>
            <View style={styles.brandBuildingIcon}>
              <Ionicons name="business" size={20} color="#1765F5" />
            </View>
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.brandTitleText}>WhatsLandlord</Text>
              <Text style={styles.brandSubtitleText}>{t('brandTitle')}</Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            {/* Notification Bell with Dynamic Unread Badge */}
            <TouchableOpacity
              style={styles.heroIconButton}
              onPress={() => setShowNotifModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={19} color="#142544" />
              {unreadNotifsCount > 0 && (
                <View style={styles.heroNotifBadge}>
                  <Text style={styles.heroNotifBadgeText}>{unreadNotifsCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* User Profile Avatar Circle */}
            <TouchableOpacity
              style={styles.heroAvatarCircle}
              onPress={() => setActiveMenu('profile')}
              activeOpacity={0.7}
            >
              <Text style={styles.heroAvatarText}>{activeTenant?.initials || 'DP'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ====================================================================
          2. MAIN CONTENT CONTAINER (PAGES 1 TO 8)
          ==================================================================== */}
      <ScrollView
        style={styles.mainScrollView}
        contentContainerStyle={styles.mainScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeMenu === 'dashboard' && renderDashboardPage()}
        {activeMenu === 'lease' && renderLeasePage()}
        {activeMenu === 'payments' && renderPaymentsPage()}
        {activeMenu === 'maintenance' && renderMaintenancePage()}
        {activeMenu === 'documents' && renderDocumentsPage()}
        {activeMenu === 'messages' && renderMessagesPage()}
        {activeMenu === 'notifications' && renderNotificationsPage()}
        {activeMenu === 'profile' && renderProfilePage()}
      </ScrollView>

      {/* ====================================================================
          MODAL 1: 3-STEP ONLINE RENT PAYMENT MODAL (MATCHING SCREENSHOTS)
          ==================================================================== */}
      <Modal
        visible={showPayRentModal}
        transparent
        animationType="fade"
        onRequestClose={handleClosePayModal}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogCard, { maxHeight: '92%' }]}>
            {/* Modal Header */}
            <View style={styles.dialogHeader}>
              <View>
                <Text style={styles.dialogTitle}>Submit Rent Payment</Text>
                <Text style={styles.dialogSub}>Unit 202 • Skyline Metro Apartments</Text>
              </View>
              <TouchableOpacity onPress={handleClosePayModal}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
              {/* STEP 1: PAYMENT DETAILS & METHOD SELECTION */}
              {payModalStep === 'form' && (
                <View>
                  {/* Gateway Status Badge */}
                  <View style={styles.gatewayHeaderBox}>
                    <View style={styles.gatewayLeft}>
                      <Ionicons name="shield-checkmark" size={18} color="#166534" />
                      <View>
                        <Text style={styles.gatewayTitle}>Company Gateway (Option 2 Fallback)</Text>
                        <Text style={styles.gatewaySub}>Secured via STRIPE</Text>
                      </View>
                    </View>
                    <View style={styles.gatewayBadge}>
                      <Text style={styles.gatewayBadgeText}>Active</Text>
                    </View>
                  </View>

                  {/* 1. PAYMENT OPTION SELECTOR (PAY IN FULL VS PARTIAL) */}
                  <Text style={styles.fieldSectionLabel}>PAYMENT OPTION</Text>
                  <View style={styles.payOptionGrid}>
                    <TouchableOpacity
                      style={[
                        styles.payOptionBtn,
                        payOption === 'full' && styles.payOptionBtnActive,
                      ]}
                      onPress={() => {
                        setPayOption('full');
                        setPayAmountInput(isRentPaid ? '0.00' : '1850.00');
                      }}
                    >
                      <Text
                        style={[
                          styles.payOptionTitle,
                          payOption === 'full' && styles.payOptionTitleActive,
                        ]}
                      >
                        PAY IN FULL
                      </Text>
                      <Text style={styles.payOptionSub}>
                        {isRentPaid ? '$0.00' : '$1,850.00'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.payOptionBtn,
                        payOption === 'partial' && styles.payOptionBtnActive,
                      ]}
                      onPress={() => {
                        setPayOption('partial');
                        setPayAmountInput('900.00');
                      }}
                    >
                      <Text
                        style={[
                          styles.payOptionTitle,
                          payOption === 'partial' && styles.payOptionTitleActive,
                        ]}
                      >
                        PARTIAL PAYMENT
                      </Text>
                      <Text style={styles.payOptionSub}>Pay custom amount</Text>
                    </TouchableOpacity>
                  </View>

                  {/* 2. PAYMENT AMOUNT INPUT */}
                  <Text style={styles.fieldSectionLabel}>PAYMENT AMOUNT ($)</Text>
                  <TextInput
                    style={styles.payAmountInputBox}
                    keyboardType="decimal-pad"
                    value={payAmountInput}
                    onChangeText={setPayAmountInput}
                    placeholder="0.00"
                    placeholderTextColor="#94A3B8"
                  />
                  {payOption === 'partial' && (
                    <Text style={{ fontSize: 11, color: '#1765F5', marginTop: 4, fontWeight: '600' }}>
                      Remaining balance after this payment: ${remainingAfterPayment.toFixed(2)}
                    </Text>
                  )}

                  {/* 3. PAYMENT METHOD SELECTOR (3 OPTIONS) */}
                  <Text style={[styles.fieldSectionLabel, { marginTop: 14 }]}>PAYMENT METHOD</Text>
                  <View style={styles.method3Row}>
                    {/* Method 1: ACH Bank */}
                    <TouchableOpacity
                      style={[
                        styles.method3Card,
                        payMethod === 'ach' && styles.method3CardActive,
                      ]}
                      onPress={() => setPayMethod('ach')}
                    >
                      <Ionicons
                        name="business"
                        size={20}
                        color={payMethod === 'ach' ? '#1765F5' : '#64748B'}
                      />
                      <Text
                        style={[
                          styles.method3Title,
                          payMethod === 'ach' && styles.method3TitleActive,
                        ]}
                      >
                        ACH BANK
                      </Text>
                      <Text style={styles.method3Fee}>$0.00 fee</Text>
                    </TouchableOpacity>

                    {/* Method 2: Credit Card */}
                    <TouchableOpacity
                      style={[
                        styles.method3Card,
                        payMethod === 'credit' && styles.method3CardActive,
                      ]}
                      onPress={() => setPayMethod('credit')}
                    >
                      <Ionicons
                        name="card"
                        size={20}
                        color={payMethod === 'credit' ? '#1765F5' : '#64748B'}
                      />
                      <Text
                        style={[
                          styles.method3Title,
                          payMethod === 'credit' && styles.method3TitleActive,
                        ]}
                      >
                        CREDIT CARD
                      </Text>
                      <Text style={styles.method3Fee}>2.9% fee</Text>
                    </TouchableOpacity>

                    {/* Method 3: Debit Card */}
                    <TouchableOpacity
                      style={[
                        styles.method3Card,
                        payMethod === 'debit' && styles.method3CardActive,
                      ]}
                      onPress={() => setPayMethod('debit')}
                    >
                      <Ionicons
                        name="card-outline"
                        size={20}
                        color={payMethod === 'debit' ? '#1765F5' : '#64748B'}
                      />
                      <Text
                        style={[
                          styles.method3Title,
                          payMethod === 'debit' && styles.method3TitleActive,
                        ]}
                      >
                        DEBIT CARD
                      </Text>
                      <Text style={styles.method3Fee}>$4.99 fee</Text>
                    </TouchableOpacity>
                  </View>

                  {/* 4. METHOD DETAILS FORM */}
                  {payMethod === 'ach' && (
                    <View style={styles.methodFormContainer}>
                      <Text style={styles.methodFormHeader}>ACH BANK INFORMATION</Text>

                      <Text style={styles.inputFieldLabel}>ACCOUNT HOLDER NAME</Text>
                      <TextInput
                        style={styles.textInputBox}
                        value={achHolderName}
                        onChangeText={setAchHolderName}
                        placeholder="E.g., Jane Doe"
                        placeholderTextColor="#94A3B8"
                      />

                      <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.inputFieldLabel}>BANK NAME</Text>
                          <TextInput
                            style={styles.textInputBox}
                            value={achBank}
                            onChangeText={setAchBank}
                            placeholder="Chase / BoA / Wells"
                            placeholderTextColor="#94A3B8"
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.inputFieldLabel}>ACCOUNT TYPE</Text>
                          <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                            <TouchableOpacity
                              style={[
                                styles.smallChip,
                                achAccountType === 'Checking' && styles.smallChipActive,
                              ]}
                              onPress={() => setAchAccountType('Checking')}
                            >
                              <Text
                                style={[
                                  styles.smallChipText,
                                  achAccountType === 'Checking' && styles.smallChipTextActive,
                                ]}
                              >
                                Checking
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={[
                                styles.smallChip,
                                achAccountType === 'Savings' && styles.smallChipActive,
                              ]}
                              onPress={() => setAchAccountType('Savings')}
                            >
                              <Text
                                style={[
                                  styles.smallChipText,
                                  achAccountType === 'Savings' && styles.smallChipTextActive,
                                ]}
                              >
                                Savings
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>

                      <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.inputFieldLabel}>ROUTING NUMBER (9 DIGITS)</Text>
                          <TextInput
                            style={styles.textInputBox}
                            value={achRouting}
                            onChangeText={setAchRouting}
                            keyboardType="number-pad"
                            placeholder="9-digit routing"
                            placeholderTextColor="#94A3B8"
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.inputFieldLabel}>ACCOUNT NUMBER</Text>
                          <TextInput
                            style={styles.textInputBox}
                            value={achAccount}
                            onChangeText={setAchAccount}
                            keyboardType="number-pad"
                            placeholder="Account number"
                            placeholderTextColor="#94A3B8"
                          />
                        </View>
                      </View>
                    </View>
                  )}

                  {(payMethod === 'credit' || payMethod === 'debit') && (
                    <View style={styles.methodFormContainer}>
                      <Text style={styles.methodFormHeader}>
                        {payMethod === 'credit' ? 'CREDIT CARD INFORMATION' : 'DEBIT CARD INFORMATION'}
                      </Text>

                      <Text style={styles.inputFieldLabel}>CARDHOLDER NAME</Text>
                      <TextInput
                        style={styles.textInputBox}
                        value={cardHolder}
                        onChangeText={setCardHolder}
                        placeholder="Name on card"
                        placeholderTextColor="#94A3B8"
                      />

                      <Text style={styles.inputFieldLabel}>16-DIGIT CARD NUMBER</Text>
                      <TextInput
                        style={styles.textInputBox}
                        value={cardNum}
                        onChangeText={setCardNum}
                        keyboardType="number-pad"
                        placeholder="4242 4242 4242 4242"
                        placeholderTextColor="#94A3B8"
                      />

                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.inputFieldLabel}>EXPIRY (MM/YY)</Text>
                          <TextInput
                            style={styles.textInputBox}
                            value={cardExp}
                            onChangeText={setCardExp}
                            placeholder="12/28"
                            placeholderTextColor="#94A3B8"
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.inputFieldLabel}>CVV CODE</Text>
                          <TextInput
                            style={styles.textInputBox}
                            value={cardCvv}
                            onChangeText={setCardCvv}
                            keyboardType="number-pad"
                            placeholder="883"
                            placeholderTextColor="#94A3B8"
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.inputFieldLabel}>BILLING ZIP</Text>
                          <TextInput
                            style={styles.textInputBox}
                            value={cardZip}
                            onChangeText={setCardZip}
                            keyboardType="number-pad"
                            placeholder="10001"
                            placeholderTextColor="#94A3B8"
                          />
                        </View>
                      </View>
                    </View>
                  )}

                  {/* 5. FEE & TOTAL CALCULATION SUMMARY BOX */}
                  <View style={styles.calcBox}>
                    <View style={styles.calcRow}>
                      <Text style={styles.calcLabel}>Base Rent Amount</Text>
                      <Text style={styles.calcVal}>${numericPayAmount.toFixed(2)}</Text>
                    </View>
                    <View style={styles.calcRow}>
                      <Text style={styles.calcLabel}>
                        Convenience Fee ({payMethod === 'ach' ? 'ACH Free' : payMethod === 'credit' ? '2.9% Card' : '$4.99 Debit'})
                      </Text>
                      <Text style={styles.calcVal}>+${convenienceFee.toFixed(2)}</Text>
                    </View>
                    <View style={styles.calcTotalRow}>
                      <Text style={styles.calcTotalLabel}>Total Charge</Text>
                      <Text style={styles.calcTotalVal}>${totalCharged.toFixed(2)}</Text>
                    </View>
                    <View style={styles.calcSslBadge}>
                      <Ionicons name="shield-checkmark" size={13} color="#059669" />
                      <Text style={styles.calcSslText}>256-BIT SSL SECURED TRANSACTION</Text>
                    </View>
                  </View>

                  {/* 6. MODAL ACTION BUTTONS */}
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                    <TouchableOpacity
                      style={styles.dialogCancelBtn}
                      onPress={handleClosePayModal}
                    >
                      <Text style={styles.dialogCancelText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.primaryActionBtn, { flex: 2, paddingVertical: 12 }]}
                      activeOpacity={0.8}
                      onPress={handlePayRentSubmit}
                    >
                      <Ionicons name="lock-closed" size={15} color="#FFFFFF" />
                      <Text style={styles.primaryActionBtnText}>
                        Pay Rent (${totalCharged.toFixed(2)})
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* STEP 2: PROCESSING & GATEWAY VERIFICATION */}
              {payModalStep === 'processing' && (
                <View style={{ paddingVertical: 40, alignItems: 'center', gap: 16 }}>
                  <ActivityIndicator size="large" color="#1765F5" />
                  <View style={{ alignItems: 'center' }}>
                    <Text style={{ fontSize: 18, fontWeight: '800', color: '#142544' }}>
                      Securing Transaction...
                    </Text>
                    <Text style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>
                      Do not close or refresh this screen.
                    </Text>
                  </View>

                  <View style={styles.processingStatusCard}>
                    <Ionicons name="sync-outline" size={16} color="#1765F5" />
                    <Text style={styles.processingStatusText}>{processingMsg}</Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
                    <View style={styles.trustBadge}>
                      <Ionicons name="checkmark-circle" size={12} color="#059669" />
                      <Text style={styles.trustBadgeText}>Stripe Verified</Text>
                    </View>
                    <View style={styles.trustBadge}>
                      <Ionicons name="lock-closed" size={12} color="#059669" />
                      <Text style={styles.trustBadgeText}>PCI-DSS Level 1</Text>
                    </View>
                    <View style={styles.trustBadge}>
                      <Ionicons name="shield" size={12} color="#059669" />
                      <Text style={styles.trustBadgeText}>256-Bit SSL</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* STEP 3: INSTANT OFFICIAL PAYMENT RECEIPT */}
              {payModalStep === 'receipt' && lastPaymentResult && (
                <View style={{ paddingVertical: 10, gap: 14 }}>
                  <View style={{ alignItems: 'center', gap: 6 }}>
                    <View style={styles.receiptSuccessIconCircle}>
                      <Ionicons name="checkmark" size={32} color="#FFFFFF" />
                    </View>
                    <Text style={{ fontSize: 20, fontWeight: '900', color: '#142544' }}>
                      Payment Successful! 🎉
                    </Text>
                    <Text style={{ fontSize: 12, color: '#059669', fontWeight: '700' }}>
                      Official Digital Rent Receipt
                    </Text>
                  </View>

                  {/* Official Receipt Card */}
                  <View style={styles.receiptDetailsCard}>
                    <View style={styles.receiptBrandRow}>
                      <Text style={styles.receiptBrandName}>What'sLandlord Resident Services</Text>
                      <View style={styles.clearedStatusBadge}>
                        <Text style={styles.clearedStatusBadgeText}>Cleared</Text>
                      </View>
                    </View>

                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptFieldLabel}>Receipt Number</Text>
                      <Text style={styles.receiptFieldValueBold}>{lastPaymentResult.receiptNumber}</Text>
                    </View>

                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptFieldLabel}>Payment Method</Text>
                      <Text style={styles.receiptFieldValue}>{lastPaymentResult.methodLabel}</Text>
                    </View>

                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptFieldLabel}>Date & Time</Text>
                      <Text style={styles.receiptFieldValue}>{lastPaymentResult.date}</Text>
                    </View>

                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptFieldLabel}>Base Rent Paid</Text>
                      <Text style={styles.receiptFieldValue}>{lastPaymentResult.paidAmount}</Text>
                    </View>

                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptFieldLabel}>Convenience Fee</Text>
                      <Text style={styles.receiptFieldValue}>{lastPaymentResult.convenienceFee}</Text>
                    </View>

                    <View style={[styles.receiptDetailRow, { borderTopWidth: 1, borderTopColor: '#DCE6F5', paddingTop: 8, marginTop: 4 }]}>
                      <Text style={[styles.receiptFieldLabel, { fontWeight: '800', color: '#142544' }]}>Total Paid</Text>
                      <Text style={[styles.receiptFieldValueBold, { fontSize: 17, color: '#059669' }]}>
                        {lastPaymentResult.totalCharged}
                      </Text>
                    </View>

                    <View style={styles.receiptDetailRow}>
                      <Text style={styles.receiptFieldLabel}>Authorization Code</Text>
                      <Text style={[styles.receiptFieldValue, { fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' }]}>
                        {lastPaymentResult.authCode}
                      </Text>
                    </View>
                  </View>

                  {/* Receipt Action Buttons */}
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
                    <TouchableOpacity
                      style={[styles.exportBtn, { flex: 1, justifyContent: 'center', paddingVertical: 12 }]}
                      activeOpacity={0.7}
                      onPress={() =>
                        Alert.alert(
                          'Official Physical Print 🖨️',
                          `Receipt #${lastPaymentResult.receiptNumber} sent to system printer and saved as PDF.`
                        )
                      }
                    >
                      <Ionicons name="print-outline" size={16} color="#142544" />
                      <Text style={styles.exportBtnText}>Print Receipt</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.primaryActionBtn, { flex: 1, paddingVertical: 12 }]}
                      activeOpacity={0.8}
                      onPress={handleClosePayModal}
                    >
                      <Text style={styles.primaryActionBtnText}>Done / Close</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 1B: OFFICIAL FINANCIAL STATEMENT PRINT PREVIEW MODAL
          ==================================================================== */}
      <Modal
        visible={showPrintStatementModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPrintStatementModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.statementPrintPaper}>
            <View style={styles.dialogHeader}>
              <View>
                <Text style={styles.dialogTitle}>Official Account Statement</Text>
                <Text style={styles.dialogSub}>Unit 202 • Skyline Metro Apartments</Text>
              </View>
              <TouchableOpacity onPress={() => setShowPrintStatementModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 10 }}>
              {/* Statement Resident Header */}
              <View style={styles.statementMetaBox}>
                <View>
                  <Text style={{ fontSize: 13, fontWeight: '800', color: '#142544' }}>Resident: Divyansh Pal</Text>
                  <Text style={{ fontSize: 11, color: '#64748B' }}>Account No: WLL-TEN-2026-99214</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#142544' }}>Statement Period</Text>
                  <Text style={{ fontSize: 11, color: '#64748B' }}>YTD 2026 (Jan 1 - Oct 29)</Text>
                </View>
              </View>

              {/* Statement Ledger Table */}
              <View style={{ borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 8, marginVertical: 12, overflow: 'hidden' }}>
                <View style={[styles.tableHeaderRow, { backgroundColor: '#F8FAFC' }]}>
                  <Text style={[styles.tableHeaderCell, { width: 80 }]}>DATE</Text>
                  <Text style={[styles.tableHeaderCell, { width: 70 }]}>TYPE</Text>
                  <Text style={[styles.tableHeaderCell, { flex: 1 }]}>DESCRIPTION</Text>
                  <Text style={[styles.tableHeaderCell, { width: 80, textAlign: 'right' }]}>AMOUNT</Text>
                  <Text style={[styles.tableHeaderCell, { width: 75, textAlign: 'right' }]}>BALANCE</Text>
                </View>

                {ledgerEntries.map((row) => (
                  <View key={row.id} style={styles.tableBodyRow}>
                    <Text style={[styles.tableCellText, { width: 80, fontSize: 11, color: '#64748B' }]}>{row.date}</Text>
                    <Text style={[styles.tableCellText, { width: 70, fontSize: 10, fontWeight: '700' }]}>{row.type}</Text>
                    <Text style={[styles.tableCellText, { flex: 1, fontSize: 11, fontWeight: '600' }]} numberOfLines={1}>
                      {row.description}
                    </Text>
                    <Text
                      style={[
                        styles.tableCellText,
                        {
                          width: 80,
                          textAlign: 'right',
                          fontWeight: '700',
                          color: row.type === 'Payment' ? '#059669' : '#142544',
                        },
                      ]}
                    >
                      {row.type === 'Payment' ? `+${row.paymentAmount}` : row.invoiceAmount}
                    </Text>
                    <Text style={[styles.tableCellText, { width: 75, textAlign: 'right', fontWeight: '800' }]}>
                      {row.runningBalance}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Statement Totals */}
              <View style={styles.calcBox}>
                <View style={styles.calcRow}>
                  <Text style={styles.calcLabel}>Total Billed YTD</Text>
                  <Text style={styles.calcVal}>$7,400.00</Text>
                </View>
                <View style={styles.calcRow}>
                  <Text style={styles.calcLabel}>Total Payments Settled</Text>
                  <Text style={[styles.calcVal, { color: '#059669' }]}>
                    {isRentPaid ? '$7,400.00' : '$5,550.00'}
                  </Text>
                </View>
                <View style={styles.calcTotalRow}>
                  <Text style={styles.calcTotalLabel}>Current Ending Balance</Text>
                  <Text style={[styles.calcTotalVal, isRentPaid && { color: '#059669' }]}>
                    {isRentPaid ? '$0.00' : '$1,850.00'}
                  </Text>
                </View>
              </View>

              {/* Official Seal & Buttons */}
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                <TouchableOpacity
                  style={[styles.exportBtn, { flex: 1, justifyContent: 'center', paddingVertical: 12 }]}
                  activeOpacity={0.7}
                  onPress={() =>
                    Alert.alert(
                      'Statement Printed 🖨️',
                      'Statement sent to system printer in A4 portrait format.'
                    )
                  }
                >
                  <Ionicons name="print" size={16} color="#142544" />
                  <Text style={styles.exportBtnText}>Print A4 Statement</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.primaryActionBtn, { flex: 1, paddingVertical: 12 }]}
                  activeOpacity={0.8}
                  onPress={() => setShowPrintStatementModal(false)}
                >
                  <Text style={styles.primaryActionBtnText}>Close Preview</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 2: SUBMIT REPAIR REQUEST MODAL (MATCHING SCREENSHOT 2)
          ==================================================================== */}
      <Modal
        visible={showSubmitRepairModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowSubmitRepairModal(false);
          setShowAiDiyTips(false);
        }}
      >
        <View style={styles.maintModalOverlay}>
          <View style={styles.submitRepairModalCard}>
            {/* Header Matching Screenshot 2 */}
            <View style={styles.submitRepairModalHeader}>
              <View style={styles.submitRepairIconBox}>
                <Ionicons name="construct" size={24} color="#1765F5" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.submitRepairTitle}>Submit Repair Request</Text>
                <Text style={styles.submitRepairSub}>
                  Let us know about the issue and we'll take care of it.
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setShowSubmitRepairModal(false);
                  setShowAiDiyTips(false);
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={22} color="#142544" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 4 }}>
              {/* Field 1: Problem Summary */}
              <Text style={styles.repairFieldLabel}>Problem Summary</Text>
              <TextInput
                style={styles.repairInput}
                placeholder="E.g., Dishwasher kitchen leakage"
                placeholderTextColor="#94A3B8"
                value={repairTitle}
                onChangeText={setRepairTitle}
              />

              {/* Row: Priority Level & Preferred Visit Window (2 Columns Side by Side) */}
              <View style={styles.repairTwoColsRow}>
                {/* Column 1: Priority Level */}
                <View style={{ flex: 1 }}>
                  <Text style={styles.repairFieldLabel}>Priority Level</Text>
                  <TouchableOpacity
                    style={styles.repairDropdownTrigger}
                    activeOpacity={0.75}
                    onPress={() => setShowPriorityPickerModal(true)}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                      <Ionicons name="alert-circle" size={17} color="#1765F5" />
                      <Text style={styles.repairDropdownTriggerText} numberOfLines={1}>
                        {repairPriority}
                      </Text>
                    </View>
                    <Ionicons name="chevron-down" size={16} color="#142544" />
                  </TouchableOpacity>
                </View>

                {/* Column 2: Preferred Visit Window */}
                <View style={{ flex: 1 }}>
                  <Text style={styles.repairFieldLabel}>Preferred Visit Window</Text>
                  <TouchableOpacity
                    style={styles.repairDropdownTrigger}
                    activeOpacity={0.75}
                    onPress={() => setShowWindowPickerModal(true)}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                      <Ionicons name="calendar-outline" size={17} color="#1765F5" />
                      <Text style={styles.repairDropdownTriggerText} numberOfLines={1}>
                        {repairPreferredWindow.replace(/ \(.*\)/, '') || 'E.g., Mon/Wed Morning'}
                      </Text>
                    </View>
                    <Ionicons name="chevron-down" size={16} color="#142544" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Field 3: In-Depth Description */}
              <Text style={[styles.repairFieldLabel, { marginTop: 14 }]}>In-Depth Description</Text>
              <View style={styles.repairTextareaWrapper}>
                <TextInput
                  style={styles.repairTextarea}
                  placeholder="Describe what occurred, exact locations, and appliance models..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={4}
                  value={repairDesc}
                  onChangeText={setRepairDesc}
                />
                {/* Subtle resize grip lines in bottom right */}
                <View style={styles.resizeGripHint}>
                  <View style={styles.resizeGripLine} />
                  <View style={[styles.resizeGripLine, { width: 8 }]} />
                  <View style={[styles.resizeGripLine, { width: 4 }]} />
                </View>
              </View>

              {/* 🤖 Built-in AI DIY Troubleshooting Feature */}
              <View style={{ marginTop: 12 }}>
                <TouchableOpacity
                  style={styles.aiDiyTriggerPill}
                  activeOpacity={0.8}
                  onPress={handleGetAiDiyTips}
                  disabled={isGeneratingAiTips}
                >
                  <Ionicons name="sparkles" size={15} color="#7C3AED" />
                  <Text style={styles.aiDiyTriggerPillText}>
                    {isGeneratingAiTips ? 'AI Analyzing Diagnosis...' : 'Get AI DIY Tips ✨'}
                  </Text>
                </TouchableOpacity>

                {showAiDiyTips && (
                  <View style={styles.aiDiyGoldenBox}>
                    <View style={styles.aiDiyGoldenHeader}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                        <Ionicons name="bulb" size={16} color="#D97706" />
                        <Text style={styles.aiDiyGoldenTitle}>AI DIY RECOMMENDATIONS</Text>
                      </View>
                      <TouchableOpacity onPress={() => setShowAiDiyTips(false)}>
                        <Ionicons name="close" size={16} color="#64748B" />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.aiDiyGoldenSub}>
                      Try these 3 quick checks before scheduling a technician dispatch:
                    </Text>

                    <View style={{ gap: 6, marginVertical: 8 }}>
                      {aiDiyTipsList.map((tip, idx) => (
                        <View key={idx} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                          <View style={styles.aiTipNumberCircle}>
                            <Text style={styles.aiTipNumberText}>{idx + 1}</Text>
                          </View>
                          <Text style={styles.aiTipText}>{tip}</Text>
                        </View>
                      ))}
                    </View>

                    {/* Quick Resolution Button */}
                    <TouchableOpacity
                      style={styles.issueFixedBtn}
                      activeOpacity={0.8}
                      onPress={handleResolveWithAiTips}
                    >
                      <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                      <Text style={styles.issueFixedBtnText}>✓ Issue Fixed! Cancel Ticket</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* Modal Action Buttons: Cancel and Submit (Matching Screenshot 2) */}
              <View style={styles.submitRepairFooterRow}>
                <TouchableOpacity
                  style={styles.repairCancelBtn}
                  activeOpacity={0.75}
                  onPress={() => {
                    setShowSubmitRepairModal(false);
                    setShowAiDiyTips(false);
                  }}
                >
                  <Text style={styles.repairCancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.repairSubmitBtn}
                  activeOpacity={0.85}
                  onPress={handleCreateRepairTicket}
                >
                  <Ionicons name="paper-plane" size={15} color="#FFFFFF" />
                  <Text style={styles.repairSubmitBtnText}>Submit Request</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Priority Picker Dropdown Modal */}
      <Modal
        visible={showPriorityPickerModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPriorityPickerModal(false)}
      >
        <TouchableOpacity
          style={styles.maintModalOverlay}
          activeOpacity={1}
          onPress={() => setShowPriorityPickerModal(false)}
        >
          <View style={[styles.dialogCard, { maxWidth: 360, gap: 8 }]}>
            <Text style={[styles.dialogTitle, { fontSize: 16 }]}>Select Priority Level</Text>
            {[
              { val: 'Low', label: '🟢 Low (Routine / Cosmetic)' },
              { val: 'Medium', label: '🔵 Medium (Standard Service)' },
              { val: 'High', label: '🟡 High (Urgent Attention)' },
              { val: 'Emergency', label: '🔴 Urgent / Emergency (Safety / Active Leak)' },
            ].map((item) => (
              <TouchableOpacity
                key={item.val}
                style={[
                  styles.pickerOptionItem,
                  repairPriority === item.val && styles.pickerOptionItemActive,
                ]}
                onPress={() => {
                  setRepairPriority(item.val as any);
                  setShowPriorityPickerModal(false);
                }}
              >
                <Text
                  style={[
                    styles.pickerOptionItemText,
                    repairPriority === item.val && styles.pickerOptionItemTextActive,
                  ]}
                >
                  {item.label}
                </Text>
                {repairPriority === item.val && (
                  <Ionicons name="checkmark" size={16} color="#1765F5" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Preferred Window Picker Dropdown Modal */}
      <Modal
        visible={showWindowPickerModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowWindowPickerModal(false)}
      >
        <TouchableOpacity
          style={styles.maintModalOverlay}
          activeOpacity={1}
          onPress={() => setShowWindowPickerModal(false)}
        >
          <View style={[styles.dialogCard, { maxWidth: 380, gap: 8 }]}>
            <Text style={[styles.dialogTitle, { fontSize: 16 }]}>Preferred Visit Window</Text>
            {[
              'Monday (Morning 8am - 12pm)',
              'Monday (Afternoon 12pm - 5pm)',
              'Mon/Wed Morning',
              'Tue/Thu Afternoon',
              'Friday Flexible',
              'Weekend (Flexible)',
              'Anytime / Emergency',
            ].map((win) => (
              <TouchableOpacity
                key={win}
                style={[
                  styles.pickerOptionItem,
                  repairPreferredWindow === win && styles.pickerOptionItemActive,
                ]}
                onPress={() => {
                  setRepairPreferredWindow(win);
                  setShowWindowPickerModal(false);
                }}
              >
                <Text
                  style={[
                    styles.pickerOptionItemText,
                    repairPreferredWindow === win && styles.pickerOptionItemTextActive,
                  ]}
                >
                  {win}
                </Text>
                {repairPreferredWindow === win && (
                  <Ionicons name="checkmark" size={16} color="#1765F5" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Filter Modal for Status & Priority */}
      <Modal
        visible={showFilterModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.maintModalOverlay}>
          <View style={[styles.dialogCard, { maxWidth: 420 }]}>
            <View style={styles.dialogHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="options-outline" size={20} color="#1765F5" />
                <Text style={styles.dialogTitle}>Filter Requests</Text>
              </View>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 14, marginVertical: 10 }}>
              <View>
                <Text style={styles.inputFieldLabel}>STATUS</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                  {(['All', 'In Progress', 'Completed', 'Assigned', 'New'] as const).map((st) => (
                    <TouchableOpacity
                      key={st}
                      style={[
                        styles.filterChipItem,
                        selectedStatusFilter === st && styles.filterChipItemActive,
                      ]}
                      onPress={() => setSelectedStatusFilter(st)}
                    >
                      <Text
                        style={[
                          styles.filterChipItemText,
                          selectedStatusFilter === st && styles.filterChipItemTextActive,
                        ]}
                      >
                        {st}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View>
                <Text style={styles.inputFieldLabel}>PRIORITY</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                  {(['All', 'Emergency', 'High', 'Medium', 'Low'] as const).map((pr) => (
                    <TouchableOpacity
                      key={pr}
                      style={[
                        styles.filterChipItem,
                        selectedPriorityFilter === pr && styles.filterChipItemActive,
                      ]}
                      onPress={() => setSelectedPriorityFilter(pr)}
                    >
                      <Text
                        style={[
                          styles.filterChipItemText,
                          selectedPriorityFilter === pr && styles.filterChipItemTextActive,
                        ]}
                      >
                        {pr}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <TouchableOpacity
                style={styles.dialogCancelBtn}
                onPress={() => {
                  setSelectedStatusFilter('All');
                  setSelectedPriorityFilter('All');
                  setShowFilterModal(false);
                }}
              >
                <Text style={styles.dialogCancelText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryActionBtn, { flex: 2 }]}
                onPress={() => setShowFilterModal(false)}
              >
                <Text style={styles.primaryActionBtnText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 2B: TICKET DETAIL & LIVE CHAT DIALOG (EYE ICON CLICK FLOW)
          ==================================================================== */}
      <Modal
        visible={showTicketDetailModal && selectedTicketForDetail !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTicketDetailModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogCard, { maxHeight: '92%' }]}>
            {selectedTicketForDetail && (
              <>
                {/* Header */}
                <View style={styles.dialogHeader}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={styles.ticketIdBadge}>#{selectedTicketForDetail.id}</Text>
                      <View
                        style={[
                          styles.ticketStatusBadge,
                          selectedTicketForDetail.status === 'Completed'
                            ? styles.statusBadgeCompleted
                            : selectedTicketForDetail.status === 'In Progress'
                            ? styles.statusBadgeProgress
                            : selectedTicketForDetail.status === 'Assigned'
                            ? styles.statusBadgeAssigned
                            : styles.statusBadgeNew,
                        ]}
                      >
                        <Text
                          style={[
                            styles.ticketStatusBadgeText,
                            selectedTicketForDetail.status === 'Completed'
                              ? styles.statusTextCompleted
                              : selectedTicketForDetail.status === 'In Progress'
                              ? styles.statusTextProgress
                              : selectedTicketForDetail.status === 'Assigned'
                              ? styles.statusTextAssigned
                              : styles.statusTextNew,
                          ]}
                        >
                          {selectedTicketForDetail.status}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.ticketPriorityBadge,
                          selectedTicketForDetail.priority === 'Urgent' || selectedTicketForDetail.priority === 'Emergency'
                            ? styles.priorityBadgeUrgent
                            : selectedTicketForDetail.priority === 'High'
                            ? styles.priorityBadgeHigh
                            : styles.priorityBadgeMedium,
                        ]}
                      >
                        <Text style={styles.ticketPriorityBadgeText}>
                          {selectedTicketForDetail.priority}
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.dialogTitle, { marginTop: 6 }]} numberOfLines={2}>
                      {selectedTicketForDetail.title}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setShowTicketDetailModal(false)}>
                    <Ionicons name="close-circle" size={24} color="#94A3B8" />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
                  {/* Location & Metadata Card */}
                  <View style={styles.ticketMetaCard}>
                    <View style={styles.ticketMetaRow}>
                      <Text style={styles.ticketMetaLabel}>LOCATION</Text>
                      <Text style={styles.ticketMetaVal}>{selectedTicketForDetail.location}</Text>
                    </View>
                    <View style={styles.ticketMetaRow}>
                      <Text style={styles.ticketMetaLabel}>SUBMITTED DATE</Text>
                      <Text style={styles.ticketMetaVal}>{selectedTicketForDetail.date}</Text>
                    </View>
                    <View style={styles.ticketMetaRow}>
                      <Text style={styles.ticketMetaLabel}>PREFERRED WINDOW</Text>
                      <Text style={styles.ticketMetaVal}>{selectedTicketForDetail.preferredWindow}</Text>
                    </View>
                    <View style={styles.ticketMetaRow}>
                      <Text style={styles.ticketMetaLabel}>ASSIGNED TECH</Text>
                      <Text style={[styles.ticketMetaVal, { color: '#1765F5', fontWeight: '800' }]}>
                        👷 {selectedTicketForDetail.techName}
                      </Text>
                    </View>
                    <View style={styles.ticketMetaRow}>
                      <Text style={styles.ticketMetaLabel}>DISPATCH ETA</Text>
                      <Text style={[styles.ticketMetaVal, { color: '#059669', fontWeight: '800' }]}>
                        {selectedTicketForDetail.eta}
                      </Text>
                    </View>
                  </View>

                  {/* Problem Description */}
                  <Text style={[styles.fieldSectionLabel, { marginTop: 12 }]}>DETAILED DIAGNOSTICS</Text>
                  <View style={styles.ticketDescBox}>
                    <Text style={styles.ticketDescContent}>{selectedTicketForDetail.desc}</Text>
                  </View>

                  {/* Resolution Notes (If Completed or Available) */}
                  {selectedTicketForDetail.resolutionNotes && (
                    <View style={{ marginTop: 12 }}>
                      <Text style={styles.fieldSectionLabel}>RESOLUTION NOTES (COMPLETED WORK)</Text>
                      <View style={styles.resolutionBox}>
                        <Ionicons name="checkmark-done-circle" size={18} color="#059669" />
                        <Text style={styles.resolutionText}>
                          {selectedTicketForDetail.resolutionNotes}
                        </Text>
                      </View>
                    </View>
                  )}

                  {/* Live Discussion & In-Ticket Chat Thread */}
                  <Text style={[styles.fieldSectionLabel, { marginTop: 14 }]}>
                    LIVE DISCUSSION & COMMENTS ({selectedTicketForDetail.comments?.length || 0})
                  </Text>
                  <View style={styles.ticketChatContainer}>
                    {selectedTicketForDetail.comments?.map((c) => {
                      const isMe = c.sender === 'tenant';
                      return (
                        <View
                          key={c.id}
                          style={[
                            styles.ticketChatBubble,
                            isMe ? styles.ticketChatBubbleMe : styles.ticketChatBubbleStaff,
                          ]}
                        >
                          <View style={styles.ticketChatSenderRow}>
                            <Text
                              style={[
                                styles.ticketChatSenderName,
                                isMe ? styles.ticketChatSenderNameMe : styles.ticketChatSenderNameStaff,
                              ]}
                            >
                              {c.senderName}
                            </Text>
                            <Text style={styles.ticketChatTime}>{c.time}</Text>
                          </View>
                          <Text
                            style={[
                              styles.ticketChatText,
                              isMe ? styles.ticketChatTextMe : styles.ticketChatTextStaff,
                            ]}
                          >
                            {c.text}
                          </Text>
                        </View>
                      );
                    })}

                    {/* Chat Input Box */}
                    <View style={styles.ticketChatInputRow}>
                      <TextInput
                        style={styles.ticketChatInput}
                        placeholder="Type your question or update..."
                        placeholderTextColor="#94A3B8"
                        value={ticketNewCommentText}
                        onChangeText={setTicketNewCommentText}
                      />
                      <TouchableOpacity
                        style={styles.ticketChatSendBtn}
                        onPress={handleSendTicketComment}
                      >
                        <Ionicons name="send" size={14} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Direct Emergency Contact Shortcuts (3 Buttons) */}
                  <Text style={[styles.fieldSectionLabel, { marginTop: 14 }]}>
                    DIRECT EMERGENCY CONTACT SHORTCUTS
                  </Text>
                  <View style={styles.contactShortcutsRow}>
                    {/* 1. SMS */}
                    <TouchableOpacity
                      style={styles.contactShortcutBtn}
                      onPress={() =>
                        Alert.alert(
                          'SMS Dispatch 💬',
                          `Composing SMS text to Property Supervisor for Ticket #${selectedTicketForDetail.id}.`
                        )
                      }
                    >
                      <Ionicons name="chatbubble-ellipses" size={15} color="#1765F5" />
                      <Text style={styles.contactShortcutBtnText}>SMS Supervisor</Text>
                    </TouchableOpacity>

                    {/* 2. Email */}
                    <TouchableOpacity
                      style={styles.contactShortcutBtn}
                      onPress={() =>
                        Alert.alert(
                          'Email Dispatch ✉️',
                          `Direct email to maintenance@apexpm.com for Ticket #${selectedTicketForDetail.id}.`
                        )
                      }
                    >
                      <Ionicons name="mail" size={15} color="#D97706" />
                      <Text style={styles.contactShortcutBtnText}>Email Team</Text>
                    </TouchableOpacity>

                    {/* 3. WhatsApp */}
                    <TouchableOpacity
                      style={[styles.contactShortcutBtn, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}
                      onPress={() =>
                        Alert.alert(
                          'WhatsApp Dispatch 🟢',
                          `Launching WhatsApp chat with on-duty technician Marcus Vance for Ticket #${selectedTicketForDetail.id}.`
                        )
                      }
                    >
                      <Ionicons name="logo-whatsapp" size={15} color="#059669" />
                      <Text style={[styles.contactShortcutBtnText, { color: '#059669' }]}>WhatsApp</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 2C: UPLOAD NEW DOCUMENT MODAL (MOBILE APPLICATION UI)
          ==================================================================== */}
      <Modal
        visible={showUploadDocModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isUploadingDoc) setShowUploadDocModal(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogCard, { maxHeight: '92%' }]}>
            <View style={styles.dialogHeader}>
              <Text style={styles.dialogTitle}>Upload New Document</Text>
              <TouchableOpacity
                onPress={() => {
                  if (!isUploadingDoc) setShowUploadDocModal(false);
                }}
              >
                <Ionicons name="close" size={22} color="#142544" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
              {/* A. File Upload Area (Dashed box) */}
              <TouchableOpacity
                style={styles.fileDropzoneMobile}
                activeOpacity={0.8}
                onPress={handlePickFile}
              >
                <Ionicons name="cloud-upload-outline" size={40} color="#1765F5" />
                <Text style={styles.dropzoneTitleMobile}>Drag and drop file here or click to browse</Text>
                <Text style={styles.dropzoneSubMobile}>PDF, PNG, JPG, JPEG up to 5MB</Text>

                {/* Selected File Card (Panel 3) */}
                {selectedFileName && (
                  <View style={styles.selectedFilePillCard}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                      <View style={selectedFileName.endsWith('.jpg') || selectedFileName.endsWith('.png') ? styles.docIconImgBadge : styles.docIconPdfBadge}>
                        <Ionicons
                          name={selectedFileName.endsWith('.jpg') || selectedFileName.endsWith('.png') ? 'image' : 'document-text'}
                          size={16}
                          color={selectedFileName.endsWith('.jpg') || selectedFileName.endsWith('.png') ? '#1765F5' : '#EF4444'}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.selectedFileNameText} numberOfLines={1}>{selectedFileName}</Text>
                        <Text style={styles.selectedFileSizeText}>{selectedFileSize || '1.4 MB'}</Text>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
                      <Text style={styles.changeFileLinkText}>Change File</Text>
                    </View>
                  </View>
                )}
              </TouchableOpacity>

              {/* B. Document Title Input */}
              <Text style={styles.formSectionLabel}>Document Title *</Text>
              <TextInput
                style={styles.mobileFormInput}
                placeholder="E.g., Renter Insurance Policy"
                placeholderTextColor="#94A3B8"
                value={newDocTitle}
                onChangeText={setNewDocTitle}
              />

              {/* C. Category Dropdown Selector */}
              <Text style={styles.formSectionLabel}>Category *</Text>
              <TouchableOpacity
                style={styles.mobileCategorySelectorBtn}
                activeOpacity={0.8}
                onPress={() => setShowUploadCategoryPicker(!showUploadCategoryPicker)}
              >
                <Text style={styles.mobileCategorySelectorText}>{newDocCategory}</Text>
                <Ionicons name={showUploadCategoryPicker ? 'chevron-up' : 'chevron-down'} size={18} color="#64748B" />
              </TouchableOpacity>

              {/* Category Options List */}
              {showUploadCategoryPicker && (
                <View style={styles.uploadCatPickerMenu}>
                  {[
                    'Rental Agreement',
                    'Identity Proof (Govt ID)',
                    'Proof of Income',
                    'Utility Bills',
                    "Renter's Insurance",
                    'Other',
                  ].map((cat) => {
                    const isSelected = newDocCategory === cat;
                    return (
                      <TouchableOpacity
                        key={cat}
                        style={[styles.uploadCatPickerItem, isSelected && styles.uploadCatPickerItemActive]}
                        onPress={() => {
                          setNewDocCategory(cat);
                          setShowUploadCategoryPicker(false);
                        }}
                      >
                        <Text style={[styles.uploadCatPickerText, isSelected && styles.uploadCatPickerTextActive]}>
                          {cat}
                        </Text>
                        {isSelected && <Ionicons name="checkmark" size={16} color="#1765F5" />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {/* D. Dynamic Other Category (Panel 4) */}
              {newDocCategory === 'Other' && (
                <View style={{ marginTop: 12 }}>
                  <Text style={styles.formSectionLabel}>Custom Category Name *</Text>
                  <TextInput
                    style={styles.mobileFormInput}
                    placeholder="E.g., Vehicle Documents"
                    placeholderTextColor="#94A3B8"
                    value={customDocCategory}
                    onChangeText={setCustomDocCategory}
                  />
                </View>
              )}

              {/* Action Buttons: Cancel and Upload File */}
              <View style={styles.uploadModalActionsRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtnMobile}
                  disabled={isUploadingDoc}
                  onPress={() => setShowUploadDocModal(false)}
                >
                  <Text style={styles.modalCancelBtnMobileText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalUploadBtnMobile}
                  activeOpacity={0.85}
                  disabled={isUploadingDoc}
                  onPress={handleUploadSubmit}
                >
                  {isUploadingDoc ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.modalUploadBtnMobileText}>Upload File</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 2D: COMPOSE MESSAGE MODAL (PANEL 2 - MATCHING SCREENSHOT)
          ==================================================================== */}
      <Modal
        visible={showComposeModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isSendingMessage) setShowComposeModal(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogCard, { maxHeight: '92%' }]}>
            {/* Modal Header */}
            <View style={styles.dialogHeader}>
              <Text style={styles.dialogTitle}>Compose Message</Text>
              <TouchableOpacity
                onPress={() => {
                  if (!isSendingMessage) setShowComposeModal(false);
                }}
              >
                <Ionicons name="close" size={22} color="#142544" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
              {/* Step 1: RECIPIENT GROUP * */}
              <Text style={styles.formSectionLabel}>RECIPIENT GROUP *</Text>
              <TouchableOpacity
                style={styles.composeRecipientSelector}
                activeOpacity={0.8}
                onPress={() => setShowRecipientDropdown(!showRecipientDropdown)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={styles.composeRecipientIconBox}>
                    <Ionicons name="business" size={16} color="#1765F5" />
                  </View>
                  <Text style={styles.composeRecipientText}>{composeRecipient}</Text>
                </View>
                <Ionicons
                  name={showRecipientDropdown ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color="#142544"
                />
              </TouchableOpacity>

              {/* Dropdown Options List */}
              {showRecipientDropdown && (
                <View style={styles.uploadCatPickerMenu}>
                  {(
                    [
                      'Property Manager Office',
                      'Leasing Office',
                      'Maintenance Team',
                      'Accounting Office',
                    ] as const
                  ).map((option) => {
                    const isSelected = composeRecipient === option;
                    return (
                      <TouchableOpacity
                        key={option}
                        style={[
                          styles.uploadCatPickerItem,
                          isSelected && styles.uploadCatPickerItemActive,
                        ]}
                        onPress={() => {
                          setComposeRecipient(option);
                          setShowRecipientDropdown(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.uploadCatPickerText,
                            isSelected && styles.uploadCatPickerTextActive,
                          ]}
                        >
                          {option}
                        </Text>
                        {isSelected && (
                          <Ionicons name="checkmark" size={16} color="#1765F5" />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {/* Step 2: SUBJECT TITLE * */}
              <Text style={styles.formSectionLabel}>SUBJECT TITLE *</Text>
              <TextInput
                style={styles.mobileFormInput}
                placeholder="E.g., Query regarding parking spot renewal"
                placeholderTextColor="#94A3B8"
                value={composeSubject}
                onChangeText={setComposeSubject}
              />

              {/* Step 3: MESSAGE CONTENT * */}
              <Text style={styles.formSectionLabel}>MESSAGE CONTENT *</Text>
              <TextInput
                style={[
                  styles.mobileFormInput,
                  { minHeight: 115, textAlignVertical: 'top' },
                ]}
                placeholder="Type your detailed message or inquiry here..."
                placeholderTextColor="#94A3B8"
                multiline
                value={composeContent}
                onChangeText={setComposeContent}
              />

              {/* Step 4: ACTION BUTTONS (Cancel and Send) */}
              <View style={styles.uploadModalActionsRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtnMobile}
                  disabled={isSendingMessage}
                  onPress={() => setShowComposeModal(false)}
                >
                  <Text style={styles.modalCancelBtnMobileText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.modalUploadBtnMobile,
                    (!composeSubject.trim() || !composeContent.trim()) && { opacity: 0.65 },
                  ]}
                  activeOpacity={0.85}
                  disabled={isSendingMessage || !composeSubject.trim() || !composeContent.trim()}
                  onPress={handleComposeSubmit}
                >
                  {isSendingMessage ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons name="send" size={14} color="#FFFFFF" />
                      <Text style={styles.modalUploadBtnMobileText}>Send</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 3: ACTIVE VISITOR PASSES HUB
          ==================================================================== */}
      <Modal
        visible={showVisitorModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowVisitorModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.dialogCard}>
            <View style={styles.dialogHeader}>
              <View>
                <Text style={styles.dialogTitle}>Visitor Passes Hub</Text>
                <Text style={styles.dialogSub}>Gate & Parking Security Clearances</Text>
              </View>
              <TouchableOpacity onPress={() => setShowVisitorModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
              {visitorPasses.map((vp) => (
                <View key={vp.id} style={styles.visitorPassCard}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.visitorPassName}>{vp.guestName}</Text>
                    <View style={styles.activePillBadge}>
                      <Text style={styles.activePillBadgeText}>Active Pass</Text>
                    </View>
                  </View>
                  <Text style={styles.visitorPassMeta}>Vehicle: {vp.vehiclePlate} • Valid: {vp.validDate}</Text>
                  <View style={styles.pinCodeBox}>
                    <Text style={styles.pinCodeLabel}>ONE-TIME GATE ACCESS PIN:</Text>
                    <Text style={styles.pinCodeValue}>{vp.pin}</Text>
                  </View>
                </View>
              ))}

              <Text style={[styles.inputFieldLabel, { marginTop: 14 }]}>REGISTER NEW GUEST</Text>
              <TextInput
                style={styles.textInputBox}
                placeholder="Guest Full Name"
                placeholderTextColor="#94A3B8"
                value={newGuestName}
                onChangeText={setNewGuestName}
              />
              <TextInput
                style={[styles.textInputBox, { marginTop: 8 }]}
                placeholder="Vehicle Plate (Optional)"
                placeholderTextColor="#94A3B8"
                value={newGuestPlate}
                onChangeText={setNewGuestPlate}
              />

              <TouchableOpacity
                style={[styles.submitTicketBtn, { marginTop: 12 }]}
                onPress={handleCreateVisitorPass}
              >
                <Ionicons name="qr-code-outline" size={16} color="#FFFFFF" />
                <Text style={styles.submitTicketBtnText}>Generate Guest PIN & Pass</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 4: WAITING PACKAGES LOCKER HUB
          ==================================================================== */}
      <Modal
        visible={showPackageModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPackageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.dialogCard}>
            <View style={styles.dialogHeader}>
              <View>
                <Text style={styles.dialogTitle}>Smart Parcel Locker</Text>
                <Text style={styles.dialogSub}>Building Package Delivery Vault</Text>
              </View>
              <TouchableOpacity onPress={() => setShowPackageModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {packages.map((pkg) => (
              <View key={pkg.id} style={styles.packageCardBox}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={styles.packageIconCircle}>
                    <Ionicons name="cube-outline" size={20} color="#D97706" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.packageCarrier}>{pkg.carrier}</Text>
                    <Text style={styles.packageTracking}>Track: {pkg.tracking}</Text>
                  </View>
                  <View style={styles.packagePillBadge}>
                    <Text style={styles.packagePillBadgeText}>{pkg.status}</Text>
                  </View>
                </View>

                <View style={styles.lockerCodeBox}>
                  <View>
                    <Text style={styles.lockerLabel}>LOCKER LOCATION</Text>
                    <Text style={styles.lockerVal}>{pkg.lockerNumber}</Text>
                  </View>
                  <View>
                    <Text style={styles.lockerLabel}>ONE-TIME UNLOCK PIN</Text>
                    <Text style={styles.lockerPinVal}>{pkg.pinCode}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.markPickedUpBtn}
                  onPress={() => {
                    setPackages(packages.map((p) => (p.id === pkg.id ? { ...p, status: 'Picked Up' } : p)));
                    Alert.alert('Package Retrieved', 'Smart locker released. Status updated to Picked Up.');
                    setShowPackageModal(false);
                  }}
                >
                  <Ionicons name="checkmark-done" size={16} color="#059669" />
                  <Text style={styles.markPickedUpBtnText}>I Have Picked Up This Package</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 5: LEASE RENEWAL MODAL
          ==================================================================== */}
      <Modal
        visible={showRenewalModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRenewalModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.dialogCard}>
            <View style={styles.dialogHeader}>
              <View>
                <Text style={styles.dialogTitle}>Lease Renewal Option</Text>
                <Text style={styles.dialogSub}>Unit 202 • Current rate: $1,850/mo</Text>
              </View>
              <TouchableOpacity onPress={() => setShowRenewalModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldSectionLabel}>SELECT EXTENSION TERM</Text>
            <View style={{ gap: 8, marginVertical: 8 }}>
              {[
                { id: '12mo', title: '12-Month Rate Lock (Recommended)', rate: '$1,850 / mo', note: 'Current rate guaranteed, $0 renewal fee' },
                { id: '24mo', title: '24-Month Long-Term Rate', rate: '$1,825 / mo', note: '$25/mo Multi-Year Resident Discount' },
                { id: 'mtm', title: 'Month-to-Month Flexibility', rate: '$1,975 / mo', note: 'Flexible 30-day move-out notice' },
              ].map((term) => {
                const isSelected = selectedRenewalTerm === term.id;
                return (
                  <TouchableOpacity
                    key={term.id}
                    style={[styles.methodItemRow, isSelected && styles.methodItemRowActive]}
                    onPress={() => setSelectedRenewalTerm(term.id as any)}
                  >
                    <Ionicons name="document-attach-outline" size={18} color={isSelected ? '#1765F5' : '#64748B'} />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={[styles.methodTitle, isSelected && styles.methodTitleActive]}>{term.title}</Text>
                      <Text style={[styles.methodSub, { color: '#059669', fontWeight: '700' }]}>{term.rate}</Text>
                      <Text style={styles.methodSub}>{term.note}</Text>
                    </View>
                    {isSelected && <Ionicons name="checkmark-circle" size={18} color="#1765F5" />}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.paySubmitBtn}
              onPress={() => {
                setShowRenewalModal(false);
                Alert.alert(
                  'Renewal Request Submitted! 📄',
                  `Your ${selectedRenewalTerm === '12mo' ? '12-Month' : selectedRenewalTerm === '24mo' ? '24-Month' : 'Month-to-Month'} extension request has been sent to property management.\n\nYou will receive a signed renewal addendum in your Documents locker.`
                );
              }}
            >
              <Ionicons name="send" size={16} color="#FFFFFF" />
              <Text style={styles.paySubmitBtnText}>Submit Renewal Request</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL: 30-DAY MOVE-OUT NOTICE MODAL
          ==================================================================== */}
      <Modal
        visible={showMoveOutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMoveOutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogCard, { maxWidth: 440 }]}>
            <View style={styles.dialogHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={[styles.brandIconCircle, { backgroundColor: '#FEE2E2' }]}>
                  <Ionicons name="exit-outline" size={17} color="#EF4444" />
                </View>
                <View>
                  <Text style={styles.dialogTitle}>30-Day Move-Out Notice</Text>
                  <Text style={styles.dialogSub}>Unit 202 Official Tenancy Vacation</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setShowMoveOutModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 12, marginVertical: 12 }}>
              <View>
                <Text style={styles.inputFieldLabel}>INTENDED MOVE-OUT DATE *</Text>
                <TextInput
                  style={[styles.searchBarInput, { borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 8, paddingHorizontal: 10, height: 40 }]}
                  value={moveOutDate}
                  onChangeText={setMoveOutDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              <View>
                <Text style={styles.inputFieldLabel}>PRIMARY REASON FOR MOVING *</Text>
                <TextInput
                  style={[styles.searchBarInput, { borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 8, paddingHorizontal: 10, height: 40 }]}
                  value={moveOutReason}
                  onChangeText={setMoveOutReason}
                  placeholder="e.g. Relocation, Purchasing a Home, Other"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              <View style={{ backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 10, padding: 10 }}>
                <Text style={{ fontFamily: FontFamilies.regular, fontSize: 11.5, color: '#64748B', lineHeight: 16 }}>
                  ℹ️ According to Section 14 of your lease, a minimum 30-day notice is required. Property management will schedule a pre-move-out inspection 7 days prior.
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.paySubmitBtn, { backgroundColor: '#EF4444' }]}
              onPress={() => {
                setShowMoveOutModal(false);
                Alert.alert(
                  'Move-Out Notice Dispatched',
                  `Your official 30-day notice to vacate Unit 202 on ${moveOutDate} has been registered with Apex Property Management.`
                );
              }}
            >
              <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
              <Text style={styles.paySubmitBtnText}>Submit 30-Day Notice</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 6: 24/7 RESIDENT AI CONCIERGE CHATBOT
          ==================================================================== */}
      <Modal
        visible={showAiModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAiModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogCard, { maxHeight: '85%' }]}>
            <View style={styles.dialogHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={[styles.brandIconCircle, { backgroundColor: '#F3E8FF' }]}>
                  <Ionicons name="sparkles" size={16} color="#7C3AED" />
                </View>
                <View>
                  <Text style={styles.dialogTitle}>24/7 AI Concierge</Text>
                  <Text style={styles.dialogSub}>Resident Smart Assistant</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setShowAiModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {/* Quick Prompt Chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 6 }}>
              {[
                'Gym & pool timing?',
                'Late fee policy?',
                'Where is my package?',
                'Visitor parking rules?',
                'Emergency maintenance?',
              ].map((chip) => (
                <TouchableOpacity
                  key={chip}
                  style={styles.aiQuickChip}
                  onPress={() => handleAiAsk(chip)}
                >
                  <Text style={styles.aiQuickChipText}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Chat Stream */}
            <ScrollView style={styles.aiChatArea} contentContainerStyle={{ gap: 10, paddingVertical: 10 }}>
              {aiChatLog.map((c, i) => (
                <View
                  key={i}
                  style={[
                    styles.aiMsgBubble,
                    c.sender === 'user' ? styles.aiMsgUser : styles.aiMsgBot,
                  ]}
                >
                  <Text style={[styles.aiMsgText, c.sender === 'user' && { color: '#FFFFFF' }]}>
                    {c.text}
                  </Text>
                </View>
              ))}
            </ScrollView>

            {/* Chat Input */}
            <View style={styles.aiInputRow}>
              <TextInput
                style={styles.aiTextInput}
                placeholder="Ask anything about your apartment..."
                placeholderTextColor="#94A3B8"
                value={aiInput}
                onChangeText={setAiInput}
                onSubmitEditing={() => handleAiAsk(aiInput)}
              />
              <TouchableOpacity
                style={styles.aiSendBtn}
                onPress={() => handleAiAsk(aiInput)}
              >
                <Ionicons name="send" size={15} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 7: LANGUAGE SELECTION MODAL
          ==================================================================== */}
      <Modal
        visible={showLanguageModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.dialogCard}>
            <View style={styles.dialogHeader}>
              <Text style={styles.dialogTitle}>Select Portal Language</Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {(['EN', 'ES'] as const).map((lang) => (
              <TouchableOpacity
                key={lang}
                style={[styles.methodItemRow, language === lang && styles.methodItemRowActive]}
                onPress={() => {
                  setLanguage(lang);
                  setShowLanguageModal(false);
                }}
              >
                <Text style={styles.languageSelectText}>
                  {lang === 'EN' ? '🇺🇸 English' : '🇪🇸 Español (Spanish)'}
                </Text>
                {language === lang && <Ionicons name="checkmark-circle" size={18} color="#1765F5" />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 8: HEADER LIVE NOTIFICATION BELL WIDGET & DRAWER
          ==================================================================== */}
      <Modal
        visible={showNotifModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNotifModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogCard, { maxHeight: '90%' }]}>
            {/* Modal Header */}
            <View style={styles.dialogHeader}>
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.dialogTitle}>Resident Notifications</Text>
                  {unreadNotifsCount > 0 && (
                    <View style={styles.notifBadgeSmall}>
                      <Text style={styles.notifBadgeSmallText}>{unreadNotifsCount} new</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.dialogSub}>Unit 202 • Instant Residency Alerts</Text>
              </View>
              <TouchableOpacity onPress={() => setShowNotifModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {/* Quick Actions Strip: Read All & Clear Buttons */}
            <View style={styles.notifModalQuickActionsRow}>
              <TouchableOpacity
                style={styles.notifQuickActionBtn}
                onPress={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
              >
                <Ionicons name="checkmark-done" size={14} color="#1765F5" />
                <Text style={styles.notifQuickActionBtnText}>Read All</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.notifQuickActionBtn}
                onPress={handleClearAllReadNotifications}
              >
                <Ionicons name="trash-outline" size={14} color="#EF4444" />
                <Text style={[styles.notifQuickActionBtnText, { color: '#EF4444' }]}>Clear Read</Text>
              </TouchableOpacity>
            </View>

            {/* Notifications List with Smart Auto-Redirect on Tap */}
            <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
              {notifications.filter(isNoticeForTenant).length === 0 ? (
                <View style={{ paddingVertical: 30, alignItems: 'center', gap: 6 }}>
                  <Ionicons name="notifications-off-outline" size={32} color="#CBD5E1" />
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#64748B' }}>
                    No alerts found
                  </Text>
                  <Text style={{ fontSize: 11, color: '#94A3B8' }}>
                    You are all caught up on your residency updates.
                  </Text>
                </View>
              ) : (
                notifications.filter(isNoticeForTenant).map((n) => (
                  <TouchableOpacity
                    key={n.id}
                    style={[
                      styles.notifRowItemClickable,
                      !n.read && styles.notifRowItemUnread,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => handleNotificationTap(n)}
                  >
                    <View
                      style={[
                        styles.notifIconCircle,
                        n.statusBadge === 'Warning'
                          ? styles.notifIconWarning
                          : n.statusBadge === 'Urgent'
                          ? styles.notifIconUrgent
                          : n.statusBadge === 'Success'
                          ? styles.notifIconSuccess
                          : styles.notifIconInfo,
                      ]}
                    >
                      <Ionicons
                        name={
                          n.type === 'rent'
                            ? 'cash-outline'
                            : n.type === 'package'
                            ? 'cube-outline'
                            : n.type === 'maintenance'
                            ? 'construct-outline'
                            : 'megaphone-outline'
                        }
                        size={17}
                        color={
                          n.statusBadge === 'Warning'
                            ? '#D97706'
                            : n.statusBadge === 'Urgent'
                            ? '#DC2626'
                            : n.statusBadge === 'Success'
                            ? '#059669'
                            : '#1765F5'
                        }
                      />
                    </View>

                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Text style={[styles.notifTitle, !n.read && styles.notifTitleUnread]} numberOfLines={1}>
                          {n.title}
                        </Text>
                        <View
                          style={[
                            styles.notifBadgeTag,
                            n.statusBadge === 'Warning'
                              ? styles.badgeTagWarning
                              : n.statusBadge === 'Urgent'
                              ? styles.badgeTagUrgent
                              : n.statusBadge === 'Success'
                              ? styles.badgeTagSuccess
                              : styles.badgeTagInfo,
                          ]}
                        >
                          <Text
                            style={[
                              styles.notifBadgeTagText,
                              n.statusBadge === 'Warning'
                                ? styles.badgeTextWarning
                                : n.statusBadge === 'Urgent'
                                ? styles.badgeTextUrgent
                                : n.statusBadge === 'Success'
                                ? styles.badgeTextSuccess
                                : styles.badgeTextInfo,
                            ]}
                          >
                            {n.statusBadge}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.notifBody} numberOfLines={2}>
                        {n.body}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                        <Text style={styles.notifTime}>{n.time}</Text>
                        <Text style={styles.notifTapHint}>Tap to view →</Text>
                      </View>
                    </View>

                    {!n.read && <View style={styles.unreadBlueDot} />}
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>

            <TouchableOpacity
              style={styles.markReadBtn}
              onPress={() => {
                setShowNotifModal(false);
                setActiveMenu('notifications');
              }}
            >
              <Text style={styles.markReadBtnText}>View All in Notification Center →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );

  // ==========================================================================
  // PAGE 1: RESIDENT DASHBOARD (SIMPLE & GRAPHICAL)
  // ==========================================================================
  function renderDashboardPage() {
    return (
      <View style={{ gap: 14 }}>
        {/* Critical Rent & Payment Notice Gradient Banner (Requirement 7) */}
        {!rentNoticeDismissed && (
          <View style={styles.criticalNoticeBannerCard}>
            <View style={styles.criticalNoticeBannerTop}>
              <View style={styles.criticalNoticeIconBox}>
                <Ionicons name="alert-circle" size={22} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.criticalNoticeTitle}>Monthly Rent Notice • Unit 202</Text>
                <Text style={styles.criticalNoticeSub}>
                  Your rent of $1,850.00 is due on Nov 1, 2026. Complete payment now to avoid late fee charges.
                </Text>
              </View>
            </View>

            <View style={styles.criticalNoticeBannerActions}>
              <TouchableOpacity
                style={styles.criticalNoticePayBtn}
                activeOpacity={0.85}
                onPress={handleOpenPayRent}
              >
                <Ionicons name="card-outline" size={14} color="#1765F5" />
                <Text style={styles.criticalNoticePayBtnText}>Pay Rent Now</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.criticalNoticeAlertsBtn}
                activeOpacity={0.8}
                onPress={() => setActiveMenu('notifications')}
              >
                <Text style={styles.criticalNoticeAlertsBtnText}>All Alerts</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.criticalNoticeDismissBtn}
                activeOpacity={0.8}
                onPress={() => setRentNoticeDismissed(true)}
              >
                <Text style={styles.criticalNoticeDismissBtnText}>Dismiss</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        {/* 1. 📊 GRAPHICAL RENT PAYMENT & ACTIVITY OVERVIEW CARD */}
        <View style={styles.graphicalRentCard}>
          <View style={styles.chartHeaderRow}>
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="bar-chart" size={15} color="#1765F5" />
                <Text style={styles.chartTitle}>Rent Payment Activity</Text>
              </View>
              <Text style={styles.chartSubtitle}>6-Month On-Time Record • $1,850.00 / mo</Text>
            </View>
            <View style={styles.streakBadge}>
              <Ionicons name="checkmark-circle" size={12} color="#16A34A" />
              <Text style={styles.streakBadgeText}>100% On-Time</Text>
            </View>
          </View>

          {/* 6-Month Visual Bar Chart */}
          <View style={styles.chartBarsContainer}>
            {[
              { m: 'Jun', amt: '$1.85k', h: 42, paid: true },
              { m: 'Jul', amt: '$1.85k', h: 42, paid: true },
              { m: 'Aug', amt: '$1.85k', h: 42, paid: true },
              { m: 'Sep', amt: '$1.85k', h: 42, paid: true },
              { m: 'Oct', amt: '$1.85k', h: 42, paid: true },
              { m: 'Nov', amt: '$1.85k', h: 42, current: true },
            ].map((bar) => (
              <View key={bar.m} style={styles.chartBarCol}>
                <Text style={styles.chartBarAmount}>{bar.amt}</Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { height: bar.h },
                      bar.current ? styles.barFillCurrent : styles.barFillPast,
                    ]}
                  />
                </View>
                <Text style={[styles.chartBarLabel, bar.current && styles.chartBarLabelCurrent]}>
                  {bar.m}
                </Text>
                <Ionicons
                  name={bar.current ? 'time' : 'checkmark-circle'}
                  size={11}
                  color={bar.current ? '#F59E0B' : '#16A34A'}
                />
              </View>
            ))}
          </View>

          {/* Metrics Summary Strip */}
          <View style={styles.chartFooterRow}>
            <View style={styles.chartFooterCol}>
              <Text style={styles.chartFooterLabel}>TOTAL PAID (YTD)</Text>
              <Text style={styles.chartFooterVal}>$18,500.00</Text>
            </View>
            <View style={styles.chartFooterDivider} />
            <View style={styles.chartFooterCol}>
              <Text style={styles.chartFooterLabel}>ACCOUNT LEDGER</Text>
              <Text style={[styles.chartFooterVal, { color: '#16A34A' }]}>Paid in Full</Text>
            </View>
            <View style={styles.chartFooterDivider} />
            <View style={styles.chartFooterCol}>
              <Text style={styles.chartFooterLabel}>NEXT DUE</Text>
              <Text style={[styles.chartFooterVal, { color: '#1765F5' }]}>Nov 1, 2026</Text>
            </View>
          </View>
        </View>

        {/* 2. 2 METRIC KPI CARDS ROW: CURRENT RENT DUE & OUTSTANDING BALANCE */}
        <View style={styles.kpiRow2}>
          {/* Card 1: CURRENT RENT DUE */}
          <TouchableOpacity
            style={styles.kpiCardV2}
            activeOpacity={0.8}
            onPress={handleOpenPayRent}
          >
            <View style={styles.kpiHeaderRow}>
              <Ionicons name="calendar-outline" size={15} color="#1765F5" />
              <Text style={styles.kpiLabelV2}>{t('currentRentDue')}</Text>
            </View>
            <Text style={styles.kpiValueV2}>{currentRentAmount}</Text>
            <View style={styles.kpiFooterRow}>
              <Ionicons name="calendar-outline" size={12} color="#64748B" />
              <Text style={styles.kpiSubV2}>
                {activeTenant?.rentDueDay
                  ? `Due on Day ${activeTenant.rentDueDay} of month`
                  : t('dueOnDate')}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Card 2: OUTSTANDING BALANCE */}
          <View style={styles.kpiCardV2}>
            <View style={styles.kpiHeaderRow}>
              <Ionicons name="scale-outline" size={15} color={outstandingBalance !== '$0.00' ? '#DC2626' : '#16A34A'} />
              <Text style={styles.kpiLabelV2}>{t('outstandingBalance')}</Text>
            </View>
            <Text style={[styles.kpiValueV2, { color: outstandingBalance !== '$0.00' ? '#DC2626' : '#059669' }]}>
              {outstandingBalance}
            </Text>
            <View style={styles.kpiFooterRow}>
              <Ionicons
                name={outstandingBalance !== '$0.00' ? 'alert-circle' : 'checkmark-circle'}
                size={12}
                color={outstandingBalance !== '$0.00' ? '#DC2626' : '#16A34A'}
              />
              <Text
                style={[
                  styles.kpiSubV2,
                  { color: outstandingBalance !== '$0.00' ? '#DC2626' : '#059669', fontWeight: '700' },
                ]}
              >
                {outstandingBalance !== '$0.00' ? 'Past Due Arrears' : t('statusPaidInFull')}
              </Text>
            </View>
          </View>
        </View>

        {/* 3. 2 METRIC KPI CARDS ROW: ACTIVE VISITOR PASSES & WAITING PACKAGES */}
        <View style={styles.kpiRow2}>
          {/* Card 3: ACTIVE VISITOR PASSES */}
          <TouchableOpacity
            style={styles.kpiCardV2}
            activeOpacity={0.8}
            onPress={() => setShowVisitorModal(true)}
          >
            <View style={styles.kpiHeaderRow}>
              <Ionicons name="people-outline" size={15} color="#1765F5" />
              <Text style={styles.kpiLabelV2}>{t('activeVisitorPasses')}</Text>
            </View>
            <Text style={styles.kpiValueV2}>{t('activeVisitorCount')}</Text>
            <View style={styles.kpiFooterRow}>
              <Ionicons name="key-outline" size={12} color="#1765F5" />
              <Text style={styles.kpiSubV2}>David Miller • PIN: 4912</Text>
            </View>
          </TouchableOpacity>

          {/* Card 4: WAITING PACKAGES */}
          <TouchableOpacity
            style={styles.kpiCardV2}
            activeOpacity={0.8}
            onPress={() => setShowPackageModal(true)}
          >
            <View style={styles.kpiHeaderRow}>
              <Ionicons name="cube-outline" size={15} color="#F59E0B" />
              <Text style={styles.kpiLabelV2}>{t('waitingPackages')}</Text>
            </View>
            <Text style={styles.kpiValueV2}>{t('packageCount')}</Text>
            <View style={styles.kpiFooterRow}>
              <Ionicons name="location-outline" size={12} color="#D97706" />
              <Text style={styles.kpiSubV2}>{t('packageLockerDetails')}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* 4. 📑 ACTIVE LEASE RENEWAL & TIMELINE PROGRESS CARD */}
        <View style={styles.leaseRenewalCard}>
          <View style={styles.leaseRenewalTopRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="document-text-outline" size={15} color="#1765F5" />
                <Text style={styles.leaseRenewalHeaderTitle}>
                  {t('activeLeaseRenewal')}
                </Text>
              </View>
              <Text style={styles.leaseRenewalSub}>
                {t('leaseRenewalNotice')}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.reviewRenewalBtn}
              activeOpacity={0.8}
              onPress={() => {
                setShowRenewalOfferBanner(true);
                setActiveMenu('lease');
                roleStore.setTenantMenu('lease');
                router.push('/(tabs)/properties' as any);
              }}
            >
              <Text style={styles.reviewRenewalBtnText}>{t('reviewRenewal')}</Text>
            </TouchableOpacity>
          </View>

          {/* Graphical Lease Timeline Track */}
          <View style={styles.leaseTimelineBox}>
            <View style={styles.leaseTimelineTrack}>
              <View style={[styles.leaseTimelineProgress, { width: '68%' }]} />
            </View>
            <View style={styles.leaseTimelineLabelsRow}>
              <Text style={styles.leaseTimelineLabel}>Start: Nov 2025</Text>
              <Text style={styles.leaseTimelineActiveText}>12 Mo. Remaining (68% Elapsed)</Text>
              <Text style={styles.leaseTimelineLabel}>End: Oct 2027</Text>
            </View>
          </View>
        </View>
      </View>
    );
  }

  // ==========================================================================
  // PAGE 2: LEASE TERMS & CONTRACT
  // ==========================================================================
  function renderLeasePage() {
    return (
      <View style={styles.leaseContainerWrap}>
        {/* ==================================================================
            1. HEADER WITH LEASE ACTIVE BADGE & TITLE (MATCHING REFERENCE)
            ================================================================== */}
        <View style={styles.leasePageHeader}>
          <View style={styles.leaseActiveBadge}>
            <View style={styles.leaseActiveDot} />
            <Text style={styles.leaseActiveBadgeText}>{isES ? 'CONTRATO ACTIVO' : 'LEASE ACTIVE'}</Text>
          </View>
          <Text style={styles.leaseMainTitle}>{t('leaseTitle')}</Text>
          <Text style={styles.leaseSubTitle}>{isES ? 'Su hogar, su contrato, todo en un solo lugar.' : 'Your home, your agreement, everything in one place.'}</Text>
        </View>

        {/* ==================================================================
            2. LEASE RENEWAL OFFER BANNER (CONDITIONAL WHEN OFFER ACTIVE)
            ================================================================== */}
        {showRenewalOfferBanner && (
          <View style={styles.renewalOfferBannerCard}>
            <View style={styles.renewalOfferTopRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <View style={styles.renewalOfferIconWrap}>
                  <Ionicons name="sparkles" size={18} color="#059669" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.renewalOfferTitle}>Lease Renewal Offer Available</Text>
                  <Text style={styles.renewalOfferSub}>Lock in your rate for the upcoming rental cycle</Text>
                </View>
              </View>
              <View style={styles.specialRatePill}>
                <Text style={styles.specialRatePillText}>Special Resident Rate</Text>
              </View>
            </View>

            {/* Rate Comparison Box */}
            <View style={styles.renewalRateComparisonBox}>
              <View style={styles.renewalRateCol}>
                <Text style={styles.renewalRateLabel}>CURRENT RENT</Text>
                <Text style={styles.renewalCurrentVal}>$1,500 <Text style={styles.renewalPerMo}>/ mo</Text></Text>
              </View>
              <Ionicons name="arrow-forward" size={16} color="#059669" style={{ marginHorizontal: 8 }} />
              <View style={styles.renewalRateCol}>
                <Text style={styles.renewalRateLabel}>NEW PROPOSED RENT</Text>
                <Text style={styles.renewalNewVal}>$1,550 <Text style={styles.renewalPerMo}>/ mo</Text></Text>
              </View>
            </View>

            {/* Term Selector Pills */}
            <View style={{ marginBottom: 12 }}>
              <Text style={styles.renewalTermSelectLabel}>SELECT EXTENSION TERM:</Text>
              <View style={styles.renewalTermPillsRow}>
                {(['3mo', '6mo', '9mo', '12mo'] as const).map((term) => {
                  const isSelected = selectedOfferTerm === term;
                  const labelMap = { '3mo': '3 Months', '6mo': '6 Months', '9mo': '9 Months', '12mo': '12 Months' };
                  return (
                    <TouchableOpacity
                      key={term}
                      style={[styles.renewalTermPill, isSelected && styles.renewalTermPillActive]}
                      onPress={() => setSelectedOfferTerm(term)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.renewalTermPillText, isSelected && styles.renewalTermPillTextActive]}>
                        {labelMap[term]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Accept / Decline Action Buttons */}
            <View style={styles.renewalActionsRow}>
              <TouchableOpacity
                style={styles.acceptRenewalBtn}
                onPress={() => {
                  Alert.alert(
                    'Lease Extension Accepted! 🎉',
                    `Your agreement for Stark 007 (Unit Room2) has been extended for ${selectedOfferTerm.replace('mo', ' Months')} at $1,550/mo.\nA digital signed copy has been dispatched to dd2@gmail.com.`,
                    [{ text: 'Done', onPress: () => setShowRenewalOfferBanner(false) }]
                  );
                }}
                activeOpacity={0.88}
              >
                <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
                <Text style={styles.acceptRenewalBtnText}>Accept & Sign Lease</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.declineRenewalBtn}
                onPress={() => {
                  Alert.alert(
                    'Decline Renewal Offer',
                    'Are you sure you want to decline this renewal offer and prepare for move-out?',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Decline & Vacate',
                        style: 'destructive',
                        onPress: () => {
                          setShowRenewalOfferBanner(false);
                          setShowMoveOutModal(true);
                        },
                      },
                    ]
                  );
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.declineRenewalBtnText}>Decline & Vacate</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ==================================================================
            3. CARD: LEASE OVERVIEW (PIXEL-PERFECT REPLICA OF SCREENSHOT)
            ================================================================== */}
        <View style={styles.leaseOverviewLuxuryCard}>
          <View style={styles.leaseOverviewTopRow}>
            <Text style={styles.leaseOverviewTitle}>{isES ? 'Resumen del Contrato' : 'Lease Overview'}</Text>
            <View style={styles.leaseBookIconWrap}>
              <Ionicons name="book-outline" size={18} color="#1765F5" />
            </View>
          </View>

          {/* Large Rent Display */}
          <View style={styles.leaseRentDisplayRow}>
            <Text style={styles.leaseLargeRentText}>{currentRentAmount}</Text>
            <Text style={styles.leasePerMonthText}> / month</Text>
          </View>

          {/* Lease Start & End Dates Row */}
          <View style={styles.leaseDatesRow}>
            <View style={styles.leaseDateBlock}>
              <Text style={styles.leaseDateSubLabel}>LEASE START</Text>
              <Text style={styles.leaseDateValueText}>{activeTenant?.leaseStart || 'Oct 31, 2026'}</Text>
            </View>
            <View style={[styles.leaseDateBlock, { alignItems: 'flex-end' }]}>
              <Text style={styles.leaseDateSubLabel}>LEASE END</Text>
              <Text style={styles.leaseDateValueText}>{activeTenant?.leaseEnd || 'Oct 31, 2027'}</Text>
            </View>
          </View>

          {/* Smooth Progress Track */}
          <View style={styles.leaseProgressTrack}>
            <View style={styles.leaseProgressFill} />
          </View>

          <View style={styles.leaseTenureFooterRow}>
            <Ionicons name="calendar-outline" size={13} color="#64748B" />
            <Text style={styles.leaseTenureFooterText}>
              {activeTenant ? `${activeTenant.property} • Unit ${activeTenant.unitNumber}` : '12-month lease agreement'}
            </Text>
          </View>
        </View>

        {/* ==================================================================
            4. 2x2 CORE FINANCIAL METRICS & UNIT METRICS GRID
            ================================================================== */}
        <View style={styles.leaseMetrics2x2Grid}>
          {/* Metric 1: Security Deposit */}
          <View style={styles.leaseMetricCardItem}>
            <View style={styles.leaseMetricIconWrap}>
              <Ionicons name="shield-checkmark-outline" size={17} color="#1765F5" />
            </View>
            <Text style={styles.leaseMetricLabel}>Security Deposit</Text>
            <Text style={styles.leaseMetricValue}>
              {activeTenant?.securityDeposit ? `${formatCurrency(activeTenant.securityDeposit)}` : currentRentAmount}
            </Text>
          </View>

          {/* Metric 2: Next Due Date */}
          <View style={styles.leaseMetricCardItem}>
            <View style={styles.leaseMetricIconWrap}>
              <Ionicons name="calendar-outline" size={17} color="#1765F5" />
            </View>
            <Text style={styles.leaseMetricLabel}>Rent Due Day</Text>
            <Text style={styles.leaseMetricValue}>
              {activeTenant?.rentDueDay ? `Day ${activeTenant.rentDueDay} of Month` : 'Day 1 of Month'}
            </Text>
          </View>

          {/* Metric 3: Bedrooms */}
          <View style={styles.leaseMetricCardItem}>
            <View style={styles.leaseMetricIconWrap}>
              <Ionicons name="bed-outline" size={17} color="#1765F5" />
            </View>
            <Text style={styles.leaseMetricLabel}>Bedrooms</Text>
            <Text style={styles.leaseMetricValue}>{activeUnit ? `${activeUnit.beds} Bedrooms` : '2 Bedrooms'}</Text>
          </View>

          {/* Metric 4: Bathrooms */}
          <View style={styles.leaseMetricCardItem}>
            <View style={styles.leaseMetricIconWrap}>
              <Ionicons name="water-outline" size={17} color="#1765F5" />
            </View>
            <Text style={styles.leaseMetricLabel}>Bathrooms</Text>
            <Text style={styles.leaseMetricValue}>{activeUnit ? `${activeUnit.baths} Bathrooms` : '2 Bathrooms'}</Text>
          </View>
        </View>

        {/* ==================================================================
            5. CARD: LEASE ACTIONS (PRIMARY DOWNLOAD & RENEWAL BUTTONS)
            ================================================================== */}
        <View style={styles.leaseActionsCard}>
          <Text style={styles.leaseActionsCardTitle}>{isES ? 'Acciones del Contrato' : 'Lease Actions'}</Text>

          {/* Primary Action Button: Download Lease Agreement */}
          <TouchableOpacity
            style={styles.downloadLeaseMainBtn}
            onPress={async () => {
              setDownloadStartedToast(
                isES ? 'Descarga Iniciada • Por favor revise sus descargas.' : 'Download Started • Please check your downloads.'
              );
              setTimeout(() => {
                setDownloadStartedToast(null);
              }, 4500);
              await downloadLeaseAgreementPdf(currentTenantPdfInfo);
            }}
            activeOpacity={0.88}
          >
            <Ionicons name="download-outline" size={18} color="#FFFFFF" />
            <Text style={styles.downloadLeaseMainBtnText}>{t('downloadLeaseBtn')}</Text>
          </TouchableOpacity>

          {/* Secondary Action Button: Request Renewal Form */}
          <TouchableOpacity
            style={styles.requestRenewalSurfaceBtn}
            onPress={() => setShowRenewalModal(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="key-outline" size={16} color="#1765F5" />
            <Text style={styles.requestRenewalSurfaceBtnText}>{isES ? 'Solicitar Renovación' : 'Request Renewal Form'}</Text>
          </TouchableOpacity>

          {/* Tertiary Action Button: Move-Out Notice (30-Day Notice) */}
          <TouchableOpacity
            style={styles.moveOutNoticeSurfaceBtn}
            onPress={() => setShowMoveOutModal(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="exit-outline" size={16} color="#EF4444" />
            <Text style={styles.moveOutNoticeSurfaceBtnText}>{isES ? 'Aviso de Desocupación (30 Días)' : 'Move-Out Notice (30 Days)'}</Text>
          </TouchableOpacity>
        </View>

        {/* ==================================================================
            6. CARD: 24/7 AI LEASE ASSISTANT (INTERACTIVE CHATBOT)
            ================================================================== */}
        <View style={styles.leaseAiAssistantCard}>
          <View style={styles.leaseAiHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
              <View style={styles.leaseAiSparkleWrap}>
                <Ionicons name="sparkles" size={17} color="#1765F5" />
              </View>
              <Text style={styles.leaseAiTitle}>24/7 AI Lease Assistant</Text>
            </View>
            <View style={styles.leaseAiLiveBadge}>
              <View style={styles.leaseAiLiveDot} />
              <Text style={styles.leaseAiLiveText}>Live</Text>
            </View>
          </View>

          <Text style={styles.leaseAiDescriptionText}>
            Get answers about rent, deposits, utilities and lease rules.
          </Text>

          {/* Quick FAQ Clickable Prompt Chips */}
          <Text style={styles.leaseFaqSectionLabel}>FREQUENTLY ASKED QUESTIONS:</Text>
          <View style={styles.leaseFaqChipsWrap}>
            {[
              {
                q: 'Pets Allowed?',
                icon: 'paw-outline' as const,
                a: 'Under your lease for Stark 007 (Unit Room2), up to 2 domestic pets (cats or dogs under 40 lbs) are permitted under the registered Pet Addendum with a $35/mo pet fee.',
              },
              {
                q: 'Late Fee Policy?',
                icon: 'time-outline' as const,
                a: 'Monthly rent of $1,500.00 is due on the 1st of each month. A 5-day grace period is provided until the 5th before a standard 5% late surcharge applies.',
              },
              {
                q: 'Utilities Included?',
                icon: 'flash-outline' as const,
                a: 'Trash collection, Sewage, Pest Control, and Water & Gas are 100% included in your base $1,500 monthly rent. Personal electricity and Wi-Fi are billed separately.',
              },
              {
                q: 'Move-out Notice?',
                icon: 'key-outline' as const,
                a: 'Per Section 14 of your agreement, a 30-day formal written move-out notice must be submitted prior to lease expiration or unit vacancy.',
              },
            ].map((item) => (
              <TouchableOpacity
                key={item.q}
                style={styles.leaseFaqChipItem}
                onPress={() => {
                  setLeaseAiQuestion(item.q);
                  setLeaseAiAnswer(item.a);
                }}
                activeOpacity={0.75}
              >
                <Ionicons name={item.icon} size={13} color="#1765F5" />
                <Text style={styles.leaseFaqChipText}>{item.q}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Live AI Response Display */}
          {!!leaseAiAnswer && (
            <View style={styles.leaseAiAnswerCardBox}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                <Ionicons name="sparkles" size={14} color="#1765F5" />
                <Text style={styles.leaseAiAnswerQuestionTitle}>{leaseAiQuestion}</Text>
              </View>
              <Text style={styles.leaseAiAnswerBodyText}>{leaseAiAnswer}</Text>
            </View>
          )}

          {/* Custom Question Text Input & Ask AI Button */}
          <View style={styles.leaseAiInputBoxWrap}>
            <TextInput
              style={styles.leaseAiCustomTextInput}
              placeholder="Ask anything about your lease..."
              placeholderTextColor="#94A3B8"
              value={leaseAiQuestion}
              onChangeText={setLeaseAiQuestion}
            />
          </View>

          <TouchableOpacity
            style={styles.askAiSolidButton}
            onPress={() => {
              if (!leaseAiQuestion.trim()) return;
              const qLower = leaseAiQuestion.toLowerCase();
              let answer = `AI Lease Assistant: Regarding "${leaseAiQuestion.trim()}" for Stark 007 (Unit Room2) — your active lease terms state that rent is $1,500/mo, security deposit is $1,500 held in escrow, and lease term runs through Oct 31, 2027. For specialized covenants, please consult Section 6 of your signed lease or message Apex Property Management.`;
              if (qLower.includes('pet') || qLower.includes('dog') || qLower.includes('cat')) {
                answer = 'Yes, up to 2 pets under 40 lbs are permitted in Unit Room2 with a registered $35/mo pet addendum.';
              } else if (qLower.includes('late') || qLower.includes('due') || qLower.includes('grace')) {
                answer = 'Rent ($1,500) is due on the 1st of each month. A 5-day grace period is provided until the 5th before late fees apply.';
              } else if (qLower.includes('deposit') || qLower.includes('refund')) {
                answer = 'Your security deposit of $1,500 is fully refundable and held in Chase escrow, returned within 14 days of move-out inspection.';
              } else if (qLower.includes('utility') || qLower.includes('water') || qLower.includes('trash') || qLower.includes('gas')) {
                answer = 'Trash, Sewage, Pest Control, and Water & Gas are 100% included in your monthly rent with zero extra charges.';
              }
              setLeaseAiAnswer(answer);
            }}
            activeOpacity={0.88}
          >
            <Ionicons name="sparkles" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.askAiSolidButtonText}>Ask AI</Text>
          </TouchableOpacity>
        </View>

        {/* ==================================================================
            7. CARD: PROPERTY & UNIT INFORMATION
            ================================================================== */}
        <View style={styles.leaseDetailInfoCard}>
          <View style={styles.leaseDetailCardHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.leaseDetailCardTitle}>Property & Unit Information</Text>
              <Text style={styles.leaseDetailCardSub}>Building specifications and residential floor plan</Text>
            </View>
            <View style={styles.buildingBadgeWrap}>
              <Ionicons name="business-outline" size={16} color="#1765F5" />
            </View>
          </View>

          <View style={styles.propertyTitleHighlightBox}>
            <Text style={styles.propertyBuildingName}>Stark 007 — Unit Room2</Text>
          </View>

          {/* Unit Specs Chips: 2 Beds, 2 Baths, 850 Sq Ft, Floor: 1 */}
          <View style={styles.unitSpecsRow}>
            <View style={styles.unitSpecChip}>
              <Ionicons name="bed-outline" size={14} color="#1765F5" />
              <Text style={styles.unitSpecChipText}>2 Bedrooms</Text>
            </View>
            <View style={styles.unitSpecChip}>
              <Ionicons name="water-outline" size={14} color="#1765F5" />
              <Text style={styles.unitSpecChipText}>2 Bathrooms</Text>
            </View>
            <View style={styles.unitSpecChip}>
              <Ionicons name="crop-outline" size={14} color="#1765F5" />
              <Text style={styles.unitSpecChipText}>850 Sq Ft</Text>
            </View>
            <View style={styles.unitSpecChip}>
              <Ionicons name="layers-outline" size={14} color="#1765F5" />
              <Text style={styles.unitSpecChipText}>Floor: 1</Text>
            </View>
          </View>

          <View style={styles.leaseCardThinDivider} />

          {/* Location & Details */}
          <View style={{ gap: 8 }}>
            <View style={styles.leaseSpecRow}>
              <Ionicons name="location-outline" size={16} color="#64748B" style={{ marginTop: 2 }} />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.leaseSpecLabel}>PROPERTY ADDRESS</Text>
                <Text style={styles.leaseSpecValue}>12ka 4, Nebraska, Nebraska lincoln 62826, USA</Text>
              </View>
            </View>

            <View style={styles.leaseSpecRow}>
              <Ionicons name="information-circle-outline" size={16} color="#64748B" style={{ marginTop: 2 }} />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.leaseSpecLabel}>PROPERTY TYPE</Text>
                <Text style={styles.leaseSpecValue}>Apartment (Multi-Family Residential)</Text>
              </View>
            </View>

            <View style={styles.leaseSpecRow}>
              <Ionicons name="calendar-outline" size={16} color="#64748B" style={{ marginTop: 2 }} />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.leaseSpecLabel}>YEAR BUILT</Text>
                <Text style={styles.leaseSpecValue}>2020 (Modern Construction)</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ==================================================================
            8. CARD: INCLUDED UTILITIES
            ================================================================== */}
        <View style={styles.leaseDetailInfoCard}>
          <View style={styles.leaseDetailCardHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.leaseDetailCardTitle}>Included Utilities</Text>
              <Text style={styles.leaseDetailCardSub}>Covered under base monthly rent with zero extra fee</Text>
            </View>
            <View style={styles.buildingBadgeWrap}>
              <Ionicons name="checkmark-done-circle-outline" size={18} color="#059669" />
            </View>
          </View>

          {/* 4 Utility Chips */}
          <View style={styles.utilitiesChipsGrid}>
            <View style={styles.utilityChipCard}>
              <View style={styles.utilityChipIcon}>
                <Ionicons name="trash-outline" size={16} color="#059669" />
              </View>
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.utilityChipTitle}>Trash</Text>
                <Text style={styles.utilityChipSub}>Waste collection</Text>
              </View>
            </View>

            <View style={styles.utilityChipCard}>
              <View style={styles.utilityChipIcon}>
                <Ionicons name="git-merge-outline" size={16} color="#059669" />
              </View>
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.utilityChipTitle}>Sewage</Text>
                <Text style={styles.utilityChipSub}>Drainage charges</Text>
              </View>
            </View>

            <View style={styles.utilityChipCard}>
              <View style={styles.utilityChipIcon}>
                <Ionicons name="shield-outline" size={16} color="#059669" />
              </View>
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.utilityChipTitle}>Pest Control</Text>
                <Text style={styles.utilityChipSub}>Quarterly audit</Text>
              </View>
            </View>

            <View style={styles.utilityChipCard}>
              <View style={styles.utilityChipIcon}>
                <Ionicons name="water-outline" size={16} color="#059669" />
              </View>
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.utilityChipTitle}>Water & Gas</Text>
                <Text style={styles.utilityChipSub}>Heating & potable water</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ==================================================================
            9. CARD: LANDLORD & MANAGEMENT CONTACT
            ================================================================== */}
        <View style={styles.leaseDetailInfoCard}>
          <View style={styles.leaseDetailCardHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.leaseDetailCardTitle}>Landlord & Management</Text>
              <Text style={styles.leaseDetailCardSub}>Direct contacts for lease inquiries and maintenance oversight</Text>
            </View>
            <View style={styles.buildingBadgeWrap}>
              <Ionicons name="business" size={16} color="#1765F5" />
            </View>
          </View>

          <View style={styles.contactDetailsBox}>
            <View style={styles.contactItemRow}>
              <Ionicons name="person-circle-outline" size={18} color="#1765F5" />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.contactRoleLabel}>PROPERTY OWNER</Text>
                <Text style={styles.contactNameVal}>Owner</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.contactItemRow}
              onPress={() => Linking.openURL('mailto:owner02@gmail.com').catch(() => {})}
              activeOpacity={0.7}
            >
              <Ionicons name="mail-outline" size={18} color="#1765F5" />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.contactRoleLabel}>EMAIL</Text>
                <Text style={[styles.contactNameVal, { color: '#1765F5' }]}>owner02@gmail.com</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactItemRow}
              onPress={() => Linking.openURL('tel:1234567891').catch(() => {})}
              activeOpacity={0.7}
            >
              <Ionicons name="call-outline" size={18} color="#1765F5" />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.contactRoleLabel}>PHONE</Text>
                <Text style={[styles.contactNameVal, { color: '#1765F5' }]}>1234567891</Text>
              </View>
            </TouchableOpacity>

            <View style={[styles.contactItemRow, { borderBottomWidth: 0 }]}>
              <Ionicons name="shield-checkmark-outline" size={18} color="#059669" />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.contactRoleLabel}>MANAGEMENT COMPANY</Text>
                <Text style={styles.contactNameVal}>Apex Property Management</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ==================================================================
            10. CARD: TENANT PROFILE
            ================================================================== */}
        <View style={styles.leaseDetailInfoCard}>
          <View style={styles.leaseDetailCardHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.leaseDetailCardTitle}>Tenant Profile</Text>
              <Text style={styles.leaseDetailCardSub}>Verified leaseholder credentials</Text>
            </View>
            <View style={styles.verifiedResidentPill}>
              <Ionicons name="checkmark-circle" size={13} color="#059669" />
              <Text style={styles.verifiedResidentPillText}>Verified</Text>
            </View>
          </View>

          <View style={styles.contactDetailsBox}>
            <View style={styles.contactItemRow}>
              <Ionicons name="person-outline" size={18} color="#1765F5" />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.contactRoleLabel}>FULL NAME</Text>
                <Text style={styles.contactNameVal}>dsd dsfsd</Text>
              </View>
            </View>

            <View style={styles.contactItemRow}>
              <Ionicons name="mail-outline" size={18} color="#1765F5" />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.contactRoleLabel}>EMAIL</Text>
                <Text style={styles.contactNameVal}>dd2@gmail.com</Text>
              </View>
            </View>

            <View style={[styles.contactItemRow, { borderBottomWidth: 0 }]}>
              <Ionicons name="call-outline" size={18} color="#1765F5" />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.contactRoleLabel}>PHONE</Text>
                <Text style={styles.contactNameVal}>1234567890</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  }

  // ==========================================================================
  // PAGE 3: RENT PAYMENTS, AUTOPAY & FINANCIAL LEDGER
  // ==========================================================================
  function renderPaymentsPage() {
    const filteredReceipts = receiptsList.filter((r) => {
      if (!searchPayments.trim()) return true;
      const q = searchPayments.toLowerCase();
      return (
        r.period.toLowerCase().includes(q) ||
        r.refNumber.toLowerCase().includes(q) ||
        r.method.toLowerCase().includes(q)
      );
    });

    const filteredLedger = ledgerEntries.filter((l) => {
      if (!searchLedger.trim()) return true;
      const q = searchLedger.toLowerCase();
      return (
        l.description.toLowerCase().includes(q) ||
        l.referenceNumber.toLowerCase().includes(q) ||
        l.date.includes(q) ||
        l.type.toLowerCase().includes(q)
      );
    });

    return (
      <View style={{ gap: 14 }}>
        {/* Top Header & Quick Submit Button */}
        <View style={styles.paymentsHeaderRow}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.pageHeading}>{t('paymentsTitle')}</Text>
            <Text style={styles.pageSubHeading}>
              {t('paymentsSubtitle')}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.submitPaymentHeaderBtn}
            activeOpacity={0.8}
            onPress={handleOpenPayRent}
          >
            <Ionicons name="card-outline" size={15} color="#FFFFFF" />
            <Text style={styles.submitPaymentHeaderBtnText}>{t('payRentNowBtn')}</Text>
          </TouchableOpacity>
        </View>

        {/* 2 Main Sub-Tabs Switcher */}
        <View style={styles.paymentTabsRow}>
          <TouchableOpacity
            style={[
              styles.paymentTabBtn,
              paymentsTab === 'overview' && styles.paymentTabBtnActive,
            ]}
            onPress={() => setPaymentsTab('overview')}
          >
            <Text
              style={[
                styles.paymentTabBtnText,
                paymentsTab === 'overview' && styles.paymentTabBtnTextActive,
              ]}
            >
              {t('tabOverview')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.paymentTabBtn,
              paymentsTab === 'ledger' && styles.paymentTabBtnActive,
            ]}
            onPress={() => setPaymentsTab('ledger')}
          >
            <Text
              style={[
                styles.paymentTabBtnText,
                paymentsTab === 'ledger' && styles.paymentTabBtnTextActive,
              ]}
            >
              {t('tabLedger')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ==================================================================
            TAB 1: PAYMENTS & INVOICES (OVERVIEW & PAY RENT FLOW)
            ================================================================== */}
        {paymentsTab === 'overview' && (
          <View style={{ gap: 14 }}>
            {/* Top 2 Cards: Outstanding Balance Due & Autopay Setup */}
            <View style={styles.paymentOverviewGrid}>
              {/* Card 1: Outstanding Balance Due */}
              <View style={[styles.contentCard, { flex: 1, minWidth: isTabletOrDesktop ? 320 : '100%' }]}>
                <Text style={styles.cardHeaderTitle}>OUTSTANDING BALANCE DUE</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 6 }}>
                  <Text style={[styles.kpiValue, isRentPaid && { color: '#059669' }]}>
                    {isRentPaid ? '$0.00' : '$1,850.00'}
                  </Text>
                  {isRentPaid && (
                    <Ionicons name="checkmark-circle" size={24} color="#059669" />
                  )}
                </View>
                <Text style={styles.kpiSub}>
                  {isRentPaid
                    ? 'Next rent period invoices generate on August 1st.'
                    : 'Due Date: November 1, 2026'}
                </Text>

                <View style={{ marginTop: 12 }}>
                  {isRentPaid ? (
                    <View style={styles.noBalanceBadge}>
                      <Ionicons name="shield-checkmark" size={13} color="#64748B" />
                      <Text style={styles.noBalanceBadgeText}>No Balance Due</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.primaryActionBtn}
                      activeOpacity={0.8}
                      onPress={handleOpenPayRent}
                    >
                      <Ionicons name="card" size={14} color="#FFFFFF" />
                      <Text style={styles.primaryActionBtnText}>Pay Rent Now</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {/* Card 2: Autopay Setup */}
              <View style={[styles.contentCard, { flex: 1, minWidth: isTabletOrDesktop ? 320 : '100%' }]}>
                <View style={styles.autopayHeaderRow}>
                  <View style={styles.autopayTitleBox}>
                    <Ionicons name="business-outline" size={16} color="#1765F5" />
                    <Text style={styles.autopayTitleText}>AUTOPAY SETUP</Text>
                  </View>
                  <View
                    style={[
                      styles.autopayBadge,
                      !isAutopayEnabled && styles.autopayBadgeInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.autopayBadgeText,
                        !isAutopayEnabled && styles.autopayBadgeTextInactive,
                      ]}
                    >
                      {isAutopayEnabled ? 'ENABLED' : 'PAUSED'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.autopaySubtext}>
                  Automatically pulls from Chase checking account ending in XXXX-9822 on the 1st of each month.
                </Text>

                <TouchableOpacity
                  style={styles.autopayToggleBtn}
                  activeOpacity={0.7}
                  onPress={() => {
                    const nextState = !isAutopayEnabled;
                    setIsAutopayEnabled(nextState);
                    Alert.alert(
                      nextState ? 'Autopay Enabled ✅' : 'Autopay Paused ⏸️',
                      nextState
                        ? 'Monthly rent ($1,850.00) will be automatically debited from Chase Checking •••• 9822 on the 1st of each month.'
                        : 'Automatic monthly rent debit has been paused. You can pay manually or re-enable anytime.'
                    );
                  }}
                >
                  <Text style={styles.autopayToggleBtnText}>
                    {isAutopayEnabled ? 'Pause Autopay' : 'Enable Autopay'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Payment History Ledger Section */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <Text style={styles.sectionHeaderTitle}>PAYMENT HISTORY LEDGER</Text>
              <TouchableOpacity
                style={styles.columnsFilterBtn}
                onPress={() => Alert.alert('Columns', 'Date, Period, Reference, Method, Amount, Status')}
              >
                <Ionicons name="options-outline" size={13} color="#64748B" />
                <Text style={styles.columnsFilterBtnText}>Columns</Text>
              </TouchableOpacity>
            </View>

            {/* Search Bar for Payments */}
            <View style={styles.searchBarContainer}>
              <Ionicons name="search-outline" size={16} color="#94A3B8" />
              <TextInput
                style={styles.searchBarInput}
                placeholder="Search payments by period, ref, or method..."
                placeholderTextColor="#94A3B8"
                value={searchPayments}
                onChangeText={setSearchPayments}
              />
              {searchPayments.length > 0 && (
                <TouchableOpacity onPress={() => setSearchPayments('')}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            {/* Receipts List */}
            <View style={styles.contentCard}>
              {filteredReceipts.length === 0 ? (
                <View style={{ padding: 20, alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, color: '#94A3B8' }}>No payment receipts found.</Text>
                </View>
              ) : (
                filteredReceipts.map((r, i) => (
                  <View key={r.id}>
                    <View style={styles.receiptRowItem}>
                      <View style={{ flex: 1, paddingRight: 10 }}>
                        <Text style={styles.receiptPeriod}>{r.period}</Text>
                        <Text style={styles.receiptMeta}>
                          {r.date} • {r.method}
                        </Text>
                        <Text style={styles.receiptRef}>Ref: {r.refNumber}</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 6 }}>
                        <Text style={styles.receiptAmount}>{r.amount}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <View style={styles.clearedStatusBadge}>
                            <Text style={styles.clearedStatusBadgeText}>Cleared</Text>
                          </View>
                          <TouchableOpacity
                            style={styles.downloadReceiptPill}
                            onPress={async () => {
                              setDownloadStartedToast(
                                isES ? 'Descarga Iniciada • Por favor revise sus descargas.' : 'Download Started • Please check your downloads.'
                              );
                              setTimeout(() => {
                                setDownloadStartedToast(null);
                              }, 4500);
                              await downloadPaymentReceiptPdf(r, currentTenantPdfInfo);
                            }}
                          >
                            <Ionicons name="receipt-outline" size={13} color="#1765F5" />
                            <Text style={styles.downloadReceiptPillText}>PDF</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                    {i < filteredReceipts.length - 1 && <View style={styles.itemDivider} />}
                  </View>
                ))
              )}
            </View>
          </View>
        )}

        {/* ==================================================================
            TAB 2: COMPLETE FINANCIAL LEDGER STATEMENT (OFFICIAL PASSBOOK)
            ================================================================== */}
        {paymentsTab === 'ledger' && (
          <View style={{ gap: 14 }}>
            <View style={styles.contentCard}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={styles.cardHeaderTitle}>FINANCIAL LEDGER STATEMENT</Text>
                  <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                    Official account statement & historical audit passbook for Unit 202.
                  </Text>
                </View>

                {/* Top 3 Export Buttons: Print, PDF, CSV */}
                <View style={styles.exportButtonsRow}>
                  {/* 1. Print Statement Button */}
                  <TouchableOpacity
                    style={styles.exportBtn}
                    activeOpacity={0.7}
                    onPress={() => setShowPrintStatementModal(true)}
                  >
                    <Ionicons name="print-outline" size={14} color="#142544" />
                    <Text style={styles.exportBtnText}>Print Statement</Text>
                  </TouchableOpacity>

                  {/* 2. PDF Download Button */}
                  <TouchableOpacity
                    style={styles.exportBtn}
                    activeOpacity={0.7}
                    onPress={async () => {
                      setDownloadStartedToast(
                        isES ? 'Descarga Iniciada • Por favor revise sus descargas.' : 'Download Started • Please check your downloads.'
                      );
                      setTimeout(() => {
                        setDownloadStartedToast(null);
                      }, 4500);
                      await downloadTenantLedgerPdf(ledgerEntries, currentTenantPdfInfo);
                    }}
                  >
                    <Ionicons name="document-text-outline" size={14} color="#1765F5" />
                    <Text style={[styles.exportBtnText, { color: '#1765F5' }]}>{t('downloadPdfPill')}</Text>
                  </TouchableOpacity>

                  {/* 3. CSV Export Button */}
                  <TouchableOpacity
                    style={styles.exportBtn}
                    activeOpacity={0.7}
                    onPress={() =>
                      Alert.alert(
                        'CSV Exported 📊',
                        `Excel spreadsheet "tenant_ledger_sarah_connor.csv" with ${ledgerEntries.length} chronological ledger rows copied to clipboard.`
                      )
                    }
                  >
                    <Ionicons name="grid-outline" size={14} color="#059669" />
                    <Text style={[styles.exportBtnText, { color: '#059669' }]}>CSV Export</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Running Balance Summary Banner */}
              <View style={styles.ledgerStatsRow}>
                <View style={styles.ledgerStatBox}>
                  <Text style={styles.ledgerStatLabel}>TOTAL INVOICED</Text>
                  <Text style={styles.ledgerStatVal}>$7,400.00</Text>
                </View>
                <View style={[styles.ledgerStatBox, { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#DCE6F5', paddingHorizontal: 16 }]}>
                  <Text style={styles.ledgerStatLabel}>TOTAL PAID</Text>
                  <Text style={[styles.ledgerStatVal, { color: '#059669' }]}>
                    {isRentPaid ? '$7,400.00' : '$5,550.00'}
                  </Text>
                </View>
                <View style={styles.ledgerStatBox}>
                  <Text style={styles.ledgerStatLabel}>RUNNING BALANCE</Text>
                  <Text
                    style={[
                      styles.ledgerStatVal,
                      isRentPaid ? { color: '#059669' } : { color: '#1765F5' },
                    ]}
                  >
                    {isRentPaid ? '$0.00' : '$1,850.00'}
                  </Text>
                </View>
              </View>

              {/* Search & View Mode Switcher (Cards vs Table) */}
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 6 }}>
                <View style={[styles.searchBarContainer, { flex: 1 }]}>
                  <Ionicons name="search-outline" size={16} color="#94A3B8" />
                  <TextInput
                    style={styles.searchBarInput}
                    placeholder="Search ledger by date, ref, or desc..."
                    placeholderTextColor="#94A3B8"
                    value={searchLedger}
                    onChangeText={setSearchLedger}
                  />
                  {searchLedger.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchLedger('')}>
                      <Ionicons name="close-circle" size={16} color="#94A3B8" />
                    </TouchableOpacity>
                  )}
                </View>

                <View style={styles.viewModeToggleBox}>
                  <TouchableOpacity
                    style={[
                      styles.viewModeToggleBtn,
                      ledgerViewMode === 'cards' && styles.viewModeToggleBtnActive,
                    ]}
                    onPress={() => setLedgerViewMode('cards')}
                  >
                    <Ionicons
                      name="layers-outline"
                      size={14}
                      color={ledgerViewMode === 'cards' ? '#1765F5' : '#64748B'}
                    />
                    <Text
                      style={[
                        styles.viewModeToggleText,
                        ledgerViewMode === 'cards' && styles.viewModeToggleTextActive,
                      ]}
                    >
                      Cards
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.viewModeToggleBtn,
                      ledgerViewMode === 'table' && styles.viewModeToggleBtnActive,
                    ]}
                    onPress={() => setLedgerViewMode('table')}
                  >
                    <Ionicons
                      name="list-outline"
                      size={14}
                      color={ledgerViewMode === 'table' ? '#1765F5' : '#64748B'}
                    />
                    <Text
                      style={[
                        styles.viewModeToggleText,
                        ledgerViewMode === 'table' && styles.viewModeToggleTextActive,
                      ]}
                    >
                      Table
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* LEDGER ENTRIES LIST */}
            {ledgerViewMode === 'cards' ? (
              /* Mobile Native Cards View */
              <View style={{ gap: 10 }}>
                {filteredLedger.map((entry) => (
                  <View key={entry.id} style={styles.ledgerCardItem}>
                    <View style={styles.ledgerCardTop}>
                      <Text style={styles.ledgerDate}>
                        <Ionicons name="calendar-outline" size={12} color="#64748B" /> {entry.date}
                      </Text>
                      <View
                        style={[
                          styles.ledgerTypeBadge,
                          entry.type === 'Payment'
                            ? styles.ledgerTypeBadgePayment
                            : styles.ledgerTypeBadgeInvoice,
                        ]}
                      >
                        <Text
                          style={[
                            styles.ledgerTypeBadgeText,
                            entry.type === 'Payment'
                              ? styles.ledgerTypeBadgeTextPayment
                              : styles.ledgerTypeBadgeTextInvoice,
                          ]}
                        >
                          {entry.type.toUpperCase()}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.ledgerDesc}>{entry.description}</Text>
                    <Text style={styles.ledgerRef}>Ref: {entry.referenceNumber}</Text>

                    <View style={styles.ledgerAmountsRow}>
                      <View style={styles.ledgerAmountBlock}>
                        <Text style={styles.ledgerAmountLabel}>INVOICE AMOUNT</Text>
                        <Text style={styles.ledgerAmountNum}>{entry.invoiceAmount}</Text>
                      </View>

                      <View style={styles.ledgerAmountBlock}>
                        <Text style={styles.ledgerAmountLabel}>PAYMENT AMOUNT</Text>
                        <Text style={[styles.ledgerAmountNum, styles.ledgerAmountNumGreen]}>
                          {entry.paymentAmount !== '$0.00' ? `+${entry.paymentAmount}` : '$0.00'}
                        </Text>
                      </View>

                      <View style={styles.ledgerAmountBlock}>
                        <Text style={styles.ledgerAmountLabel}>RUNNING BAL</Text>
                        <Text style={[styles.ledgerAmountNum, styles.ledgerAmountNumBlue]}>
                          {entry.runningBalance}
                        </Text>
                      </View>

                      <View style={{ alignItems: 'flex-end', justifyContent: 'center' }}>
                        <View style={styles.clearedStatusBadge}>
                          <Text style={styles.clearedStatusBadgeText}>{entry.status}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              /* Table View (Horizontal Scrollable Table) */
              <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.contentCard}>
                <View style={{ minWidth: 680, paddingVertical: 4 }}>
                  {/* Table Header */}
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableHeaderCell, { width: 95 }]}>DATE</Text>
                    <Text style={[styles.tableHeaderCell, { width: 85 }]}>TYPE</Text>
                    <Text style={[styles.tableHeaderCell, { width: 220 }]}>DESCRIPTION</Text>
                    <Text style={[styles.tableHeaderCell, { width: 140 }]}>REFERENCE</Text>
                    <Text style={[styles.tableHeaderCell, { width: 100, textAlign: 'right' }]}>INVOICE</Text>
                    <Text style={[styles.tableHeaderCell, { width: 100, textAlign: 'right' }]}>PAYMENT</Text>
                    <Text style={[styles.tableHeaderCell, { width: 90, textAlign: 'right' }]}>BALANCE</Text>
                    <Text style={[styles.tableHeaderCell, { width: 80, textAlign: 'center' }]}>STATUS</Text>
                  </View>

                  {/* Table Rows */}
                  {filteredLedger.map((row) => (
                    <View key={row.id} style={styles.tableBodyRow}>
                      <Text style={[styles.tableCellText, { width: 95, color: '#64748B' }]}>{row.date}</Text>
                      <View style={{ width: 85 }}>
                        <View
                          style={[
                            styles.ledgerTypeBadge,
                            row.type === 'Payment'
                              ? styles.ledgerTypeBadgePayment
                              : styles.ledgerTypeBadgeInvoice,
                          ]}
                        >
                          <Text
                            style={[
                              styles.ledgerTypeBadgeText,
                              row.type === 'Payment'
                                ? styles.ledgerTypeBadgeTextPayment
                                : styles.ledgerTypeBadgeTextInvoice,
                            ]}
                          >
                            {row.type}
                          </Text>
                        </View>
                      </View>
                      <Text style={[styles.tableCellText, { width: 220, fontWeight: '700' }]}>
                        {row.description}
                      </Text>
                      <Text style={[styles.tableCellText, { width: 140, color: '#64748B', fontSize: 11 }]}>
                        {row.referenceNumber}
                      </Text>
                      <Text style={[styles.tableCellText, { width: 100, textAlign: 'right', fontWeight: '600' }]}>
                        {row.invoiceAmount}
                      </Text>
                      <Text style={[styles.tableCellText, { width: 100, textAlign: 'right', fontWeight: '700', color: '#059669' }]}>
                        {row.paymentAmount !== '$0.00' ? `+${row.paymentAmount}` : '-'}
                      </Text>
                      <Text style={[styles.tableCellText, { width: 90, textAlign: 'right', fontWeight: '800', color: '#142544' }]}>
                        {row.runningBalance}
                      </Text>
                      <View style={{ width: 80, alignItems: 'center' }}>
                        <View style={styles.clearedStatusBadge}>
                          <Text style={styles.clearedStatusBadgeText}>{row.status}</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </ScrollView>
            )}
          </View>
        )}
      </View>
    );
  }

  // ==========================================================================
  // PAGE 4: MAINTENANCE REQUEST LOGS & SERVICE DESK (MATCHING SCREENSHOT 1)
  // ==========================================================================
  function renderMaintenancePage() {
    const filteredTickets = tickets.filter((tkt) => {
      const q = searchMaintenance.toLowerCase().trim();
      const matchesSearch =
        !q ||
        tkt.title.toLowerCase().includes(q) ||
        tkt.desc.toLowerCase().includes(q) ||
        tkt.id.toLowerCase().includes(q) ||
        tkt.priority.toLowerCase().includes(q) ||
        tkt.status.toLowerCase().includes(q) ||
        tkt.date.includes(q);

      const matchesPriority =
        selectedPriorityFilter === 'All' ||
        tkt.priority.toLowerCase() === selectedPriorityFilter.toLowerCase();

      const matchesStatus =
        selectedStatusFilter === 'All' ||
        tkt.status.toLowerCase() === selectedStatusFilter.toLowerCase();

      return matchesSearch && matchesPriority && matchesStatus;
    });

    return (
      <View style={{ gap: 14, paddingBottom: 110 }}>
        {/* Hero Card Matching Screenshot 1 */}
        <View style={styles.maintHeroCard}>
          <View style={styles.maintHeroIconBox}>
            <Ionicons name="construct" size={28} color="#1765F5" />
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.maintHeroTitle}>Maintenance{'\n'}Request Logs</Text>
            <Text style={styles.maintHeroSub}>
              Track your maintenance requests and their status.
            </Text>
          </View>
          <TouchableOpacity
            style={styles.maintHeroAddBtn}
            activeOpacity={0.8}
            onPress={() => setShowSubmitRepairModal(true)}
          >
            <Ionicons name="add" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Search & Filter Row Matching Screenshot 1 */}
        <View style={styles.maintSearchFilterRow}>
          <View style={styles.maintSearchInputContainer}>
            <Ionicons name="search-outline" size={17} color="#64748B" />
            <TextInput
              style={styles.maintSearchInput}
              placeholder="Search service requests..."
              placeholderTextColor="#94A3B8"
              value={searchMaintenance}
              onChangeText={setSearchMaintenance}
            />
            {searchMaintenance.length > 0 && (
              <TouchableOpacity onPress={() => setSearchMaintenance('')}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.maintFilterBtn,
              (selectedPriorityFilter !== 'All' || selectedStatusFilter !== 'All') && styles.maintFilterBtnActive,
            ]}
            activeOpacity={0.75}
            onPress={() => setShowFilterModal(true)}
          >
            <Ionicons name="options-outline" size={16} color="#142544" />
            <Text style={styles.maintFilterBtnText}>Filter</Text>
          </TouchableOpacity>
        </View>

        {/* Active Filter Indicators if applied */}
        {(selectedPriorityFilter !== 'All' || selectedStatusFilter !== 'All') && (
          <View style={styles.activeFiltersRow}>
            {selectedPriorityFilter !== 'All' && (
              <View style={styles.filterPillActive}>
                <Text style={styles.filterPillActiveText}>Priority: {selectedPriorityFilter}</Text>
                <TouchableOpacity onPress={() => setSelectedPriorityFilter('All')}>
                  <Ionicons name="close" size={13} color="#1765F5" />
                </TouchableOpacity>
              </View>
            )}
            {selectedStatusFilter !== 'All' && (
              <View style={styles.filterPillActive}>
                <Text style={styles.filterPillActiveText}>Status: {selectedStatusFilter}</Text>
                <TouchableOpacity onPress={() => setSelectedStatusFilter('All')}>
                  <Ionicons name="close" size={13} color="#1765F5" />
                </TouchableOpacity>
              </View>
            )}
            <TouchableOpacity
              onPress={() => {
                setSelectedPriorityFilter('All');
                setSelectedStatusFilter('All');
              }}
            >
              <Text style={{ fontSize: 11.5, color: '#EF4444', fontWeight: '700' }}>Clear all</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Ticket List Cards (Matching Screenshot 1) */}
        {filteredTickets.length === 0 ? (
          <View style={[styles.maintEmptyCard, { paddingVertical: 40, alignItems: 'center', gap: 10 }]}>
            <Ionicons name="construct-outline" size={38} color="#CBD5E1" />
            <Text style={{ fontSize: 15, fontWeight: '700', color: '#64748B' }}>
              No service requests found
            </Text>
            <Text style={{ fontSize: 12.5, color: '#94A3B8', textAlign: 'center' }}>
              Tap "+ Create Request" or the '+' icon in the header to file a new repair request.
            </Text>
            <TouchableOpacity
              style={styles.repairSubmitBtn}
              onPress={() => setShowSubmitRepairModal(true)}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.repairSubmitBtnText}>Create Request</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {filteredTickets.map((tkt) => (
              <View key={tkt.id} style={styles.maintTicketCard}>
                {/* Top Row: Date & Priority (Matching Screenshot 1) */}
                <View style={styles.maintTicketTopRow}>
                  <View style={styles.maintTicketDateWrap}>
                    <Ionicons name="calendar-outline" size={15} color="#1765F5" />
                    <Text style={styles.maintTicketDateText}>{tkt.date}</Text>
                  </View>
                  <View
                    style={[
                      styles.maintTicketPriorityPill,
                      tkt.priority === 'Urgent' || tkt.priority === 'Emergency'
                        ? styles.maintPriorityPillUrgent
                        : tkt.priority === 'High'
                        ? styles.maintPriorityPillHigh
                        : styles.maintPriorityPillMedium,
                    ]}
                  >
                    <Text
                      style={[
                        styles.maintTicketPriorityText,
                        tkt.priority === 'Urgent' || tkt.priority === 'Emergency'
                          ? styles.maintPriorityTextUrgent
                          : tkt.priority === 'High'
                          ? styles.maintPriorityTextHigh
                          : styles.maintPriorityTextMedium,
                      ]}
                    >
                      {tkt.priority.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Bottom Row: Title, Status Pill, Eye Action (Matching Screenshot 1) */}
                <View style={styles.maintTicketBottomRow}>
                  <Text style={styles.maintTicketTitle} numberOfLines={1}>
                    {tkt.title}
                  </Text>
                  <View style={styles.maintTicketActionsWrap}>
                    <View
                      style={[
                        styles.maintStatusPill,
                        tkt.status === 'Completed'
                          ? styles.maintStatusPillCompleted
                          : tkt.status === 'In Progress'
                          ? styles.maintStatusPillProgress
                          : tkt.status === 'Assigned'
                          ? styles.maintStatusPillAssigned
                          : styles.maintStatusPillNew,
                      ]}
                    >
                      <Ionicons
                        name={
                          tkt.status === 'Completed'
                            ? 'checkmark-circle'
                            : tkt.status === 'In Progress'
                            ? 'time-outline'
                            : tkt.status === 'Assigned'
                            ? 'person-outline'
                            : 'alert-circle-outline'
                        }
                        size={13}
                        color={
                          tkt.status === 'Completed'
                            ? '#16A34A'
                            : tkt.status === 'In Progress'
                            ? '#D97706'
                            : tkt.status === 'Assigned'
                            ? '#7C3AED'
                            : '#1765F5'
                        }
                      />
                      <Text
                        style={[
                          styles.maintStatusPillText,
                          tkt.status === 'Completed'
                            ? styles.maintStatusTextCompleted
                            : tkt.status === 'In Progress'
                            ? styles.maintStatusTextProgress
                            : tkt.status === 'Assigned'
                            ? styles.maintStatusTextAssigned
                            : styles.maintStatusTextNew,
                        ]}
                      >
                        {tkt.status}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={styles.maintEyeBtn}
                      activeOpacity={0.7}
                      onPress={() => {
                        setSelectedTicketForDetail(tkt);
                        setShowTicketDetailModal(true);
                      }}
                    >
                      <Ionicons name="eye-outline" size={16} color="#1765F5" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Pagination Controls Matching Screenshot 1 */}
        <View style={styles.maintPaginationWrap}>
          <View style={styles.maintPaginationTopRow}>
            <View style={styles.maintShowEntriesRow}>
              <Text style={styles.maintPaginationMutedText}>Show</Text>
              <TouchableOpacity style={styles.maintEntriesPill} activeOpacity={0.7}>
                <Text style={styles.maintEntriesPillText}>10</Text>
                <Ionicons name="chevron-down" size={12} color="#142544" />
              </TouchableOpacity>
              <Text style={styles.maintPaginationMutedText}>entries</Text>
            </View>
            <Text style={styles.maintPaginationMutedText}>Page 1 of 1</Text>
          </View>

          <View style={styles.maintPaginationButtonsRow}>
            <TouchableOpacity style={styles.maintPaginationBtn} disabled={true}>
              <Text style={styles.maintPaginationBtnTextDisabled}>Previous</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.maintPaginationBtn} disabled={true}>
              <Text style={styles.maintPaginationBtnTextDisabled}>Next</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // ==========================================================================
  // PAGE 5: DOCUMENTS SAFE & CLOUD LOCKER (MY DOCUMENTS MOBILE UI)
  // ==========================================================================
  function renderDocumentsPage() {
    const filteredDocs = documentsList.filter((doc) => {
      const matchesSearch =
        !searchDocs.trim() ||
        doc.title.toLowerCase().includes(searchDocs.toLowerCase()) ||
        doc.category.toLowerCase().includes(searchDocs.toLowerCase());

      const matchesCat =
        selectedDocCategory === 'All' ||
        doc.category.toLowerCase() === selectedDocCategory.toLowerCase() ||
        (selectedDocCategory === 'Lease' && (doc.category.toLowerCase().includes('lease') || doc.category.toLowerCase().includes('agreement'))) ||
        (selectedDocCategory === 'Receipts' && doc.category.toLowerCase().includes('receipt')) ||
        (selectedDocCategory === 'Notices' && doc.category.toLowerCase().includes('notice')) ||
        (selectedDocCategory === 'Community Documents' && doc.category.toLowerCase().includes('community')) ||
        (selectedDocCategory === 'Insurance' && doc.category.toLowerCase().includes('insurance')) ||
        (selectedDocCategory === 'Inspection Reports' && doc.category.toLowerCase().includes('inspection'));

      return matchesSearch && matchesCat;
    });

    const categoryFilterOptions = [
      { id: 'All', label: 'All Categories', icon: 'grid-outline' },
      { id: 'Lease', label: 'Lease', icon: 'document-text-outline' },
      { id: 'Receipts', label: 'Receipts', icon: 'receipt-outline' },
      { id: 'Notices', label: 'Notices', icon: 'megaphone-outline' },
      { id: 'Community Documents', label: 'Community Documents', icon: 'people-outline' },
      { id: 'Insurance', label: 'Insurance', icon: 'shield-outline' },
      { id: 'Inspection Reports', label: 'Inspection Reports', icon: 'clipboard-outline' },
    ];

    return (
      <View style={{ gap: 14 }}>
        {/* Top Toast 1: Document uploaded successfully! (Panel 5) */}
        {uploadSuccessToast && (
          <View style={styles.uploadSuccessBanner}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
              <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
              <Text style={styles.uploadSuccessText}>{uploadSuccessToast}</Text>
            </View>
            <TouchableOpacity onPress={() => setUploadSuccessToast(null)}>
              <Ionicons name="close" size={16} color="#059669" />
            </TouchableOpacity>
          </View>
        )}

        {/* Top Toast 2: Download Started (Panel 6) */}
        {downloadStartedToast && (
          <View style={styles.downloadStartedBanner}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <View style={styles.downloadIconBadge}>
                <Ionicons name="download-outline" size={16} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.downloadStartedTitle}>Download Started</Text>
                <Text style={styles.downloadStartedSub}>Please check your downloads.</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => setDownloadStartedToast(null)}>
              <Ionicons name="close" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}

        {/* 1. Page Header & Upload Document Primary Button */}
        <View style={styles.docPageHeaderCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.docMainTitle}>My Documents</Text>
            <Text style={styles.docMainSub}>Manage your important rental documents.</Text>
          </View>
          <TouchableOpacity
            style={styles.uploadDocHeaderBtn}
            activeOpacity={0.85}
            onPress={() => setShowUploadDocModal(true)}
          >
            <Ionicons name="cloud-upload-outline" size={17} color="#FFFFFF" />
            <Text style={styles.uploadDocHeaderBtnText}>Upload Document</Text>
          </TouchableOpacity>
        </View>

        {/* 2. Search & Filter Bar */}
        <View style={styles.docFilterCard}>
          {/* Search Input Box */}
          <View style={styles.docSearchInputRow}>
            <Ionicons name="search-outline" size={17} color="#94A3B8" />
            <TextInput
              style={styles.docSearchTextInput}
              placeholder={t('searchDocPlaceholder')}
              placeholderTextColor="#94A3B8"
              value={searchDocs}
              onChangeText={setSearchDocs}
            />
            {searchDocs.length > 0 && (
              <TouchableOpacity onPress={() => setSearchDocs('')}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {/* Filter Dropdown Button & Reset Button */}
          <View style={styles.docFilterControlsRow}>
            <TouchableOpacity
              style={[styles.categoryDropdownTriggerBtn, showCategoryDropdown && styles.categoryDropdownTriggerBtnActive]}
              activeOpacity={0.8}
              onPress={() => setShowCategoryDropdown(!showCategoryDropdown)}
            >
              <Ionicons name="filter-outline" size={15} color={selectedDocCategory === 'All' ? '#142544' : '#1765F5'} />
              <Text style={[styles.categoryDropdownTriggerText, selectedDocCategory !== 'All' && { color: '#1765F5' }]}>
                {selectedDocCategory === 'All' ? 'Category: All' : selectedDocCategory}
              </Text>
              <Ionicons name={showCategoryDropdown ? 'chevron-up' : 'chevron-down'} size={14} color="#64748B" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resetFilterBtn}
              activeOpacity={0.7}
              onPress={() => {
                setSearchDocs('');
                setSelectedDocCategory('All');
                setShowCategoryDropdown(false);
              }}
            >
              <Ionicons name="refresh" size={14} color="#142544" />
              <Text style={styles.resetFilterBtnText}>Reset</Text>
            </TouchableOpacity>
          </View>

          {/* Category Dropdown Popover Menu (Panel 2) */}
          {showCategoryDropdown && (
            <View style={styles.categoryDropdownPopover}>
              <Text style={styles.categoryPopoverHeading}>Select Category</Text>
              {categoryFilterOptions.map((opt) => {
                const isSelected = selectedDocCategory === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[styles.categoryPopoverItem, isSelected && styles.categoryPopoverItemActive]}
                    onPress={() => {
                      setSelectedDocCategory(opt.id);
                      setShowCategoryDropdown(false);
                    }}
                  >
                    <Ionicons
                      name={opt.icon as any}
                      size={16}
                      color={isSelected ? '#1765F5' : '#64748B'}
                    />
                    <Text style={[styles.categoryPopoverItemText, isSelected && styles.categoryPopoverItemTextActive]}>
                      {opt.label}
                    </Text>
                    {isSelected && <Ionicons name="checkmark" size={16} color="#1765F5" style={{ marginLeft: 'auto' }} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* 3. Document Mobile Cards List (NO Desktop Table!) */}
        {filteredDocs.length === 0 ? (
          <View style={styles.docEmptyCard}>
            <Ionicons name="folder-open-outline" size={42} color="#CBD5E1" />
            <Text style={styles.docEmptyTitle}>No Documents Found</Text>
            <Text style={styles.docEmptySub}>No documents matched your search or category filter.</Text>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {filteredDocs.map((doc) => {
              const isPdf = doc.fileType === 'pdf' || doc.title.toLowerCase().endsWith('.pdf');
              return (
                <View key={doc.id} style={styles.mobileDocItemCard}>
                  {/* Left: Red PDF / Blue Image Icon Badge */}
                  <View style={isPdf ? styles.docIconPdfBadge : styles.docIconImgBadge}>
                    <Ionicons
                      name={isPdf ? 'document-text' : 'image'}
                      size={20}
                      color={isPdf ? '#EF4444' : '#1765F5'}
                    />
                  </View>

                  {/* Middle: Title, Category pill, Date & Size */}
                  <View style={styles.mobileDocDetailsCol}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => handleDownloadDoc(doc)}
                    >
                      <Text style={styles.mobileDocTitleText} numberOfLines={1}>
                        {doc.title}
                      </Text>
                    </TouchableOpacity>

                    <View style={styles.mobileDocCategoryPill}>
                      <Text style={styles.mobileDocCategoryPillText}>{doc.category}</Text>
                    </View>

                    <View style={styles.mobileDocMetaRow}>
                      <Ionicons name="calendar-outline" size={12} color="#64748B" />
                      <Text style={styles.mobileDocMetaText}>{doc.date}</Text>
                      <Text style={styles.mobileDocMetaDivider}>|</Text>
                      <Ionicons name="document-outline" size={12} color="#64748B" />
                      <Text style={styles.mobileDocMetaText}>{doc.size}</Text>
                    </View>
                  </View>

                  {/* Right: Download Action Button */}
                  <TouchableOpacity
                    style={styles.mobileDocDownloadBtn}
                    activeOpacity={0.75}
                    onPress={() => handleDownloadDoc(doc)}
                  >
                    <Ionicons name="download-outline" size={18} color="#1765F5" />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </View>
    );
  }

    // ==========================================================================
  // PAGE 6: COMMUNICATIONS & MESSAGES (INBOX & DIRECT CHANNELS)
  // ==========================================================================
  function renderMessagesPage() {
    const currentMessages = departmentThreads[selectedDepartment] || [];

    // Screen 3: Dedicated Department Chat Screen (when in chat view)
    if (mobileChatViewActive) {
      return (
        <View style={{ gap: 12, paddingBottom: 16 }}>
          {/* Top Chat Header Row: Back, Icon, Title, Dots */}
          <View style={styles.chatDetailHeaderRow}>
            <TouchableOpacity
              style={styles.chatBackBtn}
              activeOpacity={0.7}
              onPress={() => setMobileChatViewActive(false)}
            >
              <Ionicons name="arrow-back" size={20} color="#142544" />
            </TouchableOpacity>

            <View style={styles.chatHeaderAvatarCircle}>
              <Ionicons name="business" size={18} color="#1765F5" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.chatDetailTitle} numberOfLines={1}>
                {selectedDepartment}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.chatOptionsBtn}
              activeOpacity={0.7}
              onPress={() =>
                Alert.alert(
                  selectedDepartment,
                  'Direct in-app messaging desk. Office hours: 9:00 AM - 6:00 PM.',
                  [
                    { text: 'Call Office', onPress: () => Linking.openURL('tel:5550199') },
                    { text: 'Close', style: 'cancel' },
                  ]
                )
              }
            >
              <Ionicons name="ellipsis-vertical" size={20} color="#142544" />
            </TouchableOpacity>
          </View>

          {/* Date Separator Pill */}
          <View style={{ alignItems: 'center', marginVertical: 4 }}>
            <View style={styles.chatDatePill}>
              <Text style={styles.chatDatePillText}>Oct 31, 2026</Text>
            </View>
          </View>

          {/* Message Thread Bubbles */}
          <View style={{ gap: 12, paddingHorizontal: 2 }}>
            {currentMessages.map((msg) => {
              const isTenant = msg.sender === 'tenant';
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.chatMessageBubbleRow,
                    isTenant ? { justifyContent: 'flex-end' } : { justifyContent: 'flex-start' },
                  ]}
                >
                  {!isTenant && (
                    <View style={styles.chatBubbleAvatar}>
                      <Ionicons name="business" size={16} color="#1765F5" />
                    </View>
                  )}

                  <View
                    style={[
                      styles.chatBubbleCard,
                      isTenant ? styles.chatBubbleCardTenant : styles.chatBubbleCardStaff,
                    ]}
                  >
                    <View style={styles.chatBubbleHeaderRow}>
                      <Text
                        style={[
                          styles.chatBubbleSenderName,
                          isTenant ? styles.chatBubbleSenderNameTenant : styles.chatBubbleSenderNameStaff,
                        ]}
                      >
                        {msg.senderName}
                      </Text>
                      <Text
                        style={[
                          styles.chatBubbleTime,
                          isTenant ? styles.chatBubbleTimeTenant : styles.chatBubbleTimeStaff,
                        ]}
                      >
                        {msg.time}
                      </Text>
                    </View>

                    {msg.subject && (
                      <Text
                        style={[
                          styles.chatBubbleSubject,
                          isTenant ? { color: '#DBEAFE' } : { color: '#1765F5' },
                        ]}
                      >
                        Subject: {msg.subject}
                      </Text>
                    )}

                    <Text
                      style={[
                        styles.chatBubbleText,
                        isTenant ? styles.chatBubbleTextTenant : styles.chatBubbleTextStaff,
                      ]}
                    >
                      {msg.text}
                    </Text>

                    {isTenant && (
                      <View style={{ alignSelf: 'flex-end', marginTop: 2 }}>
                        <Ionicons name="checkmark" size={14} color="rgba(255,255,255,0.85)" />
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>

          {/* Bottom Quick Reply Bar (Panel 3) */}
          <View style={styles.chatQuickReplyBar}>
            <TextInput
              style={styles.chatQuickReplyInput}
              placeholder={t('chatInputPlaceholder')}
              placeholderTextColor="#94A3B8"
              value={tenantReplyText}
              onChangeText={setTenantReplyText}
              onSubmitEditing={handleSendDepartmentMessage}
            />
            <TouchableOpacity
              style={styles.chatQuickReplySendBtn}
              activeOpacity={0.85}
              onPress={handleSendDepartmentMessage}
            >
              <Ionicons name="send" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    // Screen 1: Messages Hub (Contacts & Direct Channels)
    return (
      <View style={{ gap: 14 }}>
        {/* Welcome Back Card */}
        <View style={styles.welcomeGlassCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles.welcomeHomeIconWrap}>
              <Ionicons name="chatbubble" size={20} color="#1765F5" />
            </View>
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={styles.welcomeSub}>Welcome Back,</Text>
              <Text style={styles.welcomeName}>Tenant</Text>
              <Text style={styles.welcomeNote} numberOfLines={1}>
                Stay connected with your property team.
              </Text>
            </View>
          </View>
        </View>

        {/* Page Title & + Compose Button */}
        <View style={styles.messagesHeaderCard}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.messagesMainTitle}>Messages & Inbox</Text>
            <Text style={styles.messagesMainSub}>
              Directly communicate with your property management team.
            </Text>
          </View>
          <TouchableOpacity
            style={styles.messagesComposeBtn}
            activeOpacity={0.85}
            onPress={() => {
              setComposeRecipient(selectedDepartment);
              setShowComposeModal(true);
            }}
          >
            <Text style={styles.messagesComposeBtnText}>+ Compose</Text>
          </TouchableOpacity>
        </View>

        {/* Section: CONTACTS */}
        <View style={{ gap: 8 }}>
          <Text style={styles.messagesSectionHeading}>CONTACTS</Text>
          {(
            [
              'Property Manager Office',
              'Leasing Office',
              'Maintenance Team',
              'Accounting Office',
            ] as const
          ).map((dept) => {
            const isSelected = selectedDepartment === dept;
            return (
              <TouchableOpacity
                key={dept}
                style={[
                  styles.mobileContactCard,
                  isSelected && styles.mobileContactCardActive,
                ]}
                activeOpacity={0.8}
                onPress={() => {
                  setSelectedDepartment(dept);
                  setMobileChatViewActive(true);
                }}
              >
                <Ionicons
                  name="chatbubble-outline"
                  size={19}
                  color={isSelected ? '#1765F5' : '#142544'}
                />
                <Text
                  style={[
                    styles.mobileContactTitle,
                    isSelected && styles.mobileContactTitleActive,
                  ]}
                >
                  {dept}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Section: DIRECT CHANNELS */}
        <View style={{ gap: 8 }}>
          <Text style={styles.messagesSectionHeading}>DIRECT CHANNELS</Text>
          <View style={styles.directChannelsCard}>
            {/* 1. SMS Manager */}
            <TouchableOpacity
              style={styles.directChannelItemRow}
              activeOpacity={0.7}
              onPress={() => handleOpenDirectSMS('5550199')}
            >
              <View style={[styles.directChannelIconCircle, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="chatbubble" size={14} color="#1765F5" />
              </View>
              <Text style={styles.directChannelTitleText}>SMS Manager</Text>
              <Text style={styles.directChannelValueText}>555-0199</Text>
            </TouchableOpacity>

            <View style={styles.directChannelItemDivider} />

            {/* 2. Email Manager */}
            <TouchableOpacity
              style={styles.directChannelItemRow}
              activeOpacity={0.7}
              onPress={() => handleOpenDirectEmail('manager@apexpm.com')}
            >
              <View style={[styles.directChannelIconCircle, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="mail" size={14} color="#1765F5" />
              </View>
              <Text style={styles.directChannelTitleText}>Email Manager</Text>
              <Text style={styles.directChannelValueText}>manager@apexpm.com</Text>
            </TouchableOpacity>

            <View style={styles.directChannelItemDivider} />

            {/* 3. WhatsApp */}
            <TouchableOpacity
              style={styles.directChannelItemRow}
              activeOpacity={0.7}
              onPress={() => handleOpenDirectWhatsApp('15555550199')}
            >
              <View style={[styles.directChannelIconCircle, { backgroundColor: '#DCFCE7' }]}>
                <Ionicons name="logo-whatsapp" size={14} color="#16A34A" />
              </View>
              <Text style={styles.directChannelTitleText}>WhatsApp</Text>
              <Text style={styles.directChannelWhatsAppAction}>Chat Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // ==========================================================================
  // PAGE 7: NOTIFICATIONS CENTER (100% MOBILE APP UI)
  // ==========================================================================
  function renderNotificationsPage() {
    const tenantNotifs = notifications.filter(isNoticeForTenant);
    const unreadCount = tenantNotifs.filter((n) => !n.read).length;

    return (
      <View style={{ gap: 14 }}>
        {/* Welcome Back Card */}
        <View style={styles.welcomeGlassCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles.welcomeHomeIconWrap}>
              <Ionicons name="notifications" size={20} color="#1765F5" />
            </View>
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={styles.welcomeSub}>Welcome Back,</Text>
              <Text style={styles.welcomeName}>Tenant</Text>
              <Text style={styles.welcomeNote} numberOfLines={1}>
                Stay updated with your residency alerts and broadcasts.
              </Text>
            </View>
          </View>
        </View>

        {/* Header Card: Title, Description, and Mark All as Read button */}
        <View style={styles.notifPageHeaderCard}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.notifMainHeading}>Tenant Notifications</Text>
            <Text style={styles.notifMainSubHeading}>
              Stay updated with your lease, payments, maintenance and announcements.
            </Text>
          </View>
          {unreadCount > 0 && (
            <TouchableOpacity
              style={styles.notifMarkAllReadPrimaryBtn}
              activeOpacity={0.85}
              onPress={handleMarkAllNotificationsRead}
            >
              <Ionicons name="checkmark-done" size={15} color="#FFFFFF" />
              <Text style={styles.notifMarkAllReadPrimaryBtnText}>Mark All as Read</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Recent Activity Bar: Label, Count, Unread Badge, and Clear All */}
        <View style={styles.notifRecentActivityRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={styles.notifRecentActivityTitle}>Recent Activity</Text>
            <View style={styles.notifCountPill}>
              <Text style={styles.notifCountPillText}>{tenantNotifs.length}</Text>
            </View>
            {unreadCount > 0 && (
              <View style={styles.notifUnreadAlertPill}>
                <Text style={styles.notifUnreadAlertPillText}>{unreadCount} unread</Text>
              </View>
            )}
          </View>

          {tenantNotifs.length > 0 && (
            <TouchableOpacity
              style={styles.notifClearAllActionBtn}
              activeOpacity={0.75}
              onPress={handleClearAllNotifications}
            >
              <Ionicons name="trash-outline" size={14} color="#EF4444" />
              <Text style={styles.notifClearAllActionBtnText}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Notifications Body: Empty State or Mobile Notification Cards */}
        {tenantNotifs.length === 0 ? (
          <View style={styles.notifEmptyStateCard}>
            <View style={styles.notifEmptyBellIconWrapper}>
              <Ionicons name="notifications-off-outline" size={44} color="#94A3B8" />
            </View>
            <Text style={styles.notifEmptyTitle}>No Alerts – You're all caught up!</Text>
            <Text style={styles.notifEmptySubtitle}>
              You have no pending residency alerts, bills, or broadcasts.
            </Text>
            <TouchableOpacity
              style={styles.notifRestoreAlertsBtn}
              activeOpacity={0.85}
              onPress={handleRestoreSampleNotifications}
            >
              <Ionicons name="refresh" size={14} color="#FFFFFF" />
              <Text style={styles.notifRestoreAlertsBtnText}>Reload Alerts</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {tenantNotifs.map((n) => {
              const isUrgent = n.statusBadge === 'Urgent';
              const isWarning = n.statusBadge === 'Warning';
              const isSuccess = n.statusBadge === 'Success';

              const badgeColors = isUrgent
                ? { bg: '#FEF2F2', border: '#FECACA', text: '#DC2626', iconBg: '#FEE2E2', iconColor: '#EF4444' }
                : isWarning
                ? { bg: '#FFFBEB', border: '#FDE68A', text: '#D97706', iconBg: '#FEF3C7', iconColor: '#F59E0B' }
                : isSuccess
                ? { bg: '#F0FDF4', border: '#BBF7D0', text: '#16A34A', iconBg: '#DCFCE7', iconColor: '#16A34A' }
                : { bg: '#EFF6FF', border: '#BFDBFE', text: '#1765F5', iconBg: '#DBEAFE', iconColor: '#1765F5' };

              const iconName: keyof typeof Ionicons.glyphMap =
                n.type === 'rent'
                  ? 'cash-outline'
                  : n.type === 'package'
                  ? 'cube-outline'
                  : n.type === 'maintenance'
                  ? 'construct-outline'
                  : n.type === 'lease'
                  ? 'document-text-outline'
                  : 'megaphone-outline';

              const actionText =
                n.type === 'rent'
                  ? 'View Rent / Submit Payment →'
                  : n.type === 'maintenance'
                  ? 'Track Maintenance Dispatch →'
                  : n.type === 'package'
                  ? 'Open Smart Locker PIN →'
                  : n.type === 'lease'
                  ? 'Review Lease Agreement →'
                  : 'View Document Circular →';

              return (
                <TouchableOpacity
                  key={n.id}
                  style={[
                    styles.notifMobileCard,
                    !n.read && styles.notifMobileCardUnread,
                  ]}
                  activeOpacity={0.88}
                  onPress={() => handleNotificationTap(n)}
                >
                  {/* Left blue accent indicator if unread */}
                  {!n.read && <View style={styles.notifUnreadAccentBar} />}

                  <View style={{ flex: 1, padding: 14 }}>
                    {/* Top Row: Icon + Badge + Date/Time + Mark Read / Dismiss */}
                    <View style={styles.notifCardTopRow}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                        <View style={[styles.notifIconBadgeCircle, { backgroundColor: badgeColors.iconBg }]}>
                          <Ionicons name={iconName} size={16} color={badgeColors.iconColor} />
                        </View>
                        <View style={[styles.notifTypeStatusBadge, { backgroundColor: badgeColors.bg, borderColor: badgeColors.border }]}>
                          <Text style={[styles.notifTypeStatusBadgeText, { color: badgeColors.text }]}>
                            {n.statusBadge}
                          </Text>
                        </View>
                        <Text style={styles.notifTimestampText}>{n.time}</Text>
                      </View>

                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        {!n.read && (
                          <TouchableOpacity
                            style={styles.notifSingleMarkReadBtn}
                            activeOpacity={0.7}
                            onPress={(e) => handleMarkSingleNotificationRead(n.id, e)}
                          >
                            <Text style={styles.notifSingleMarkReadBtnText}>Mark Read</Text>
                          </TouchableOpacity>
                        )}
                        {!n.read && <View style={styles.notifUnreadBlueDot} />}
                        <TouchableOpacity
                          style={styles.notifDismissCardBtn}
                          activeOpacity={0.7}
                          onPress={(e) => handleDeleteNotification(n.id, e)}
                        >
                          <Ionicons name="close" size={16} color="#94A3B8" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Middle: Title & Message */}
                    <View style={{ marginTop: 8 }}>
                      <Text style={[styles.notifCardTitle, !n.read && styles.notifCardTitleUnread]}>
                        {n.title}
                      </Text>
                      <Text style={styles.notifCardBody}>
                        {n.body}
                      </Text>
                    </View>

                    {/* Bottom: Smart Navigation Action Link */}
                    <View style={styles.notifCardBottomActionRow}>
                      <Text style={styles.notifCardActionLinkText}>{actionText}</Text>
                      <Ionicons name="chevron-forward" size={13} color="#1765F5" />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>
    );
  }

    // ==========================================================================
  // PAGE 8: RESIDENT PROFILE (PREMIUM SKY BLUE & WHITE GLASSMORPHISM THEME)
  // ==========================================================================
  function renderProfilePage() {
    return (
      <View style={{ gap: 16, paddingBottom: 32 }}>
        {/* 1. Mobile Screen Header (Compact & Premium with Back Navigation) */}
        <View style={styles.profileMobileHeaderRow}>
          <TouchableOpacity
            style={styles.profileHeaderBackBtn}
            onPress={() => setActiveMenu('dashboard')}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color="#1765F5" />
          </TouchableOpacity>
          <View style={{ flex: 1, paddingHorizontal: 10 }}>
            <Text style={styles.profileMobileHeaderTitle}>My Profile</Text>
            <Text style={styles.profileMobileHeaderSub} numberOfLines={1}>
              Manage personal details, credentials & permits
            </Text>
          </View>
          <View style={styles.profileHeaderAvatarBadge}>
            <Ionicons name="person" size={17} color="#1765F5" />
          </View>
        </View>

        {/* 2. Tenant Identity Hero Glassmorphic Card */}
        <View style={styles.profileHeroCard}>
          <View style={styles.profileHeroCardInner}>
            <View style={styles.profileHeroAvatarContainer}>
              <View style={styles.profileHeroAvatarCircle}>
                <Text style={styles.profileHeroAvatarInitials}>
                  {tenantFirstName ? `${tenantFirstName.charAt(0)}${tenantLastName ? tenantLastName.charAt(0) : ''}` : 'DS'}
                </Text>
              </View>
              <View style={styles.profileHeroOnlineDot} />
            </View>

            <View style={{ flex: 1, marginLeft: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={styles.profileHeroName}>{tenantName || `${tenantFirstName} ${tenantLastName}`}</Text>
                <View style={styles.profileActiveStatusBadge}>
                  <View style={styles.profileActiveStatusDot} />
                  <Text style={styles.profileActiveStatusText}>Active</Text>
                </View>
              </View>

              <Text style={styles.profileHeroUnitText}>
                Unit 202 • Skyline Metro Apartments
              </Text>

              <View style={styles.profileHeroTagsRow}>
                <View style={styles.profileHeroTagPill}>
                  <Ionicons name="shield-checkmark" size={11} color="#1765F5" />
                  <Text style={styles.profileHeroTagText}>Resident ID #WLL-88219</Text>
                </View>
                <View style={[styles.profileHeroTagPill, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                  <Text style={[styles.profileHeroTagText, { color: '#059669' }]}>Lease Active</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Success Alert Banners */}
        {profileSuccessMsg && (
          <View style={styles.profileSuccessBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#059669" />
            <Text style={styles.profileSuccessBannerText}>{profileSuccessMsg}</Text>
          </View>
        )}

        {permitsSuccessMsg && (
          <View style={styles.profileSuccessBanner}>
            <Ionicons name="shield-checkmark" size={18} color="#059669" />
            <Text style={styles.profileSuccessBannerText}>{permitsSuccessMsg}</Text>
          </View>
        )}

        {/* ==============================================================
            3. PERSONAL INFORMATION CARD (VIEW / EDIT / PASSWORD)
            ============================================================== */}
        <View style={styles.profileSectionCard}>
          {/* Section Header */}
          <View style={styles.profileSectionHeaderRow}>
            <View style={styles.profileSectionTitleBox}>
              <View style={styles.profileSectionIconBox}>
                <Ionicons
                  name={profileMode === 'password' ? 'key-outline' : 'person-outline'}
                  size={16}
                  color="#1765F5"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.profileSectionTitle}>
                  {profileMode === 'password'
                    ? 'SECURITY & PASSWORD'
                    : profileMode === 'edit'
                    ? 'EDIT PERSONAL DETAILS'
                    : 'PERSONAL INFORMATION'}
                </Text>
                <Text style={styles.profileSectionSubtitle}>
                  {profileMode === 'password'
                    ? 'Update your resident portal authentication password'
                    : profileMode === 'edit'
                    ? 'Update contact number & profile information'
                    : 'Verified resident contact & account credentials'}
                </Text>
              </View>
            </View>

            {profileMode === 'view' ? (
              <View style={styles.profileViewModeBadge}>
                <Text style={styles.profileViewModeBadgeText}>Verified</Text>
              </View>
            ) : profileMode === 'edit' ? (
              <View style={[styles.profileViewModeBadge, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
                <Text style={[styles.profileViewModeBadgeText, { color: '#1765F5' }]}>Editing</Text>
              </View>
            ) : (
              <View style={[styles.profileViewModeBadge, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}>
                <Text style={[styles.profileViewModeBadgeText, { color: '#D97706' }]}>Password Reset</Text>
              </View>
            )}
          </View>

          <View style={styles.profileDivider} />

          {/* ------------------------------------------------------------
              VIEW MODE: PERSONAL DETAILS
              ------------------------------------------------------------ */}
          {profileMode === 'view' && (
            <View style={{ gap: 14 }}>
              {/* First Name & Last Name (Mobile 2-Column Row) */}
              <View style={styles.profileTwoColRow}>
                <View style={styles.profileColHalf}>
                  <Text style={styles.profileFieldLabel}>FIRST NAME</Text>
                  <View style={styles.profileValueCardMobile}>
                    <Text style={styles.profileValueCardTextMobile}>{tenantFirstName}</Text>
                  </View>
                </View>

                <View style={styles.profileColHalf}>
                  <Text style={styles.profileFieldLabel}>LAST NAME</Text>
                  <View style={styles.profileValueCardMobile}>
                    <Text style={styles.profileValueCardTextMobile}>{tenantLastName}</Text>
                  </View>
                </View>
              </View>

              {/* Phone Number */}
              <View>
                <Text style={styles.profileFieldLabel}>PHONE NUMBER</Text>
                <View style={styles.profileValueCardWithIcon}>
                  <View style={styles.profileFieldIconCircle}>
                    <Ionicons name="call-outline" size={15} color="#1765F5" />
                  </View>
                  <Text style={styles.profileValueCardTextMobile}>{tenantPhone}</Text>
                </View>
              </View>

              {/* Email Address (Locked with Lock Icon) */}
              <View>
                <Text style={styles.profileFieldLabel}>EMAIL ADDRESS</Text>
                <View style={styles.profileValueCardWithIcon}>
                  <View style={styles.profileFieldIconCircle}>
                    <Ionicons name="mail-outline" size={15} color="#1765F5" />
                  </View>
                  <Text style={[styles.profileValueCardTextMobile, { flex: 1 }]} numberOfLines={1}>
                    {tenantEmail}
                  </Text>
                  <View style={styles.profileLockedBadge}>
                    <Ionicons name="lock-closed" size={11} color="#D97706" />
                    <Text style={styles.profileLockedBadgeText}>Locked</Text>
                  </View>
                </View>
                <Text style={styles.profileFieldNoteText}>
                  Authentication email is locked to protect lease agreement records.
                </Text>
              </View>

              {/* Preferred Language */}
              <View>
                <Text style={styles.profileFieldLabel}>PREFERRED LANGUAGE</Text>
                <View style={styles.profileValueCardWithIcon}>
                  <View style={styles.profileFieldIconCircle}>
                    <Ionicons name="globe-outline" size={15} color="#1765F5" />
                  </View>
                  <Text style={styles.profileValueCardTextMobile}>{tenantLanguage}</Text>
                </View>
              </View>

              <View style={styles.profileDivider} />

              {/* Action Buttons: Edit Profile & Reset Password */}
              <View style={styles.profileActionButtonsContainer}>
                <TouchableOpacity
                  style={styles.profilePrimaryActionBtn}
                  activeOpacity={0.8}
                  onPress={handleStartEditProfile}
                >
                  <Ionicons name="create-outline" size={17} color="#FFFFFF" />
                  <Text style={styles.profilePrimaryActionBtnText}>Edit Profile</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.profileSecondaryActionBtn}
                  activeOpacity={0.8}
                  onPress={handleStartResetPassword}
                >
                  <Ionicons name="key-outline" size={17} color="#1765F5" />
                  <Text style={styles.profileSecondaryActionBtnText}>Reset Password</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ------------------------------------------------------------
              EDIT MODE: EDIT PROFILE WORKFLOW
              ------------------------------------------------------------ */}
          {profileMode === 'edit' && (
            <View style={{ gap: 14 }}>
              {/* First Name & Last Name Inputs */}
              <View style={styles.profileTwoColRow}>
                <View style={styles.profileColHalf}>
                  <Text style={styles.profileFieldLabel}>FIRST NAME *</Text>
                  <TextInput
                    style={styles.profileTextInputMobile}
                    placeholder="First Name"
                    placeholderTextColor="#94A3B8"
                    value={editFirstName}
                    onChangeText={setEditFirstName}
                  />
                </View>

                <View style={styles.profileColHalf}>
                  <Text style={styles.profileFieldLabel}>LAST NAME *</Text>
                  <TextInput
                    style={styles.profileTextInputMobile}
                    placeholder="Last Name"
                    placeholderTextColor="#94A3B8"
                    value={editLastName}
                    onChangeText={setEditLastName}
                  />
                </View>
              </View>

              {/* Phone Number Input */}
              <View>
                <Text style={styles.profileFieldLabel}>PHONE NUMBER *</Text>
                <TextInput
                  style={styles.profileTextInputMobile}
                  placeholder="Enter phone number"
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                  value={editPhone}
                  onChangeText={setEditPhone}
                />
                <Text style={styles.profileFieldNoteText}>
                  Used by building management and technicians for scheduled visits.
                </Text>
              </View>

              {/* Email Address (Locked & Read-Only with Lock Icon) */}
              <View>
                <Text style={styles.profileFieldLabel}>EMAIL ADDRESS (LOCKED 🔒)</Text>
                <View style={[styles.profileTextInputMobile, styles.profileDisabledInputBox]}>
                  <Text style={styles.profileDisabledInputText} numberOfLines={1}>
                    {tenantEmail}
                  </Text>
                  <View style={styles.profileLockedBadge}>
                    <Ionicons name="lock-closed" size={11} color="#D97706" />
                    <Text style={styles.profileLockedBadgeText}>Locked</Text>
                  </View>
                </View>
                <Text style={styles.profileFieldNoteText}>
                  Authentication email cannot be modified directly for fraud prevention.
                </Text>
              </View>

              {/* Preferred Language Selector */}
              <View>
                <Text style={styles.profileFieldLabel}>PREFERRED LANGUAGE</Text>
                <View style={styles.profileLangChipsRow}>
                  {['English (US)', 'Spanish (ES)'].map((lang) => (
                    <TouchableOpacity
                      key={lang}
                      style={[
                        styles.profileLangChipMobile,
                        editLanguage === lang && styles.profileLangChipActiveMobile,
                      ]}
                      onPress={() => setEditLanguage(lang)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.profileLangChipTextMobile,
                          editLanguage === lang && styles.profileLangChipTextActiveMobile,
                        ]}
                      >
                        {lang}
                      </Text>
                      {editLanguage === lang && (
                        <Ionicons name="checkmark-circle" size={15} color="#FFFFFF" style={{ marginLeft: 4 }} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.profileDivider} />

              {/* Save & Cancel Buttons */}
              <View style={styles.profileActionButtonsContainer}>
                <TouchableOpacity
                  style={styles.profilePrimaryActionBtn}
                  activeOpacity={0.8}
                  onPress={handleSaveProfile}
                >
                  <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.profilePrimaryActionBtnText}>Save Profile Changes</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.profileCancelActionBtn}
                  activeOpacity={0.7}
                  onPress={() => setProfileMode('view')}
                >
                  <Text style={styles.profileCancelActionBtnText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ------------------------------------------------------------
              RESET PASSWORD MODE: WORKFLOW
              ------------------------------------------------------------ */}
          {profileMode === 'password' && (
            <View style={{ gap: 14 }}>
              {passwordError && (
                <View style={styles.profilePasswordErrorBanner}>
                  <Ionicons name="alert-circle" size={16} color="#DC2626" />
                  <Text style={styles.profilePasswordErrorBannerText}>{passwordError}</Text>
                </View>
              )}

              {/* Current Password */}
              <View>
                <Text style={styles.profileFieldLabel}>CURRENT ACTIVE PASSWORD *</Text>
                <View style={styles.profilePasswordInputWrap}>
                  <TextInput
                    style={styles.profilePasswordInput}
                    placeholder="Enter current password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showCurrentPassword}
                    value={currentPassword}
                    onChangeText={(val) => {
                      setCurrentPassword(val);
                      if (passwordError) setPasswordError(null);
                    }}
                  />
                  <TouchableOpacity
                    style={styles.profilePasswordEyeBtn}
                    onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showCurrentPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* New Password */}
              <View>
                <Text style={styles.profileFieldLabel}>NEW PASSWORD (MIN 6 CHARACTERS) *</Text>
                <View style={styles.profilePasswordInputWrap}>
                  <TextInput
                    style={styles.profilePasswordInput}
                    placeholder="Enter new secure password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showNewPassword}
                    value={newPassword}
                    onChangeText={(val) => {
                      setNewPassword(val);
                      if (passwordError) setPasswordError(null);
                    }}
                  />
                  <TouchableOpacity
                    style={styles.profilePasswordEyeBtn}
                    onPress={() => setShowNewPassword(!showNewPassword)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showNewPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm New Password */}
              <View>
                <Text style={styles.profileFieldLabel}>CONFIRM NEW PASSWORD *</Text>
                <View style={styles.profilePasswordInputWrap}>
                  <TextInput
                    style={styles.profilePasswordInput}
                    placeholder="Re-type new password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showConfirmPassword}
                    value={confirmPassword}
                    onChangeText={(val) => {
                      setConfirmPassword(val);
                      if (passwordError) setPasswordError(null);
                    }}
                  />
                  <TouchableOpacity
                    style={styles.profilePasswordEyeBtn}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.profileDivider} />

              {/* Update & Cancel Buttons */}
              <View style={styles.profileActionButtonsContainer}>
                <TouchableOpacity
                  style={[styles.profilePrimaryActionBtn, { backgroundColor: '#1765F5' }]}
                  activeOpacity={0.8}
                  onPress={handleUpdatePassword}
                >
                  <Ionicons name="shield-checkmark-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.profilePrimaryActionBtnText}>Update Password</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.profileCancelActionBtn}
                  activeOpacity={0.7}
                  onPress={() => {
                    setPasswordError(null);
                    setProfileMode('view');
                  }}
                >
                  <Text style={styles.profileCancelActionBtnText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* ==============================================================
            4. VEHICLES & PETS PERMITS SECTION (MOBILE CARDS)
            ============================================================== */}
        <View style={styles.profileSectionCard}>
          {/* Section Header */}
          <View style={styles.profileSectionHeaderRow}>
            <View style={styles.profileSectionTitleBox}>
              <View style={[styles.profileSectionIconBox, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="car-sport-outline" size={16} color="#1765F5" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.profileSectionTitle}>PERMITS & REGISTRATIONS</Text>
                <Text style={styles.profileSectionSubtitle}>
                  Authorized vehicles, pet registry & access credentials
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.profilePermitEditToggleBtn}
              activeOpacity={0.8}
              onPress={() => {
                if (isEditingPermits) {
                  handleSavePermits();
                } else {
                  setIsEditingPermits(true);
                }
              }}
            >
              <Ionicons
                name={isEditingPermits ? 'checkmark-circle-outline' : 'create-outline'}
                size={14}
                color="#1765F5"
              />
              <Text style={styles.profilePermitEditToggleBtnText}>
                {isEditingPermits ? 'Save' : 'Edit Permits'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.profileDivider} />

          {/* Permits Content */}
          {isEditingPermits ? (
            /* Editing Permits Mode */
            <View style={{ gap: 14 }}>
              {/* Vehicle Input */}
              <View>
                <Text style={styles.profileFieldLabel}>REGISTERED VEHICLES</Text>
                <TextInput
                  style={styles.profileTextInputMobile}
                  placeholder="e.g. Toyota Camry (2022) • Plate: TX 7829"
                  placeholderTextColor="#94A3B8"
                  value={registeredVehicle}
                  onChangeText={setRegisteredVehicle}
                />
                <Text style={styles.profileFieldNoteText}>
                  Used for security gate RFID clearance and reserved parking spot protection.
                </Text>
              </View>

              {/* Pet Input */}
              <View>
                <Text style={styles.profileFieldLabel}>REGISTERED PETS</Text>
                <TextInput
                  style={styles.profileTextInputMobile}
                  placeholder="e.g. Golden Retriever (Dog)"
                  placeholderTextColor="#94A3B8"
                  value={registeredPet}
                  onChangeText={setRegisteredPet}
                />
                <Text style={styles.profileFieldNoteText}>
                  Required for community pet policy compliance and vaccination records.
                </Text>
              </View>

              {/* Language Selector */}
              <View>
                <Text style={styles.profileFieldLabel}>CORRESPONDENCE LANGUAGE</Text>
                <View style={styles.profileLangChipsRow}>
                  {['English (US)', 'Spanish (ES)'].map((lang) => (
                    <TouchableOpacity
                      key={lang}
                      style={[
                        styles.profileLangChipMobile,
                        permitsLanguage === lang && styles.profileLangChipActiveMobile,
                      ]}
                      onPress={() => setPermitsLanguage(lang)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.profileLangChipTextMobile,
                          permitsLanguage === lang && styles.profileLangChipTextActiveMobile,
                        ]}
                      >
                        {lang}
                      </Text>
                      {permitsLanguage === lang && (
                        <Ionicons name="checkmark-circle" size={15} color="#FFFFFF" style={{ marginLeft: 4 }} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={styles.profileFieldNoteText}>
                  Notices and building circulars will be delivered in this language.
                </Text>
              </View>

              <View style={styles.profileDivider} />

              {/* Edit Permits Actions */}
              <View style={styles.profileActionButtonsContainer}>
                <TouchableOpacity
                  style={styles.profilePrimaryActionBtn}
                  activeOpacity={0.8}
                  onPress={handleSavePermits}
                >
                  <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.profilePrimaryActionBtnText}>Save Permits Changes</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.profileCancelActionBtn}
                  activeOpacity={0.7}
                  onPress={() => setIsEditingPermits(false)}
                >
                  <Text style={styles.profileCancelActionBtnText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            /* View Permits Cards (Requirement 5: Separate compact cards with appropriate icons) */
            <View style={{ gap: 12 }}>
              {/* 1. Vehicle Permit Card */}
              <View style={styles.profilePermitItemCard}>
                <View style={[styles.profilePermitItemIconBox, { backgroundColor: '#EFF6FF' }]}>
                  <Ionicons name="car-sport" size={20} color="#1765F5" />
                </View>
                <View style={{ flex: 1, paddingHorizontal: 10 }}>
                  <Text style={styles.profilePermitItemLabel}>REGISTERED VEHICLE</Text>
                  <Text style={styles.profilePermitItemTitle}>
                    {registeredVehicle || 'N/A'}
                  </Text>
                  <Text style={styles.profilePermitItemSub}>
                    Reserved Bay #B-14 • RFID Tag Active
                  </Text>
                </View>
                <View style={styles.profilePermitStatusPill}>
                  <Ionicons name="checkmark-circle" size={12} color="#16A34A" />
                  <Text style={styles.profilePermitStatusText}>Approved</Text>
                </View>
              </View>

              {/* 2. Pet Permit Card */}
              <View style={styles.profilePermitItemCard}>
                <View style={[styles.profilePermitItemIconBox, { backgroundColor: '#FFFBEB' }]}>
                  <Ionicons name="paw" size={20} color="#D97706" />
                </View>
                <View style={{ flex: 1, paddingHorizontal: 10 }}>
                  <Text style={styles.profilePermitItemLabel}>REGISTERED PET</Text>
                  <Text style={styles.profilePermitItemTitle}>
                    {registeredPet || 'N/A'}
                  </Text>
                  <Text style={styles.profilePermitItemSub}>
                    Vaccination on File • Deposit Verified
                  </Text>
                </View>
                <View style={[styles.profilePermitStatusPill, { backgroundColor: '#ECFDF5', borderColor: '#BBF7D0' }]}>
                  <Ionicons name="checkmark-circle" size={12} color="#16A34A" />
                  <Text style={styles.profilePermitStatusText}>Compliant</Text>
                </View>
              </View>

              {/* 3. Preferred Correspondence Language Card */}
              <View style={styles.profilePermitItemCard}>
                <View style={[styles.profilePermitItemIconBox, { backgroundColor: '#EEF2FF' }]}>
                  <Ionicons name="globe" size={20} color="#4F46E5" />
                </View>
                <View style={{ flex: 1, paddingHorizontal: 10 }}>
                  <Text style={styles.profilePermitItemLabel}>OFFICIAL CORRESPONDENCE</Text>
                  <Text style={styles.profilePermitItemTitle}>
                    {permitsLanguage || 'English (US)'}
                  </Text>
                  <Text style={styles.profilePermitItemSub}>
                    Emergency alerts & circulars delivery
                  </Text>
                </View>
                <View style={[styles.profilePermitStatusPill, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
                  <Text style={[styles.profilePermitStatusText, { color: '#1765F5' }]}>Active</Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </View>
    );
  }
}

// ============================================================================
// STYLES (100% SOFT-WHITE SAAS MOBILE THEME)
// ============================================================================

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },

  // 1. Hero Background & Header (Matching Screenshot)
  heroBackground: {
    width: '100%',
    paddingBottom: 16,
  },
  heroBackgroundImage: {
    opacity: 0.95,
  },
  heroContentContainer: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 12 : 8,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },
  heroHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  heroMenuDrawerBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  brandContainerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
  },
  brandBuildingIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitleText: {
    fontFamily: FontFamilies.bold,
    fontSize: 17,
    color: '#142544',
    letterSpacing: -0.3,
  },
  brandSubtitleText: {
    fontFamily: FontFamilies.medium,
    fontSize: 9,
    color: '#1765F5',
    letterSpacing: 0.8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  heroIconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  heroNotifBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  heroNotifBadgeText: {
    color: '#FFFFFF',
    fontFamily: FontFamilies.bold,
    fontSize: 9,
  },
  heroLanguagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 18,
    paddingHorizontal: 9,
    height: 36,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  heroLanguagePillText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    color: '#142544',
  },
  heroAvatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1765F5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  heroAvatarText: {
    color: '#FFFFFF',
    fontFamily: FontFamilies.bold,
    fontSize: 13,
  },

  // Welcome Back Glass Card
  welcomeGlassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(219, 234, 254, 0.9)',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  welcomeHomeIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeSub: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: '#64748B',
  },
  welcomeName: {
    fontFamily: FontFamilies.bold,
    fontSize: 24,
    color: '#142544',
    letterSpacing: -0.4,
    marginTop: 1,
    marginBottom: 2,
  },
  welcomeNote: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
  },

  // Subpage Top Bar
  subPageTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  subPageBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
  },
  subPageBackText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12.5,
    color: '#1765F5',
  },
  subPageTitleText: {
    fontFamily: FontFamilies.bold,
    fontSize: 15,
    color: '#142544',
  },

  // Main Scroll View
  mainScrollView: {
    flex: 1,
  },
  mainScrollContent: {
    padding: 16,
    paddingBottom: 110,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },

  // Dashboard Heading Section
  dashboardTitleSection: {
    marginBottom: 6,
  },
  dashboardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dashboardBluePill: {
    width: 4,
    height: 18,
    backgroundColor: '#1765F5',
    borderRadius: 2,
    marginRight: 8,
  },
  residentDashboardTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: 21,
    color: '#142544',
    letterSpacing: -0.3,
  },
  dashboardSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
    paddingLeft: 2,
  },
  residentDashboardSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    flex: 1,
  },

  // Upcoming Rent Notice Card
  rentDueCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  rentDueBellCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rentDueCardTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: 16,
    color: '#1E3A8A',
    flex: 1,
  },
  rentDueCardBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: '#334155',
    lineHeight: 19,
    marginTop: 10,
  },
  rentDueBoldText: {
    fontFamily: FontFamilies.bold,
    color: '#142544',
  },
  rentDueMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },
  rentDueMetaText: {
    fontFamily: FontFamilies.regular,
    fontSize: 11.5,
    color: '#64748B',
  },
  rentDueButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  payRentNowBtn: {
    backgroundColor: '#1765F5',
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  payRentNowBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  dismissNoticeBtnLight: {
    backgroundColor: '#F0F4FF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dismissNoticeBtnLightText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13,
    color: '#142544',
  },
  allAlertsLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  allAlertsLinkText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12.5,
    color: '#1765F5',
  },

  // Quick Action 2x2 Grid
  quickActionGridContainer: {
    marginTop: 2,
  },
  quickActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickActionBtnSolidBlue: {
    flex: 1,
    height: 48,
    backgroundColor: '#1765F5',
    borderRadius: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionBtnSolidBlueText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13.5,
    color: '#FFFFFF',
  },
  quickActionBtnWhite: {
    flex: 1,
    height: 48,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  quickActionBtnWhiteText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12.5,
    color: '#142544',
    flex: 1,
  },

  // Tenant Screening Mint Card
  screeningCardMint: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#DCFCE7',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  screeningShieldBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#16A34A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  screeningTitleMint: {
    fontFamily: FontFamilies.bold,
    fontSize: 13.5,
    color: '#166534',
  },
  screeningSubMint: {
    fontFamily: FontFamilies.regular,
    fontSize: 11.5,
    color: '#15803D',
    marginTop: 2,
  },
  screeningApprovedPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 7,
  },
  screeningApprovedPillText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 11,
    color: '#16A34A',
  },

  // 2 KPI Metric Cards
  kpiRow2: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  kpiCardV2: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  kpiHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  kpiLabelV2: {
    fontFamily: FontFamilies.bold,
    fontSize: 10,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  kpiValueV2: {
    fontFamily: FontFamilies.bold,
    fontSize: 22,
    color: '#142544',
    marginVertical: 6,
  },
  kpiFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  kpiSubV2: {
    fontFamily: FontFamilies.regular,
    fontSize: 10.5,
    color: '#64748B',
  },
  conciergePillBtn: {
    backgroundColor: '#1765F5',
    height: 36,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginVertical: 6,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  conciergePillBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12.5,
    color: '#FFFFFF',
  },

  // Legacy mappings for other pages
  globalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    minHeight: 54,
  },
  menuDrawerBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: 15,
    color: '#142544',
  },
  brandSubtitle: {
    fontFamily: FontFamilies.medium,
    fontSize: 9,
    color: '#1765F5',
  },
  headerIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  notifBadgeText: {
    color: '#FFFFFF',
    fontFamily: FontFamilies.bold,
    fontSize: 9,
  },
  languagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 16,
    paddingHorizontal: 8,
    height: 32,
  },
  languagePillText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 11.5,
    color: '#142544',
  },
  avatarCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1765F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontFamily: FontFamilies.bold,
    fontSize: 12,
  },
  navBarContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    height: 44,
    justifyContent: 'center',
  },
  navBarScroll: {
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 8,
  },
  navTabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  navTabPillActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  navTabText: {
    fontFamily: FontFamilies.medium,
    fontSize: 11.5,
    color: '#64748B',
  },
  navTabTextActive: {
    color: '#FFFFFF',
    fontFamily: FontFamilies.semiBold,
  },
  pageHeading: {
    fontFamily: FontFamilies.bold,
    fontSize: 20,
    color: '#142544',
    letterSpacing: -0.2,
  },
  pageSubHeading: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 3,
    lineHeight: 17,
  },
  rentNoticeBanner: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 18,
    padding: 16,
  },
  noticeIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noticeTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: 15,
    color: '#1E3A8A',
  },
  noticeBody: {
    fontFamily: FontFamilies.regular,
    fontSize: 12.5,
    color: '#334155',
    lineHeight: 18,
    marginTop: 4,
  },
  noticeMeta: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },
  noticeActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  payNowPurpleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  payNowPurpleBtnText: {
    color: '#FFFFFF',
    fontFamily: FontFamilies.semiBold,
    fontSize: 12.5,
  },
  dismissNoticeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F0F4FF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  dismissNoticeBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    color: '#142544',
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickActionBtn: {
    flex: 1,
    minWidth: 140,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  quickActionBtnPrimary: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  quickActionBtnPrimaryText: {
    color: '#FFFFFF',
    fontFamily: FontFamilies.semiBold,
    fontSize: 12.5,
  },
  quickActionBtnText: {
    color: '#142544',
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
  },
  screeningCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCFCE7',
    padding: 14,
  },
  screeningIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#16A34A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  screeningTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: 13.5,
    color: '#166534',
  },
  screeningSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 11.5,
    color: '#15803D',
    marginTop: 2,
  },
  approvedPillBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  approvedPillBadgeText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 10.5,
    color: '#16A34A',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  kpiLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: '#64748B',
    textTransform: 'uppercase',
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#142544',
    marginVertical: 4,
  },
  kpiSub: {
    fontSize: 11,
    color: '#64748B',
  },

  // 📊 Graphical Rent Payment Card & Chart
  graphicalRentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 14,
  },
  chartHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#142544',
  },
  chartSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  streakBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#059669',
  },
  chartBarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 90,
    paddingTop: 10,
    paddingHorizontal: 6,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  chartBarCol: {
    alignItems: 'center',
    gap: 3,
    flex: 1,
  },
  chartBarAmount: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '700',
  },
  barTrack: {
    width: 18,
    height: 44,
    backgroundColor: '#E2E8F0',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 6,
  },
  barFillPast: {
    backgroundColor: '#1765F5',
  },
  barFillCurrent: {
    backgroundColor: '#3B82F6',
  },
  chartBarLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  chartBarLabelCurrent: {
    color: '#1765F5',
    fontWeight: '800',
  },
  chartFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  chartFooterCol: {
    flex: 1,
    alignItems: 'center',
  },
  chartFooterLabel: {
    fontSize: 8.5,
    color: '#94A3B8',
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  chartFooterVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#142544',
    marginTop: 2,
  },
  chartFooterDivider: {
    width: 1,
    height: 22,
    backgroundColor: '#E2E8F0',
  },

  // 📑 Active Lease Renewal Option Card with Graphical Timeline
  leaseRenewalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: 12,
  },
  leaseRenewalTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leaseRenewalHeaderTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: '#142544',
    textTransform: 'uppercase',
  },
  leaseRenewalSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 3,
    lineHeight: 16,
  },
  reviewRenewalBtn: {
    backgroundColor: '#1765F5',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  reviewRenewalBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  leaseTimelineBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  leaseTimelineTrack: {
    height: 7,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  leaseTimelineProgress: {
    height: '100%',
    backgroundColor: '#1765F5',
    borderRadius: 4,
  },
  leaseTimelineLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  leaseTimelineLabel: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
  },
  leaseTimelineActiveText: {
    fontSize: 10.5,
    color: '#1765F5',
    fontWeight: '700',
  },

  // 🤖 Floating 24/7 AI Concierge Widget
  floatingAiButton: {
    position: 'absolute',
    bottom: 16,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#7C3AED',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  floatingAiButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  // General Card Styles
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeaderTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#142544',
    letterSpacing: 0.4,
  },
  cardSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  activePillBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  activePillBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#1765F5',
  },
  infoRowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  infoLabel: {
    fontSize: 12.5,
    color: '#64748B',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 12.5,
    color: '#142544',
    fontWeight: '600',
  },
  infoValueBold: {
    fontSize: 13,
    color: '#142544',
    fontWeight: '800',
  },
  outlineActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  outlineActionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#142544',
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#1765F5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  primaryActionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  sectionHeaderTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.6,
    marginTop: 6,
  },

  // Receipts Styles
  receiptRowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  receiptPeriod: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#142544',
  },
  receiptMeta: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  receiptRef: {
    fontSize: 10.5,
    color: '#94A3B8',
    marginTop: 2,
  },
  receiptAmount: {
    fontSize: 14,
    fontWeight: '800',
    color: '#059669',
  },
  downloadReceiptPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  downloadReceiptPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#1765F5',
  },
  itemDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },

  // Maintenance Ticket Styles
  ticketIdText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1765F5',
  },
  categoryPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  ticketTitleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#142544',
    marginTop: 4,
  },
  ticketDescText: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 3,
    lineHeight: 16,
  },
  stageBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  stageBadgeSubmitted: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  stageBadgeProgress: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  stageBadgeResolved: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  stageBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  stageTextSubmitted: { color: '#1765F5' },
  stageTextProgress: { color: '#B45309' },
  stageTextResolved: { color: '#059669' },
  techAssignedText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#475569',
  },
  techEtaText: {
    fontSize: 11,
    color: '#64748B',
    fontStyle: 'italic',
  },

  // Documents Styles
  docRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  docIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  docTitleText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#142544',
  },
  docMetaText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  downloadDocBtn: {
    padding: 8,
  },

  // Chat Styles
  chatHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatStaffName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#142544',
  },
  chatStaffRole: {
    fontSize: 11,
    color: '#059669',
    marginTop: 1,
  },
  chatBubbleRow: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  chatMsgBox: {
    maxWidth: '82%',
    padding: 12,
    borderRadius: 14,
  },
  chatMsgStaff: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderBottomLeftRadius: 3,
  },
  chatMsgTenant: {
    backgroundColor: '#1765F5',
    borderBottomRightRadius: 3,
  },
  chatSenderLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1765F5',
    marginBottom: 3,
  },
  chatMsgBody: {
    fontSize: 12.5,
    color: '#142544',
    lineHeight: 17,
  },
  chatMsgTime: {
    fontSize: 9.5,
    color: '#94A3B8',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  replyBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  replyTextInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 12.5,
    color: '#142544',
  },
  replySendBtn: {
    backgroundColor: '#1765F5',
    padding: 10,
    borderRadius: 10,
  },

  // Notifications Styles
  notifRowItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  notifTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#142544',
  },
  notifBody: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  notifTime: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1765F5',
    marginTop: 4,
  },

  // Profile Styles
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
  },
  profileSuccessBannerText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#065F46',
  },
  disabledInput: {
    backgroundColor: '#F8FAFC',
    color: '#64748B',
  },

  // Modals & Dialogs
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  dialogCard: {
    width: '94%',
    maxWidth: 520,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  dialogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  dialogTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#142544',
  },
  dialogSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  payAmountCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginBottom: 14,
  },
  payAmountLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.6,
  },
  payAmountNumber: {
    fontSize: 26,
    fontWeight: '900',
    color: '#142544',
    marginVertical: 4,
  },
  payAmountSub: {
    fontSize: 11.5,
    color: '#059669',
    fontWeight: '600',
  },
  fieldSectionLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: '#475569',
    marginBottom: 6,
  },
  methodItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    backgroundColor: '#FFFFFF',
  },
  methodItemRowActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1765F5',
  },
  methodTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#142544',
  },
  methodTitleActive: {
    color: '#1765F5',
  },
  methodSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  paySubmitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 14,
  },
  paySubmitBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },

  // Inputs
  inputFieldLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: '#475569',
    marginTop: 8,
    marginBottom: 4,
  },
  textInputBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 12.5,
    color: '#142544',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  smallChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  smallChipActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  smallChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  smallChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  attachPhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 10,
  },
  attachPhotoBtnSuccess: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderStyle: 'solid',
  },
  attachPhotoBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1765F5',
  },
  submitTicketBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 12,
  },
  submitTicketBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  // Visitor Passes Modal Styles
  visitorPassCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  visitorPassName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#142544',
  },
  visitorPassMeta: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  pinCodeBox: {
    marginTop: 8,
    backgroundColor: '#EFF6FF',
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  pinCodeLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#1E40AF',
    letterSpacing: 0.5,
  },
  pinCodeValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1351C8',
    letterSpacing: 3,
    marginTop: 2,
  },

  // Package Locker Styles
  packageCardBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 14,
    gap: 12,
  },
  packageIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  packageCarrier: {
    fontSize: 14,
    fontWeight: '800',
    color: '#142544',
  },
  packageTracking: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  packagePillBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  packagePillBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#B45309',
  },
  lockerCodeBox: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 10,
    padding: 12,
  },
  lockerLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748B',
  },
  lockerVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#142544',
    marginTop: 2,
  },
  lockerPinVal: {
    fontSize: 18,
    fontWeight: '900',
    color: '#D97706',
    letterSpacing: 2,
    marginTop: 2,
  },
  markPickedUpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingVertical: 10,
    borderRadius: 8,
  },
  markPickedUpBtnText: {
    color: '#059669',
    fontSize: 12,
    fontWeight: '700',
  },

  // AI Concierge Chatbot Styles
  aiQuickChip: {
    backgroundColor: '#F3E8FF',
    borderWidth: 1,
    borderColor: '#E9D5FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    marginRight: 6,
  },
  aiQuickChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7C3AED',
  },
  aiChatArea: {
    minHeight: 220,
    maxHeight: 320,
    backgroundColor: '#FAF5FF',
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#F3E8FF',
  },
  aiMsgBubble: {
    maxWidth: '85%',
    padding: 10,
    borderRadius: 12,
  },
  aiMsgBot: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E9D5FF',
    alignSelf: 'flex-start',
  },
  aiMsgUser: {
    backgroundColor: '#1765F5',
    alignSelf: 'flex-end',
  },
  aiMsgText: {
    fontSize: 12,
    color: '#142544',
    lineHeight: 16,
  },
  aiInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  aiTextInput: {
    flex: 1,
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 12.5,
    color: '#142544',
  },
  aiSendBtn: {
    backgroundColor: '#1765F5',
    padding: 10,
    borderRadius: 10,
  },

  // Language & Drawer Styles
  languageSelectText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#142544',
  },
  markReadBtn: {
    backgroundColor: '#1765F5',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  markReadBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  drawerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 37, 68, 0.45)',
  },
  drawerCard: {
    width: '82%',
    maxWidth: 340,
    height: '100%',
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRightWidth: 1,
    borderRightColor: '#DCE6F5',
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
  },
  drawerBrandTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: 16.5,
    color: '#142544',
    letterSpacing: -0.3,
  },
  drawerBrandSubtitle: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 9.5,
    color: '#1765F5',
    letterSpacing: 1.2,
    marginTop: 1,
  },
  drawerProfileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 10,
    marginTop: 6,
    marginBottom: 4,
  },
  drawerAvatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerAvatarText: {
    color: '#FFFFFF',
    fontFamily: FontFamilies.bold,
    fontSize: 13,
  },
  drawerTenantName: {
    fontFamily: FontFamilies.bold,
    fontSize: 13,
    color: '#142544',
  },
  drawerUnitText: {
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  drawerActivePill: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#DCFCE7',
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  drawerActivePillText: {
    color: '#16A34A',
    fontFamily: FontFamilies.semiBold,
    fontSize: 10,
  },
  drawerDivider: {
    height: 1,
    backgroundColor: '#DCE6F5',
    marginVertical: 10,
  },
  drawerMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginBottom: 4,
  },
  drawerMenuItemActive: {
    backgroundColor: '#EFF6FF',
    borderLeftWidth: 3,
    borderLeftColor: '#1765F5',
  },
  drawerMenuText: {
    fontSize: 13.5,
    fontFamily: FontFamilies.medium,
    color: '#64748B',
  },
  drawerMenuTextActive: {
    color: '#1765F5',
    fontFamily: FontFamilies.bold,
  },
  drawerMenuBadge: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 'auto',
  },
  drawerMenuBadgeActive: {
    backgroundColor: '#1765F5',
  },
  drawerMenuBadgeText: {
    fontSize: 10.5,
    fontFamily: FontFamilies.semiBold,
    color: '#64748B',
  },
  drawerMenuBadgeTextActive: {
    color: '#FFFFFF',
  },
  drawerSignOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  drawerSignOutText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13.5,
    color: '#EF4444',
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

  // ============================================================================
  // PAYMENTS & FINANCIAL LEDGER ENHANCED STYLES
  // ============================================================================
  paymentsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
    flexWrap: 'wrap',
    gap: 8,
  },
  submitPaymentHeaderBtn: {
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
    elevation: 3,
  },
  submitPaymentHeaderBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  paymentTabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
    backgroundColor: '#F1F5F9',
    padding: 4,
    borderRadius: 12,
  },
  paymentTabBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentTabBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  paymentTabBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    textAlign: 'center',
  },
  paymentTabBtnTextActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  paymentOverviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  noBalanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  noBalanceBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  autopayHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  autopayTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  autopayTitleText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#142544',
    letterSpacing: 0.5,
  },
  autopayBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#ECFDF5',
  },
  autopayBadgeInactive: {
    backgroundColor: '#F1F5F9',
  },
  autopayBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },
  autopayBadgeTextInactive: {
    color: '#64748B',
  },
  autopaySubtext: {
    fontSize: 11.5,
    color: '#64748B',
    lineHeight: 16,
  },
  autopayToggleBtn: {
    marginTop: 10,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 7,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  autopayToggleBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1765F5',
  },
  columnsFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  columnsFilterBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchBarInput: {
    flex: 1,
    fontSize: 12.5,
    color: '#142544',
    padding: 0,
  },
  clearedStatusBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  clearedStatusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },
  exportButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  exportBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#142544',
  },
  ledgerStatsRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    justifyContent: 'space-around',
  },
  ledgerStatBox: {
    alignItems: 'center',
  },
  ledgerStatLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  ledgerStatVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#142544',
    marginTop: 2,
  },
  viewModeToggleBox: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    padding: 3,
    borderRadius: 9,
  },
  viewModeToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
  },
  viewModeToggleBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  viewModeToggleText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  viewModeToggleTextActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  ledgerCardItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  ledgerCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  ledgerDate: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  ledgerTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ledgerTypeBadgeInvoice: {
    backgroundColor: '#EFF6FF',
  },
  ledgerTypeBadgePayment: {
    backgroundColor: '#ECFDF5',
  },
  ledgerTypeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  ledgerTypeBadgeTextInvoice: {
    color: '#1765F5',
  },
  ledgerTypeBadgeTextPayment: {
    color: '#059669',
  },
  ledgerDesc: {
    fontSize: 13,
    fontWeight: '700',
    color: '#142544',
  },
  ledgerRef: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  ledgerAmountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  ledgerAmountBlock: {
    alignItems: 'flex-start',
  },
  ledgerAmountLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#94A3B8',
  },
  ledgerAmountNum: {
    fontSize: 13,
    fontWeight: '800',
    color: '#142544',
    marginTop: 1,
  },
  ledgerAmountNumGreen: {
    color: '#059669',
  },
  ledgerAmountNumBlue: {
    color: '#1765F5',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
  },
  tableHeaderCell: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  tableBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingHorizontal: 8,
  },
  tableCellText: {
    fontSize: 12,
    color: '#142544',
  },
  gatewayHeaderBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
  },
  gatewayLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  gatewayTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#166534',
  },
  gatewaySub: {
    fontSize: 10.5,
    color: '#15803D',
  },
  gatewayBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  gatewayBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#166534',
  },
  payOptionGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  payOptionBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    backgroundColor: '#FFFFFF',
  },
  payOptionBtnActive: {
    borderColor: '#1765F5',
    backgroundColor: '#EFF6FF',
  },
  payOptionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#142544',
  },
  payOptionTitleActive: {
    color: '#1765F5',
  },
  payOptionSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  payAmountInputBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1765F5',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 18,
    fontWeight: '800',
    color: '#142544',
    marginTop: 2,
  },
  method3Row: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  method3Card: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  method3CardActive: {
    borderColor: '#1765F5',
    backgroundColor: '#EFF6FF',
  },
  method3Title: {
    fontSize: 11,
    fontWeight: '800',
    color: '#142544',
    marginTop: 4,
  },
  method3TitleActive: {
    color: '#1765F5',
  },
  method3Fee: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  methodFormContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 12,
    marginBottom: 12,
  },
  methodFormHeader: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#1765F5',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  calcBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 12,
    marginVertical: 10,
  },
  calcRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  calcLabel: {
    fontSize: 11.5,
    color: '#64748B',
  },
  calcVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#142544',
  },
  calcTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#DCE6F5',
    paddingTop: 8,
    marginTop: 4,
  },
  calcTotalLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#142544',
  },
  calcTotalVal: {
    fontSize: 16,
    fontWeight: '900',
    color: '#059669',
  },
  calcSslBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 8,
  },
  calcSslText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
    letterSpacing: 0.5,
  },
  dialogCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  dialogCancelText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  processingStatusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  processingStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E40AF',
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trustBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#059669',
  },
  receiptSuccessIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  receiptDetailsCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    gap: 8,
  },
  receiptBrandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  receiptBrandName: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1765F5',
    letterSpacing: 0.5,
  },
  receiptDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptFieldLabel: {
    fontSize: 11.5,
    color: '#64748B',
  },
  receiptFieldValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#142544',
  },
  receiptFieldValueBold: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#142544',
  },
  statementPrintPaper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    width: '94%',
    maxWidth: 520,
    maxHeight: '90%',
  },
  statementMetaBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },

  // ============================================================================
  // MAINTENANCE & SERVICE DESK ENHANCED STYLES
  // ============================================================================
  unfilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  unfilterBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#64748B',
  },
  prioritySelectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  priorityChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  priorityChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1765F5',
  },
  priorityChipUrgent: {
    backgroundColor: '#FEF2F2',
    borderColor: '#EF4444',
  },
  priorityChipEmergency: {
    backgroundColor: '#EF4444',
    borderColor: '#DC2626',
  },
  priorityChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  priorityChipTextActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  visitWindowGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  visitWindowChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  visitWindowChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1765F5',
  },
  visitWindowChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  visitWindowChipTextActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  aiDiyTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F5F3FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  aiDiyTriggerBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#7C3AED',
  },
  aiDiyCardBox: {
    backgroundColor: '#FDF4FF',
    borderWidth: 1,
    borderColor: '#F0ABFC',
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
  },
  aiDiyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  aiDiyTitle: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#A21CAF',
    letterSpacing: 0.5,
  },
  aiDiySubtext: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 6,
  },
  aiTipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F5D0FE',
  },
  aiTipNumberCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#A21CAF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  aiTipNumberText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '900',
  },
  aiTipText: {
    flex: 1,
    fontSize: 11.5,
    color: '#142544',
    lineHeight: 16,
  },
  issueFixedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#059669',
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 8,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  issueFixedBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  ticketIdBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: '#1765F5',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  ticketStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusBadgeCompleted: {
    backgroundColor: '#ECFDF5',
  },
  statusTextCompleted: {
    color: '#059669',
    fontWeight: '800',
    fontSize: 10.5,
  },
  statusBadgeProgress: {
    backgroundColor: '#FEF3C7',
  },
  statusTextProgress: {
    color: '#D97706',
    fontWeight: '800',
    fontSize: 10.5,
  },
  statusBadgeAssigned: {
    backgroundColor: '#F3E8FF',
  },
  statusTextAssigned: {
    color: '#7C3AED',
    fontWeight: '800',
    fontSize: 10.5,
  },
  statusBadgeNew: {
    backgroundColor: '#EFF6FF',
  },
  statusTextNew: {
    color: '#1765F5',
    fontWeight: '800',
    fontSize: 10.5,
  },
  ticketStatusBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  ticketPriorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  priorityBadgeUrgent: {
    backgroundColor: '#FEF2F2',
  },
  priorityBadgeHigh: {
    backgroundColor: '#FFFBEB',
  },
  priorityBadgeMedium: {
    backgroundColor: '#EFF6FF',
  },
  priorityBadgeLow: {
    backgroundColor: '#F0FDF4',
  },
  ticketPriorityBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#475569',
  },
  viewDetailEyeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  viewDetailEyeBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1765F5',
  },
  eyeActionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  ticketMetaCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 12,
    gap: 6,
    marginVertical: 10,
  },
  ticketMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketMetaLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  ticketMetaVal: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#142544',
  },
  ticketDescBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
  },
  ticketDescContent: {
    fontSize: 12.5,
    color: '#142544',
    lineHeight: 18,
  },
  resolutionBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
  },
  resolutionText: {
    flex: 1,
    fontSize: 12,
    color: '#065F46',
    fontWeight: '600',
    lineHeight: 17,
  },
  ticketChatContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 12,
    marginTop: 6,
    gap: 8,
  },
  ticketChatBubble: {
    padding: 10,
    borderRadius: 10,
    maxWidth: '90%',
  },
  ticketChatBubbleMe: {
    alignSelf: 'flex-end',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  ticketChatBubbleStaff: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  ticketChatSenderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  ticketChatSenderName: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  ticketChatSenderNameMe: {
    color: '#1765F5',
  },
  ticketChatSenderNameStaff: {
    color: '#142544',
  },
  ticketChatTime: {
    fontSize: 9.5,
    color: '#94A3B8',
  },
  ticketChatText: {
    fontSize: 12,
    lineHeight: 16,
  },
  ticketChatTextMe: {
    color: '#1E40AF',
  },
  ticketChatTextStaff: {
    color: '#334155',
  },
  ticketChatInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  ticketChatInput: {
    flex: 1,
    fontSize: 12,
    color: '#142544',
    paddingVertical: 6,
  },
  ticketChatSendBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactShortcutsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  contactShortcutBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  contactShortcutBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#142544',
  },

  // ============================================================================
  // DOCUMENTS SAFE & UPLOAD FORM STYLES
  // ============================================================================
  docIconPill: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPillLight: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryPillLightText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#475569',
  },
  docDownloadBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  // 📄 Mobile Documents Screen Styles
  uploadSuccessBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  uploadSuccessText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#065F46',
  },
  downloadStartedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  downloadIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadStartedTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  downloadStartedSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 1,
  },
  docPageHeaderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  docMainTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#142544',
  },
  docMainSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  uploadDocHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  uploadDocHeaderBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  docFilterCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 12,
    gap: 10,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
    position: 'relative',
    zIndex: 20,
  },
  docSearchInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  docSearchTextInput: {
    flex: 1,
    fontSize: 13,
    color: '#142544',
    fontWeight: '500',
  },
  docFilterControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryDropdownTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  categoryDropdownTriggerBtnActive: {
    borderColor: '#1765F5',
    backgroundColor: '#EFF6FF',
  },
  categoryDropdownTriggerText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#142544',
  },
  resetFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  resetFilterBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#142544',
  },
  categoryDropdownPopover: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    padding: 6,
    marginTop: 6,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 8,
  },
  categoryPopoverHeading: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
    paddingHorizontal: 10,
    paddingVertical: 6,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  categoryPopoverItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 8,
  },
  categoryPopoverItemActive: {
    backgroundColor: '#EFF6FF',
  },
  categoryPopoverItemText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#142544',
  },
  categoryPopoverItemTextActive: {
    fontWeight: '800',
    color: '#1765F5',
  },
  mobileDocItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  docIconPdfBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docIconImgBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileDocDetailsCol: {
    flex: 1,
    paddingLeft: 12,
    paddingRight: 8,
  },
  mobileDocTitleText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  mobileDocCategoryPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginVertical: 4,
  },
  mobileDocCategoryPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  mobileDocMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  mobileDocMetaText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  mobileDocMetaDivider: {
    fontSize: 10,
    color: '#CBD5E1',
    marginHorizontal: 2,
  },
  mobileDocDownloadBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docEmptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingVertical: 40,
    alignItems: 'center',
    gap: 8,
  },
  docEmptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748B',
  },
  docEmptySub: {
    fontSize: 12,
    color: '#94A3B8',
  },

  // Modal Upload Mobile Styles
  fileDropzoneMobile: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#3B82F6',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  dropzoneTitleMobile: {
    fontSize: 13,
    fontWeight: '700',
    color: '#142544',
    textAlign: 'center',
  },
  dropzoneSubMobile: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
  },
  selectedFilePillCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 10,
    width: '100%',
    marginTop: 10,
  },
  selectedFileNameText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#142544',
  },
  selectedFileSizeText: {
    fontSize: 10.5,
    color: '#64748B',
  },
  changeFileLinkText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  formSectionLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#142544',
    marginTop: 14,
    marginBottom: 6,
  },
  mobileFormInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 13,
    color: '#142544',
    fontWeight: '500',
  },
  mobileCategorySelectorBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
  },
  mobileCategorySelectorText: {
    fontSize: 13,
    color: '#142544',
    fontWeight: '600',
  },
  uploadCatPickerMenu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    marginTop: 6,
    padding: 6,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  uploadCatPickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  uploadCatPickerItemActive: {
    backgroundColor: '#EFF6FF',
  },
  uploadCatPickerText: {
    fontSize: 12.5,
    color: '#142544',
    fontWeight: '600',
  },
  uploadCatPickerTextActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  uploadModalActionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    marginBottom: 6,
  },
  modalCancelBtnMobile: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtnMobileText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#64748B',
  },
  modalUploadBtnMobile: {
    flex: 1.5,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  modalUploadBtnMobileText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },

    fileDropzoneBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#93C5FD',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  fileDropzoneBoxActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#6EE7B7',
    borderStyle: 'solid',
  },
  dropzoneIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropzoneFileName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#065F46',
  },
  dropzoneFileSize: {
    fontSize: 11,
    color: '#047857',
    marginTop: 2,
  },
  dropzoneChangeText: {
    fontSize: 11,
    color: '#1765F5',
    fontWeight: '700',
    marginTop: 4,
    textDecorationLine: 'underline',
  },
  dropzoneTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#142544',
    textAlign: 'center',
  },
  dropzoneSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 3,
  },
  categoryDropdownChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  catChoiceChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  catChoiceChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1765F5',
  },
  catChoiceChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  catChoiceChipTextActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  cloudNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  cloudNoticeText: {
    flex: 1,
    fontSize: 11,
    color: '#166534',
    lineHeight: 15,
  },

  // ============================================================================
  // COMMUNICATIONS & MESSAGING ENHANCED STYLES
  // ============================================================================
  messagesLayoutRow: {
    gap: 12,
  },
  contactsSidebarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  contactsSectionHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: '#142544',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  deptChannelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    backgroundColor: '#FFFFFF',
  },
  deptChannelBtnActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1765F5',
  },
  deptIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deptChannelTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#142544',
  },
  deptChannelTitleActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  deptChannelSub: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 1,
  },
  directChannelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    backgroundColor: '#F8FAFC',
  },
  directIconPill: {
    width: 28,
    height: 28,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  directChannelLabel: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '700',
    color: '#142544',
  },
  directChannelValue: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  chatMainAreaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  chatHeaderAvatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedOfficeBadge: {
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
  verifiedOfficeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },
  chatMessagesScrollView: {
    minHeight: 280,
    maxHeight: 440,
  },
  chatMsgTenantPremium: {
    backgroundColor: '#1765F5',
    borderRadius: 14,
    borderBottomRightRadius: 2,
    padding: 12,
    maxWidth: '85%',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  chatMsgStaffPremium: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderBottomLeftRadius: 2,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 12,
    maxWidth: '85%',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  chatSenderLabelTenant: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 2,
  },
  chatSenderLabelStaff: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 2,
  },
  chatMsgSubject: {
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  chatMsgBodyTenant: {
    fontSize: 12.5,
    color: '#FFFFFF',
    lineHeight: 18,
  },
  chatMsgBodyStaff: {
    fontSize: 12.5,
    color: '#142544',
    lineHeight: 18,
  },
  chatMsgTimeTenant: {
    fontSize: 9.5,
    color: 'rgba(255,255,255,0.7)',
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  chatMsgTimeStaff: {
    fontSize: 9.5,
    color: '#94A3B8',
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  dropdownSelectorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#1765F5',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dropdownSelectorText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#142544',
  },
  dropdownMenuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginTop: 6,
    overflow: 'hidden',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  dropdownMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownMenuItemActive: {
    backgroundColor: '#1765F5',
  },
  dropdownMenuItemText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#142544',
  },
  dropdownMenuItemTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },

  // 10. Tenant Notifications Center Styles
  notifMarkAllReadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  notifMarkAllReadBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  notifActivityBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  notifActivityLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  notifUnreadCounterPill: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  notifUnreadCounterPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  notifGhostActionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  notifGhostActionBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  notifClearAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  notifClearAllBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#EF4444',
  },
  notifRestoreBtn: {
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
  notifRestoreBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  notifEmptyStateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingVertical: 48,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  notifEmptyBellIconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  notifEmptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#142544',
    marginBottom: 4,
  },
  notifEmptySubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 16,
  },
  notifEmptyRestoreActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  notifEmptyRestoreActionBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  notifFeedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1.5,
  },
  notifFeedCardUnread: {
    borderLeftWidth: 4,
    borderLeftColor: '#1765F5',
    backgroundColor: '#FBFCFE',
  },
  notifFeedCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notifFeedIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifStatusBadgePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
  },
  notifStatusBadgePillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  notifFeedTimeText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  notifMarkSingleBtn: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    backgroundColor: '#EFF6FF',
    borderRadius: 6,
  },
  notifMarkSingleBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  notifDeleteSingleBtn: {
    padding: 3,
  },
  notifFeedTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  notifFeedTitleUnread: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#142544',
  },
  notifFeedBody: {
    fontSize: 12.5,
    color: '#64748B',
    lineHeight: 18,
    marginTop: 3,
  },
  notifFeedBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  notifFeedActionLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1765F5',
  },
  notifUnreadDotCircle: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#1765F5',
  },

  // Modal 8 Live Bell Drawer styles
  notifBadgeSmall: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  notifBadgeSmallText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  notifModalQuickActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  notifQuickActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  notifQuickActionBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  notifRowItemClickable: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  notifRowItemUnread: {
    backgroundColor: '#F8FAFC',
    borderLeftWidth: 3,
    borderLeftColor: '#1765F5',
  },
  notifIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifIconWarning: { backgroundColor: '#FFFBEB' },
  notifIconUrgent: { backgroundColor: '#FEF2F2' },
  notifIconSuccess: { backgroundColor: '#ECFDF5' },
  notifIconInfo: { backgroundColor: '#EFF6FF' },
  notifTitleUnread: {
    fontWeight: '800',
    color: '#142544',
  },
  notifBadgeTag: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeTagWarning: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
  badgeTagUrgent: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  badgeTagSuccess: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  badgeTagInfo: { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
  notifBadgeTagText: {
    fontSize: 10,
    fontWeight: '700',
  },
  badgeTextWarning: { color: '#D97706' },
  badgeTextUrgent: { color: '#DC2626' },
  badgeTextSuccess: { color: '#059669' },
  badgeTextInfo: { color: '#1765F5' },
  notifTapHint: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1765F5',
  },
  unreadBlueDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1765F5',
    marginTop: 4,
    marginLeft: 6,
  },

  // 11. Resident Profile & Permits Styles (Premium Sky Blue & White Glassmorphism Theme)
  profileMobileHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  profileHeaderBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  profileMobileHeaderTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#142544',
    letterSpacing: -0.3,
  },
  profileMobileHeaderSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  profileHeaderAvatarBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  profileHeroCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileHeroAvatarContainer: {
    position: 'relative',
  },
  profileHeroAvatarCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  profileHeroAvatarInitials: {
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  profileHeroOnlineDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileHeroName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#142544',
  },
  profileHeroUnitText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  profileHeroTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  profileHeroTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  profileHeroTagText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  profileActiveStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  profileActiveStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#059669',
  },
  profileActiveStatusText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#059669',
  },
  profileSectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  profileSectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  profileSectionTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  profileSectionIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#142544',
    letterSpacing: 0.4,
  },
  profileSectionSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  profileViewModeBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  profileViewModeBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  profileDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 14,
  },
  profileTwoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  profileColHalf: {
    flex: 1,
  },
  profileFieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 6,
    letterSpacing: 0.4,
  },
  profileValueCardMobile: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    minHeight: 44,
    justifyContent: 'center',
  },
  profileValueCardTextMobile: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#142544',
  },
  profileValueCardWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
  },
  profileFieldIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  profileLockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  profileLockedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D97706',
  },
  profileFieldNoteText: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 5,
    lineHeight: 15,
  },
  profileActionButtonsContainer: {
    gap: 10,
    marginTop: 4,
  },
  profilePrimaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1765F5',
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  profilePrimaryActionBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  profileSecondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 12,
    borderRadius: 12,
  },
  profileSecondaryActionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1765F5',
  },
  profileCancelActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingVertical: 12,
    borderRadius: 12,
  },
  profileCancelActionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  profileTextInputMobile: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 13.5,
    color: '#142544',
  },
  profileDisabledInputBox: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileDisabledInputText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
    flex: 1,
  },
  profileLangChipsRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
    marginTop: 4,
  },
  profileLangChipMobile: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  profileLangChipActiveMobile: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  profileLangChipTextMobile: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#475569',
  },
  profileLangChipTextActiveMobile: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  profilePasswordErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 10,
  },
  profilePasswordErrorBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },
  profilePasswordInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  profilePasswordInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#142544',
    paddingVertical: 11,
  },
  profilePasswordEyeBtn: {
    padding: 8,
  },
  profilePermitEditToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  profilePermitEditToggleBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  profilePermitItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    padding: 12,
  },
  profilePermitItemIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilePermitItemLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  profilePermitItemTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#142544',
    marginTop: 2,
  },
  profilePermitItemSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 1,
  },
  profilePermitStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  profilePermitStatusText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#16A34A',
  },
  // Backward compatibility keys
  profileCardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  profileCardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#142544',
    letterSpacing: 0.5,
  },
  profileEditToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },
  profileEditToggleBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  profileResetPwdToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },
  profileResetPwdToggleBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#D97706',
  },
  profileModeBadgePill: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  profileModeBadgePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1765F5',
  },
  profileGridRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  profileGridItem: {
    flex: 1,
    minWidth: 140,
  },
  profileValueCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 42,
    justifyContent: 'center',
  },
  profileValueCardText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#142544',
  },
  lockedPillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  lockedPillBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D97706',
  },
  profileSecurityNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    padding: 10,
    marginTop: 4,
  },
  profileSecurityNoticeText: {
    flex: 1,
    fontSize: 11.5,
    color: '#64748B',
    lineHeight: 16,
  },
  fieldHelpText: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 4,
  },
  profileLangChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  profileLangChipActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  profileLangChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  profileLangChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  profileFormActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  profileSaveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  profileSaveBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  profileCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  profileCancelBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#475569',
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  passwordTextInput: {
    flex: 1,
    fontSize: 13,
    color: '#142544',
    paddingVertical: 10,
  },
  passwordEyeToggleBtn: {
    padding: 6,
  },
  passwordErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 10,
  },
  passwordErrorBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },
  // ==========================================================================
  // PREMIUM LEASE PAGE STYLES (SKY BLUE & WHITE GLASSMORPHISM)
  // ==========================================================================
  leaseContainerWrap: {
    gap: 16,
    paddingBottom: 32,
  },
  leasePageHeader: {
    marginBottom: 4,
  },
  leaseActiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  leaseActiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#059669',
    marginRight: 6,
  },
  leaseActiveBadgeText: {
    color: '#059669',
    fontSize: 11,
    fontFamily: FontFamilies.bold,
    letterSpacing: 0.5,
  },
  leaseMainTitle: {
    fontSize: 24,
    fontFamily: FontFamilies.bold,
    color: '#142B55',
    letterSpacing: -0.4,
  },
  leaseSubTitle: {
    fontSize: 13,
    fontFamily: FontFamilies.regular,
    color: '#64748B',
    marginTop: 3,
  },

  // Renewal Offer Banner
  renewalOfferBannerCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
    padding: 16,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  renewalOfferTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  renewalOfferIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  renewalOfferTitle: {
    fontSize: 14,
    fontFamily: FontFamilies.bold,
    color: '#142B55',
  },
  renewalOfferSub: {
    fontSize: 11.5,
    fontFamily: FontFamilies.regular,
    color: '#059669',
    marginTop: 1,
  },
  specialRatePill: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  specialRatePillText: {
    fontSize: 10,
    fontFamily: FontFamilies.semiBold,
    color: '#047857',
  },
  renewalRateComparisonBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1FAE5',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  renewalRateCol: {
    flex: 1,
  },
  renewalRateLabel: {
    fontSize: 10,
    fontFamily: FontFamilies.medium,
    color: '#64748B',
    letterSpacing: 0.4,
  },
  renewalCurrentVal: {
    fontSize: 15,
    fontFamily: FontFamilies.semiBold,
    color: '#142B55',
    marginTop: 2,
  },
  renewalNewVal: {
    fontSize: 16,
    fontFamily: FontFamilies.bold,
    color: '#059669',
    marginTop: 2,
  },
  renewalPerMo: {
    fontSize: 11,
    fontFamily: FontFamilies.regular,
    color: '#64748B',
  },
  renewalTermSelectLabel: {
    fontSize: 10.5,
    fontFamily: FontFamilies.semiBold,
    color: '#475569',
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  renewalTermPillsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  renewalTermPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  renewalTermPillActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  renewalTermPillText: {
    fontSize: 11,
    fontFamily: FontFamilies.medium,
    color: '#142B55',
  },
  renewalTermPillTextActive: {
    color: '#FFFFFF',
    fontFamily: FontFamilies.semiBold,
  },
  renewalActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptRenewalBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#059669',
    borderRadius: 10,
    paddingVertical: 11,
  },
  acceptRenewalBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: FontFamilies.semiBold,
  },
  declineRenewalBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 10,
    paddingVertical: 11,
  },
  declineRenewalBtnText: {
    color: '#EF4444',
    fontSize: 12.5,
    fontFamily: FontFamilies.semiBold,
  },

  // Lease Overview Card
  leaseOverviewLuxuryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#D5E3FF',
    padding: 20,
    shadowColor: '#142B55',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  leaseOverviewTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  leaseOverviewTitle: {
    fontSize: 15,
    fontFamily: FontFamilies.bold,
    color: '#142B55',
  },
  leaseBookIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leaseRentDisplayRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  leaseLargeRentText: {
    fontSize: 32,
    fontFamily: FontFamilies.bold,
    color: '#1765F5',
    letterSpacing: -0.6,
  },
  leasePerMonthText: {
    fontSize: 14,
    fontFamily: FontFamilies.regular,
    color: '#64748B',
  },
  leaseDatesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  leaseDateBlock: {
    flex: 1,
  },
  leaseDateSubLabel: {
    fontSize: 10.5,
    fontFamily: FontFamilies.medium,
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  leaseDateValueText: {
    fontSize: 14,
    fontFamily: FontFamilies.bold,
    color: '#142B55',
  },
  leaseProgressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EFF6FF',
    overflow: 'hidden',
    marginBottom: 10,
  },
  leaseProgressFill: {
    width: '25%',
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#1765F5',
  },
  leaseTenureFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  leaseTenureFooterText: {
    fontSize: 12,
    fontFamily: FontFamilies.regular,
    color: '#64748B',
  },

  // 2x2 Metric Cards Grid
  leaseMetrics2x2Grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  leaseMetricCardItem: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#D5E3FF',
    padding: 14,
    shadowColor: '#142B55',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  leaseMetricIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  leaseMetricLabel: {
    fontSize: 11,
    fontFamily: FontFamilies.medium,
    color: '#64748B',
    marginBottom: 2,
  },
  leaseMetricValue: {
    fontSize: 16,
    fontFamily: FontFamilies.bold,
    color: '#142B55',
  },

  // Lease Actions Card
  leaseActionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#D5E3FF',
    padding: 18,
    shadowColor: '#142B55',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    gap: 10,
  },
  leaseActionsCardTitle: {
    fontSize: 14,
    fontFamily: FontFamilies.bold,
    color: '#142B55',
    marginBottom: 2,
  },
  downloadLeaseMainBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1765F5',
    borderRadius: 12,
    height: 48,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  downloadLeaseMainBtnText: {
    fontSize: 14,
    fontFamily: FontFamilies.semiBold,
    color: '#FFFFFF',
  },
  requestRenewalSurfaceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#D5E3FF',
    borderRadius: 12,
    height: 46,
  },
  requestRenewalSurfaceBtnText: {
    fontSize: 13.5,
    fontFamily: FontFamilies.semiBold,
    color: '#1765F5',
  },
  moveOutNoticeSurfaceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    height: 44,
  },
  moveOutNoticeSurfaceBtnText: {
    fontSize: 13,
    fontFamily: FontFamilies.semiBold,
    color: '#EF4444',
  },

  // 24/7 AI Lease Assistant Card
  leaseAiAssistantCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#D5E3FF',
    padding: 18,
    shadowColor: '#142B55',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  leaseAiHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  leaseAiSparkleWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leaseAiTitle: {
    fontSize: 14.5,
    fontFamily: FontFamilies.bold,
    color: '#142B55',
  },
  leaseAiLiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  leaseAiLiveDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#059669',
    marginRight: 4,
  },
  leaseAiLiveText: {
    fontSize: 10,
    fontFamily: FontFamilies.semiBold,
    color: '#059669',
  },
  leaseAiDescriptionText: {
    fontSize: 12,
    fontFamily: FontFamilies.regular,
    color: '#64748B',
    marginBottom: 12,
  },
  leaseFaqSectionLabel: {
    fontSize: 10,
    fontFamily: FontFamilies.bold,
    color: '#64748B',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  leaseFaqChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  leaseFaqChipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#D5E3FF',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  leaseFaqChipText: {
    fontSize: 11.5,
    fontFamily: FontFamilies.medium,
    color: '#1765F5',
  },
  leaseAiAnswerCardBox: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#D5E3FF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  leaseAiAnswerQuestionTitle: {
    fontSize: 12,
    fontFamily: FontFamilies.bold,
    color: '#1765F5',
  },
  leaseAiAnswerBodyText: {
    fontSize: 12.5,
    fontFamily: FontFamilies.regular,
    color: '#142B55',
    lineHeight: 18,
  },
  leaseAiInputBoxWrap: {
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#D5E3FF',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    justifyContent: 'center',
    marginBottom: 10,
  },
  leaseAiCustomTextInput: {
    fontSize: 12.5,
    fontFamily: FontFamilies.regular,
    color: '#142B55',
  },
  askAiSolidButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1765F5',
    borderRadius: 12,
    height: 46,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  askAiSolidButtonText: {
    fontSize: 14,
    fontFamily: FontFamilies.semiBold,
    color: '#FFFFFF',
  },

  // Property & Unit Information Card
  leaseDetailInfoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#D5E3FF',
    padding: 18,
    shadowColor: '#142B55',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  leaseDetailCardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  leaseDetailCardTitle: {
    fontSize: 14.5,
    fontFamily: FontFamilies.bold,
    color: '#142B55',
  },
  leaseDetailCardSub: {
    fontSize: 11.5,
    fontFamily: FontFamilies.regular,
    color: '#64748B',
    marginTop: 1,
  },
  buildingBadgeWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  propertyTitleHighlightBox: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#D5E3FF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  propertyBuildingName: {
    fontSize: 14,
    fontFamily: FontFamilies.bold,
    color: '#1765F5',
  },
  unitSpecsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  unitSpecChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#D5E3FF',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  unitSpecChipText: {
    fontSize: 11.5,
    fontFamily: FontFamilies.medium,
    color: '#142B55',
  },
  leaseCardThinDivider: {
    height: 1,
    backgroundColor: '#EFF6FF',
    marginVertical: 10,
  },
  leaseSpecRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 4,
  },
  leaseSpecLabel: {
    fontSize: 10,
    fontFamily: FontFamilies.medium,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  leaseSpecValue: {
    fontSize: 12.5,
    fontFamily: FontFamilies.semiBold,
    color: '#142B55',
    marginTop: 1,
  },

  // Utilities Grid
  utilitiesChipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  utilityChipCard: {
    flex: 1,
    minWidth: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#D5E3FF',
    borderRadius: 10,
    padding: 10,
  },
  utilityChipIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  utilityChipTitle: {
    fontSize: 12,
    fontFamily: FontFamilies.bold,
    color: '#142B55',
  },
  utilityChipSub: {
    fontSize: 10.5,
    fontFamily: FontFamilies.regular,
    color: '#64748B',
  },

  // Contact Details Box
  contactDetailsBox: {
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#D5E3FF',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  contactItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EFF6FF',
  },
  contactRoleLabel: {
    fontSize: 9.5,
    fontFamily: FontFamilies.medium,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  contactNameVal: {
    fontSize: 13,
    fontFamily: FontFamilies.bold,
    color: '#142B55',
    marginTop: 1,
  },
  verifiedResidentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  verifiedResidentPillText: {
    fontSize: 10.5,
    fontFamily: FontFamilies.semiBold,
    color: '#059669',
  },

  // ============================================================================
  // MAINTENANCE & SUBPAGE MODERN STYLES (MATCHING SCREENSHOT 1 & 2)
  // ============================================================================
  tenantSubHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 14 : 10,
    paddingBottom: 12,
    backgroundColor: '#EFF6FF',
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },
  tenantBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#DCE6F5',
    height: Platform.OS === 'ios' ? 84 : 64,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: Platform.OS === 'ios' ? 22 : 6,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 8,
    zIndex: 90,
  },
  tenantBottomTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    height: '100%',
  },
  tenantBottomTabText: {
    fontFamily: FontFamilies.medium,
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 2,
  },
  tenantBottomTabTextActive: {
    fontFamily: FontFamilies.bold,
    color: '#1765F5',
  },
  tenantBottomActiveIndicator: {
    position: 'absolute',
    bottom: 0,
    width: 28,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#1765F5',
  },
  maintHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#D5E3FF',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  maintHeroIconBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  maintHeroTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: 19,
    color: '#142544',
    lineHeight: 24,
  },
  maintHeroSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  maintHeroAddBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },
  maintSearchFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  maintSearchInputContainer: {
    flex: 1,
    height: 46,
    backgroundColor: '#FFFFFF',
    borderRadius: 23,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
  },
  maintSearchInput: {
    flex: 1,
    height: '100%',
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: '#142544',
  },
  maintFilterBtn: {
    height: 46,
    paddingHorizontal: 18,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  maintFilterBtnActive: {
    borderColor: '#1765F5',
    backgroundColor: '#EFF6FF',
  },
  maintFilterBtnText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 13,
    color: '#142544',
  },
  activeFiltersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterPillActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  filterPillActiveText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 11.5,
    color: '#1765F5',
  },
  maintEmptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
  },
  maintTicketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    gap: 12,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  maintTicketTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  maintTicketDateWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  maintTicketDateText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: '#64748B',
  },
  maintTicketPriorityPill: {
    paddingHorizontal: 12,
    paddingVertical: 3.5,
    borderRadius: 14,
    backgroundColor: '#DBEAFE',
  },
  maintTicketPriorityText: {
    fontFamily: FontFamilies.bold,
    fontSize: 11,
    color: '#1765F5',
    letterSpacing: 0.4,
  },
  maintPriorityPillUrgent: {
    backgroundColor: '#FEE2E2',
  },
  maintPriorityTextUrgent: {
    color: '#DC2626',
  },
  maintPriorityPillHigh: {
    backgroundColor: '#FEF3C7',
  },
  maintPriorityTextHigh: {
    color: '#D97706',
  },
  maintPriorityPillMedium: {
    backgroundColor: '#DBEAFE',
  },
  maintPriorityTextMedium: {
    color: '#1765F5',
  },
  maintTicketBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  maintTicketTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: 16,
    color: '#142544',
    flex: 1,
  },
  maintTicketActionsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  maintStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  maintStatusPillText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
  },
  filterChipItem: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterChipItemActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1765F5',
  },
  filterChipItemText: {
    fontFamily: FontFamilies.medium,
    fontSize: 12,
    color: '#64748B',
  },
  filterChipItemTextActive: {
    fontFamily: FontFamilies.bold,
    color: '#1765F5',
  },
  maintStatusPillProgress: {
    backgroundColor: '#FFEDD5',
  },
  maintStatusTextProgress: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    color: '#D97706',
  },
  maintStatusPillCompleted: {
    backgroundColor: '#DCFCE7',
  },
  maintStatusTextCompleted: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    color: '#16A34A',
  },
  maintStatusPillAssigned: {
    backgroundColor: '#F3E8FF',
  },
  maintStatusTextAssigned: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    color: '#7C3AED',
  },
  maintStatusPillNew: {
    backgroundColor: '#EFF6FF',
  },
  maintStatusTextNew: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    color: '#1765F5',
  },
  maintEyeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  maintPaginationWrap: {
    marginTop: 6,
    gap: 12,
  },
  maintPaginationTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  maintShowEntriesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  maintPaginationMutedText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: '#64748B',
  },
  maintEntriesPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
  },
  maintEntriesPillText: {
    fontFamily: FontFamilies.bold,
    fontSize: 12.5,
    color: '#142544',
  },
  maintPaginationButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  maintPaginationBtn: {
    paddingHorizontal: 20,
    paddingVertical: 9,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
  },
  maintPaginationBtnTextDisabled: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: '#94A3B8',
  },
  maintModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  submitRepairModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 20,
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  submitRepairModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  submitRepairIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#DBEAFE',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitRepairTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: 17.5,
    color: '#142544',
  },
  submitRepairSub: {
    fontFamily: FontFamilies.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  repairFieldLabel: {
    fontFamily: FontFamilies.bold,
    fontSize: 13,
    color: '#142544',
    marginBottom: 6,
  },
  repairInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    fontFamily: FontFamilies.regular,
    fontSize: 13.5,
    color: '#142544',
  },
  repairTwoColsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  repairDropdownTrigger: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 10,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  repairDropdownTriggerText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: '#142544',
  },
  repairTextareaWrapper: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    position: 'relative',
  },
  repairTextarea: {
    height: 85,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 20,
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    color: '#142544',
    textAlignVertical: 'top',
  },
  resizeGripHint: {
    position: 'absolute',
    bottom: 5,
    right: 6,
    alignItems: 'flex-end',
    gap: 1.5,
    opacity: 0.4,
  },
  resizeGripLine: {
    height: 1.5,
    backgroundColor: '#64748B',
    width: 12,
    borderRadius: 1,
  },
  aiDiyTriggerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#F3E8FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  aiDiyTriggerPillText: {
    fontFamily: FontFamilies.semiBold,
    fontSize: 12,
    color: '#7C3AED',
  },
  aiDiyGoldenBox: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 14,
    padding: 12,
    marginTop: 8,
  },
  aiDiyGoldenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  aiDiyGoldenTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: 11.5,
    color: '#92400E',
    letterSpacing: 0.5,
  },
  aiDiyGoldenSub: {
    fontFamily: FontFamilies.medium,
    fontSize: 11.5,
    color: '#B45309',
    marginTop: 4,
  },
  submitRepairFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
  },
  repairCancelBtn: {
    height: 42,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  repairCancelBtnText: {
    fontFamily: FontFamilies.bold,
    fontSize: 13,
    color: '#142544',
  },
  repairSubmitBtn: {
    height: 42,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#1765F5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  repairSubmitBtnText: {
    fontFamily: FontFamilies.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  pickerOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pickerOptionItemActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1765F5',
  },
  pickerOptionItemText: {
    fontFamily: FontFamilies.medium,
    fontSize: 13,
    color: '#142544',
  },
  pickerOptionItemTextActive: {
    fontFamily: FontFamilies.bold,
    color: '#1765F5',
  },
  // Messages & Inbox Mobile Styles
  messagesHeaderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  messagesMainTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#142544',
  },
  messagesMainSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  messagesComposeBtn: {
    backgroundColor: '#1765F5',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  messagesComposeBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  messagesSectionHeading: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#142544',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 4,
  },
  mobileContactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  mobileContactCardActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  mobileContactTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#142544',
  },
  mobileContactTitleActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  directChannelsCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  directChannelItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  directChannelIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  directChannelTitleText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#142544',
  },
  directChannelValueText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#142544',
  },
  directChannelWhatsAppAction: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#16A34A',
  },
  directChannelItemDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },

  // Compose Modal Recipient Styles
  composeRecipientSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 6,
  },
  composeRecipientIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  composeRecipientText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#142544',
  },

  // Chat Screen (Panel 3) Styles
  chatDetailHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 4,
  },
  chatBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatDetailTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#142544',
  },
  chatOptionsBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatDatePill: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  chatDatePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  chatMessageBubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  chatBubbleAvatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  chatBubbleCard: {
    padding: 12,
    borderRadius: 16,
    maxWidth: '82%',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  chatBubbleCardTenant: {
    backgroundColor: '#1765F5',
    borderTopRightRadius: 4,
  },
  chatBubbleCardStaff: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderTopLeftRadius: 4,
  },
  chatBubbleHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  chatBubbleSenderName: {
    fontSize: 12,
    fontWeight: '700',
  },
  chatBubbleSenderNameTenant: {
    color: '#FFFFFF',
  },
  chatBubbleSenderNameStaff: {
    color: '#142544',
  },
  chatBubbleTime: {
    fontSize: 10.5,
    fontWeight: '500',
  },
  chatBubbleTimeTenant: {
    color: 'rgba(255,255,255,0.75)',
  },
  chatBubbleTimeStaff: {
    color: '#94A3B8',
  },
  chatBubbleSubject: {
    fontSize: 11.5,
    fontWeight: '700',
    marginBottom: 4,
  },
  chatBubbleText: {
    fontSize: 13,
    lineHeight: 18,
  },
  chatBubbleTextTenant: {
    color: '#FFFFFF',
  },
  chatBubbleTextStaff: {
    color: '#334155',
  },
  chatQuickReplyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    paddingTop: 6,
  },
  chatQuickReplyInput: {
    flex: 1,
    height: 44,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 24,
    paddingHorizontal: 16,
    fontSize: 13,
    color: '#142544',
  },
  chatQuickReplySendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  // Mobile Notifications Screen Styles
  notifPageHeaderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  notifMainHeading: {
    fontSize: 20,
    fontWeight: '800',
    color: '#142544',
  },
  notifMainSubHeading: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  notifMarkAllReadPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  notifMarkAllReadPrimaryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  notifRecentActivityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  notifRecentActivityTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#142544',
  },
  notifCountPill: {
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  notifCountPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  notifUnreadAlertPill: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  notifUnreadAlertPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1765F5',
  },
  notifClearAllActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  notifClearAllActionBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#EF4444',
  },
  notifMobileCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    overflow: 'hidden',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  notifMobileCardUnread: {
    backgroundColor: '#FCFDFF',
    borderColor: '#CBDCF8',
  },
  notifUnreadAccentBar: {
    width: 4,
    backgroundColor: '#1765F5',
  },
  notifCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notifIconBadgeCircle: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifTypeStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  notifTypeStatusBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  notifTimestampText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  notifSingleMarkReadBtn: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    backgroundColor: '#EFF6FF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  notifSingleMarkReadBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  notifUnreadBlueDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1765F5',
  },
  notifDismissCardBtn: {
    padding: 3,
  },
  notifCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#142544',
  },
  notifCardTitleUnread: {
    fontWeight: '800',
    color: '#0F172A',
  },
  notifCardBody: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    marginTop: 3,
  },
  notifCardBottomActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  notifCardActionLinkText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  notifRestoreAlertsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 12,
  },
  notifRestoreAlertsBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },

  // Critical Notification Gradient Banner on Dashboard (Requirement 7)
  criticalNoticeBannerCard: {
    backgroundColor: '#1E3A8A',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    gap: 12,
  },
  criticalNoticeBannerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  criticalNoticeIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  criticalNoticeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  criticalNoticeSub: {
    fontSize: 11.5,
    color: '#DBEAFE',
    marginTop: 2,
    lineHeight: 16,
  },
  criticalNoticeBannerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  criticalNoticePayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  criticalNoticePayBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1765F5',
  },
  criticalNoticeAlertsBtn: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  criticalNoticeAlertsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  criticalNoticeDismissBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginLeft: 'auto',
  },
  criticalNoticeDismissBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
});

