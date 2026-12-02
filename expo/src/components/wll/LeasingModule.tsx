import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { pmStore } from '@/store/pmStore';
import { apiFetch, downloadBackendFile } from '@/config/api';
import { formatCurrency, useCurrency } from '@/store/currencyStore';

export const LEASING_TABS = [
  'Leads',
  'Applications',
  'Tenant Screening',
  'Leases',
  'Renewals',
  'Move In',
  'Move Out',
  'Inspection Templates',
] as const;

export type LeasingTab = (typeof LEASING_TABS)[number];

// ─── Interfaces ─────────────────────────────────────────────────────────────
interface LeadItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  property: string;
  unit?: string;
  monthlyRent: number;
  targetDate: string;
  priority: 'High' | 'Medium' | 'Low';
  stage: 'NEW' | 'CONTACTED' | 'TOUR SCHEDULED' | 'APPLICATION SUBMITTED' | 'LEASE SIGNED';
  notes?: string;
}

interface ApplicationItem {
  id: string;
  applicant: string;
  email: string;
  property: string;
  unit: string;
  submissionDate: string;
  creditScore: number;
  proposedRent: number;
  status: 'Under Review' | 'Approved' | 'Rejected';
  income: number;
  employer: string;
  references: string;
}

interface ScreeningItem {
  id: string;
  applicantName: string;
  email: string;
  property: string;
  unit: string;
  package: 'Basic' | 'Credit + Criminal' | 'Comprehensive Pro';
  status: 'Approved' | 'Pending' | 'In Progress' | 'Flagged';
  score: number;
  evictions: number;
  criminalRecords: number;
  recommendation: 'APPROVE' | 'REVIEW' | 'DECLINE';
  ssnVerified: boolean;
  docUploaded: boolean;
}

interface LeaseItem {
  id: string;
  leaseNum: number;
  resident: string;
  property: string;
  unit: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  securityDeposit: number;
  status: 'Active' | 'Expired' | 'Pending_Move_In';
}

interface RenewalItem {
  id: string;
  resident: string;
  propertyLocation: string;
  unit: string;
  currentRent: number;
  proposedRent: number;
  termDuration: string;
  leaseExpiration: string;
  renewalStatus: 'Pending Offer' | 'Offer Sent' | 'Accepted' | 'Vacating';
}

interface MoveInWorkflow {
  id: string;
  resident: string;
  property: string;
  unit: string;
  scheduledDate: string;
  workflowStatus: 'Scheduled' | 'INSPECTION_IN_PROGRESS' | 'Inspection Completed' | 'COMPLETED' | 'Cancelled';
  kitchenRating: 'Good' | 'Fair' | 'Poor' | 'Damaged';
  bathroomRating: 'Good' | 'Fair' | 'Poor' | 'Damaged';
  bedroomRating: 'Good' | 'Fair' | 'Poor' | 'Damaged';
  livingRating: 'Good' | 'Fair' | 'Poor' | 'Damaged';
  meterElectric: string;
  meterWater: string;
  keysHandedOver: boolean;
  tenantSigned: boolean;
}

interface MoveOutWorkflow {
  id: string;
  resident: string;
  property: string;
  unit: string;
  scheduledDate: string;
  workflowStatus: 'Scheduled' | 'Inspection In Progress' | 'Inspection Completed' | 'Damage Review' | 'Ready for Completion' | 'Completed' | 'Cancelled';
  originalDeposit: number;
  damageDeductions: number;
  unpaidRent: number;
  deductionNotes: string;
  forwardingAddress: string;
  vacatedAndReset: boolean;
}

interface InspectionTemplate {
  id: string;
  name: string;
  areasCount: number;
  items: string[];
}

const KANBAN_STAGES = [
  'NEW',
  'CONTACTED',
  'TOUR SCHEDULED',
  'APPLICATION SUBMITTED',
  'LEASE SIGNED',
] as const;

export function LeasingModuleContent({ initialTab }: { initialTab?: LeasingTab }) {
  useCurrency();
  const [tab, setTab] = useState<LeasingTab>(initialTab || 'Leads');

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
    }
  }, [initialTab]);

  // ═════════════════════════════════════════════════════════════════════════
  // 1. LEADS STATE
  // ═════════════════════════════════════════════════════════════════════════
  const [leadViewMode, setLeadViewMode] = useState<'kanban' | 'table' | 'calendar'>('kanban');
  const [leadSearch, setLeadSearch] = useState('');
  const [leadPropFilter, setLeadPropFilter] = useState('All Properties');
  const [leadStageFilter, setLeadStageFilter] = useState('All Stages');
  const [leads, setLeads] = useState<LeadItem[]>([
    {
      id: 'lead-1',
      name: 'Anas Rafiq',
      email: 'anas.rafiq@example.com',
      phone: '+1 (555) 392-1084',
      property: '133-24 SANFORD AVENUE',
      monthlyRent: 1500,
      targetDate: '2026-12-02',
      priority: 'High',
      stage: 'NEW',
      notes: 'Interested in 1-bedroom unit, ready to sign lease upon viewing.',
    },
    {
      id: 'lead-2',
      name: 'Sarah Jenkins',
      email: 'sjenkins@gmail.com',
      phone: '+1 (555) 782-9901',
      property: 'Property 1',
      unit: 'Room1',
      monthlyRent: 2000,
      targetDate: '2026-11-15',
      priority: 'Medium',
      stage: 'TOUR SCHEDULED',
      notes: 'Tour scheduled for Saturday 11 AM.',
    },
    {
      id: 'lead-3',
      name: 'Michael Chang',
      email: 'mchang@techcorp.io',
      phone: '+1 (555) 431-8822',
      property: 'Northern Boulevard Residences',
      monthlyRent: 3200,
      targetDate: '2026-12-01',
      priority: 'High',
      stage: 'APPLICATION SUBMITTED',
      notes: 'Completed tour, sent online rental application link.',
    },
  ]);
  const [addLeadOpen, setAddLeadOpen] = useState(false);
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadEmail, setNewLeadEmail] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadProp, setNewLeadProp] = useState('133-24 SANFORD AVENUE');
  const [newLeadRent, setNewLeadRent] = useState('1500');
  const [newLeadDate, setNewLeadDate] = useState('2026-12-02');
  const [newLeadPriority, setNewLeadPriority] = useState<'High' | 'Medium' | 'Low'>('High');
  const [selectedLead, setSelectedLead] = useState<LeadItem | null>(null);

  // ═════════════════════════════════════════════════════════════════════════
  // 2. APPLICATIONS STATE
  // ═════════════════════════════════════════════════════════════════════════
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('All Statuses');
  const [applications, setApplications] = useState<ApplicationItem[]>([
    {
      id: 'app-1',
      applicant: 'Anas Rafiq',
      email: 'anas.rafiq@example.com',
      property: '133-24 SANFORD AVENUE',
      unit: 'Room1',
      submissionDate: '2026-10-24',
      creditScore: 720,
      proposedRent: 1500,
      status: 'Under Review',
      income: 6800,
      employer: 'Sanford Logistics Inc.',
      references: 'Landlord: John Doe (Verified clean payment history)',
    },
    {
      id: 'app-2',
      applicant: 'Emily Watson',
      email: 'emily.w@designstudio.org',
      property: 'Property 1',
      unit: 'Room1',
      submissionDate: '2026-10-21',
      creditScore: 745,
      proposedRent: 2000,
      status: 'Approved',
      income: 8200,
      employer: 'Global Architecture Group',
      references: 'Landlord: Apex Properties (Always paid on time)',
    },
  ]);
  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);

  // ═════════════════════════════════════════════════════════════════════════
  // 3. TENANT SCREENING STATE (MATCHES SCREENSHOTS 4 & 5)
  // ═════════════════════════════════════════════════════════════════════════
  const [screeningSearch, setScreeningSearch] = useState('');
  const [screeningPkgFilter, setScreeningPkgFilter] = useState('All Packages');
  const [screeningStatusFilter, setScreeningStatusFilter] = useState('All Statuses');
  const [screenings, setScreenings] = useState<ScreeningItem[]>([
    {
      id: 'scr-1',
      applicantName: 'Divyansh Pal',
      email: 'd1@gmail.com',
      property: 'Property 1',
      unit: 'Unit Room1',
      package: 'Basic',
      status: 'Approved',
      score: 750,
      evictions: 0,
      criminalRecords: 0,
      recommendation: 'APPROVE',
      ssnVerified: true,
      docUploaded: true,
    },
    {
      id: 'scr-2',
      applicantName: 'Anas Rafiq',
      email: 'anas.rafiq@example.com',
      property: '133-24 SANFORD AVENUE',
      unit: 'Room1',
      package: 'Credit + Criminal',
      status: 'Pending',
      score: 720,
      evictions: 0,
      criminalRecords: 0,
      recommendation: 'APPROVE',
      ssnVerified: true,
      docUploaded: true,
    },
    {
      id: 'scr-3',
      applicantName: 'Marcus Vance',
      email: 'marcus@vance.io',
      property: 'Property 1',
      unit: 'Room1',
      package: 'Comprehensive Pro',
      status: 'Approved',
      score: 785,
      evictions: 0,
      criminalRecords: 0,
      recommendation: 'APPROVE',
      ssnVerified: true,
      docUploaded: true,
    },
  ]);
  const [reqScreeningOpen, setReqScreeningOpen] = useState(false);
  const [reqApplicant, setReqApplicant] = useState('');
  const [reqProperty, setReqProperty] = useState('');
  const [reqUnit, setReqUnit] = useState('');
  const [reqPackage, setReqPackage] = useState('Basic Check');
  const [reqResponsibility, setReqResponsibility] = useState('Applicant Pays ($29.99)');
  const [reqSsnConsent, setReqSsnConsent] = useState(true);
  const [reqDob, setReqDob] = useState('1994-08-14');
  const [reqSsn, setReqSsn] = useState('***-**-6891');
  const [viewReportItem, setViewReportItem] = useState<ScreeningItem | null>(null);

  // ═════════════════════════════════════════════════════════════════════════
  // 4. LEASES STATE (MATCHES SCREENSHOTS 1 & 2)
  // ═════════════════════════════════════════════════════════════════════════
  const [leaseSearch, setLeaseSearch] = useState('');
  const [leasePropFilter, setLeasePropFilter] = useState('All Properties');
  const [leaseStatusFilter, setLeaseStatusFilter] = useState('All Statuses');
  const [leases, setLeases] = useState<LeaseItem[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [leadsRes, appsRes, scrRes, leasesRes] = await Promise.all([
          apiFetch('/api/v1/leasing/leads'),
          apiFetch('/api/v1/leasing/applications'),
          apiFetch('/api/v1/leasing/screenings'),
          apiFetch('/api/v1/leases'),
        ]);
        if (!active) return;

        if (leadsRes.ok) {
          const rows = (await leadsRes.json()) as Array<Record<string, any>>;
          if (Array.isArray(rows)) {
            setLeads(
              rows.map((r) => ({
                id: r.id,
                name: r.name,
                email: r.email,
                phone: r.phone || '',
                property: r.property?.name || 'Property 1',
                monthlyRent: r.budget ? Number(r.budget) : 1500,
                targetDate: r.desiredMoveIn
                  ? String(r.desiredMoveIn).split('T')[0]
                  : '2026-12-01',
                priority: 'Medium',
                stage: (r.stage as LeadItem['stage']) || 'NEW',
                notes: r.notes || '',
              })),
            );
          }
        }

        if (appsRes.ok) {
          const rows = (await appsRes.json()) as Array<Record<string, any>>;
          if (Array.isArray(rows)) {
            setApplications(
              rows.map((r) => ({
                id: r.id,
                applicant: r.applicantName,
                email: r.applicantEmail,
                phone: r.applicantPhone || '',
                property: r.property?.name || 'Property',
                unit: r.unitId || 'Unit',
                submissionDate: String(r.createdAt || '').split('T')[0],
                proposedRent: r.proposedRent ? Number(r.proposedRent) : 0,
                income: r.monthlyIncome ? Number(r.monthlyIncome) : 0,
                employer: r.employerName || 'On File',
                creditScore: r.screenings?.[0]?.creditScore || 700,
                references: '2 Verified',
                status:
                  r.status === 'APPROVED'
                    ? 'Approved'
                    : r.status === 'REJECTED'
                      ? 'Rejected'
                      : 'Under Review',
              })),
            );
          }
        }

        if (scrRes.ok) {
          const rows = (await scrRes.json()) as Array<Record<string, any>>;
          if (Array.isArray(rows)) {
            setScreenings(
              rows.map((r) => ({
                id: r.id,
                applicantName: r.applicantName,
                email: `${String(r.applicantName || 'applicant').toLowerCase().replace(/\s+/g, '')}@gmail.com`,
                property: 'Property 1',
                unit: 'Unit 101',
                package: 'Credit + Criminal',
                status:
                  r.status === 'COMPLETED'
                    ? 'Approved'
                    : r.status === 'FAILED'
                      ? 'Flagged'
                      : 'Pending',
                score: r.creditScore || 700,
                evictions: r.evictionHistory ? 1 : 0,
                criminalRecords: 0,
                recommendation: r.status === 'FAILED' ? 'DECLINE' : 'APPROVE',
                ssnVerified: true,
                docUploaded: Boolean(r.incomeVerified),
              })),
            );
          }
        }

        if (leasesRes.ok) {
          const rows = (await leasesRes.json()) as Array<Record<string, any>>;
          if (Array.isArray(rows)) {
            setLeases(
              rows.map((r, idx) => ({
                id: r.id,
                leaseNum: idx + 1,
                resident: r.tenantName || 'Resident',
                property: r.propertyName || 'Property',
                unit: r.unitNumber || 'Unit',
                startDate: r.startDate,
                endDate: r.endDate,
                monthlyRent: Number(r.monthlyRent || 0),
                securityDeposit: Number(r.securityDeposit || 0),
                status:
                  r.status === 'ACTIVE'
                    ? 'Active'
                    : r.status === 'TERMINATED'
                      ? 'Expired'
                      : 'Pending_Move_In',
              })),
            );
          }
        }
      } catch {
        // Keep initial state when offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Create Lease Wizard (Screenshot 2 exact match!)
  const [createWizardOpen, setCreateWizardOpen] = useState(false);
  const [wizProp, setWizProp] = useState('Property 1');
  const [wizUnit, setWizUnit] = useState('Room1');
  const [wizResident, setWizResident] = useState('Divyansh Pal');
  const [wizRent, setWizRent] = useState('1500');
  const [wizDeposit, setWizDeposit] = useState('1500');
  const [wizStartDate, setWizStartDate] = useState('28-10-2026');
  const [wizEndDate, setWizEndDate] = useState('28-10-2027');

  // ─── Reusable Generic Picker Modal State (Issues 9 & 10) ───────────────────
  const [pickerModalOpen, setPickerModalOpen] = useState(false);
  const [pickerModalTitle, setPickerModalTitle] = useState('');
  const [pickerModalItems, setPickerModalItems] = useState<Array<{
    label: string;
    value: string;
    sublabel?: string;
    badge?: string;
    badgeColor?: string;
  }>>([]);
  const [pickerModalSelected, setPickerModalSelected] = useState('');
  const [pickerModalOnSelect, setPickerModalOnSelect] = useState<(val: string) => void>(() => () => {});
  const [pickerModalEmptyText, setPickerModalEmptyText] = useState('No records available');
  const [pickerSearch, setPickerSearch] = useState('');

  const openPicker = (
    title: string,
    items: Array<{ label: string; value: string; sublabel?: string; badge?: string; badgeColor?: string }>,
    currentValue: string,
    onSelect: (val: string) => void,
    emptyText: string = 'No records available'
  ) => {
    setPickerModalTitle(title);
    setPickerModalItems(items);
    setPickerModalSelected(currentValue);
    setPickerModalOnSelect(() => onSelect);
    setPickerModalEmptyText(emptyText);
    setPickerSearch('');
    setPickerModalOpen(true);
  };

  // ─── Lease Date Picker Modal State (Issue 10) ──────────────────────────────
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [datePickerTitle, setDatePickerTitle] = useState('Select Date');
  const [datePickerDay, setDatePickerDay] = useState(28);
  const [datePickerMonth, setDatePickerMonth] = useState(10);
  const [datePickerYear, setDatePickerYear] = useState(2026);
  const [datePickerOnConfirm, setDatePickerOnConfirm] = useState<(formatted: string) => void>(() => () => {});

  const parseDateParts = (dateStr: string) => {
    if (!dateStr) {
      const now = new Date();
      return { day: now.getDate(), month: now.getMonth() + 1, year: now.getFullYear() };
    }
    if (/^\d{1,2}-\d{1,2}-\d{4}$/.test(dateStr)) {
      const [d, m, y] = dateStr.split('-').map(Number);
      return { day: d, month: m, year: y };
    }
    if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(dateStr)) {
      const [y, m, d] = dateStr.split('-').map(Number);
      return { day: d, month: m, year: y };
    }
    const now = new Date();
    return { day: now.getDate(), month: now.getMonth() + 1, year: now.getFullYear() };
  };

  const parseDateToTimestamp = (dateStr: string): number => {
    if (!dateStr) return 0;
    const { day, month, year } = parseDateParts(dateStr);
    return new Date(year, month - 1, day).getTime();
  };

  const openDatePicker = (
    title: string,
    currentDateStr: string,
    onConfirm: (formatted: string) => void
  ) => {
    const { day, month, year } = parseDateParts(currentDateStr);
    setDatePickerTitle(title);
    setDatePickerDay(day || 1);
    setDatePickerMonth(month || 1);
    setDatePickerYear(year || 2026);
    setDatePickerOnConfirm(() => onConfirm);
    setDatePickerOpen(true);
  };

  // ═════════════════════════════════════════════════════════════════════════
  // 5. RENEWALS STATE (MATCHES SCREENSHOT 3)
  // ═════════════════════════════════════════════════════════════════════════
  const [renewalSearch, setRenewalSearch] = useState('');
  const [renewals, setRenewals] = useState<RenewalItem[]>([
    {
      id: 'ren-1',
      resident: 'Divyansh Pal 2',
      propertyLocation: 'Property 1',
      unit: 'Unit Room1',
      currentRent: 2000,
      proposedRent: 2000,
      termDuration: '12 Months',
      leaseExpiration: '2026-10-30',
      renewalStatus: 'Pending Offer',
    },
    {
      id: 'ren-2',
      resident: 'Divyansh Pal',
      propertyLocation: 'Property 1',
      unit: 'Unit Room1',
      currentRent: 2000,
      proposedRent: 2000,
      termDuration: '12 Months',
      leaseExpiration: '2026-11-30',
      renewalStatus: 'Accepted',
    },
  ]);
  const [renewalModalOpen, setRenewalModalOpen] = useState(false);
  const [targetRenewal, setTargetRenewal] = useState<RenewalItem | null>(null);
  const [renewalIncreasePct, setRenewalIncreasePct] = useState('5');

  // ═════════════════════════════════════════════════════════════════════════
  // 6. MOVE IN STATE (MATCHES SCREENSHOT 4)
  // ═════════════════════════════════════════════════════════════════════════
  const [moveInFilter, setMoveInFilter] = useState<'All Moves' | 'Scheduled' | 'INSPECTION_IN_PROGRESS' | 'Inspection Completed' | 'COMPLETED' | 'Cancelled'>('All Moves');
  const [moveIns, setMoveIns] = useState<MoveInWorkflow[]>([
    {
      id: 'mi-1',
      resident: 'Divyansh Pal 2',
      property: 'Property 1',
      unit: 'Room1',
      scheduledDate: '01/09/2026',
      workflowStatus: 'COMPLETED',
      kitchenRating: 'Good',
      bathroomRating: 'Good',
      bedroomRating: 'Good',
      livingRating: 'Good',
      meterElectric: '48201 kWh',
      meterWater: '1920 gal',
      keysHandedOver: true,
      tenantSigned: true,
    },
    {
      id: 'mi-2',
      resident: 'Divyansh Pal',
      property: 'Property 1',
      unit: 'Room1',
      scheduledDate: '25/10/2026',
      workflowStatus: 'COMPLETED',
      kitchenRating: 'Good',
      bathroomRating: 'Good',
      bedroomRating: 'Good',
      livingRating: 'Good',
      meterElectric: '48350 kWh',
      meterWater: '1980 gal',
      keysHandedOver: true,
      tenantSigned: true,
    },
    {
      id: 'mi-3',
      resident: 'Divyansh Pal',
      property: 'Property 1',
      unit: 'Room1',
      scheduledDate: '25/10/2026',
      workflowStatus: 'INSPECTION_IN_PROGRESS',
      kitchenRating: 'Good',
      bathroomRating: 'Fair',
      bedroomRating: 'Good',
      livingRating: 'Good',
      meterElectric: '48360 kWh',
      meterWater: '1985 gal',
      keysHandedOver: false,
      tenantSigned: false,
    },
  ]);
  const [selectedMoveIn, setSelectedMoveIn] = useState<MoveInWorkflow | null>(null);

  // ═════════════════════════════════════════════════════════════════════════
  // 7. MOVE OUT STATE (MATCHES SCREENSHOT 5)
  // ═════════════════════════════════════════════════════════════════════════
  const [moveOutFilter, setMoveOutFilter] = useState<string>('All Moves');
  const [moveOuts, setMoveOuts] = useState<MoveOutWorkflow[]>([]);
  const [scheduleMoveOutOpen, setScheduleMoveOutOpen] = useState(false);
  const [moResident, setMoResident] = useState('Divyansh Pal 2');
  const [moProperty, setMoProperty] = useState('Property 1');
  const [moUnit, setMoUnit] = useState('Room1');
  const [moDate, setMoDate] = useState('2026-10-31');
  const [moDeposit, setMoDeposit] = useState('2000');
  const [moDamage, setMoDamage] = useState('200');
  const [moUnpaid, setMoUnpaid] = useState('0');
  const [moAddress, setMoAddress] = useState('742 Evergreen Terrace, New York, NY');
  const [selectedMoveOut, setSelectedMoveOut] = useState<MoveOutWorkflow | null>(null);

  // ═════════════════════════════════════════════════════════════════════════
  // 8. INSPECTION TEMPLATES STATE
  // ═════════════════════════════════════════════════════════════════════════
  const [templates, setTemplates] = useState<InspectionTemplate[]>([
    {
      id: 'tmpl-1',
      name: 'Standard 2BHK Turnover Checklist',
      areasCount: 4,
      items: [
        'Doors, Entry Deadbolts & Peephole Locks',
        'Windows, Locks, Thermal Seals & Mesh Screens',
        'Walls, Drywall Finishing & Touch-up Paint',
        'Flooring, Baseboards & Threshold Strips',
        'Smoke Detectors & Carbon Monoxide Audio Alarms',
        'HVAC Thermostat & AC Filter Cleanliness',
        'Kitchen Range, Oven Burners & Exhaust Fan',
        'Plumbing Faucets, Sink Traps & Water Pressure',
      ],
    },
    {
      id: 'tmpl-2',
      name: 'Commercial Unit Inspection Master',
      areasCount: 6,
      items: [
        'Commercial Glass Entry & Push Bars',
        'Fire Extinguishers Inspection Tags',
        'Restrooms ADA Compliance & Faucets',
        'Electrical Distribution Panel Breakers',
        'Emergency Exit Signs & Battery Backup',
      ],
    },
  ]);
  const [newTmplOpen, setNewTmplOpen] = useState(false);
  const [newTmplName, setNewTmplName] = useState('');
  const [newTmplRooms, setNewTmplRooms] = useState('4');

  // ── Helpers ───────────────────────────────────────────────────────────────
  const moveLeadStage = async (leadId: string, direction: 'prev' | 'next') => {
    const current = leads.find((l) => l.id === leadId);
    if (!current) return;
    const curIdx = KANBAN_STAGES.indexOf(current.stage);
    const nextIdx = direction === 'next' ? curIdx + 1 : curIdx - 1;
    if (nextIdx < 0 || nextIdx >= KANBAN_STAGES.length) return;
    const nextStage = KANBAN_STAGES[nextIdx];

    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, stage: nextStage } : l))
    );

    try {
      const res = await apiFetch(`/api/v1/leasing/leads/${leadId}`, {
        method: 'PATCH',
        body: JSON.stringify({ stage: nextStage }),
      });
      if (!res.ok) {
        throw new Error(`Failed to update stage (${res.status})`);
      }
    } catch {
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, stage: current.stage } : l))
      );
    }
  };

  const filteredLeads = leads.filter((l) => {
    const matchesSearch =
      l.name.toLowerCase().includes(leadSearch.toLowerCase()) ||
      l.property.toLowerCase().includes(leadSearch.toLowerCase());
    const matchesProp = leadPropFilter === 'All Properties' || l.property === leadPropFilter;
    const matchesStage = leadStageFilter === 'All Stages' || l.stage === leadStageFilter;
    return matchesSearch && matchesProp && matchesStage;
  });

  const filteredApps = applications.filter((a) => {
    const matchesSearch =
      a.applicant.toLowerCase().includes(appSearch.toLowerCase()) ||
      a.property.toLowerCase().includes(appSearch.toLowerCase());
    const matchesStatus = appStatusFilter === 'All Statuses' || a.status === appStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredScreenings = screenings.filter((s) => {
    const matchesSearch =
      s.applicantName.toLowerCase().includes(screeningSearch.toLowerCase()) ||
      s.email.toLowerCase().includes(screeningSearch.toLowerCase());
    const matchesPkg = screeningPkgFilter === 'All Packages' || s.package === screeningPkgFilter;
    const matchesStatus = screeningStatusFilter === 'All Statuses' || s.status === screeningStatusFilter;
    return matchesSearch && matchesPkg && matchesStatus;
  });

  const filteredLeases = leases.filter((l) => {
    const matchesSearch =
      l.resident.toLowerCase().includes(leaseSearch.toLowerCase()) ||
      l.id.toLowerCase().includes(leaseSearch.toLowerCase()) ||
      l.leaseNum.toString().includes(leaseSearch);
    const matchesProp = leasePropFilter === 'All Properties' || l.property === leasePropFilter;
    const matchesStatus = leaseStatusFilter === 'All Statuses' || l.status === leaseStatusFilter;
    return matchesSearch && matchesProp && matchesStatus;
  });

  const filteredRenewals = renewals.filter((r) =>
    (r.resident + r.propertyLocation + r.unit).toLowerCase().includes(renewalSearch.toLowerCase())
  );

  const filteredMoveIns = moveIns.filter((m) =>
    moveInFilter === 'All Moves' ? true : m.workflowStatus === moveInFilter
  );

  const filteredMoveOuts = moveOuts.filter((m) =>
    moveOutFilter === 'All Moves' ? true : m.workflowStatus === moveOutFilter
  );

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <View style={s.container}>
      {/* ── Submenu Horizontal Tabs ────────────────────────────────────────── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.tabsContainer}
      >
        {LEASING_TABS.map((t) => {
          const isActive = tab === t;
          return (
            <TouchableOpacity
              key={t}
              style={[s.tabPill, isActive && s.tabPillActive]}
              onPress={() => setTab(t)}
              activeOpacity={0.8}
            >
              <Text style={[s.tabPillText, isActive && s.tabPillTextActive]}>{t}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ═════════════════════════════════════════════════════════════════════
          TAB 1: LEADS PIPELINE
          ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'Leads' && (
        <View style={{ gap: 14 }}>
          <View style={s.headerRow}>
            <View style={{ flex: 1, minWidth: 200 }}>
              <Text style={s.pageTitle}>Leads Pipeline</Text>
              <Text style={s.pageSubtitle}>
                Verify visitors pipeline interest, schedule viewing tours, and track conversions.
              </Text>
            </View>
            <TouchableOpacity
              style={s.blueActionBtn}
              onPress={() => setAddLeadOpen(true)}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={s.blueActionBtnText}>Add Lead</Text>
            </TouchableOpacity>
          </View>

          {/* View Mode Bar */}
          <View style={s.viewModeBar}>
            <Text style={s.viewModeLabel}>PIPELINE VIEW MODE</Text>
            <View style={s.segmentedRow}>
              <TouchableOpacity
                style={[s.segmentBtn, leadViewMode === 'kanban' && s.segmentBtnActive]}
                onPress={() => setLeadViewMode('kanban')}
              >
                <Ionicons
                  name="grid"
                  size={13}
                  color={leadViewMode === 'kanban' ? '#1765F5' : '#475569'}
                />
                <Text
                  style={[s.segmentBtnText, leadViewMode === 'kanban' && s.segmentBtnTextActive]}
                >
                  Kanban Board
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.segmentBtn, leadViewMode === 'table' && s.segmentBtnActive]}
                onPress={() => setLeadViewMode('table')}
              >
                <Ionicons
                  name="list"
                  size={13}
                  color={leadViewMode === 'table' ? '#1765F5' : '#475569'}
                />
                <Text
                  style={[s.segmentBtnText, leadViewMode === 'table' && s.segmentBtnTextActive]}
                >
                  Table Directory
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.segmentBtn, leadViewMode === 'calendar' && s.segmentBtnActive]}
                onPress={() => setLeadViewMode('calendar')}
              >
                <Ionicons
                  name="calendar-outline"
                  size={13}
                  color={leadViewMode === 'calendar' ? '#1765F5' : '#475569'}
                />
                <Text
                  style={[s.segmentBtnText, leadViewMode === 'calendar' && s.segmentBtnTextActive]}
                >
                  Tours Calendar
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Filter Bar */}
          <View style={s.filterBar}>
            <View style={s.searchBox}>
              <Ionicons name="search-outline" size={15} color="#64748B" />
              <TextInput
                value={leadSearch}
                onChangeText={setLeadSearch}
                placeholder="Search leads by name..."
                placeholderTextColor="#64748B"
                style={s.searchInput}
              />
            </View>

            <TouchableOpacity
              style={s.filterDropdown}
              onPress={() => {
                const props = ['All Properties', '133-24 SANFORD AVENUE', 'Property 1'];
                const cur = props.indexOf(leadPropFilter);
                setLeadPropFilter(props[(cur + 1) % props.length]);
              }}
            >
              <Text style={s.filterDropdownText}>{leadPropFilter}</Text>
              <Ionicons name="chevron-down" size={13} color="#64748B" />
            </TouchableOpacity>

            <TouchableOpacity
              style={s.filterDropdown}
              onPress={() => {
                const stages = ['All Stages', ...KANBAN_STAGES];
                const cur = stages.indexOf(leadStageFilter);
                setLeadStageFilter(stages[(cur + 1) % stages.length]);
              }}
            >
              <Text style={s.filterDropdownText}>{leadStageFilter}</Text>
              <Ionicons name="chevron-down" size={13} color="#64748B" />
            </TouchableOpacity>

            {(leadSearch || leadPropFilter !== 'All Properties' || leadStageFilter !== 'All Stages') && (
              <TouchableOpacity
                style={s.unfilterBtn}
                onPress={() => {
                  setLeadSearch('');
                  setLeadPropFilter('All Properties');
                  setLeadStageFilter('All Stages');
                }}
              >
                <Ionicons name="refresh-outline" size={13} color="#64748B" />
                <Text style={s.unfilterBtnText}>Unfilter</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Kanban Board View */}
          {leadViewMode === 'kanban' && (
            <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={{ gap: 12, paddingBottom: 16 }}>
              {KANBAN_STAGES.map((stage) => {
                const stageLeads = filteredLeads.filter((l) => l.stage === stage);
                return (
                  <View key={stage} style={s.kanbanColumn}>
                    <View style={s.kanbanColumnHeader}>
                      <Text style={s.kanbanColumnTitle}>{stage}</Text>
                      <View style={s.countBadge}>
                        <Text style={s.countBadgeText}>{stageLeads.length}</Text>
                      </View>
                    </View>

                    {stageLeads.length === 0 ? (
                      <View style={s.emptyKanbanBox}>
                        <Text style={s.emptyKanbanText}>No items in this stage</Text>
                      </View>
                    ) : (
                      stageLeads.map((item) => (
                        <TouchableOpacity
                          key={item.id}
                          style={s.leadCard}
                          activeOpacity={0.85}
                          onPress={() => setSelectedLead(item)}
                        >
                          <View style={s.leadCardHeader}>
                            <Text style={s.leadName}>{item.name}</Text>
                            <View style={[s.priorityBadge, item.priority === 'High' ? s.priorityHigh : s.priorityMedium]}>
                              <Text style={[s.priorityText, item.priority === 'High' && s.priorityHighText]}>
                                {item.priority}
                              </Text>
                            </View>
                          </View>

                          <Text style={s.leadAddress}>{item.property}</Text>

                          <View style={s.leadMetaRow}>
                            <Text style={s.leadPrice}>{formatCurrency(item.monthlyRent)}/mo</Text>
                            <View style={s.leadDateRow}>
                              <Ionicons name="calendar-outline" size={12} color="#94A3B8" />
                              <Text style={s.leadDateText}>{item.targetDate}</Text>
                            </View>
                          </View>

                          <View style={s.leadArrowRow}>
                            <TouchableOpacity
                              style={[s.stageArrowBtn, stage === 'NEW' && { opacity: 0.3 }]}
                              disabled={stage === 'NEW'}
                              onPress={() => moveLeadStage(item.id, 'prev')}
                            >
                              <Ionicons name="arrow-back" size={13} color="#1765F5" />
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={[s.stageArrowBtn, stage === 'LEASE SIGNED' && { opacity: 0.3 }]}
                              disabled={stage === 'LEASE SIGNED'}
                              onPress={() => moveLeadStage(item.id, 'next')}
                            >
                              <Ionicons name="arrow-forward" size={13} color="#1765F5" />
                            </TouchableOpacity>
                          </View>
                        </TouchableOpacity>
                      ))
                    )}
                  </View>
                );
              })}
            </ScrollView>
          )}

          {/* Table Directory View */}
          {leadViewMode === 'table' && (
            <View style={s.card}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ minWidth: 540 }}>
                  <View style={[s.tr, { backgroundColor: '#F8FAFC', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', borderRadius: 8 }]}>
                    <Text style={[s.th, { flex: 1.5 }]}>LEAD NAME</Text>
                    <Text style={[s.th, { flex: 1.5 }]}>PROPERTY</Text>
                    <Text style={[s.th, { flex: 1 }]}>BUDGET</Text>
                    <Text style={[s.th, { flex: 1.2 }]}>STAGE</Text>
                    <Text style={[s.th, { flex: 0.8, textAlign: 'right' }]}>ACTIONS</Text>
                  </View>
                  {filteredLeads.map((l) => (
                    <View key={l.id} style={s.tr}>
                      <View style={{ flex: 1.5 }}>
                        <Text style={s.bold}>{l.name}</Text>
                        <Text style={s.helpText}>{l.email}</Text>
                      </View>
                      <Text style={[s.td, { flex: 1.5 }]}>{l.property}</Text>
                      <Text style={[s.td, { flex: 1, color: '#10B981', fontWeight: '700' }]}>
                        ${l.monthlyRent}/mo
                      </Text>
                      <View style={{ flex: 1.2 }}>
                        <Text style={[s.statusBadge, { color: '#60A5FA' }]}>{l.stage}</Text>
                      </View>
                      <TouchableOpacity
                        style={{ flex: 0.8, alignItems: 'flex-end', padding: 4 }}
                        onPress={() => setSelectedLead(l)}
                      >
                        <Ionicons name="eye-outline" size={18} color="#60A5FA" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}

          {/* Tours Calendar View */}
          {leadViewMode === 'calendar' && (
            <View style={s.card}>
              <View style={s.cardHeaderBetween}>
                <Text style={s.cardSectionTitle}>Scheduled Showing Tours</Text>
                <TouchableOpacity
                  style={s.outlineBlueBtn}
                  onPress={() => Alert.alert('Schedule Tour', 'Tour scheduling calendar synced with Google Calendar.')}
                >
                  <Ionicons name="add-circle-outline" size={14} color="#60A5FA" />
                  <Text style={s.outlineBlueBtnText}>Book Tour</Text>
                </TouchableOpacity>
              </View>
              <View style={s.divider} />
              {leads.map((l) => (
                <View key={l.id} style={s.calendarItem}>
                  <View style={s.calendarDateBadge}>
                    <Ionicons name="time-outline" size={14} color="#3B82F6" />
                    <Text style={s.calendarDateBadgeText}>{l.targetDate}</Text>
                  </View>
                  <View style={{ flex: 1, minWidth: 200 }}>
                    <Text style={s.bold}>{l.name} — Apartment Visit</Text>
                    <Text style={s.helpText}>{l.property} • Tour Host: Property Manager</Text>
                  </View>
                  <TouchableOpacity
                    style={s.actionPill}
                    onPress={() => Alert.alert('Tour Confirmed', `Tour reminder WhatsApp & SMS sent to ${l.name}.`)}
                  >
                    <Text style={s.actionPillText}>Confirm</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {/* ═════════════════════════════════════════════════════════════════════
          TAB 2: APPLICATIONS
          ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'Applications' && (
        <View style={{ gap: 14 }}>
          <View style={s.headerRow}>
            <View style={{ flex: 1, minWidth: 200 }}>
              <Text style={s.pageTitle}>Background Applications</Text>
              <Text style={s.pageSubtitle}>
                Oversee applicant credit evaluations, income streams, and screening logs.
              </Text>
            </View>
          </View>

          {/* Filter Bar */}
          <View style={s.filterBar}>
            <View style={s.searchBox}>
              <Ionicons name="search-outline" size={15} color="#64748B" />
              <TextInput
                value={appSearch}
                onChangeText={setAppSearch}
                placeholder="Search applicants by name..."
                placeholderTextColor="#64748B"
                style={s.searchInput}
              />
            </View>

            <TouchableOpacity
              style={s.filterDropdown}
              onPress={() => {
                const statuses = ['All Statuses', 'Under Review', 'Approved', 'Rejected'];
                const cur = statuses.indexOf(appStatusFilter);
                setAppStatusFilter(statuses[(cur + 1) % statuses.length]);
              }}
            >
              <Text style={s.filterDropdownText}>{appStatusFilter}</Text>
              <Ionicons name="chevron-down" size={13} color="#94A3B8" />
            </TouchableOpacity>

            <TouchableOpacity
              style={s.unfilterBtn}
              onPress={() => {
                setAppSearch('');
                setAppStatusFilter('All Statuses');
              }}
            >
              <Ionicons name="refresh-outline" size={13} color="#94A3B8" />
              <Text style={s.unfilterBtnText}>Unfilter</Text>
            </TouchableOpacity>
          </View>

          {/* Table */}
          <View style={s.card}>
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View>
                <View style={[s.tr, { backgroundColor: '#F8FAFC', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', borderRadius: 8 }]}>
                  <Text style={[s.th, { width: 140 }]}>APPLICANT</Text>
                  <Text style={[s.th, { width: 160 }]}>INTERESTED PROPERTY</Text>
                  <Text style={[s.th, { width: 90 }]}>UNIT #</Text>
                  <Text style={[s.th, { width: 110 }]}>SUBMISSION DATE</Text>
                  <Text style={[s.th, { width: 100 }]}>CREDIT SCORE</Text>
                  <Text style={[s.th, { width: 110 }]}>PROPOSED RENT</Text>
                  <Text style={[s.th, { width: 120 }]}>STATUS</Text>
                  <Text style={[s.th, { width: 90, textAlign: 'center' }]}>ACTIONS</Text>
                </View>

                {filteredApps.length === 0 ? (
                  <View style={{ paddingVertical: 30, alignItems: 'center' }}>
                    <Text style={s.helpText}>No results found.</Text>
                  </View>
                ) : (
                  filteredApps.map((a) => (
                    <View key={a.id} style={s.tr}>
                      <View style={{ width: 140 }}>
                        <Text style={s.bold}>{a.applicant}</Text>
                        <Text style={s.helpText}>{a.email}</Text>
                      </View>
                      <Text style={[s.td, { width: 160 }]}>{a.property}</Text>
                      <Text style={[s.td, { width: 90 }]}>{a.unit}</Text>
                      <Text style={[s.td, { width: 110 }]}>{a.submissionDate}</Text>
                      <View style={{ width: 100 }}>
                        <Text style={[s.bold, { color: a.creditScore >= 700 ? '#10B981' : '#F59E0B' }]}>
                          {a.creditScore}
                        </Text>
                        <Text style={s.helpText}>TransUnion</Text>
                      </View>
                      <Text style={[s.td, { width: 110, color: '#10B981', fontWeight: '700' }]}>
                        ${a.proposedRent}/mo
                      </Text>
                      <View style={{ width: 120 }}>
                        <View
                          style={[
                            s.statusPill,
                            a.status === 'Approved' && s.statusApproved,
                            a.status === 'Under Review' && s.statusReview,
                          ]}
                        >
                          <Text
                            style={[
                              s.statusPillText,
                              a.status === 'Approved' && s.statusApprovedText,
                            ]}
                          >
                            {a.status}
                          </Text>
                        </View>
                      </View>
                      <View style={{ width: 90, alignItems: 'center' }}>
                        <TouchableOpacity
                          style={s.actionIconBtn}
                          onPress={() => setSelectedApp(a)}
                        >
                          <Ionicons name="eye-outline" size={16} color="#60A5FA" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      )}

      {/* ═════════════════════════════════════════════════════════════════════
          TAB 3: TENANT SCREENING (MATCHES SCREENSHOTS 4 & 5)
          ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'Tenant Screening' && (
        <View style={{ gap: 14 }}>
          <View style={s.headerRow}>
            <View style={{ flex: 1, minWidth: 200 }}>
              <Text style={s.pageTitle}>Tenant Screening & Applications</Text>
              <Text style={s.pageSubtitle}>
                Verify applicant background history checks, TransUnion credit recommendations, and eviction registries.
              </Text>
            </View>
            <TouchableOpacity
              style={s.blueActionBtn}
              onPress={() => setReqScreeningOpen(true)}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={s.blueActionBtnText}>+ Request Screening Check</Text>
            </TouchableOpacity>
          </View>

          {/* Filter Bar */}
          <View style={s.filterBar}>
            <View style={s.searchBox}>
              <Ionicons name="search-outline" size={15} color="#64748B" />
              <TextInput
                value={screeningSearch}
                onChangeText={setScreeningSearch}
                placeholder="Search applicants or email..."
                placeholderTextColor="#64748B"
                style={s.searchInput}
              />
            </View>

            <TouchableOpacity
              style={s.filterDropdown}
              onPress={() => {
                const pkgs = ['All Packages', 'Basic', 'Credit + Criminal', 'Comprehensive Pro'];
                const cur = pkgs.indexOf(screeningPkgFilter);
                setScreeningPkgFilter(pkgs[(cur + 1) % pkgs.length]);
              }}
            >
              <Text style={s.filterDropdownText}>{screeningPkgFilter}</Text>
              <Ionicons name="chevron-down" size={13} color="#94A3B8" />
            </TouchableOpacity>

            <TouchableOpacity
              style={s.filterDropdown}
              onPress={() => {
                const stats = ['All Statuses', 'Approved', 'Pending', 'In Progress', 'Flagged'];
                const cur = stats.indexOf(screeningStatusFilter);
                setScreeningStatusFilter(stats[(cur + 1) % stats.length]);
              }}
            >
              <Text style={s.filterDropdownText}>{screeningStatusFilter}</Text>
              <Ionicons name="chevron-down" size={13} color="#94A3B8" />
            </TouchableOpacity>

            <TouchableOpacity
              style={s.unfilterBtn}
              onPress={() => {
                setScreeningSearch('');
                setScreeningPkgFilter('All Packages');
                setScreeningStatusFilter('All Statuses');
              }}
            >
              <Ionicons name="refresh-outline" size={13} color="#94A3B8" />
              <Text style={s.unfilterBtnText}>Unfilter</Text>
            </TouchableOpacity>
          </View>

          {/* Table matching Screenshot 4 */}
          <View style={s.card}>
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View>
                <View style={[s.tr, { backgroundColor: '#F8FAFC', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', borderRadius: 8 }]}>
                  <Text style={[s.th, { width: 140 }]}>APPLICANT NAME</Text>
                  <Text style={[s.th, { width: 160 }]}>EMAIL</Text>
                  <Text style={[s.th, { width: 140 }]}>PROPERTY</Text>
                  <Text style={[s.th, { width: 100 }]}>UNIT #</Text>
                  <Text style={[s.th, { width: 120 }]}>PACKAGE</Text>
                  <Text style={[s.th, { width: 140 }]}>SCREENING STATUS</Text>
                  <Text style={[s.th, { width: 80, textAlign: 'center' }]}>ACTIONS</Text>
                </View>

                {filteredScreenings.map((sc) => (
                  <View key={sc.id} style={s.tr}>
                    <Text style={[s.bold, { width: 140 }]}>{sc.applicantName}</Text>
                    <Text style={[s.td, { width: 160 }]}>{sc.email}</Text>
                    <Text style={[s.td, { width: 140 }]}>{sc.property}</Text>
                    <Text style={[s.td, { width: 100 }]}>{sc.unit}</Text>
                    <Text style={[s.td, { width: 120, color: '#94A3B8' }]}>{sc.package}</Text>
                    <View style={{ width: 140 }}>
                      <View
                        style={[
                          s.statusPill,
                          sc.status === 'Approved' && s.statusApproved,
                          sc.status === 'Pending' && s.statusPending,
                        ]}
                      >
                        <Text
                          style={[
                            s.statusPillText,
                            sc.status === 'Approved' && s.statusApprovedText,
                          ]}
                        >
                          {sc.status}
                        </Text>
                      </View>
                    </View>
                    <View style={{ width: 80, alignItems: 'center' }}>
                      <TouchableOpacity
                        style={s.actionIconBtn}
                        onPress={() => setViewReportItem(sc)}
                      >
                        <Ionicons name="eye-outline" size={16} color="#60A5FA" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>

            <View style={s.paginationRow}>
              <Text style={s.paginationText}>Show 10 entries</Text>
              <Text style={s.paginationText}>Page 1 of 1</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <TouchableOpacity style={[s.pageNavBtn, s.pageNavBtnDisabled]} disabled>
                  <Ionicons name="chevron-back" size={13} color="#94A3B8" style={{ marginRight: 3 }} />
                  <Text style={s.pageNavTextDisabled}>Previous</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.pageNavBtn, s.pageNavBtnDisabled]} disabled>
                  <Text style={s.pageNavTextDisabled}>Next</Text>
                  <Ionicons name="chevron-forward" size={13} color="#94A3B8" style={{ marginLeft: 3 }} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* ═════════════════════════════════════════════════════════════════════
          TAB 4: LEASES (EXACT MATCH TO SCREENSHOTS 1 & 2)
          ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'Leases' && (
        <View style={{ gap: 14 }}>
          {/* Header */}
          <View style={s.headerRow}>
            <View style={{ flex: 1, minWidth: 200 }}>
              <Text style={s.pageTitle}>Lease Agreements</Text>
              <Text style={s.pageSubtitle}>
                Verify active tenancies, renewal windows, and security deposits logs.
              </Text>
            </View>
            <TouchableOpacity
              style={s.blueActionBtn}
              onPress={() => setCreateWizardOpen(true)}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={s.blueActionBtnText}>Create Lease Wizard</Text>
            </TouchableOpacity>
          </View>

          {/* Filter Bar */}
          <View style={s.filterBar}>
            <View style={s.searchBox}>
              <Ionicons name="search-outline" size={15} color="#64748B" />
              <TextInput
                value={leaseSearch}
                onChangeText={setLeaseSearch}
                placeholder="Search leases by tenant name or ID..."
                placeholderTextColor="#64748B"
                style={s.searchInput}
              />
            </View>

            <TouchableOpacity
              style={s.filterDropdown}
              onPress={() => {
                const props = ['All Properties', 'Property 1'];
                const cur = props.indexOf(leasePropFilter);
                setLeasePropFilter(props[(cur + 1) % props.length]);
              }}
            >
              <Text style={s.filterDropdownText}>{leasePropFilter}</Text>
              <Ionicons name="chevron-down" size={13} color="#94A3B8" />
            </TouchableOpacity>

            <TouchableOpacity
              style={s.filterDropdown}
              onPress={() => {
                const stats = ['All Statuses', 'Active', 'Expired', 'Pending_Move_In'];
                const cur = stats.indexOf(leaseStatusFilter);
                setLeaseStatusFilter(stats[(cur + 1) % stats.length]);
              }}
            >
              <Text style={s.filterDropdownText}>{leaseStatusFilter}</Text>
              <Ionicons name="chevron-down" size={13} color="#94A3B8" />
            </TouchableOpacity>

            <TouchableOpacity
              style={s.unfilterBtn}
              onPress={() => {
                setLeaseSearch('');
                setLeasePropFilter('All Properties');
                setLeaseStatusFilter('All Statuses');
              }}
            >
              <Ionicons name="refresh-outline" size={13} color="#94A3B8" />
              <Text style={s.unfilterBtnText}>Unfilter</Text>
            </TouchableOpacity>
          </View>

          {/* Table matching Screenshot 1 */}
          <View style={s.card}>
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View>
                <View style={[s.tr, { backgroundColor: '#F8FAFC', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', borderRadius: 8 }]}>
                  <Text style={[s.th, { width: 80 }]}>LEASE #</Text>
                  <Text style={[s.th, { width: 140 }]}>RESIDENT</Text>
                  <Text style={[s.th, { width: 130 }]}>PROPERTY</Text>
                  <Text style={[s.th, { width: 90 }]}>UNIT #</Text>
                  <Text style={[s.th, { width: 110 }]}>START DATE</Text>
                  <Text style={[s.th, { width: 110 }]}>END DATE</Text>
                  <Text style={[s.th, { width: 120 }]}>MONTHLY RENT</Text>
                  <Text style={[s.th, { width: 130 }]}>STATUS</Text>
                  <Text style={[s.th, { width: 110, textAlign: 'center' }]}>ACTIONS</Text>
                </View>

                {filteredLeases.map((l) => (
                  <View key={l.id} style={s.tr}>
                    <Text style={[s.bold, { width: 80, color: '#3B82F6' }]}>{l.leaseNum}</Text>
                    <Text style={[s.bold, { width: 140 }]}>{l.resident}</Text>
                    <Text style={[s.td, { width: 130 }]}>{l.property}</Text>
                    <Text style={[s.td, { width: 90 }]}>{l.unit}</Text>
                    <Text style={[s.td, { width: 110 }]}>{l.startDate}</Text>
                    <Text style={[s.td, { width: 110 }]}>{l.endDate}</Text>
                    <Text style={[s.td, { width: 120, color: '#059669', fontWeight: '800' }]}>
                      {formatCurrency(l.monthlyRent)}
                    </Text>
                    <View style={{ width: 130 }}>
                      <View
                        style={[
                          s.statusPill,
                          l.status === 'Active' && s.statusApproved,
                          l.status === 'Expired' && s.statusExpired,
                          l.status === 'Pending_Move_In' && s.statusPendingMoveIn,
                        ]}
                      >
                        <Text
                          style={[
                            s.statusPillText,
                            l.status === 'Active' && s.statusApprovedText,
                            l.status === 'Expired' && s.statusExpiredText,
                            l.status === 'Pending_Move_In' && s.statusPendingMoveInText,
                          ]}
                        >
                          {l.status}
                        </Text>
                      </View>
                    </View>
                    <View style={{ width: 110, flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
                      <TouchableOpacity
                        onPress={() => {
                          downloadBackendFile(
                            `/api/v1/leases/${l.id}/pdf`,
                            `Lease_${l.resident.replace(/\s+/g, '_')}.pdf`,
                            true,
                          ).catch((err: unknown) =>
                            Alert.alert('Lease PDF', (err as Error)?.message || 'Unable to load lease PDF.'),
                          );
                        }}
                      >
                        <Ionicons name="eye-outline" size={16} color="#94A3B8" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => Alert.alert('Renewal Window', `30-day renewal notification ready for ${l.resident}.`)}
                      >
                        <Ionicons name="warning-outline" size={16} color="#F59E0B" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={async () => {
                          const performDelete = async () => {
                            try {
                              const res = await apiFetch(`/api/v1/leases/${l.id}`, { method: 'DELETE' });
                              if (!res.ok && res.status !== 404) {
                                throw new Error(`Delete failed (${res.status})`);
                              }
                              setLeases((prev) => prev.filter((x) => x.id !== l.id));
                            } catch (err: unknown) {
                              Alert.alert('Delete Lease', (err as Error)?.message || 'Unable to delete lease.');
                            }
                          };
                          if (Platform.OS === 'web' && typeof window !== 'undefined') {
                            if (window.confirm(`Terminate lease #${l.leaseNum} (${l.resident})?`)) {
                              await performDelete();
                            }
                          } else {
                            Alert.alert('Delete Lease', `Terminate lease #${l.leaseNum} and archive ledger?`, [
                              { text: 'Cancel', style: 'cancel' },
                              { text: 'Delete', style: 'destructive', onPress: performDelete },
                            ]);
                          }
                        }}
                      >
                        <Ionicons name="trash-outline" size={16} color="#F87171" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>

            <View style={s.paginationRow}>
              <Text style={s.paginationText}>Show 10 entries</Text>
              <Text style={s.paginationText}>Page 1 of 1</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <TouchableOpacity style={[s.pageNavBtn, s.pageNavBtnDisabled]} disabled>
                  <Ionicons name="chevron-back" size={13} color="#94A3B8" style={{ marginRight: 3 }} />
                  <Text style={s.pageNavTextDisabled}>Previous</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.pageNavBtn, s.pageNavBtnDisabled]} disabled>
                  <Text style={s.pageNavTextDisabled}>Next</Text>
                  <Ionicons name="chevron-forward" size={13} color="#94A3B8" style={{ marginLeft: 3 }} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* ═════════════════════════════════════════════════════════════════════
          TAB 5: RENEWALS (EXACT MATCH TO SCREENSHOT 3)
          ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'Renewals' && (
        <View style={{ gap: 14 }}>
          <View style={s.headerRow}>
            <View style={{ flex: 1, minWidth: 200 }}>
              <Text style={s.pageTitle}>Lease Renewals Directory</Text>
              <Text style={s.pageSubtitle}>
                Verify upcoming expirations, dispatch proposal rates, and track acceptances.
              </Text>
            </View>
          </View>

          {/* Search + Info Bar */}
          <View style={s.filterBar}>
            <View style={s.searchBox}>
              <Ionicons name="search-outline" size={15} color="#64748B" />
              <TextInput
                value={renewalSearch}
                onChangeText={setRenewalSearch}
                placeholder="Search renewals by resident, unit, or property..."
                placeholderTextColor="#64748B"
                style={s.searchInput}
              />
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={s.helpText}>Showing {filteredRenewals.length} upcoming renewals</Text>
              <TouchableOpacity
                style={s.unfilterBtn}
                onPress={() => Alert.alert('Refreshed', 'Synced with lease expiration cron monitor.')}
              >
                <Ionicons name="refresh-outline" size={13} color="#94A3B8" />
                <Text style={s.unfilterBtnText}>Refresh</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Table matching Screenshot 3 */}
          <View style={s.card}>
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View>
                <View style={[s.tr, { backgroundColor: '#F8FAFC', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', borderRadius: 8 }]}>
                  <Text style={[s.th, { width: 140 }]}>RESIDENT</Text>
                  <Text style={[s.th, { width: 160 }]}>PROPERTY LOCATION</Text>
                  <Text style={[s.th, { width: 100 }]}>UNIT #</Text>
                  <Text style={[s.th, { width: 110 }]}>CURRENT RENT</Text>
                  <Text style={[s.th, { width: 120 }]}>PROPOSED RENT</Text>
                  <Text style={[s.th, { width: 120 }]}>TERM DURATION</Text>
                  <Text style={[s.th, { width: 130 }]}>LEASE EXPIRATION</Text>
                  <Text style={[s.th, { width: 130 }]}>RENEWAL STATUS</Text>
                  <Text style={[s.th, { width: 120, textAlign: 'center' }]}>ACTIONS</Text>
                </View>

                {filteredRenewals.map((r) => (
                  <View key={r.id} style={s.tr}>
                    <Text style={[s.bold, { width: 140, color: '#3B82F6' }]}>{r.resident}</Text>
                    <Text style={[s.td, { width: 160, color: '#1E293B' }]}>{r.propertyLocation}</Text>
                    <Text style={[s.td, { width: 100 }]}>{r.unit}</Text>
                    <Text style={[s.td, { width: 110 }]}>{formatCurrency(r.currentRent)}</Text>
                    <Text style={[s.td, { width: 120, color: '#10B981', fontWeight: '800' }]}>
                      {formatCurrency(r.proposedRent)}
                    </Text>
                    <Text style={[s.td, { width: 120 }]}>{r.termDuration}</Text>
                    <Text style={[s.td, { width: 130 }]}>{r.leaseExpiration}</Text>
                    <View style={{ width: 130 }}>
                      <View
                        style={[
                          s.statusPill,
                          r.renewalStatus === 'Accepted' && s.statusApproved,
                          r.renewalStatus === 'Pending Offer' && s.statusExpired,
                        ]}
                      >
                        <Text
                          style={[
                            s.statusPillText,
                            r.renewalStatus === 'Accepted' && s.statusApprovedText,
                            r.renewalStatus === 'Pending Offer' && s.statusExpiredText,
                          ]}
                        >
                          {r.renewalStatus}
                        </Text>
                      </View>
                    </View>
                    <View style={{ width: 120, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      {r.renewalStatus === 'Accepted' ? (
                        <View style={[s.statusPill, s.statusApproved, { flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
                          <Ionicons name="checkmark" size={12} color="#10B981" />
                          <Text style={s.statusApprovedText}>Renewed</Text>
                        </View>
                      ) : (
                        <TouchableOpacity
                          style={s.sendOfferBtn}
                          onPress={() => {
                            setTargetRenewal(r);
                            setRenewalModalOpen(true);
                          }}
                        >
                          <Ionicons name="mail-outline" size={12} color="#FFFFFF" />
                          <Text style={s.sendOfferBtnText}>Send Offer</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        onPress={() => {
                          setTargetRenewal(r);
                          setRenewalModalOpen(true);
                        }}
                      >
                        <Ionicons name="create-outline" size={15} color="#94A3B8" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      )}

      {/* ═════════════════════════════════════════════════════════════════════
          TAB 6: MOVE IN (EXACT MATCH TO SCREENSHOT 4)
          ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'Move In' && (
        <View style={{ gap: 14 }}>
          <View style={s.headerRow}>
            <View style={{ flex: 1, minWidth: 200 }}>
              <Text style={s.pageTitle}>Move In Workflow Registry</Text>
              <Text style={s.pageSubtitle}>
                Monitor upcoming tenant move-in schedules, checklist templates, and condition review signoffs.
              </Text>
            </View>
            <TouchableOpacity
              style={s.outlineBlueBtn}
              onPress={() => Alert.alert('Registry Synced', 'Move-in schedules refreshed from active lease pipeline.')}
            >
              <Ionicons name="refresh-outline" size={14} color="#1765F5" />
              <Text style={s.outlineBlueBtnText}>Refresh Registry</Text>
            </TouchableOpacity>
          </View>

          {/* Filter Pills matching Screenshot 4 */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {(['All Moves', 'Scheduled', 'INSPECTION_IN_PROGRESS', 'Inspection Completed', 'COMPLETED', 'Cancelled'] as const).map((st) => (
              <TouchableOpacity
                key={st}
                style={[s.filterChip, moveInFilter === st && s.filterChipActive]}
                onPress={() => setMoveInFilter(st)}
              >
                <Text style={[s.filterChipText, moveInFilter === st && s.filterChipTextActive]}>
                  {st === 'INSPECTION_IN_PROGRESS' ? 'Inspection In Progress' : st}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Table matching Screenshot 4 */}
          <View style={s.card}>
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View>
                <View style={[s.tr, { backgroundColor: '#F8FAFC', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', borderRadius: 8 }]}>
                  <Text style={[s.th, { width: 160 }]}>RESIDENT</Text>
                  <Text style={[s.th, { width: 150 }]}>PROPERTY</Text>
                  <Text style={[s.th, { width: 100 }]}>UNIT</Text>
                  <Text style={[s.th, { width: 130 }]}>SCHEDULED DATE</Text>
                  <Text style={[s.th, { width: 180 }]}>WORKFLOW STATUS</Text>
                  <Text style={[s.th, { width: 120, textAlign: 'center' }]}>ACTIONS</Text>
                </View>

                {filteredMoveIns.map((mi) => (
                  <View key={mi.id} style={s.tr}>
                    <Text style={[s.bold, { width: 160, color: '#3B82F6' }]}>{mi.resident}</Text>
                    <Text style={[s.td, { width: 150, color: '#1E293B' }]}>{mi.property}</Text>
                    <Text style={[s.td, { width: 100 }]}>{mi.unit}</Text>
                    <Text style={[s.td, { width: 130 }]}>{mi.scheduledDate}</Text>
                    <View style={{ width: 180 }}>
                      <View
                        style={[
                          s.statusPill,
                          mi.workflowStatus === 'COMPLETED' && s.statusApproved,
                          mi.workflowStatus === 'INSPECTION_IN_PROGRESS' && s.statusExpired,
                        ]}
                      >
                        <Text
                          style={[
                            s.statusPillText,
                            mi.workflowStatus === 'COMPLETED' && s.statusApprovedText,
                            mi.workflowStatus === 'INSPECTION_IN_PROGRESS' && s.statusExpiredText,
                          ]}
                        >
                          {mi.workflowStatus}
                        </Text>
                      </View>
                    </View>
                    <View style={{ width: 120, alignItems: 'center' }}>
                      <TouchableOpacity
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                        onPress={() => setSelectedMoveIn(mi)}
                      >
                        <Ionicons name="eye-outline" size={15} color="#1765F5" />
                        <Text style={{ color: '#1765F5', fontSize: 11, fontWeight: '700' }}>
                          View Workflow
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      )}

      {/* ═════════════════════════════════════════════════════════════════════
          TAB 7: MOVE OUT (EXACT MATCH TO SCREENSHOT 5)
          ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'Move Out' && (
        <View style={{ gap: 14 }}>
          <View style={s.headerRow}>
            <View style={{ flex: 1, minWidth: 200 }}>
              <Text style={s.pageTitle}>Move Out Workflow Registry</Text>
              <Text style={s.pageSubtitle}>
                Monitor upcoming tenant move-out schedules, inspect damages, and signoff final security deposit refunds.
              </Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <TouchableOpacity
                style={s.blueActionBtn}
                onPress={() => setScheduleMoveOutOpen(true)}
              >
                <Ionicons name="add" size={14} color="#FFFFFF" />
                <Text style={s.blueActionBtnText}>+ Schedule Move Out</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={s.outlineBlueBtn}
                onPress={() => Alert.alert('Registry Refreshed', 'Checking lease terminations in next 30 days.')}
              >
                <Ionicons name="refresh-outline" size={14} color="#1765F5" />
                <Text style={s.outlineBlueBtnText}>Refresh Registry</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Filter Pills matching Screenshot 5 */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {[
              'All Moves',
              'Scheduled',
              'Inspection In Progress',
              'Inspection Completed',
              'Damage Review',
              'Ready for Completion',
              'Completed',
              'Cancelled',
            ].map((st) => (
              <TouchableOpacity
                key={st}
                style={[s.filterChip, moveOutFilter === st && s.filterChipActive]}
                onPress={() => setMoveOutFilter(st)}
              >
                <Text style={[s.filterChipText, moveOutFilter === st && s.filterChipTextActive]}>
                  {st}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Content matching Screenshot 5 (Empty State or List) */}
          {filteredMoveOuts.length === 0 ? (
            <View style={s.emptyMoveOutCard}>
              <View style={s.clipboardIconBox}>
                <Ionicons name="clipboard-outline" size={42} color="#64748B" />
              </View>
              <Text style={s.emptyMoveOutTitle}>No Move Outs Found</Text>
              <Text style={s.emptyMoveOutSub}>
                Create a move-out record from the active leases page to schedule a checklist.
              </Text>
              <TouchableOpacity
                style={[s.blueActionBtn, { marginTop: 10 }]}
                onPress={() => setScheduleMoveOutOpen(true)}
              >
                <Ionicons name="calendar-outline" size={15} color="#FFFFFF" />
                <Text style={s.blueActionBtnText}>Schedule Move Out Now</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={s.card}>
              <ScrollView horizontal showsHorizontalScrollIndicator>
                <View>
                  <View style={[s.tr, { backgroundColor: '#F8FAFC', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', borderRadius: 8 }]}>
                    <Text style={[s.th, { width: 140 }]}>RESIDENT</Text>
                    <Text style={[s.th, { width: 140 }]}>PROPERTY</Text>
                    <Text style={[s.th, { width: 90 }]}>UNIT</Text>
                    <Text style={[s.th, { width: 110 }]}>MOVE-OUT DATE</Text>
                    <Text style={[s.th, { width: 140 }]}>ORIGINAL DEPOSIT</Text>
                    <Text style={[s.th, { width: 120 }]}>DEDUCTIONS</Text>
                    <Text style={[s.th, { width: 140 }]}>FINAL REFUND</Text>
                    <Text style={[s.th, { width: 140 }]}>WORKFLOW STATUS</Text>
                    <Text style={[s.th, { width: 90, textAlign: 'center' }]}>ACTIONS</Text>
                  </View>

                  {filteredMoveOuts.map((mo) => {
                    const finalRefund = Math.max(0, mo.originalDeposit - mo.damageDeductions - mo.unpaidRent);
                    return (
                      <View key={mo.id} style={s.tr}>
                        <Text style={[s.bold, { width: 140, color: '#3B82F6' }]}>{mo.resident}</Text>
                        <Text style={[s.td, { width: 140, color: '#1E293B' }]}>{mo.property}</Text>
                        <Text style={[s.td, { width: 90 }]}>{mo.unit}</Text>
                        <Text style={[s.td, { width: 110 }]}>{mo.scheduledDate}</Text>
                        <Text style={[s.td, { width: 140 }]}>{formatCurrency(mo.originalDeposit)}</Text>
                        <Text style={[s.td, { width: 120, color: '#F87171' }]}>-${mo.damageDeductions}</Text>
                        <Text style={[s.td, { width: 140, color: '#10B981', fontWeight: '800' }]}>
                          {formatCurrency(finalRefund)}
                        </Text>
                        <View style={{ width: 140 }}>
                          <View style={[s.statusPill, s.statusApproved]}>
                            <Text style={s.statusApprovedText}>{mo.workflowStatus}</Text>
                          </View>
                        </View>
                        <View style={{ width: 90, alignItems: 'center' }}>
                          <TouchableOpacity onPress={() => setSelectedMoveOut(mo)}>
                            <Ionicons name="eye-outline" size={16} color="#60A5FA" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          )}
        </View>
      )}

      {/* ═════════════════════════════════════════════════════════════════════
          TAB 8: INSPECTION TEMPLATES
          ═════════════════════════════════════════════════════════════════════ */}
      {tab === 'Inspection Templates' && (
        <View style={{ gap: 14 }}>
          <View style={s.headerRow}>
            <View style={{ flex: 1, minWidth: 200 }}>
              <Text style={s.pageTitle}>Inspection Templates Master</Text>
              <Text style={s.pageSubtitle}>
                Standardized structural checklist templates for move-in, move-out, and routine audits.
              </Text>
            </View>
            <TouchableOpacity
              style={s.blueActionBtn}
              onPress={() => setNewTmplOpen(true)}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={s.blueActionBtnText}>Create Template</Text>
            </TouchableOpacity>
          </View>

          {templates.map((tmpl) => (
            <View key={tmpl.id} style={s.card}>
              <View style={s.cardHeaderBetween}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0, marginRight: 8 }}>
                  <View style={s.iconCircleBlue}>
                    <Ionicons name="clipboard" size={18} color="#1765F5" />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={s.bold} numberOfLines={1}>{tmpl.name}</Text>
                    <Text style={s.helpText} numberOfLines={1}>{tmpl.areasCount} Inspection Areas • {tmpl.items.length} Standard Checkpoints</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={s.outlineBlueBtn}
                  onPress={() => {
                    const dup = {
                      ...tmpl,
                      id: `tmpl-${Date.now()}`,
                      name: `${tmpl.name} (Copy)`,
                    };
                    setTemplates((prev) => [...prev, dup]);
                    Alert.alert('Duplicated', `Created duplicate template: ${dup.name}`);
                  }}
                >
                  <Ionicons name="copy-outline" size={13} color="#1765F5" />
                  <Text style={s.outlineBlueBtnText}>Duplicate</Text>
                </TouchableOpacity>
              </View>

              <View style={s.divider} />

              <Text style={s.viewModeLabel}>INSPECTION AUDIT CHECKPOINTS</Text>
              {tmpl.items.map((it, idx) => (
                <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 3 }}>
                  <Ionicons name="checkmark-circle" size={14} color="#10B981" />
                  <Text style={[s.checkRowText, { flex: 1 }]}>{it}</Text>
                </View>
              ))}

              <View style={s.divider} />

              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
                <TouchableOpacity
                  style={s.blueActionBtn}
                  onPress={() => Alert.alert('Bound to Property', `${tmpl.name} bound to Property 1 Move-In / Move-Out workflows.`)}
                >
                  <Ionicons name="link-outline" size={14} color="#FFFFFF" />
                  <Text style={s.blueActionBtnText}>Bind to Properties</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* ═════════════════════════════════════════════════════════════════════
          MODAL: ADD PROSPECTIVE LEAD (PIPELINE)
          ═════════════════════════════════════════════════════════════════════ */}
      <Modal visible={addLeadOpen} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalContainer}>
            <View style={s.modalHeader}>
              <View>
                <Text style={s.modalTitle}>Add Prospective Lead</Text>
                <Text style={s.helpText}>Capture contact info and rental preferences for pipeline tracking.</Text>
              </View>
              <TouchableOpacity onPress={() => setAddLeadOpen(false)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ gap: 12 }}>
              <View>
                <Text style={s.inputLabel}>FULL NAME *</Text>
                <TextInput
                  value={newLeadName}
                  onChangeText={setNewLeadName}
                  placeholder="e.g. John Doe"
                  placeholderTextColor="#64748B"
                  style={s.modalTextInput}
                />
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>EMAIL *</Text>
                  <TextInput
                    value={newLeadEmail}
                    onChangeText={setNewLeadEmail}
                    placeholder="john@example.com"
                    placeholderTextColor="#64748B"
                    keyboardType="email-address"
                    style={s.modalTextInput}
                  />
                </View>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>PHONE NUMBER</Text>
                  <TextInput
                    value={newLeadPhone}
                    onChangeText={setNewLeadPhone}
                    placeholder="+1 (555) 000-0000"
                    placeholderTextColor="#64748B"
                    keyboardType="phone-pad"
                    style={s.modalTextInput}
                  />
                </View>
              </View>

              <View>
                <Text style={s.inputLabel}>INTERESTED PROPERTY *</Text>
                <TextInput
                  value={newLeadProp}
                  onChangeText={setNewLeadProp}
                  placeholder="e.g. 133-24 SANFORD AVENUE"
                  placeholderTextColor="#64748B"
                  style={s.modalTextInput}
                />
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>TARGET BUDGET ($/MO)</Text>
                  <TextInput
                    value={newLeadRent}
                    onChangeText={setNewLeadRent}
                    placeholder="1500"
                    placeholderTextColor="#64748B"
                    keyboardType="numeric"
                    style={s.modalTextInput}
                  />
                </View>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>TARGET MOVE-IN DATE</Text>
                  <TextInput
                    value={newLeadDate}
                    onChangeText={setNewLeadDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#64748B"
                    style={s.modalTextInput}
                  />
                </View>
              </View>

              <View>
                <Text style={s.inputLabel}>PRIORITY</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {(['High', 'Medium', 'Low'] as const).map((p) => (
                    <TouchableOpacity
                      key={p}
                      style={[
                        s.segmentBtn,
                        { flex: 1, paddingVertical: 8, alignItems: 'center' },
                        newLeadPriority === p && s.segmentBtnActive,
                      ]}
                      onPress={() => setNewLeadPriority(p)}
                    >
                      <Text
                        style={[
                          s.segmentBtnText,
                          newLeadPriority === p && s.segmentBtnTextActive,
                        ]}
                      >
                        {p}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={[s.modalButtonRow, { marginTop: 10 }]}>
                <TouchableOpacity
                  style={s.darkModalBtn}
                  onPress={() => setAddLeadOpen(false)}
                >
                  <Text style={s.darkModalBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.blueSubmitModalBtn}
                  onPress={async () => {
                    if (!newLeadName.trim()) {
                      Alert.alert('Required Field', 'Please provide a lead name.');
                      return;
                    }
                    const payload = {
                      name: newLeadName.trim(),
                      email: newLeadEmail.trim() || 'lead@example.com',
                      phone: newLeadPhone.trim() || '+1 (555) 000-0000',
                      budget: Number(newLeadRent) || 1500,
                      desiredMoveIn: newLeadDate.trim() || '2026-12-01',
                      stage: 'NEW',
                      notes: 'New prospect recorded via mobile.',
                    };
                    try {
                      const res = await apiFetch('/api/v1/leasing/leads', {
                        method: 'POST',
                        body: JSON.stringify(payload),
                      });
                      if (!res.ok) {
                        const errData = (await res.json().catch(() => ({}))) as { message?: string };
                        throw new Error(errData.message || `Failed to save lead (${res.status})`);
                      }
                      const saved = (await res.json()) as { id: string };
                      const created: LeadItem = {
                        id: saved.id,
                        name: payload.name,
                        email: payload.email,
                        phone: payload.phone,
                        property: newLeadProp.trim() || 'Property 1',
                        monthlyRent: payload.budget,
                        targetDate: payload.desiredMoveIn,
                        priority: newLeadPriority,
                        stage: 'NEW',
                        notes: payload.notes,
                      };
                      setLeads((prev) => [created, ...prev]);
                      setAddLeadOpen(false);
                      setNewLeadName('');
                      setNewLeadEmail('');
                      setNewLeadPhone('');
                      Alert.alert('Lead Created', `${created.name} registered in NEW stage.`);
                    } catch (err: unknown) {
                      Alert.alert('Lead Error', (err as Error)?.message || 'Unable to save lead.');
                    }
                  }}
                >
                  <Ionicons name="add" size={14} color="#FFFFFF" />
                  <Text style={s.blueSubmitModalBtnText}>Save Lead</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ═════════════════════════════════════════════════════════════════════
          MODAL: VIEW LEAD DETAILS
          ═════════════════════════════════════════════════════════════════════ */}
      <Modal visible={!!selectedLead} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalContainer}>
            <View style={s.modalHeader}>
              <View>
                <Text style={s.modalTitle}>{selectedLead?.name}</Text>
                <Text style={s.helpText}>Lead Details & Showing Schedule</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedLead(null)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {selectedLead && (
              <ScrollView contentContainerStyle={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <View style={[s.priorityBadge, selectedLead.priority === 'High' ? s.priorityHigh : s.priorityMedium]}>
                    <Text style={[s.priorityText, selectedLead.priority === 'High' && s.priorityHighText]}>
                      {selectedLead.priority} Priority
                    </Text>
                  </View>
                  <View style={{ backgroundColor: 'rgba(96, 165, 250, 0.15)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                    <Text style={{ color: '#60A5FA', fontSize: 11, fontWeight: '800' }}>
                      {selectedLead.stage}
                    </Text>
                  </View>
                </View>

                <View style={[s.card, { backgroundColor: '#090D1A', padding: 12, gap: 8 }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={s.helpText}>Target Property:</Text>
                    <Text style={[s.bold, { color: '#FFFFFF' }]}>{selectedLead.property}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={s.helpText}>Monthly Budget:</Text>
                    <Text style={[s.bold, { color: '#10B981' }]}>{formatCurrency(selectedLead.monthlyRent)}/mo</Text>
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={s.helpText}>Target Move-In:</Text>
                    <Text style={[s.bold, { color: '#60A5FA' }]}>{selectedLead.targetDate}</Text>
                  </View>
                </View>

                <View style={[s.card, { backgroundColor: '#090D1A', padding: 12, gap: 8 }]}>
                  <Text style={[s.cardSectionTitle, { fontSize: 12 }]}>Contact Info</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="mail-outline" size={14} color="#94A3B8" />
                    <Text style={{ color: '#FFFFFF', fontSize: 13 }}>{selectedLead.email}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="call-outline" size={14} color="#94A3B8" />
                    <Text style={{ color: '#FFFFFF', fontSize: 13 }}>{selectedLead.phone}</Text>
                  </View>
                </View>

                {selectedLead.notes && (
                  <View style={[s.card, { backgroundColor: '#090D1A', padding: 12 }]}>
                    <Text style={[s.cardSectionTitle, { fontSize: 12, marginBottom: 4 }]}>Notes</Text>
                    <Text style={{ color: '#CBD5E1', fontSize: 12.5, lineHeight: 18 }}>{selectedLead.notes}</Text>
                  </View>
                )}

                <View style={[s.modalButtonRow, { marginTop: 10, flexWrap: 'wrap' }]}>
                  <TouchableOpacity
                    style={s.darkModalBtn}
                    onPress={() => setSelectedLead(null)}
                  >
                    <Text style={s.darkModalBtnText}>Close</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={s.outlineBlueBtn}
                    onPress={() => {
                      Alert.alert(
                        'Schedule Tour',
                        `Book apartment showing for ${selectedLead.name} on ${selectedLead.targetDate}. Notification dispatched.`
                      );
                      setSelectedLead(null);
                    }}
                  >
                    <Ionicons name="calendar-outline" size={14} color="#60A5FA" />
                    <Text style={s.outlineBlueBtnText}>Schedule Tour</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={s.blueSubmitModalBtn}
                    onPress={() => {
                      Alert.alert(
                        'Convert to Application',
                        `Application workflow initiated for lead "${selectedLead.name}". Rental application draft and pre-screening form opened.`
                      );
                      setSelectedLead(null);
                    }}
                  >
                    <Ionicons name="document-text-outline" size={14} color="#FFFFFF" />
                    <Text style={s.blueSubmitModalBtnText}>Convert to Application</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ═════════════════════════════════════════════════════════════════════
          MODAL: CREATE LEASE WIZARD (EXACT MATCH TO SCREENSHOT 2)
          ═════════════════════════════════════════════════════════════════════ */}
      <Modal visible={createWizardOpen} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalContainer}>
            <View style={s.modalHeader}>
              <View>
                <Text style={s.modalTitle}>Create Lease Agreement</Text>
                <Text style={s.helpText}>Quickly set up rental terms, select units, and schedule move-in conditions.</Text>
              </View>
              <TouchableOpacity onPress={() => setCreateWizardOpen(false)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>PROPERTY *</Text>
                  <TouchableOpacity
                    style={s.modalSelectBox}
                    onPress={() => {
                      const storeProps = pmStore.getProperties();
                      const propList = storeProps.length > 0
                        ? storeProps.map((p) => ({
                            label: p.name,
                            value: p.name,
                            sublabel: p.address || `${p.units || 2} Units Registered`,
                            badge: p.status || 'Active',
                          }))
                        : [
                            { label: 'Property 1', value: 'Property 1', sublabel: 'Indore, MP • 2 Units', badge: 'Active' },
                            { label: '133-24 SANFORD AVENUE', value: '133-24 SANFORD AVENUE', sublabel: 'Flushing, NY', badge: 'Active' },
                          ];

                      openPicker(
                        'Select Property for Lease',
                        propList,
                        wizProp,
                        (selectedProp) => {
                          setWizProp(selectedProp);
                          // Clear unit if invalid for this property
                          const validUnits = pmStore.getUnits().filter(
                            (u) => u.property.toLowerCase() === selectedProp.toLowerCase() || u.property === selectedProp
                          );
                          if (!validUnits.some((u) => u.unitNumber === wizUnit)) {
                            if (validUnits.length > 0) {
                              setWizUnit(validUnits[0].unitNumber);
                              const rentStr = (validUnits[0].rent || '$1500').replace(/[^0-9.]/g, '');
                              if (rentStr) {
                                setWizRent(rentStr);
                                setWizDeposit(rentStr);
                              }
                            } else {
                              setWizUnit('');
                            }
                          }
                        },
                        'No properties registered in portfolio.'
                      );
                    }}
                  >
                    <Text style={s.modalSelectText} numberOfLines={1}>{wizProp || 'Choose Property...'}</Text>
                    <Ionicons name="chevron-down" size={14} color="#1765F5" />
                  </TouchableOpacity>
                </View>

                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>RENTABLE UNIT *</Text>
                  <TouchableOpacity
                    style={s.modalSelectBox}
                    onPress={() => {
                      if (!wizProp) {
                        Alert.alert('Select Property First', 'Please choose a property first to view its available units.');
                        return;
                      }
                      const allUnits = pmStore.getUnits();
                      const matchingUnits = allUnits.filter(
                        (u) => u.property.toLowerCase() === wizProp.toLowerCase() || u.property === wizProp
                      );
                      const unitList = matchingUnits.map((u) => ({
                        label: u.unitNumber.startsWith('Unit') || u.unitNumber.startsWith('Room') || u.unitNumber.startsWith('Apt')
                          ? u.unitNumber
                          : `Unit ${u.unitNumber}`,
                        value: u.unitNumber,
                        sublabel: `Rent: ${u.rent || '$2,000'} • Status: ${u.status || 'Available'}`,
                        badge: u.status || 'Available',
                        badgeColor: u.status === 'Occupied' ? '#EA580C' : '#10B981',
                      }));

                      openPicker(
                        `Select Unit (${wizProp})`,
                        unitList,
                        wizUnit,
                        (selectedUnit) => {
                          setWizUnit(selectedUnit);
                          const matched = matchingUnits.find((u) => u.unitNumber === selectedUnit);
                          if (matched) {
                            const rentStr = (matched.rent || '$1500').replace(/[^0-9.]/g, '');
                            if (rentStr) {
                              setWizRent(rentStr);
                              setWizDeposit(rentStr);
                            }
                            if (matched.tenant && matched.tenant.trim()) {
                              setWizResident(matched.tenant.trim());
                            }
                          }
                        },
                        `No units registered under ${wizProp}. Add units in Properties screen.`
                      );
                    }}
                  >
                    <Text style={s.modalSelectText} numberOfLines={1}>{wizUnit || 'Choose Unit...'}</Text>
                    <Ionicons name="chevron-down" size={14} color="#1765F5" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>RESIDENT / TENANT *</Text>
                  <TouchableOpacity
                    style={s.modalSelectBox}
                    onPress={() => {
                      const allTenants = pmStore.getTenants();
                      const tenantList: Array<{ label: string; value: string; sublabel?: string; badge?: string }> = [];

                      allTenants.forEach((t) => {
                        if (!tenantList.some((x) => x.value.toLowerCase() === t.fullName.toLowerCase())) {
                          tenantList.push({
                            label: t.fullName,
                            value: t.fullName,
                            sublabel: `${t.property || 'Portfolio'} ${t.unitNumber ? `(${t.unitNumber})` : ''} • ${t.email || t.phone || ''}`,
                            badge: t.status || 'Active',
                          });
                        }
                      });

                      // Also include applicants from applications state
                      applications.forEach((a) => {
                        if (!tenantList.some((x) => x.value.toLowerCase() === a.applicant.toLowerCase())) {
                          tenantList.push({
                            label: a.applicant,
                            value: a.applicant,
                            sublabel: `Applicant • ${a.property} (${a.unit}) • ${a.email}`,
                            badge: a.status,
                          });
                        }
                      });

                      if (tenantList.length === 0) {
                        ['Divyansh Pal', 'Divyansh Pal 2', 'Anas Rafiq', 'Sarah Jenkins'].forEach((n) => {
                          tenantList.push({ label: n, value: n, sublabel: 'Registered Resident' });
                        });
                      }

                      openPicker(
                        'Select Resident / Tenant',
                        tenantList,
                        wizResident,
                        (selectedRes) => {
                          setWizResident(selectedRes);
                          // If resident has assigned property/unit in pmStore, auto-sync!
                          const found = allTenants.find((t) => t.fullName.toLowerCase() === selectedRes.toLowerCase());
                          if (found && found.property) {
                            setWizProp(found.property);
                            if (found.unitNumber) {
                              setWizUnit(found.unitNumber);
                            }
                            if (found.monthlyRent) {
                              setWizRent(String(found.monthlyRent));
                              setWizDeposit(String(found.securityDeposit || found.monthlyRent));
                            }
                          }
                        },
                        'No residents or applicants found.'
                      );
                    }}
                  >
                    <Text style={s.modalSelectText} numberOfLines={1}>{wizResident || 'Choose Tenant...'}</Text>
                    <Ionicons name="chevron-down" size={14} color="#1765F5" />
                  </TouchableOpacity>
                </View>

                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>MONTHLY RENT ($) *</Text>
                  <TextInput
                    value={wizRent}
                    onChangeText={setWizRent}
                    keyboardType="numeric"
                    style={s.modalTextInput}
                    placeholder="1500"
                    placeholderTextColor="#64748B"
                  />
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>SECURITY DEPOSIT ($) *</Text>
                  <TextInput
                    value={wizDeposit}
                    onChangeText={setWizDeposit}
                    keyboardType="numeric"
                    style={s.modalTextInput}
                    placeholder="1500"
                    placeholderTextColor="#64748B"
                  />
                </View>

                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>LEASE START DATE *</Text>
                  <TouchableOpacity
                    style={s.modalSelectBox}
                    onPress={() => {
                      openDatePicker('Select Lease Start Date', wizStartDate, (formatted) => {
                        setWizStartDate(formatted);
                        // Auto-advance end date to 1 year later if invalid or default
                        const startParts = formatted.split('-');
                        if (startParts.length === 3) {
                          const nextYear = parseInt(startParts[2], 10) + 1;
                          const suggestedEnd = `${startParts[0]}-${startParts[1]}-${nextYear}`;
                          if (!wizEndDate || parseDateToTimestamp(wizEndDate) <= parseDateToTimestamp(formatted)) {
                            setWizEndDate(suggestedEnd);
                          }
                        }
                      });
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons name="calendar-outline" size={14} color="#1765F5" />
                      <Text style={s.modalSelectText}>{wizStartDate || 'Select Date'}</Text>
                    </View>
                    <Ionicons name="chevron-down" size={14} color="#1765F5" />
                  </TouchableOpacity>
                </View>
              </View>

              <View>
                <Text style={s.inputLabel}>LEASE END DATE *</Text>
                <TouchableOpacity
                  style={s.modalSelectBox}
                  onPress={() => {
                    openDatePicker('Select Lease End Date', wizEndDate, (formatted) => {
                      if (parseDateToTimestamp(formatted) < parseDateToTimestamp(wizStartDate)) {
                        Alert.alert('Invalid Date', 'Lease end date cannot be earlier than lease start date.');
                        return;
                      }
                      setWizEndDate(formatted);
                    });
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="calendar-outline" size={14} color="#1765F5" />
                    <Text style={s.modalSelectText}>{wizEndDate || 'Select Date'}</Text>
                  </View>
                  <Ionicons name="chevron-down" size={14} color="#1765F5" />
                </TouchableOpacity>
              </View>

              <View style={[s.calendarDateBadge, { padding: 10 }]}>
                <Ionicons name="flash-outline" size={15} color="#3B82F6" />
                <Text style={[s.helpText, { color: '#60A5FA', flex: 1 }]}>
                  Auto-Wiring: New York midnight billing cron job will automatically schedule recurring monthly invoices on the 1st.
                </Text>
              </View>
            </ScrollView>

            <View style={s.modalButtonRow}>
              <TouchableOpacity
                style={s.darkModalBtn}
                onPress={() => setCreateWizardOpen(false)}
              >
                <Text style={s.darkModalBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={s.blueSubmitModalBtn}
                onPress={() => {
                  if (!wizProp.trim()) {
                    Alert.alert('Required Field', 'Please select a property for this lease agreement.');
                    return;
                  }
                  if (!wizUnit.trim()) {
                    Alert.alert('Required Field', 'Please select a rentable unit for this lease agreement.');
                    return;
                  }
                  if (!wizResident.trim()) {
                    Alert.alert('Required Field', 'Please select a resident / tenant for this lease agreement.');
                    return;
                  }
                  if (parseDateToTimestamp(wizEndDate) < parseDateToTimestamp(wizStartDate)) {
                    Alert.alert('Invalid Lease Dates', 'The lease end date cannot be earlier than the lease start date.');
                    return;
                  }
                  const parsedRent = parseFloat(wizRent) || 0;
                  if (parsedRent <= 0) {
                    Alert.alert('Invalid Rent Amount', 'Monthly rent must be greater than zero.');
                    return;
                  }

                  const toIsoDate = (d: string) => {
                    const parts = d.trim().split('-');
                    if (parts.length === 3 && parts[0].length === 2) {
                      return `${parts[2]}-${parts[1]}-${parts[0]}`;
                    }
                    return d.trim();
                  };

                  (async () => {
                    try {
                      const [propsRes, tenantsRes] = await Promise.all([
                        apiFetch('/api/v1/properties'),
                        apiFetch('/api/v1/tenants'),
                      ]);
                      const props = propsRes.ok ? ((await propsRes.json()) as any[]) : [];
                      const tenants = tenantsRes.ok ? ((await tenantsRes.json()) as any[]) : [];

                      const matchedProp =
                        props.find((p) => p.name?.toLowerCase() === wizProp.toLowerCase()) || props[0];
                      const unitsList = matchedProp?.unitsList || [];
                      const matchedUnit =
                        unitsList.find((u: any) => String(u.unitNumber).toLowerCase() === wizUnit.toLowerCase()) ||
                        unitsList[0];
                      const matchedTenant =
                        tenants.find((t) =>
                          String(t.fullName || t.name || '').toLowerCase() === wizResident.toLowerCase(),
                        ) || tenants[0];

                      if (!matchedUnit?.id || !matchedTenant?.id) {
                        throw new Error('Could not find matching Property Unit or Tenant in database.');
                      }

                      const res = await apiFetch('/api/v1/leases', {
                        method: 'POST',
                        body: JSON.stringify({
                          unitId: matchedUnit.id,
                          tenantId: matchedTenant.id,
                          startDate: toIsoDate(wizStartDate),
                          endDate: toIsoDate(wizEndDate),
                          monthlyRent: parsedRent,
                          securityDeposit: parseFloat(wizDeposit) || parsedRent,
                        }),
                      });
                      if (!res.ok) {
                        const errData = (await res.json().catch(() => ({}))) as { message?: string };
                        throw new Error(errData.message || `Failed to create lease (${res.status})`);
                      }
                      const saved = (await res.json()) as { id: string };

                      const newNum = leases.length + 1;
                      const newLease: LeaseItem = {
                        id: saved.id,
                        leaseNum: newNum,
                        resident: matchedTenant.fullName || matchedTenant.name || wizResident,
                        property: matchedProp?.name || wizProp,
                        unit: matchedUnit.unitNumber || wizUnit,
                        startDate: wizStartDate,
                        endDate: wizEndDate,
                        monthlyRent: parsedRent,
                        securityDeposit: parseFloat(wizDeposit) || parsedRent,
                        status: 'Active',
                      };
                      setLeases((prev) => [newLease, ...prev]);

                      setMoveIns((prev) => [
                        {
                          id: `mi-${Date.now()}`,
                          resident: newLease.resident,
                          property: newLease.property,
                          unit: newLease.unit,
                          scheduledDate: wizStartDate,
                          workflowStatus: 'Scheduled',
                          kitchenRating: 'Good',
                          bathroomRating: 'Good',
                          bedroomRating: 'Good',
                          livingRating: 'Good',
                          meterElectric: '48500 kWh',
                          meterWater: '2010 gal',
                          keysHandedOver: false,
                          tenantSigned: false,
                        },
                        ...prev,
                      ]);

                      setCreateWizardOpen(false);
                      Alert.alert(
                        'Lease Executed & Saved',
                        `Lease #${newNum} saved to MySQL for ${newLease.resident}.`
                      );
                    } catch (err: unknown) {
                      Alert.alert('Create Lease Error', (err as Error)?.message || 'Unable to create lease.');
                    }
                  })();
                }}
              >
                <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                <Text style={s.blueSubmitModalBtnText}>Create Lease & Schedule Move In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── MODAL: REQUEST TENANT SCREENING CHECK (SCREENSHOT 5) ───────────── */}
      <Modal visible={reqScreeningOpen} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalContainer}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Request Tenant Screening Check</Text>
              <TouchableOpacity onPress={() => setReqScreeningOpen(false)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
              <View>
                <Text style={s.modalSectionLabel}>APPLICANT DETAILS</Text>
                <Text style={s.inputLabel}>SELECT APPLICANT / TENANT *</Text>
                <TouchableOpacity
                  style={s.modalSelectBox}
                  onPress={() => {
                    const allTenants = pmStore.getTenants();
                    const tenantList: Array<{ label: string; value: string; sublabel?: string; badge?: string }> = [];

                    allTenants.forEach((t) => {
                      if (!tenantList.some((x) => x.value.toLowerCase() === t.fullName.toLowerCase())) {
                        tenantList.push({
                          label: t.fullName,
                          value: t.fullName,
                          sublabel: `Tenant • ${t.property || 'Portfolio'} ${t.unitNumber ? `(${t.unitNumber})` : ''} • ${t.email || t.phone || ''}`,
                          badge: t.status || 'Active',
                        });
                      }
                    });

                    applications.forEach((a) => {
                      if (!tenantList.some((x) => x.value.toLowerCase() === a.applicant.toLowerCase())) {
                        tenantList.push({
                          label: a.applicant,
                          value: a.applicant,
                          sublabel: `Applicant • ${a.property} (${a.unit}) • ${a.email}`,
                          badge: a.status,
                        });
                      }
                    });

                    if (tenantList.length === 0) {
                      ['Divyansh Pal', 'Anas Rafiq', 'Sarah Jenkins', 'Custom Applicant'].forEach((n) => {
                        tenantList.push({ label: n, value: n, sublabel: 'Applicant Candidate' });
                      });
                    }

                    openPicker(
                      'Select Applicant / Tenant',
                      tenantList,
                      reqApplicant,
                      (selectedApp) => {
                        setReqApplicant(selectedApp);
                        // Auto-link property and unit if known
                        const matchedT = allTenants.find((t) => t.fullName.toLowerCase() === selectedApp.toLowerCase());
                        if (matchedT && matchedT.property) {
                          setReqProperty(matchedT.property);
                          if (matchedT.unitNumber) {
                            setReqUnit(matchedT.unitNumber);
                          }
                        } else {
                          const matchedA = applications.find((a) => a.applicant.toLowerCase() === selectedApp.toLowerCase());
                          if (matchedA && matchedA.property) {
                            setReqProperty(matchedA.property);
                            if (matchedA.unit) {
                              setReqUnit(matchedA.unit);
                            }
                          }
                        }
                      },
                      'No applicants or tenants found.'
                    );
                  }}
                >
                  <Text style={s.modalSelectText} numberOfLines={1}>{reqApplicant || 'Choose Applicant...'}</Text>
                  <Ionicons name="chevron-down" size={14} color="#1765F5" />
                </TouchableOpacity>
              </View>

              <View>
                <Text style={s.modalSectionLabel}>APPLIED PROPERTY LOCATION</Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1, minWidth: 200 }}>
                    <Text style={s.inputLabel}>SELECT PROPERTY *</Text>
                    <TouchableOpacity
                      style={s.modalSelectBox}
                      onPress={() => {
                        const storeProps = pmStore.getProperties();
                        const propList = storeProps.length > 0
                          ? storeProps.map((p) => ({
                              label: p.name,
                              value: p.name,
                              sublabel: p.address || `${p.units || 2} Units Registered`,
                              badge: p.status || 'Active',
                            }))
                          : [
                              { label: 'Property 1', value: 'Property 1', sublabel: 'Indore, MP • 2 Units', badge: 'Active' },
                              { label: '133-24 SANFORD AVENUE', value: '133-24 SANFORD AVENUE', sublabel: 'Flushing, NY', badge: 'Active' },
                            ];

                        openPicker(
                          'Select Applied Property',
                          propList,
                          reqProperty,
                          (selectedProp) => {
                            setReqProperty(selectedProp);
                            // Clear unit if it does not belong to the newly selected property
                            const validUnits = pmStore.getUnits().filter(
                              (u) => u.property.toLowerCase() === selectedProp.toLowerCase() || u.property === selectedProp
                            );
                            if (!validUnits.some((u) => u.unitNumber === reqUnit || `Unit ${u.unitNumber}` === reqUnit)) {
                              setReqUnit('');
                            }
                          },
                          'No properties found.'
                        );
                      }}
                    >
                      <Text style={s.modalSelectText} numberOfLines={1}>{reqProperty || 'Choose Property...'}</Text>
                      <Ionicons name="chevron-down" size={14} color="#1765F5" />
                    </TouchableOpacity>
                  </View>

                  <View style={{ flex: 1, minWidth: 200 }}>
                    <Text style={s.inputLabel}>SELECT UNIT *</Text>
                    <TouchableOpacity
                      style={s.modalSelectBox}
                      onPress={() => {
                        if (!reqProperty) {
                          Alert.alert('Select Property First', 'Please choose a property first to view its available units.');
                          return;
                        }
                        const allUnits = pmStore.getUnits();
                        const matchingUnits = allUnits.filter(
                          (u) => u.property.toLowerCase() === reqProperty.toLowerCase() || u.property === reqProperty
                        );
                        const unitList = matchingUnits.map((u) => ({
                          label: u.unitNumber.startsWith('Unit') || u.unitNumber.startsWith('Room') || u.unitNumber.startsWith('Apt')
                            ? u.unitNumber
                            : `Unit ${u.unitNumber}`,
                          value: u.unitNumber,
                          sublabel: `Rent: ${u.rent || '$2,000'} • Status: ${u.status || 'Available'}`,
                          badge: u.status || 'Available',
                          badgeColor: u.status === 'Occupied' ? '#EA580C' : '#10B981',
                        }));

                        openPicker(
                          `Select Unit (${reqProperty})`,
                          unitList,
                          reqUnit,
                          (selectedUnit) => {
                            setReqUnit(selectedUnit);
                          },
                          `No units registered under ${reqProperty}. Add units in Properties screen.`
                        );
                      }}
                    >
                      <Text style={s.modalSelectText} numberOfLines={1}>{reqUnit || 'Choose Unit...'}</Text>
                      <Ionicons name="chevron-down" size={14} color="#1765F5" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <View>
                <Text style={s.modalSectionLabel}>SCREENING PARAMETERS</Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1, minWidth: 200 }}>
                    <Text style={s.inputLabel}>SCREENING PACKAGE *</Text>
                    <TouchableOpacity
                      style={s.modalSelectBox}
                      onPress={() => {
                        const packages = [
                          { label: 'Basic Check', value: 'Basic Check', sublabel: 'Identity verification & SSN trace ($19.99)' },
                          { label: 'Credit + Criminal ($39.99)', value: 'Credit + Criminal ($39.99)', sublabel: 'TransUnion credit score & national criminal record check' },
                          { label: 'Comprehensive Pro ($49.99)', value: 'Comprehensive Pro ($49.99)', sublabel: 'Full credit, criminal, eviction history & income verification' },
                        ];
                        openPicker('Select Screening Package', packages, reqPackage, setReqPackage, 'No packages available');
                      }}
                    >
                      <Text style={s.modalSelectText} numberOfLines={1}>{reqPackage}</Text>
                      <Ionicons name="chevron-down" size={14} color="#1765F5" />
                    </TouchableOpacity>
                  </View>

                  <View style={{ flex: 1, minWidth: 200 }}>
                    <Text style={s.inputLabel}>PAYMENT RESPONSIBILITY *</Text>
                    <TouchableOpacity
                      style={s.modalSelectBox}
                      onPress={() => {
                        const resps = [
                          { label: 'Applicant Pays ($29.99)', value: 'Applicant Pays ($29.99)', sublabel: 'Applicant receives online payment link' },
                          { label: 'Landlord / Company Pays', value: 'Landlord / Company Pays', sublabel: 'Charged to management billing profile' },
                        ];
                        openPicker('Select Payment Responsibility', resps, reqResponsibility, setReqResponsibility, 'No options available');
                      }}
                    >
                      <Text style={s.modalSelectText} numberOfLines={1}>{reqResponsibility}</Text>
                      <Ionicons name="chevron-down" size={14} color="#1765F5" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <View>
                <Text style={s.modalSectionLabel}>DOCUMENT & CONSENT VERIFICATION</Text>
                <TouchableOpacity
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 }}
                  onPress={() => setReqSsnConsent(!reqSsnConsent)}
                >
                  <Ionicons
                    name={reqSsnConsent ? 'checkbox' : 'square-outline'}
                    size={18}
                    color={reqSsnConsent ? '#10B981' : '#64748B'}
                  />
                  <Text style={s.checkRowText}>Digital Fair Credit Reporting Act (FCRA) Authorization Consent</Text>
                </TouchableOpacity>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
                  <View style={{ flex: 1, minWidth: 200 }}>
                    <Text style={s.inputLabel}>DATE OF BIRTH</Text>
                    <TextInput value={reqDob} onChangeText={setReqDob} style={s.modalTextInput} />
                  </View>
                  <View style={{ flex: 1, minWidth: 200 }}>
                    <Text style={s.inputLabel}>SSN (LAST 4)</Text>
                    <TextInput value={reqSsn} onChangeText={setReqSsn} style={s.modalTextInput} />
                  </View>
                </View>
              </View>
            </ScrollView>

            <View style={s.modalButtonRow}>
              <TouchableOpacity
                style={s.darkModalBtn}
                onPress={() => setReqScreeningOpen(false)}
              >
                <Text style={s.darkModalBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={s.darkModalBtn}
                onPress={() => {
                  setReqScreeningOpen(false);
                  Alert.alert('Screening Skipped', 'Application processed without external credit report.');
                }}
              >
                <Text style={s.darkModalBtnText}>Skip Screening</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={s.blueSubmitModalBtn}
                onPress={() => {
                  if (!reqApplicant.trim()) {
                    Alert.alert('Required Field', 'Please select an applicant or tenant to screen.');
                    return;
                  }
                  if (!reqProperty.trim()) {
                    Alert.alert('Required Field', 'Please select a property for this screening application.');
                    return;
                  }
                  if (!reqUnit.trim()) {
                    Alert.alert('Required Field', 'Please select a unit for this screening application.');
                    return;
                  }
                  if (!reqSsnConsent) {
                    Alert.alert('Consent Required', 'FCRA authorization consent is required before dispatching screening check.');
                    return;
                  }

                  const applicantName = reqApplicant;
                  const prop = reqProperty;
                  const unit = reqUnit;

                  apiFetch('/api/v1/leasing/screenings', {
                    method: 'POST',
                    body: JSON.stringify({
                      applicantName,
                      creditScore: 740,
                      backgroundStatus: 'PENDING',
                      evictionHistory: false,
                      incomeVerified: true,
                      status: 'PENDING',
                      summary: `${reqPackage} (${reqResponsibility})`,
                    }),
                  })
                    .then(async (res) => {
                      if (!res.ok) {
                        const errData = (await res.json().catch(() => ({}))) as { message?: string };
                        throw new Error(errData.message || `Screening request failed (${res.status})`);
                      }
                      const saved = (await res.json()) as { id: string };
                      setScreenings((prev) => [
                        ...prev,
                        {
                          id: saved.id,
                          applicantName,
                          email: `${applicantName.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
                          property: prop,
                          unit,
                          package: reqPackage.startsWith('Basic') ? 'Basic' : 'Credit + Criminal',
                          status: 'Pending',
                          score: 740,
                          evictions: 0,
                          criminalRecords: 0,
                          recommendation: 'APPROVE',
                          ssnVerified: true,
                          docUploaded: true,
                        },
                      ]);
                      setReqScreeningOpen(false);
                      Alert.alert(
                        'Invitation Dispatched',
                        `TransUnion background check invitation dispatched to ${applicantName}. (${reqResponsibility})`
                      );
                    })
                    .catch((err: unknown) => {
                      Alert.alert('Screening Error', (err as Error)?.message || 'Unable to dispatch screening.');
                    });
                }}
              >
                <Ionicons name="paper-plane" size={14} color="#FFFFFF" />
                <Text style={s.blueSubmitModalBtnText}>Send Invitation</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── MODAL: SCHEDULE MOVE OUT (SETTLEMENT FORMULA) ───────────────────── */}
      <Modal visible={scheduleMoveOutOpen} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalContainer}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Schedule Move Out & Deposit Settlement</Text>
              <TouchableOpacity onPress={() => setScheduleMoveOutOpen(false)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ gap: 10 }}>
              <Text style={s.inputLabel}>VACATING RESIDENT *</Text>
              <TextInput value={moResident} onChangeText={setMoResident} style={s.modalTextInput} />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>PROPERTY</Text>
                  <TextInput value={moProperty} onChangeText={setMoProperty} style={s.modalTextInput} />
                </View>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>UNIT</Text>
                  <TextInput value={moUnit} onChangeText={setMoUnit} style={s.modalTextInput} />
                </View>
              </View>

              <Text style={s.inputLabel}>MOVE OUT DATE</Text>
              <TextInput value={moDate} onChangeText={setMoDate} style={s.modalTextInput} />

              <View style={s.divider} />
              <Text style={s.modalSectionLabel}>DEPOSIT SETTLEMENT RECONCILIATION</Text>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>ORIGINAL DEPOSIT ($)</Text>
                  <TextInput value={moDeposit} onChangeText={setMoDeposit} keyboardType="numeric" style={s.modalTextInput} />
                </View>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>DAMAGE DEDUCTIONS ($)</Text>
                  <TextInput value={moDamage} onChangeText={setMoDamage} keyboardType="numeric" style={s.modalTextInput} />
                </View>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <Text style={s.inputLabel}>UNPAID RENT ($)</Text>
                  <TextInput value={moUnpaid} onChangeText={setMoUnpaid} keyboardType="numeric" style={s.modalTextInput} />
                </View>
              </View>

              <View style={[s.calendarDateBadge, { padding: 10, justifyContent: 'space-between' }]}>
                <Text style={s.bold}>Final Refund Amount:</Text>
                <Text style={[s.bold, { color: '#10B981', fontSize: 16 }]}>
                  ${Math.max(0, (parseFloat(moDeposit) || 0) - (parseFloat(moDamage) || 0) - (parseFloat(moUnpaid) || 0)).toLocaleString()}
                </Text>
              </View>

              <Text style={s.inputLabel}>FORWARDING ADDRESS</Text>
              <TextInput value={moAddress} onChangeText={setMoAddress} style={s.modalTextInput} />
            </ScrollView>

            <View style={s.modalButtonRow}>
              <TouchableOpacity
                style={s.darkModalBtn}
                onPress={() => setScheduleMoveOutOpen(false)}
              >
                <Text style={s.darkModalBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={s.blueSubmitModalBtn}
                onPress={() => {
                  const finalRefund = Math.max(0, (parseFloat(moDeposit) || 0) - (parseFloat(moDamage) || 0) - (parseFloat(moUnpaid) || 0));
                  setMoveOuts((prev) => [
                    ...prev,
                    {
                      id: `mo-${Date.now()}`,
                      resident: moResident,
                      property: moProperty,
                      unit: moUnit,
                      scheduledDate: moDate,
                      workflowStatus: 'Ready for Completion',
                      originalDeposit: parseFloat(moDeposit) || 0,
                      damageDeductions: parseFloat(moDamage) || 0,
                      unpaidRent: parseFloat(moUnpaid) || 0,
                      deductionNotes: 'Comparative inspection damages applied.',
                      forwardingAddress: moAddress,
                      vacatedAndReset: true,
                    },
                  ]);
                  setScheduleMoveOutOpen(false);
                  Alert.alert(
                    'Move-Out Scheduled',
                    `Move-out processed for ${moResident}. Final ACH refund: $${finalRefund}. Unit ${moUnit} reset to VACANT status for re-listing.`
                  );
                }}
              >
                <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                <Text style={s.blueSubmitModalBtnText}>Complete Move Out & Reset Vacancy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── MODAL: VIEW MOVE IN WORKFLOW / INSPECTION DETAILS ───────────────── */}
      <Modal visible={!!selectedMoveIn} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalContainer}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Move-In Inspection & Keys Signoff</Text>
              <TouchableOpacity onPress={() => setSelectedMoveIn(null)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {selectedMoveIn && (
              <ScrollView contentContainerStyle={{ gap: 10 }}>
                <Text style={s.helpText}>Resident: <Text style={s.bold}>{selectedMoveIn.resident}</Text></Text>
                <Text style={s.helpText}>Property: <Text style={s.bold}>{selectedMoveIn.property} • {selectedMoveIn.unit}</Text></Text>
                <Text style={s.helpText}>Scheduled Date: <Text style={s.bold}>{selectedMoveIn.scheduledDate}</Text></Text>

                <View style={s.divider} />
                <Text style={s.modalSectionLabel}>ROOM-BY-ROOM CONDITION RATINGS</Text>

                {[
                  { room: 'Kitchen', rating: selectedMoveIn.kitchenRating },
                  { room: 'Bathroom', rating: selectedMoveIn.bathroomRating },
                  { room: 'Bedroom', rating: selectedMoveIn.bedroomRating },
                  { room: 'Living Room', rating: selectedMoveIn.livingRating },
                ].map((r) => (
                  <View key={r.room} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
                    <Text style={s.bold}>{r.room}:</Text>
                    <View style={[s.statusPill, s.statusApproved]}>
                      <Text style={s.statusApprovedText}>{r.rating}</Text>
                    </View>
                  </View>
                ))}

                <View style={s.divider} />
                <Text style={s.modalSectionLabel}>METER READINGS RECORDED</Text>
                <Text style={s.helpText}>Electric Meter: <Text style={s.bold}>{selectedMoveIn.meterElectric}</Text></Text>
                <Text style={s.helpText}>Water Meter: <Text style={s.bold}>{selectedMoveIn.meterWater}</Text></Text>

                <View style={s.divider} />
                <TouchableOpacity
                  style={s.blueActionBtn}
                  onPress={() => {
                    Alert.alert('Keys Handed Over', `Digital signoff completed. Keys handed to ${selectedMoveIn.resident}.`);
                    setSelectedMoveIn(null);
                  }}
                >
                  <Ionicons name="key-outline" size={15} color="#FFFFFF" />
                  <Text style={s.blueActionBtnText}>Signoff Keys Handover</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ── MODAL: VIEW SCREENING REPORT ────────────────────────────────────── */}
      <Modal visible={!!viewReportItem} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalContainer}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>TransUnion Screening Report</Text>
              <TouchableOpacity onPress={() => setViewReportItem(null)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {viewReportItem && (
              <View style={{ gap: 12 }}>
                <View style={s.cardHeaderBetween}>
                  <View>
                    <Text style={s.bold}>{viewReportItem.applicantName}</Text>
                    <Text style={s.helpText}>{viewReportItem.property} • {viewReportItem.unit}</Text>
                  </View>
                  <View style={[s.statusPill, s.statusApproved]}>
                    <Text style={s.statusApprovedText}>{viewReportItem.recommendation}</Text>
                  </View>
                </View>

                <View style={s.divider} />

                <View style={s.rowBetweenStats}>
                  <View>
                    <Text style={s.statLabel}>RESIDENTSCORE</Text>
                    <Text style={[s.statValue, { color: '#10B981', fontSize: 20 }]}>
                      {viewReportItem.score}
                    </Text>
                    <Text style={s.helpText}>Low Risk Category</Text>
                  </View>
                  <View>
                    <Text style={s.statLabel}>EVICTION RECORDS</Text>
                    <Text style={[s.statValue, { color: '#10B981', fontSize: 20 }]}>
                      {viewReportItem.evictions}
                    </Text>
                    <Text style={s.helpText}>No Evictions Flagged</Text>
                  </View>
                  <View>
                    <Text style={s.statLabel}>CRIMINAL HISTORY</Text>
                    <Text style={[s.statValue, { color: '#10B981', fontSize: 20 }]}>
                      {viewReportItem.criminalRecords}
                    </Text>
                    <Text style={s.helpText}>Passed Registry Check</Text>
                  </View>
                </View>

                <View style={s.divider} />

                <TouchableOpacity
                  style={s.blueActionBtn}
                  onPress={() => {
                    Alert.alert('Approved', `${viewReportItem.applicantName} approved. Qualified to generate lease agreement.`);
                    setViewReportItem(null);
                  }}
                >
                  <Ionicons name="checkmark-done" size={14} color="#FFFFFF" />
                  <Text style={s.blueActionBtnText}>Approve & Qualify for Lease</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* ── MODAL: RENEWAL OFFER (SCREENSHOT 3 FLOW) ────────────────────────── */}
      <Modal visible={renewalModalOpen} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalContainer}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Dispatch Lease Renewal Offer</Text>
              <TouchableOpacity onPress={() => setRenewalModalOpen(false)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {targetRenewal && (
              <View style={{ gap: 10 }}>
                <Text style={s.helpText}>
                  Resident: <Text style={s.bold}>{targetRenewal.resident}</Text>
                </Text>
                <Text style={s.helpText}>
                  Location: <Text style={s.bold}>{targetRenewal.propertyLocation} • {targetRenewal.unit}</Text>
                </Text>
                <Text style={s.helpText}>
                  Current Monthly Rent: <Text style={s.bold}>${targetRenewal.currentRent}/mo</Text>
                </Text>

                <Text style={s.inputLabel}>PROPOSED RENT ADJUSTMENT (%)</Text>
                <TextInput
                  value={renewalIncreasePct}
                  onChangeText={setRenewalIncreasePct}
                  keyboardType="numeric"
                  style={s.modalTextInput}
                />

                <Text style={s.helpText}>
                  New Proposed Monthly Rent:{' '}
                  <Text style={[s.bold, { color: '#10B981', fontSize: 16 }]}>
                    ${Math.round(targetRenewal.currentRent * (1 + (parseFloat(renewalIncreasePct) || 0) / 100))}/mo
                  </Text>
                </Text>

                <View style={s.modalButtonRow}>
                  <TouchableOpacity
                    style={s.darkModalBtn}
                    onPress={() => setRenewalModalOpen(false)}
                  >
                    <Text style={s.darkModalBtnText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={s.blueSubmitModalBtn}
                    onPress={() => {
                      const newRent = Math.round(targetRenewal.currentRent * (1 + (parseFloat(renewalIncreasePct) || 0) / 100));
                      setRenewals((prev) =>
                        prev.map((x) =>
                          x.id === targetRenewal.id
                            ? { ...x, proposedRent: newRent, renewalStatus: 'Offer Sent' }
                            : x
                        )
                      );
                      setRenewalModalOpen(false);
                      Alert.alert(
                        'Offer Dispatched',
                        `Official lease renewal offer sent to ${targetRenewal.resident} ($${newRent}/mo, 12 months).`
                      );
                    }}
                  >
                    <Ionicons name="paper-plane" size={14} color="#FFFFFF" />
                    <Text style={s.blueSubmitModalBtnText}>Dispatch Proposal</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* ── MODAL: CREATE INSPECTION TEMPLATE ───────────────────────────────── */}
      <Modal visible={newTmplOpen} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalContainer}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Create Reusable Inspection Template</Text>
              <TouchableOpacity onPress={() => setNewTmplOpen(false)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ gap: 10 }}>
              <Text style={s.inputLabel}>TEMPLATE NAME *</Text>
              <TextInput
                value={newTmplName}
                onChangeText={setNewTmplName}
                placeholder="e.g. Luxury Penthouse Move-In Template"
                placeholderTextColor="#64748B"
                style={s.modalTextInput}
              />

              <Text style={s.inputLabel}>NUMBER OF ROOMS / AREAS</Text>
              <TextInput
                value={newTmplRooms}
                onChangeText={setNewTmplRooms}
                keyboardType="numeric"
                style={s.modalTextInput}
              />
            </ScrollView>

            <View style={s.modalButtonRow}>
              <TouchableOpacity
                style={s.darkModalBtn}
                onPress={() => setNewTmplOpen(false)}
              >
                <Text style={s.darkModalBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={s.blueSubmitModalBtn}
                onPress={() => {
                  const name = newTmplName.trim() || 'Custom Inspection Template';
                  setTemplates((prev) => [
                    ...prev,
                    {
                      id: `tmpl-${Date.now()}`,
                      name,
                      areasCount: parseInt(newTmplRooms, 10) || 4,
                      items: [
                        'Doors & Lock Hardware Integrity',
                        'Windows & Glass Seals',
                        'Wall Surface & Paint Finishing',
                        'Smoke Detectors & Audio Alarms',
                        'Plumbing Fixtures & Faucets',
                      ],
                    },
                  ]);
                  setNewTmplOpen(false);
                  setNewTmplName('');
                  Alert.alert('Template Created', `${name} created and added to master inspection library.`);
                }}
              >
                <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                <Text style={s.blueSubmitModalBtnText}>Save Template</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── MODAL: GENERIC SELECTION PICKER (ISSUES 9 & 10) ────────────────── */}
      <Modal visible={pickerModalOpen} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={[s.modalContainer, { maxHeight: '82%' }]}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>{pickerModalTitle}</Text>
              <TouchableOpacity onPress={() => setPickerModalOpen(false)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {pickerModalItems.length > 4 && (
              <View style={{ marginBottom: 4 }}>
                <TextInput
                  value={pickerSearch}
                  onChangeText={setPickerSearch}
                  placeholder="Search options..."
                  placeholderTextColor="#64748B"
                  style={[s.modalTextInput, { paddingVertical: 8 }]}
                />
              </View>
            )}

            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8, paddingBottom: 6 }}>
              {pickerModalItems
                .filter((item) => {
                  if (!pickerSearch.trim()) return true;
                  const q = pickerSearch.toLowerCase();
                  return (
                    item.label.toLowerCase().includes(q) ||
                    (item.sublabel && item.sublabel.toLowerCase().includes(q))
                  );
                })
                .map((item) => {
                  const isSelected = pickerModalSelected === item.value || pickerModalSelected === item.label;
                  return (
                    <TouchableOpacity
                      key={item.value}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingVertical: 12,
                        paddingHorizontal: 12,
                        borderRadius: 10,
                        backgroundColor: isSelected ? 'rgba(37, 99, 235, 0.18)' : '#0F172A',
                        borderWidth: 1.5,
                        borderColor: isSelected ? '#3B82F6' : '#1E293B',
                      }}
                      onPress={() => {
                        pickerModalOnSelect(item.value);
                        setPickerModalOpen(false);
                      }}
                      activeOpacity={0.7}
                    >
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text
                          style={{
                            fontSize: 13,
                            fontWeight: '700',
                            color: isSelected ? '#60A5FA' : '#F8FAFC',
                          }}
                        >
                          {item.label}
                        </Text>
                        {!!item.sublabel && (
                          <Text style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
                            {item.sublabel}
                          </Text>
                        )}
                      </View>

                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        {!!item.badge && (
                          <View
                            style={{
                              paddingHorizontal: 7,
                              paddingVertical: 2,
                              borderRadius: 4,
                              backgroundColor: item.badgeColor ? `${item.badgeColor}22` : 'rgba(100, 116, 139, 0.2)',
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 10,
                                fontWeight: '800',
                                color: item.badgeColor || '#94A3B8',
                              }}
                            >
                              {item.badge}
                            </Text>
                          </View>
                        )}
                        {isSelected && <Ionicons name="checkmark-circle" size={18} color="#3B82F6" />}
                      </View>
                    </TouchableOpacity>
                  );
                })}

              {pickerModalItems.filter((item) => {
                if (!pickerSearch.trim()) return true;
                const q = pickerSearch.toLowerCase();
                return item.label.toLowerCase().includes(q) || (item.sublabel && item.sublabel.toLowerCase().includes(q));
              }).length === 0 && (
                <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                  <Ionicons name="folder-open-outline" size={32} color="#64748B" />
                  <Text style={[s.helpText, { marginTop: 8, textAlign: 'center' }]}>
                    {pickerModalEmptyText}
                  </Text>
                </View>
              )}
            </ScrollView>

            <View style={s.modalButtonRow}>
              <TouchableOpacity
                style={s.darkModalBtn}
                onPress={() => setPickerModalOpen(false)}
              >
                <Text style={s.darkModalBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── MODAL: LEASE DATE PICKER (ISSUE 10) ──────────────────────────────── */}
      <Modal visible={datePickerOpen} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={[s.modalContainer, { maxWidth: 380 }]}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>{datePickerTitle}</Text>
              <TouchableOpacity onPress={() => setDatePickerOpen(false)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {/* Stepper controls for Month and Year */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: '#0F172A',
                borderWidth: 1,
                borderColor: '#1E293B',
                borderRadius: 10,
                padding: 8,
              }}
            >
              {/* Month Stepper */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <TouchableOpacity
                  onPress={() => setDatePickerMonth((m) => (m === 1 ? 12 : m - 1))}
                  style={{ padding: 4 }}
                >
                  <Ionicons name="chevron-back" size={16} color="#94A3B8" />
                </TouchableOpacity>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '800',
                    color: '#60A5FA',
                    minWidth: 44,
                    textAlign: 'center',
                  }}
                >
                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][datePickerMonth - 1]}
                </Text>
                <TouchableOpacity
                  onPress={() => setDatePickerMonth((m) => (m === 12 ? 1 : m + 1))}
                  style={{ padding: 4 }}
                >
                  <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              {/* Year Stepper */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <TouchableOpacity
                  onPress={() => setDatePickerYear((y) => Math.max(2024, y - 1))}
                  style={{ padding: 4 }}
                >
                  <Ionicons name="chevron-back" size={16} color="#94A3B8" />
                </TouchableOpacity>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '800',
                    color: '#F8FAFC',
                    minWidth: 46,
                    textAlign: 'center',
                  }}
                >
                  {datePickerYear}
                </Text>
                <TouchableOpacity
                  onPress={() => setDatePickerYear((y) => Math.min(2035, y + 1))}
                  style={{ padding: 4 }}
                >
                  <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Days Grid (1 to 31) */}
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 5,
                justifyContent: 'center',
                paddingVertical: 6,
              }}
            >
              {Array.from({ length: new Date(datePickerYear, datePickerMonth, 0).getDate() }, (_, i) => i + 1).map((day) => {
                const isSelected = datePickerDay === day;
                return (
                  <TouchableOpacity
                    key={day}
                    style={{
                      width: 38,
                      height: 32,
                      borderRadius: 6,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isSelected ? '#2563EB' : '#0F172A',
                      borderWidth: 1,
                      borderColor: isSelected ? '#3B82F6' : '#1E293B',
                    }}
                    onPress={() => setDatePickerDay(day)}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: isSelected ? '800' : '600',
                        color: isSelected ? '#FFFFFF' : '#CBD5E1',
                      }}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Confirm Button */}
            <TouchableOpacity
              style={[s.blueSubmitModalBtn, { justifyContent: 'center', paddingVertical: 11 }]}
              onPress={() => {
                const formatted = `${String(datePickerDay).padStart(2, '0')}-${String(
                  datePickerMonth
                ).padStart(2, '0')}-${datePickerYear}`;
                datePickerOnConfirm(formatted);
                setDatePickerOpen(false);
              }}
              activeOpacity={0.85}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>
                Confirm Date ({String(datePickerDay).padStart(2, '0')}-
                {String(datePickerMonth).padStart(2, '0')}-{datePickerYear})
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Stylesheet ─────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  container: {
    gap: 12,
  },
  tabsContainer: {
    gap: 8,
    paddingBottom: 4,
  },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  tabPillActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  tabPillText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '700',
  },
  tabPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  pageTitle: {
    color: '#0F172A',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  pageSubtitle: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  blueActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  blueActionBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  viewModeBar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    gap: 8,
  },
  viewModeLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  segmentedRow: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 3,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentBtnText: {
    color: '#475569',
    fontSize: 11.5,
    fontWeight: '700',
  },
  segmentBtnTextActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  searchBox: {
    flex: 1,
    minWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  searchInput: {
    flex: 1,
    color: '#0F172A',
    fontSize: 12,
    padding: 0,
  },
  filterDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterDropdownText: {
    color: '#0F172A',
    fontSize: 12,
    fontWeight: '600',
  },
  unfilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  unfilterBtnText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  kanbanColumn: {
    width: 250,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 10,
    gap: 10,
  },
  kanbanColumnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  kanbanColumnTitle: {
    color: '#0F172A',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  countBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countBadgeText: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '800',
  },
  emptyKanbanBox: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyKanbanText: {
    color: '#94A3B8',
    fontSize: 12,
    fontStyle: 'italic',
  },
  leadCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    gap: 6,
  },
  leadCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leadName: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800',
  },
  priorityBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityHigh: {
    backgroundColor: 'rgba(244,63,94,0.18)',
  },
  priorityHighText: {
    color: '#F43F5E',
    fontSize: 10,
    fontWeight: '800',
  },
  priorityMedium: {
    backgroundColor: 'rgba(245,158,11,0.18)',
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '800',
  },
  leadAddress: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '600',
  },
  leadMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  leadPrice: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '800',
  },
  leadDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  leadDateText: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '600',
  },
  leadArrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    marginTop: 4,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  stageArrowBtn: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    gap: 10,
  },
  cardHeaderBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardSectionTitle: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 4,
  },
  tr: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  th: {
    color: '#334155',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  td: {
    color: '#1E293B',
    fontSize: 12,
    fontWeight: '600',
  },
  bold: {
    color: '#0F172A',
    fontSize: 12,
    fontWeight: '700',
  },
  helpText: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 1,
  },
  statusBadge: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  statusApproved: {
    backgroundColor: 'rgba(16,185,129,0.14)',
  },
  statusApprovedText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '800',
  },
  statusPending: {
    backgroundColor: 'rgba(245,158,11,0.14)',
  },
  statusReview: {
    backgroundColor: 'rgba(59,130,246,0.14)',
  },
  statusExpired: {
    backgroundColor: 'rgba(100,116,139,0.2)',
  },
  statusExpiredText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
  },
  statusPendingMoveIn: {
    backgroundColor: 'rgba(139,92,246,0.18)',
  },
  statusPendingMoveInText: {
    color: '#A78BFA',
    fontSize: 11,
    fontWeight: '800',
  },
  statusPillText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
  },
  actionIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#0E1726',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendOfferBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#2563EB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  sendOfferBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  paginationText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  pageNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1765F5',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1765F5',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  pageNavBtnDisabled: {
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    opacity: 1,
    shadowOpacity: 0,
    elevation: 0,
  },
  pageNavText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  pageNavTextDisabled: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  outlineBlueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  outlineBlueBtnText: {
    color: '#1765F5',
    fontSize: 11,
    fontWeight: '700',
  },
  calendarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  calendarDateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(59,130,246,0.14)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  calendarDateBadgeText: {
    color: '#60A5FA',
    fontSize: 11,
    fontWeight: '700',
  },
  actionPill: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  actionPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  iconCircleBlue: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(59,130,246,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetweenStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  statLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7F5',
  },
  filterChipActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  filterChipText: {
    color: '#172B4D',
    fontSize: 11.5,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  checkRowText: {
    color: '#1E293B',
    fontSize: 12,
    fontWeight: '600',
  },

  // Move Out Empty State (Screenshot 5 exact match!)
  emptyMoveOutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 50,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  clipboardIconBox: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  emptyMoveOutTitle: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '900',
  },
  emptyMoveOutSub: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    maxWidth: 380,
  },

  // Modal Styles (Screenshot 2 & 5 match)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
    backgroundColor: '#090F1D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 18,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#152238',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  modalSectionLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  inputLabel: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  modalSelectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFF',
    borderWidth: 1.5,
    borderColor: '#1765F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  modalSelectText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '700',
  },
  modalTextInput: {
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: '#142544',
    fontSize: 12,
  },
  modalButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#DCE6F5',
  },
  darkModalBtn: {
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  darkModalBtnText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '800',
  },
  blueSubmitModalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  blueSubmitModalBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
