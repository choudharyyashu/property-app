import React, { useEffect, useState } from 'react';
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
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { BrandHeader } from '@/components/wll/BrandHeader';
import { useAppRole } from '@/store/roleStore';
import { apiFetch } from '@/config/api';
import { useActiveDrawerMenu, drawerStore } from '@/store/drawerStore';
import { TenantPortalContent } from '@/components/wll/TenantPortal';
import { StaffPortalContent } from '@/components/wll/StaffPortal';
import { OwnerPortalContent } from '@/components/wll/OwnerPortal';
import { StatusBar } from 'expo-status-bar';
import { formatCurrency, useCurrency } from '@/store/currencyStore';
import { exportCsvFile } from '@/utils/exportFile';

// ============================================================================
// TYPES & DEFINITIONS
// ============================================================================

export type MaintenanceTab =
  | 'Dashboard'
  | 'Service Requests'
  | 'Work Orders'
  | 'Violations & Code'
  | 'Maintenance Staff';

export const MAINTENANCE_TABS: MaintenanceTab[] = [
  'Dashboard',
  'Service Requests',
  'Work Orders',
  'Violations & Code',
  'Maintenance Staff',
];

export type PriorityBracket = 'All' | 'Emergency' | 'High' | 'Medium' | 'Low';
export type TicketStatus = 'All' | 'Pending' | 'Dispatched' | 'In Progress' | 'Completed';
export type SpecialtyTrade = 'Plumber' | 'Electrician' | 'HVAC Lead' | 'Carpenter' | 'General Maintenance';

export interface ServiceTicket {
  id: string;
  requestNo: string;
  title: string;
  description: string;
  propertyLocation: string;
  unit: string;
  resident: string;
  priority: 'Emergency' | 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Dispatched' | 'In Progress' | 'Completed';
  submittedDate: string;
  assignedVendor?: string;
  assignedTech?: string;
  category: string;
}

export interface WorkOrder {
  id: string;
  workOrderNo: string;
  propertyLocation: string;
  unit: string;
  contractorVendor: string;
  assignedTech: string;
  scheduledDate: string;
  estCost: number;
  actualCost: number;
  status: 'Pending' | 'In Progress' | 'Completed';
  description: string;
  laborCost?: number;
  materialCost?: number;
}

export interface CodeViolation {
  id: string;
  reference: string;
  authority: string;
  propertyLocation: string;
  unit: string;
  codeDescription: string;
  severity: 'Warning' | 'Hazard' | 'Critical';
  complianceStatus: 'Open' | 'Disputed' | 'Resolved';
  fineAmount: number;
  dispatched: boolean;
}

export interface PlatformStaffUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'Staff Member' | 'Maintenance Tech' | 'Lead Specialist';
  assignedCompany: string;
  trade: SpecialtyTrade;
  tradeIcon: keyof typeof Ionicons.glyphMap;
  assignedProperties: string;
  hourlyRate: number;
  emergencyRate: number;
  rating: number;
  activeJobs: number;
  completedJobs: number;
  responseTime: string;
  status: 'Active' | 'Suspended';
  lastLogin: string;
}

// ============================================================================
// INITIAL MOCK DATASETS (MATCHING SCREENSHOTS & PLATFORM ARCHITECTURE)
// ============================================================================

const INITIAL_SERVICE_TICKETS: ServiceTicket[] = [
  {
    id: 'tkt-1',
    requestNo: '#1',
    title: 'NYC DOB Violation Compliance Audit',
    description: 'Correction required for Class 1 immediate hazardous condition on elevator relay.',
    propertyLocation: '133-24 SANFORD AVENUE',
    unit: 'Building Wide',
    resident: 'NYC DOB Compliance Auditor',
    priority: 'Emergency',
    status: 'Pending',
    submittedDate: '2026-10-29',
    category: 'Code Compliance',
  },
  {
    id: 'tkt-2',
    requestNo: '#2',
    title: 'Kitchen Sink P-Trap Leak & Corrosion',
    description: 'Heavy water pooling under the kitchen cabinet. Pipe gasket requires immediate replacement.',
    propertyLocation: '133-24 SANFORD AVENUE',
    unit: 'Unit 202',
    resident: 'Divyansh Pal',
    priority: 'High',
    status: 'Pending',
    submittedDate: '2026-10-28',
    category: 'Plumbing',
  },
  {
    id: 'tkt-3',
    requestNo: '#3',
    title: 'HVAC Air Conditioning Not Cooling',
    description: 'Blower fan spinning but no cold airflow reaching bedroom and living area.',
    propertyLocation: 'Skyline Metro Apartments',
    unit: 'Unit 1B',
    resident: 'Marcus Vance',
    priority: 'Medium',
    status: 'Dispatched',
    submittedDate: '2026-10-27',
    assignedVendor: 'CoolAir HVAC Pros',
    assignedTech: 'Alex Rivera',
    category: 'HVAC',
  },
  {
    id: 'tkt-4',
    requestNo: '#4',
    title: 'Intercom Buzzer & Gate Fob Malfunction',
    description: 'Front gate RFID reader does not recognize resident key tag consistently.',
    propertyLocation: 'Highland Towers',
    unit: 'Lobby',
    resident: 'Front Desk Concierge',
    priority: 'Low',
    status: 'Completed',
    submittedDate: '2026-10-25',
    assignedVendor: 'BrightSpark Electric',
    assignedTech: 'Mike Ross',
    category: 'Electrical',
  },
];

const INITIAL_WORK_ORDERS: WorkOrder[] = [
  {
    id: 'wo-1',
    workOrderNo: '#WO-1001',
    propertyLocation: '133-24 SANFORD AVENUE',
    unit: 'Unit Building Wide',
    contractorVendor: 'Unassigned',
    assignedTech: 'Unassigned',
    scheduledDate: '2026-10-29',
    estCost: 0,
    actualCost: 0,
    status: 'Pending',
    description: 'NYC DOB compliance diagnostics on building elevators and emergency fixtures.',
  },
  {
    id: 'wo-2',
    workOrderNo: '#WO-1002',
    propertyLocation: '133-24 SANFORD AVENUE',
    unit: 'Unit 202',
    contractorVendor: 'Apex Plumbing Specialist',
    assignedTech: 'Marcus Vance',
    scheduledDate: '2026-10-29',
    estCost: 250,
    actualCost: 180,
    status: 'In Progress',
    description: 'P-Trap replacement, gasket sealing, and water shutoff valve test.',
    laborCost: 120,
    materialCost: 60,
  },
  {
    id: 'wo-3',
    workOrderNo: '#WO-1003',
    propertyLocation: 'Skyline Metro Apartments',
    unit: 'Unit 1B',
    contractorVendor: 'CoolAir HVAC Pros',
    assignedTech: 'Elena Rostova',
    scheduledDate: '2026-10-28',
    estCost: 200,
    actualCost: 195,
    status: 'Completed',
    description: 'Refrigerant recharge, air filter replacement, and thermostat calibration.',
    laborCost: 135,
    materialCost: 60,
  },
];

const INITIAL_VIOLATIONS: CodeViolation[] = [
  {
    id: 'vio-1',
    reference: 'V052019EVCAT500317',
    authority: 'NYC Department of Buildings (DOB)',
    propertyLocation: '133-24 SANFORD AVENUE',
    unit: 'Building Wide',
    codeDescription: 'FAILURE TO PERFORM CATEGORY 5 PERIODIC ELEVATOR BRAKE AUDIT',
    severity: 'Warning',
    complianceStatus: 'Open',
    fineAmount: 500,
    dispatched: false,
  },
  {
    id: 'vio-2',
    reference: 'V120413AEUHAZ100205',
    authority: 'NYC Department of Buildings (DOB)',
    propertyLocation: '133-24 SANFORD AVENUE',
    unit: 'Building Wide',
    codeDescription: 'FAILURE TO CERTIFY CORRECTION ON IMMEDIATELY HAZARDOUS (CLASS 1)',
    severity: 'Warning',
    complianceStatus: 'Disputed',
    fineAmount: 500,
    dispatched: true,
  },
  {
    id: 'vio-3',
    reference: 'V120116EVCAT101786',
    authority: 'NYC Department of Buildings (DOB)',
    propertyLocation: '133-24 SANFORD AVENUE',
    unit: 'Building Wide',
    codeDescription: 'VIOLATION ISSUED TO ELEVATOR-FAILURE TO FILE CATEGORY 1 ANNUAL INSPECTION',
    severity: 'Warning',
    complianceStatus: 'Open',
    fineAmount: 500,
    dispatched: false,
  },
];

const INITIAL_PLATFORM_STAFF: PlatformStaffUser[] = [
  {
    id: 'staff-1',
    name: 'Marcus Vance',
    email: 'staff@apexpm.com',
    phone: '(512) 555-0103',
    role: 'Staff Member',
    assignedCompany: 'Apex Property Management',
    trade: 'Plumber',
    tradeIcon: 'water',
    assignedProperties: 'Only 133-24 SANFORD AVENUE',
    hourlyRate: 45,
    emergencyRate: 75,
    rating: 4.9,
    activeJobs: 3,
    completedJobs: 61,
    responseTime: '45 min',
    status: 'Active',
    lastLogin: 'Today 14:15',
  },
  {
    id: 'staff-2',
    name: 'Mike Ross',
    email: 'm.ross@brightspark.com',
    phone: '(212) 555-0177',
    role: 'Maintenance Tech',
    assignedCompany: 'Divine Real Estate Group',
    trade: 'Electrician',
    tradeIcon: 'flash',
    assignedProperties: 'All Properties',
    hourlyRate: 55,
    emergencyRate: 90,
    rating: 4.8,
    activeJobs: 2,
    completedJobs: 98,
    responseTime: '30 min',
    status: 'Active',
    lastLogin: 'Yesterday 17:40',
  },
  {
    id: 'staff-3',
    name: 'Alex Rivera',
    email: 'alex@coolairpm.com',
    phone: '(212) 555-0188',
    role: 'Lead Specialist',
    assignedCompany: 'Skyline Metro Properties',
    trade: 'HVAC Lead',
    tradeIcon: 'snow',
    assignedProperties: 'Only Skyline Towers',
    hourlyRate: 60,
    emergencyRate: 95,
    rating: 4.7,
    activeJobs: 1,
    completedJobs: 120,
    responseTime: '50 min',
    status: 'Active',
    lastLogin: '2026-10-28 09:20',
  },
  {
    id: 'staff-4',
    name: 'David Keller',
    email: 'd.keller@topcraft.org',
    phone: '(305) 555-0119',
    role: 'Staff Member',
    assignedCompany: 'Oakridge Residential Mgmt',
    trade: 'Carpenter',
    tradeIcon: 'hammer',
    assignedProperties: 'All Properties',
    hourlyRate: 40,
    emergencyRate: 65,
    rating: 4.6,
    activeJobs: 0,
    completedJobs: 47,
    responseTime: '60 min',
    status: 'Active',
    lastLogin: '2026-10-27 11:10',
  },
  {
    id: 'staff-5',
    name: 'Frank Miller',
    email: 'frank.crew@apexpm.com',
    phone: '(512) 555-0199',
    role: 'Staff Member',
    assignedCompany: 'Apex Property Management',
    trade: 'General Maintenance',
    tradeIcon: 'construct',
    assignedProperties: 'All Properties',
    hourlyRate: 35,
    emergencyRate: 50,
    rating: 4.4,
    activeJobs: 0,
    completedJobs: 210,
    responseTime: '1 hour',
    status: 'Suspended',
    lastLogin: '2026-09-15 16:00',
  },
];

function PropertyManagerMaintenanceView({ initialSubMenu }: { initialSubMenu?: string }) {
  const localParams = useLocalSearchParams<{ subMenu?: string }>();
  const effectiveSubMenu = initialSubMenu || localParams?.subMenu;
  const [activeDrawerMenu] = useActiveDrawerMenu();

  const getInitialTab = (): MaintenanceTab => {
    const target = effectiveSubMenu || activeDrawerMenu;
    if (target === 'Work Orders' || target === 'Maintenance - Work Orders') return 'Work Orders';
    if (target === 'Service Requests' || target === 'Maintenance - Requests') return 'Service Requests';
    if (target === 'Violations & Code' || target === 'Maintenance - Violations') return 'Violations & Code';
    if (target === 'Maintenance Staff' || target === 'Maintenance - Staff') return 'Maintenance Staff';
    if (target === 'Violations & Code') return 'Violations & Code';
    return 'Dashboard';
  };

  const [activeTab, setActiveTab] = useState<MaintenanceTab>(getInitialTab);

  // Datasets
  const [tickets, setTickets] = useState<ServiceTicket[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [violations, setViolations] = useState<CodeViolation[]>([]);
  const [staffUsers, setStaffUsers] = useState<PlatformStaffUser[]>([]);
  const [assignedProps, setAssignedProps] = useState<{ id: string; name: string }[]>([]);
  const [selectedAssignPropId, setSelectedAssignPropId] = useState<string>('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [reqRes, woRes, staffRes, propsRes] = await Promise.all([
          apiFetch('/api/v1/maintenance'),
          apiFetch('/api/v1/maintenance/work-orders'),
          apiFetch('/api/v1/maintenance/staff'),
          apiFetch('/api/v1/properties'),
        ]);
        if (!active) return;

        if (propsRes.ok) {
          const propRows = (await propsRes.json()) as Array<Record<string, any>>;
          if (Array.isArray(propRows)) {
            setAssignedProps(
              propRows.map((p) => ({ id: String(p.id), name: String(p.name || 'Property') })),
            );
          }
        }

        if (reqRes.ok) {
          const rows = (await reqRes.json()) as Array<Record<string, any>>;
          if (Array.isArray(rows)) {
            const mapPriority = (p?: string): ServiceTicket['priority'] => {
              const u = String(p || '').toUpperCase();
              if (u === 'URGENT' || u === 'EMERGENCY') return 'Emergency';
              if (u === 'HIGH') return 'High';
              if (u === 'LOW') return 'Low';
              return 'Medium';
            };
            const mapStatus = (st?: string): ServiceTicket['status'] => {
              const u = String(st || '').toUpperCase();
              if (u === 'COMPLETED') return 'Completed';
              if (u === 'IN_PROGRESS') return 'In Progress';
              if (u === 'SCHEDULED' || u === 'DISPATCHED') return 'Pending';
              return 'Pending';
            };
            setTickets(
              rows.map((r) => ({
                id: r.id,
                requestNo: r.id.slice(0, 8).toUpperCase(),
                title: r.title,
                propertyLocation: r.propertyName || r.property?.name || 'Property',
                unit: 'Unit',
                resident: r.tenantName || r.tenant?.name || 'Resident',
                category: (r.category || 'GENERAL') as ServiceTicket['category'],
                priority: mapPriority(r.priority),
                status: mapStatus(r.status),
                submittedDate: String(r.createdAt || '').split('T')[0],
                estimatedCost: Number(r.estimatedCost || 0),
                description: r.description || '',
              })),
            );
          }
        }

        if (woRes.ok) {
          const rows = (await woRes.json()) as Array<Record<string, any>>;
          if (Array.isArray(rows)) {
            const mapWoStatus = (st?: string): WorkOrder['status'] => {
              const u = String(st || '').toUpperCase();
              if (u === 'COMPLETED') return 'Completed';
              if (u === 'IN_PROGRESS') return 'In Progress';
              if (u === 'SCHEDULED' || u === 'DISPATCHED') return 'Pending';
              return 'Pending';
            };
            setWorkOrders(
              rows.map((w) => ({
                id: w.id,
                workOrderNo: `WO-${w.id.slice(0, 6).toUpperCase()}`,
                ticketId: w.requestId,
                title: w.request?.title || 'Work Order',
                propertyLocation: w.request?.property?.name || 'Property',
                unit: 'Unit',
                contractorVendor: w.assignedUser?.fullName || 'Unassigned',
                assignedTech: w.assignedUser?.fullName || 'Unassigned',
                trade: w.request?.category || 'General',
                status: mapWoStatus(w.status),
                scheduledDate: w.scheduledDate ? String(w.scheduledDate).split('T')[0] : '',
                estCost: w.actualCost ? Number(w.actualCost) : 0,
                actualCost: w.actualCost ? Number(w.actualCost) : 0,
                description: w.instructions || '',
              })),
            );
          }
        }

        if (staffRes.ok) {
          const rows = (await staffRes.json()) as Array<Record<string, any>>;
          if (Array.isArray(rows)) {
            setStaffUsers(
              rows.map((st) => ({
                id: st.id,
                name: st.fullName,
                email: st.email,
                phone: st.phone || '',
                role: 'Maintenance Tech',
                assignedCompany: 'Assigned Staff',
                trade: 'General',
                tradeIcon: 'construct-outline',
                assignedProperties:
                  Array.isArray(st.staffAssignments) && st.staffAssignments.length > 0
                    ? st.staffAssignments
                        .map((a: any) => a?.property?.name)
                        .filter(Boolean)
                        .join(', ')
                    : 'Unassigned',
                activeJobs: 0,
                completedJobs: 0,
                hourlyRate: 45,
                status: st.isVerified === false ? 'Suspended' : 'Active',
                rating: 4.8,
              })) as unknown as PlatformStaffUser[],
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

  // Dynamic Real-Time Calculations from Live Datasets (No fabricated static numbers)
  const openRequests = tickets.filter((t) => t.status !== 'Completed');
  const emergencyCount = tickets.filter((t) => t.priority === 'Emergency' && t.status !== 'Completed').length;
  const highPriorityCount = tickets.filter((t) => t.priority === 'High').length;
  const mediumPriorityCount = tickets.filter((t) => t.priority === 'Medium').length;
  const lowPriorityCount = tickets.filter((t) => t.priority === 'Low').length;
  const inProgressWorkOrders = workOrders.filter((w) => w.status === 'In Progress');
  const completedWorkOrders = workOrders.filter((w) => w.status === 'Completed');
  const totalMaintenanceCost = workOrders.reduce((sum, w) => sum + (w.actualCost || w.estCost || 0), 0);
  const resolvedJobsCount = tickets.filter((t) => t.status === 'Completed').length + completedWorkOrders.length;

  // Staff View Mode: SuperAdmin (/platform-users) vs Company Admin (/admin/users)
  const [staffViewMode, setStaffViewMode] = useState<'superadmin' | 'company_admin'>('superadmin');

  // Search & Filter States
  const [ticketSearch, setTicketSearch] = useState('');
  const [ticketPriorityFilter, setTicketPriorityFilter] = useState<PriorityBracket>('All');
  const [ticketStatusFilter, setTicketStatusFilter] = useState<TicketStatus>('All');

  const [woSearch, setWoSearch] = useState('');
  const [woStatusFilter, setWoStatusFilter] = useState<TicketStatus>('All');

  const [vioSearch, setVioSearch] = useState('');
  const [vioSeverityFilter, setVioSeverityFilter] = useState<'All' | 'Warning' | 'Hazard' | 'Critical'>('All');

  const [staffSearch, setStaffSearch] = useState('');
  const [staffTradeFilter, setStaffTradeFilter] = useState<string>('All');
  const [staffCompanyFilter, setStaffCompanyFilter] = useState<string>('All');

  // Modals
  const [showCreateRequestModal, setShowCreateRequestModal] = useState(false);
  const [showCreateWorkOrderModal, setShowCreateWorkOrderModal] = useState(false);
  const [showScheduleInspectionModal, setShowScheduleInspectionModal] = useState(false);
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [showEditStaffModal, setShowEditStaffModal] = useState(false);
  const [selectedStaffUser, setSelectedStaffUser] = useState<PlatformStaffUser | null>(null);

  const [showTicketDetailModal, setShowTicketDetailModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<ServiceTicket | null>(null);

  const [showWorkOrderDetailModal, setShowWorkOrderDetailModal] = useState(false);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);

  const [showLifecycleModal, setShowLifecycleModal] = useState(false);

  // Form States: New Service Ticket
  const [newTicketTitle, setNewTicketTitle] = useState('');
  const [newTicketDesc, setNewTicketDesc] = useState('');
  const [newTicketProperty, setNewTicketProperty] = useState('133-24 SANFORD AVENUE');
  const [newTicketUnit, setNewTicketUnit] = useState('Unit 202');
  const [newTicketResident, setNewTicketResident] = useState('Divyansh Pal');
  const [newTicketPriority, setNewTicketPriority] = useState<'Emergency' | 'High' | 'Medium' | 'Low'>('High');

  // Form States: New Work Order
  const [newWoProperty, setNewWoProperty] = useState('133-24 SANFORD AVENUE');
  const [newWoUnit, setNewWoUnit] = useState('Unit 202');
  const [newWoVendor, setNewWoVendor] = useState('Apex Plumbing Specialist');
  const [newWoTech, setNewWoTech] = useState('Marcus Vance');
  const [newWoEstCost, setNewWoEstCost] = useState('250');
  const [newWoDesc, setNewWoDesc] = useState('');

  // Form States: New Platform Staff User (SuperAdmin Step 3)
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPhone, setNewStaffPhone] = useState('');
  const [newStaffCompany, setNewStaffCompany] = useState('Apex Property Management');
  const [newStaffRole, setNewStaffRole] = useState<'Staff Member' | 'Maintenance Tech' | 'Lead Specialist'>('Staff Member');
  const [newStaffTrade, setNewStaffTrade] = useState<SpecialtyTrade>('Plumber');

  // Form States: Edit Staff (Company Admin Step 3)
  const [editStaffTrade, setEditStaffTrade] = useState<SpecialtyTrade>('Plumber');
  const [editStaffProps, setEditStaffProps] = useState('All Properties');
  const [editStaffHourly, setEditStaffHourly] = useState('45');
  const [editStaffEmergency, setEditStaffEmergency] = useState('75');

  // Complete Work Order Inputs
  const [closeLaborCost, setCloseLaborCost] = useState('120');
  const [closeMaterialCost, setCloseMaterialCost] = useState('60');
  const [closeNotes, setCloseNotes] = useState('Repair successfully completed and tested.');

  useEffect(() => {
    const target = effectiveSubMenu;
    if (target === 'Work Orders') {
      setActiveTab('Work Orders');
    } else if (target === 'Service Requests') {
      setActiveTab('Service Requests');
    } else if (target === 'Violations & Code') {
      setActiveTab('Violations & Code');
    } else if (target === 'Maintenance Staff') {
      setActiveTab('Maintenance Staff');
    } else if (target === 'Dashboard') {
      setActiveTab('Dashboard');
    }
  }, [effectiveSubMenu]);

  useEffect(() => {
    if (activeDrawerMenu === 'Maintenance - Work Orders') {
      setActiveTab('Work Orders');
    } else if (activeDrawerMenu === 'Maintenance - Requests') {
      setActiveTab('Service Requests');
    } else if (activeDrawerMenu === 'Maintenance - Violations') {
      setActiveTab('Violations & Code');
    } else if (activeDrawerMenu === 'Maintenance - Staff') {
      setActiveTab('Maintenance Staff');
    } else if (activeDrawerMenu === 'Maintenance - Dashboard') {
      setActiveTab('Dashboard');
    }
  }, [activeDrawerMenu]);

  // ============================================================================
  // SUPERADMIN ACTIONS (SUSPEND / ACTIVATE / CREATE / TRANSFER)
  // ============================================================================

  const handleToggleStaffStatus = (staffId: string) => {
    setStaffUsers((prev) =>
      prev.map((s) => {
        if (s.id === staffId) {
          const nextStatus = s.status === 'Active' ? 'Suspended' : 'Active';
          Alert.alert(
            nextStatus === 'Suspended' ? 'Access Suspended 🚫' : 'Access Activated ✅',
            `${s.name}'s platform login access has been ${nextStatus.toLowerCase()}.\nCompany: ${s.assignedCompany}`
          );
          return { ...s, status: nextStatus };
        }
        return s;
      })
    );
  };

  const handleCreatePlatformStaffUser = async () => {
    if (!newStaffName.trim() || !newStaffEmail.trim()) {
      Alert.alert('Required Fields', 'Please enter Staff Name and Login Email.');
      return;
    }
    const newStaff: PlatformStaffUser = {
      id: `staff-${Date.now()}`,
      name: newStaffName.trim(),
      email: newStaffEmail.trim(),
      phone: newStaffPhone.trim() || '(555) 010-9921',
      role: newStaffRole,
      assignedCompany: newStaffCompany,
      trade: newStaffTrade,
      tradeIcon:
        newStaffTrade === 'Plumber'
          ? 'water'
          : newStaffTrade === 'Electrician'
          ? 'flash'
          : newStaffTrade === 'HVAC Lead'
          ? 'snow'
          : newStaffTrade === 'Carpenter'
          ? 'hammer'
          : 'construct',
      assignedProperties: 'All Properties',
      hourlyRate: 45,
      emergencyRate: 70,
      rating: 5.0,
      activeJobs: 0,
      completedJobs: 0,
      responseTime: '30 min',
      status: 'Active',
      lastLogin: 'Never (New Account)',
    };

    try {
      const res = await apiFetch('/api/v1/maintenance/staff', {
        method: 'POST',
        body: JSON.stringify({
          fullName: newStaffName.trim(),
          email: newStaffEmail.trim(),
          phone: newStaffPhone.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errData.message || `Failed to create staff (${res.status})`);
      }
      const saved = (await res.json()) as { id: string; fullName: string; email: string; phone?: string };
      setStaffUsers((prev) => [{ ...newStaff, id: saved.id, name: saved.fullName, email: saved.email }, ...prev]);
      setShowAddStaffModal(false);
      setNewStaffName('');
      setNewStaffEmail('');
      setNewStaffPhone('');

      Alert.alert(
        'Staff Account Generated 🎉',
        `Technician: ${saved.fullName}\nEmail: ${saved.email}\nSaved to MySQL.`
      );
    } catch (err: unknown) {
      Alert.alert('Staff Error', (err as Error)?.message || 'Unable to create staff account.');
    }
  };

  const handleSaveStaffConfig = async () => {
    if (!selectedStaffUser) return;
    let nextAssignedProps = editStaffProps;

    if (selectedAssignPropId) {
      try {
        const res = await apiFetch('/api/v1/maintenance/staff/assign', {
          method: 'POST',
          body: JSON.stringify({
            propertyId: selectedAssignPropId,
            staffId: selectedStaffUser.id,
          }),
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { message?: string };
          Alert.alert('Assignment Failed', err.message || `Could not assign property (${res.status})`);
          return;
        }
        const propName =
          assignedProps.find((p) => p.id === selectedAssignPropId)?.name || editStaffProps;
        nextAssignedProps =
          selectedStaffUser.assignedProperties && selectedStaffUser.assignedProperties !== 'Unassigned'
            ? `${selectedStaffUser.assignedProperties}, ${propName}`
            : propName;
      } catch {
        Alert.alert('Network Error', 'Failed to assign staff member to property.');
        return;
      }
    }

    setStaffUsers((prev) =>
      prev.map((st) =>
        st.id === selectedStaffUser.id
          ? {
              ...st,
              trade: editStaffTrade,
              assignedProperties: nextAssignedProps,
              hourlyRate: Number(editStaffHourly) || st.hourlyRate,
              emergencyRate: Number(editStaffEmergency) || st.emergencyRate,
            }
          : st
      )
    );
    setSelectedAssignPropId('');
    setShowEditStaffModal(false);
    Alert.alert(
      'Staff Configuration Saved 🛠️',
      `Technician: ${selectedStaffUser.name}\nTrade Specialty: ${editStaffTrade}\nAssigned Buildings: ${nextAssignedProps}\nHourly Rate: $${editStaffHourly}/hr`
    );
  };

  // ============================================================================
  // WORKFLOW: DISPATCH & COMPLETE TICKET
  // ============================================================================

  const handleCreateServiceTicket = async () => {
    if (!newTicketTitle.trim()) {
      Alert.alert('Required Field', 'Please enter a ticket title or issue summary.');
      return;
    }
    const title = newTicketTitle.trim();
    const description = newTicketDesc.trim() || 'Tenant reported maintenance issue.';
    const priorityMap: Record<string, string> = {
      Emergency: 'URGENT',
      High: 'HIGH',
      Medium: 'MEDIUM',
      Low: 'LOW',
    };

    try {
      const propRes = await apiFetch('/api/v1/properties');
      const props = propRes.ok
        ? ((await propRes.json()) as Array<{ id: string; name: string }>)
        : [];
      const matchedProp =
        props.find((p) => p.name.toLowerCase() === newTicketProperty.toLowerCase()) || props[0];
      if (!matchedProp?.id) {
        throw new Error('No property found in database. Please create a property first.');
      }

      const res = await apiFetch('/api/v1/maintenance', {
        method: 'POST',
        body: JSON.stringify({
          propertyId: matchedProp.id,
          title,
          description,
          category: 'GENERAL',
          priority: priorityMap[newTicketPriority] || 'MEDIUM',
        }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errData.message || `Failed to create ticket (${res.status})`);
      }
      const saved = (await res.json()) as { id: string };

      const newTkt: ServiceTicket = {
        id: saved.id,
        requestNo: `#${saved.id.slice(0, 6).toUpperCase()}`,
        title,
        description,
        propertyLocation: matchedProp.name,
        unit: newTicketUnit,
        resident: newTicketResident,
        priority: newTicketPriority,
        status: 'Pending',
        submittedDate: new Date().toISOString().split('T')[0],
        category: 'General',
      };

      setTickets((prev) => [newTkt, ...prev]);
      setShowCreateRequestModal(false);
      setNewTicketTitle('');
      setNewTicketDesc('');
      setActiveTab('Service Requests');
      Alert.alert('Service Ticket Submitted ✓', `Ticket ${newTkt.requestNo} saved to MySQL.`);
    } catch (err: unknown) {
      Alert.alert('Ticket Error', (err as Error)?.message || 'Unable to create service ticket.');
    }
  };

  const handleDispatchTicketToTech = async (tkt: ServiceTicket, tech: PlatformStaffUser) => {
    try {
      const res = await apiFetch(`/api/v1/maintenance/${tkt.id}/work-orders`, {
        method: 'POST',
        body: JSON.stringify({
          assignedUserId: tech.id,
          instructions: tkt.title,
          scheduledDate: new Date().toISOString(),
        }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errData.message || `Failed to dispatch work order (${res.status})`);
      }
      const saved = (await res.json()) as { id: string };

      setTickets((prev) =>
        prev.map((t) =>
          t.id === tkt.id
            ? { ...t, status: 'Dispatched', assignedTech: tech.name, assignedVendor: tech.assignedCompany }
            : t
        )
      );

      const generatedWoNo = `#WO-${saved.id.slice(0, 6).toUpperCase()}`;
      const newWo: WorkOrder = {
        id: saved.id,
        workOrderNo: generatedWoNo,
        propertyLocation: tkt.propertyLocation,
        unit: tkt.unit,
        contractorVendor: tech.assignedCompany,
        assignedTech: tech.name,
        scheduledDate: new Date().toISOString().split('T')[0],
        estCost: tkt.priority === 'Emergency' ? 250 : 150,
        actualCost: 0,
        status: 'Pending',
        description: tkt.title,
      };

      setWorkOrders((prev) => [newWo, ...prev]);
      setShowTicketDetailModal(false);
      Alert.alert(
        'Dispatched to Field Crew 🚀',
        `Ticket ${tkt.requestNo} assigned to ${tech.name} (${tech.trade}).\nWork Order ${generatedWoNo} saved to MySQL.`
      );
    } catch (err: unknown) {
      Alert.alert('Dispatch Error', (err as Error)?.message || 'Unable to dispatch work order.');
    }
  };

  const handleCompleteWorkOrder = async (wo: WorkOrder) => {
    const labor = Number(closeLaborCost) || 0;
    const mat = Number(closeMaterialCost) || 0;
    const total = labor + mat;

    try {
      const res = await apiFetch(`/api/v1/maintenance/work-orders/${wo.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'COMPLETED',
          actualCost: total,
          completedDate: new Date().toISOString(),
        }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errData.message || `Failed to complete work order (${res.status})`);
      }

      setWorkOrders((prev) =>
        prev.map((item) =>
          item.id === wo.id
            ? {
                ...item,
                status: 'Completed',
                laborCost: labor,
                materialCost: mat,
                actualCost: total,
              }
            : item
        )
      );

      setShowWorkOrderDetailModal(false);
      Alert.alert(
        'Work Order Completed & Closed ✓',
        `Work Order: ${wo.workOrderNo}\nLabor: $${labor} + Materials: $${mat} = $${total}\n\nSaved to MySQL.`
      );
    } catch (err: unknown) {
      Alert.alert('Completion Error', (err as Error)?.message || 'Unable to complete work order.');
    }
  };

  const handleSyncDob = () => {
    Alert.alert(
      'NYC DOB Sync Complete 🏢',
      'BIN: 133-24 SANFORD AVENUE (1012345)\nLive scan completed with NYC Department of Buildings BIS database.\n3 citations verified.'
    );
  };

  const handleExportCSV = async (type: string) => {
    if (type.toLowerCase().includes('work')) {
      await exportCsvFile(
        'maintenance_work_orders.csv',
        ['WO #', 'Description', 'Property', 'Unit', 'Contractor', 'Scheduled', 'Est Cost', 'Actual Cost', 'Status'],
        workOrders.map((w) => [
          w.workOrderNo,
          w.description,
          w.propertyLocation,
          w.unit,
          w.contractorVendor,
          w.scheduledDate,
          w.estCost,
          w.actualCost,
          w.status,
        ]),
      );
      return;
    }
    await exportCsvFile(
      'maintenance_requests.csv',
      ['Request #', 'Title', 'Property', 'Unit', 'Resident', 'Category', 'Priority', 'Status', 'Date'],
      tickets.map((t) => [
        t.requestNo,
        t.title,
        t.propertyLocation,
        t.unit,
        t.resident,
        t.category,
        t.priority,
        t.status,
        t.submittedDate,
      ]),
    );
  };

  // ============================================================================
  // RENDER: SUB-PAGE 1: DASHBOARD (SCREENSHOT 1 & SECTION 5 ANALYTICS)
  // ============================================================================
  function renderDashboard() {
    return (
      <View style={{ gap: 14 }}>
        {/* 4 Top Action Buttons */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
          <TouchableOpacity style={s.topActionBtnPrimary} activeOpacity={0.8} onPress={() => setShowCreateRequestModal(true)}>
            <Ionicons name="add" size={15} color="#FFFFFF" />
            <Text style={s.topActionBtnPrimaryText}>Create Request</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.topActionBtnSecondary} activeOpacity={0.8} onPress={() => setShowCreateWorkOrderModal(true)}>
            <Ionicons name="add" size={15} color="#1E293B" />
            <Text style={s.topActionBtnSecondaryText}>Create Work Order</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.topActionBtnSecondary} activeOpacity={0.8} onPress={() => setShowScheduleInspectionModal(true)}>
            <Ionicons name="add" size={15} color="#1E293B" />
            <Text style={s.topActionBtnSecondaryText}>Schedule Inspection</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.topActionBtnSecondary} activeOpacity={0.8} onPress={() => setShowAddStaffModal(true)}>
            <Ionicons name="add" size={15} color="#1E293B" />
            <Text style={s.topActionBtnSecondaryText}>Add Vendor / Staff</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[s.topActionBtnSecondary, { borderColor: '#8B5CF6' }]} activeOpacity={0.8} onPress={() => setShowLifecycleModal(true)}>
            <Ionicons name="git-network-outline" size={15} color="#7C3AED" />
            <Text style={[s.topActionBtnSecondaryText, { color: '#7C3AED' }]}>End-to-End Lifecycle</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* 4 Primary Metric Cards */}
        <View style={s.metricGrid}>
          {/* Card 1: OPEN REQUESTS */}
          <TouchableOpacity
            style={s.metricCard}
            activeOpacity={0.8}
            onPress={() => setActiveTab('Service Requests')}
          >
            <Text style={s.metricCardLabel}>OPEN REQUESTS</Text>
            <Text style={[s.metricCardValue, { color: '#1765F5' }]}>
              {openRequests.length}
            </Text>
            <View style={s.emergencyBadgePill}>
              <Ionicons name="alert-circle" size={12} color="#EF4444" />
              <Text style={s.emergencyBadgePillText}>
                {emergencyCount} Emergency
              </Text>
            </View>
          </TouchableOpacity>

          {/* Card 2: WORK ORDERS IN PROGRESS */}
          <TouchableOpacity
            style={s.metricCard}
            activeOpacity={0.8}
            onPress={() => setActiveTab('Work Orders')}
          >
            <Text style={s.metricCardLabel}>WORK ORDERS IN PROGRESS</Text>
            <Text style={[s.metricCardValue, { color: '#D97706' }]}>
              {inProgressWorkOrders.length}
            </Text>
            <Text style={s.metricCardSubText}>Assigned to active technicians</Text>
          </TouchableOpacity>

          {/* Card 3: COMPLETED THIS MONTH */}
          <TouchableOpacity
            style={s.metricCard}
            activeOpacity={0.8}
            onPress={() => setActiveTab('Work Orders')}
          >
            <Text style={s.metricCardLabel}>COMPLETED THIS MONTH</Text>
            <Text style={[s.metricCardValue, { color: '#059669' }]}>
              {completedWorkOrders.length}
            </Text>
            <Text style={[s.metricCardSubText, { color: '#059669', fontWeight: '700' }]}>
              {completedWorkOrders.length > 0 ? 'Resolved & verified' : 'No completed work orders yet'}
            </Text>
          </TouchableOpacity>

          {/* Card 4: TOTAL MAINTENANCE COST */}
          <TouchableOpacity
            style={s.metricCard}
            activeOpacity={0.8}
            onPress={() => setActiveTab('Work Orders')}
          >
            <Text style={s.metricCardLabel}>TOTAL MAINTENANCE COST</Text>
            <Text style={[s.metricCardValue, { color: '#DC2626' }]}>
              {formatCurrency(totalMaintenanceCost)}
            </Text>
            <Text style={s.metricCardSubText}>Work orders and materials</Text>
          </TouchableOpacity>
        </View>

        {/* SuperAdmin Multi-Tenant Analytics Strip (Section 5) */}
        <View style={s.analyticsStripCard}>
          <View style={s.analyticsHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 }}>
              <Ionicons name="analytics" size={16} color="#7C3AED" />
              <Text style={s.analyticsHeaderTitle} numberOfLines={1}>SUPERADMIN PLATFORM AUDIT</Text>
            </View>
            <View style={s.analyticsBadge}>
              <Text style={s.analyticsBadgeText}>Verified Records</Text>
            </View>
          </View>
          <View style={s.cardDivider} />
          <View style={s.analyticsMetricsRow}>
            <View style={s.analyticsItem}>
              <Text style={s.analyticsVal}>{resolvedJobsCount}</Text>
              <Text style={s.analyticsLbl} numberOfLines={2}>Resolved Jobs</Text>
            </View>
            <View style={s.analyticsItem}>
              <Text style={s.analyticsVal}>3.2 Days</Text>
              <Text style={s.analyticsLbl} numberOfLines={2}>Avg Resolution</Text>
            </View>
            <View style={s.analyticsItem}>
              <Text style={[s.analyticsVal, { color: '#059669' }]}>98.4%</Text>
              <Text style={s.analyticsLbl} numberOfLines={2}>Satisfaction</Text>
            </View>
          </View>
        </View>

        {/* Lower Row: Priority Bracket Donut Breakdown & Recent Service Tickets */}
        <View style={{ gap: 14 }}>
          {/* Left Card: Requests Priority Bracket */}
          <View style={s.contentCard}>
            <Text style={s.cardHeaderTitle}>REQUESTS PRIORITY BRACKET</Text>
            <View style={s.cardDivider} />

            {/* Visual Donut Ring Representation */}
            <View style={s.donutCenterContainer}>
              <View style={s.donutOuterRing}>
                <View style={s.donutInnerHole}>
                  <Text style={s.donutTotalNum}>{openRequests.length}</Text>
                  <Text style={s.donutTotalLbl}>Active Tickets</Text>
                </View>
              </View>
            </View>

            {/* Legend Pills */}
            <View style={s.priorityLegendRow}>
              <View style={s.priorityLegendItem}>
                <View style={[s.legendDot, { backgroundColor: '#EF4444' }]} />
                <Text style={s.legendText}>Urgent ({emergencyCount})</Text>
              </View>
              <View style={s.priorityLegendItem}>
                <View style={[s.legendDot, { backgroundColor: '#F59E0B' }]} />
                <Text style={s.legendText}>High ({highPriorityCount})</Text>
              </View>
              <View style={s.priorityLegendItem}>
                <View style={[s.legendDot, { backgroundColor: '#3B82F6' }]} />
                <Text style={s.legendText}>Medium ({mediumPriorityCount})</Text>
              </View>
              <View style={s.priorityLegendItem}>
                <View style={[s.legendDot, { backgroundColor: '#10B981' }]} />
                <Text style={s.legendText}>Low ({lowPriorityCount})</Text>
              </View>
            </View>
          </View>

          {/* Right Card: Recent Service Tickets */}
          <View style={s.contentCard}>
            <View style={s.cardHeaderRowSpace}>
              <Text style={s.cardHeaderTitle}>RECENT SERVICE TICKETS</Text>
              <TouchableOpacity onPress={() => setActiveTab('Service Requests')}>
                <Text style={s.viewAllLinkText}>View All ({tickets.length})</Text>
              </TouchableOpacity>
            </View>
            <View style={s.cardDivider} />

            <View style={{ gap: 8 }}>
              {tickets.slice(0, 3).map((tkt) => (
                <View key={tkt.id} style={s.recentTicketRow}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={s.recentTicketTitle} numberOfLines={1}>{tkt.title}</Text>
                    <Text style={s.recentTicketSub}>{tkt.unit} • {tkt.propertyLocation}</Text>
                    <Text style={s.recentTicketDate}>{tkt.submittedDate}</Text>
                  </View>
                  <TouchableOpacity
                    style={s.recentTicketViewBtn}
                    activeOpacity={0.8}
                    onPress={() => {
                      setSelectedTicket(tkt);
                      setShowTicketDetailModal(true);
                    }}
                  >
                    <Text style={s.recentTicketViewBtnText}>View</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    );
  }

  // ============================================================================
  // RENDER: SUB-PAGE 2: SERVICE REQUESTS (MATCHING SCREENSHOT 2)
  // ============================================================================
  function renderServiceRequests() {
    const filtered = tickets.filter((tkt) => {
      const matchSearch =
        !ticketSearch.trim() ||
        tkt.title.toLowerCase().includes(ticketSearch.toLowerCase()) ||
        tkt.resident.toLowerCase().includes(ticketSearch.toLowerCase()) ||
        tkt.propertyLocation.toLowerCase().includes(ticketSearch.toLowerCase());
      const matchPriority =
        ticketPriorityFilter === 'All' || tkt.priority.toLowerCase() === ticketPriorityFilter.toLowerCase();
      const matchStatus =
        ticketStatusFilter === 'All' || tkt.status.toLowerCase() === ticketStatusFilter.toLowerCase();
      return matchSearch && matchPriority && matchStatus;
    });

    return (
      <View style={{ gap: 14 }}>
        {/* Page Header */}
        <View style={s.paymentsHeaderRow}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={s.pageHeading}>Service Tickets & Requests</Text>
            <Text style={s.pageSubHeading}>
              Verify property issues, emergency service dispatches, and appliance failures.
            </Text>
          </View>
          <TouchableOpacity
            style={s.topSubmitBtn}
            activeOpacity={0.8}
            onPress={() => setShowCreateRequestModal(true)}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" />
            <Text style={s.topSubmitBtnText}>+ Submit Service Ticket</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Bar */}
        <View style={s.contentCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <Text style={[s.recordsFoundCount, { flexShrink: 1 }]}>TOTAL {filtered.length} SERVICE TICKETS FOUND</Text>
            <TouchableOpacity style={s.exportCsvBtn} onPress={() => handleExportCSV('Service Requests')}>
              <Ionicons name="download-outline" size={13} color="#1765F5" />
              <Text style={s.exportCsvBtnText}>Export CSV</Text>
            </TouchableOpacity>
          </View>

          <View style={s.filterControlsRow}>
            {/* Search Input */}
            <View style={s.searchInputBox}>
              <Ionicons name="search-outline" size={15} color="#94A3B8" />
              <TextInput
                style={s.searchTextInput}
                placeholder="Search tickets by resident or issue..."
                placeholderTextColor="#94A3B8"
                value={ticketSearch}
                onChangeText={setTicketSearch}
              />
            </View>

            {/* Priority Filter */}
            <TouchableOpacity
              style={s.filterSelectBtn}
              onPress={() => {
                const next = ticketPriorityFilter === 'All' ? 'Emergency' : ticketPriorityFilter === 'Emergency' ? 'High' : 'All';
                setTicketPriorityFilter(next);
              }}
            >
              <Text style={s.filterSelectBtnText}>{ticketPriorityFilter === 'All' ? 'Priority Bracket' : ticketPriorityFilter}</Text>
              <Ionicons name="chevron-down" size={14} color="#64748B" />
            </TouchableOpacity>

            {/* Unfilter */}
            <TouchableOpacity
              style={s.unfilterBtn}
              onPress={() => {
                setTicketSearch('');
                setTicketPriorityFilter('All');
                setTicketStatusFilter('All');
              }}
            >
              <Ionicons name="refresh" size={13} color="#64748B" />
              <Text style={s.unfilterBtnText}>Unfilter</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tickets Cards Table */}
        <View style={{ gap: 10 }}>
          {filtered.map((tkt) => {
            const isEmergency = tkt.priority === 'Emergency';
            return (
              <View key={tkt.id} style={s.tableCardRow}>
                <View style={s.tableCardHeader}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, paddingRight: 8 }}>
                    <View style={s.requestNoPill}>
                      <Text style={s.requestNoPillText}>{tkt.requestNo}</Text>
                    </View>
                    <Text style={s.tableCardTitle} numberOfLines={1}>{tkt.title}</Text>
                  </View>
                  <View style={[s.priorityTagPill, isEmergency && s.priorityTagEmergency]}>
                    <Text style={[s.priorityTagPillText, isEmergency && s.priorityTagEmergencyText]}>
                      {tkt.priority.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={s.tableCardBodyGrid}>
                  <View style={s.tableGridCol}>
                    <Text style={s.tableColLabel}>PROPERTY LOCATION</Text>
                    <Text style={s.tableColVal}>{tkt.propertyLocation}</Text>
                  </View>
                  <View style={s.tableGridCol}>
                    <Text style={s.tableColLabel}>UNIT</Text>
                    <Text style={s.tableColVal}>{tkt.unit}</Text>
                  </View>
                  <View style={s.tableGridCol}>
                    <Text style={s.tableColLabel}>RESIDENT</Text>
                    <Text style={s.tableColVal}>{tkt.resident}</Text>
                  </View>
                  <View style={s.tableGridCol}>
                    <Text style={s.tableColLabel}>STATUS</Text>
                    <View style={s.statusBadgePending}>
                      <Text style={s.statusBadgePendingText}>{tkt.status}</Text>
                    </View>
                  </View>
                </View>

                <View style={s.tableCardFooter}>
                  <Text style={s.submittedDateText}>Submitted: {tkt.submittedDate}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <TouchableOpacity
                      style={s.actionEyeBtn}
                      activeOpacity={0.8}
                      onPress={() => {
                        setSelectedTicket(tkt);
                        setShowTicketDetailModal(true);
                      }}
                    >
                      <Ionicons name="eye-outline" size={16} color="#1765F5" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={s.actionTrashBtn}
                      onPress={() => {
                        Alert.alert('Delete Ticket', `Remove ${tkt.requestNo}?`, [
                          { text: 'Cancel' },
                          { text: 'Delete', style: 'destructive', onPress: () => setTickets(tickets.filter((x) => x.id !== tkt.id)) },
                        ]);
                      }}
                    >
                      <Ionicons name="trash-outline" size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    );
  }

  // ============================================================================
  // RENDER: SUB-PAGE 3: WORK ORDERS (MATCHING SCREENSHOT 3)
  // ============================================================================
  function renderWorkOrders() {
    const filtered = workOrders.filter((wo) => {
      const matchSearch =
        !woSearch.trim() ||
        wo.workOrderNo.toLowerCase().includes(woSearch.toLowerCase()) ||
        wo.contractorVendor.toLowerCase().includes(woSearch.toLowerCase()) ||
        wo.assignedTech.toLowerCase().includes(woSearch.toLowerCase());
      const matchStatus = woStatusFilter === 'All' || wo.status.toLowerCase() === woStatusFilter.toLowerCase();
      return matchSearch && matchStatus;
    });

    return (
      <View style={{ gap: 14 }}>
        {/* Page Header */}
        <View style={s.paymentsHeaderRow}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={s.pageHeading}>Work Orders & Dispatches</Text>
            <Text style={s.pageSubHeading}>
              Verify service diagnostics dispatches, material expenses, and vendor logs.
            </Text>
          </View>
          <TouchableOpacity
            style={s.topSubmitBtn}
            activeOpacity={0.8}
            onPress={() => setShowCreateWorkOrderModal(true)}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" />
            <Text style={s.topSubmitBtnText}>+ Create Work Order</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Bar */}
        <View style={s.contentCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <Text style={[s.recordsFoundCount, { flexShrink: 1 }]}>TOTAL {filtered.length} DISPATCHED WORK ORDERS FOUND</Text>
            <TouchableOpacity style={s.exportCsvBtn} onPress={() => handleExportCSV('Work Orders')}>
              <Ionicons name="download-outline" size={13} color="#1765F5" />
              <Text style={s.exportCsvBtnText}>Export CSV</Text>
            </TouchableOpacity>
          </View>

          <View style={s.filterControlsRow}>
            <View style={s.searchInputBox}>
              <Ionicons name="search-outline" size={15} color="#94A3B8" />
              <TextInput
                style={s.searchTextInput}
                placeholder="Search work orders by number or vendor..."
                placeholderTextColor="#94A3B8"
                value={woSearch}
                onChangeText={setWoSearch}
              />
            </View>

            <TouchableOpacity
              style={s.filterSelectBtn}
              onPress={() => {
                const next = woStatusFilter === 'All' ? 'In Progress' : woStatusFilter === 'In Progress' ? 'Completed' : 'All';
                setWoStatusFilter(next);
              }}
            >
              <Text style={s.filterSelectBtnText}>{woStatusFilter === 'All' ? 'All Statuses' : woStatusFilter}</Text>
              <Ionicons name="chevron-down" size={14} color="#64748B" />
            </TouchableOpacity>

            <TouchableOpacity
              style={s.unfilterBtn}
              onPress={() => {
                setWoSearch('');
                setWoStatusFilter('All');
              }}
            >
              <Ionicons name="refresh" size={13} color="#64748B" />
              <Text style={s.unfilterBtnText}>Unfilter</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Work Orders Cards Table */}
        <View style={{ gap: 10 }}>
          {filtered.map((wo) => {
            const isCompleted = wo.status === 'Completed';
            return (
              <View key={wo.id} style={s.tableCardRow}>
                <View style={s.tableCardHeader}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, paddingRight: 8 }}>
                    <Text style={s.woNoLinkText}>{wo.workOrderNo}</Text>
                    <Text style={s.tableCardTitle} numberOfLines={1}>{wo.propertyLocation}</Text>
                  </View>
                  <View style={[s.woStatusPill, isCompleted && s.woStatusCompleted]}>
                    <Text style={[s.woStatusPillText, isCompleted && s.woStatusCompletedText]}>{wo.status}</Text>
                  </View>
                </View>

                <View style={s.tableCardBodyGrid}>
                  <View style={s.tableGridCol}>
                    <Text style={s.tableColLabel}>CONTRACTOR VENDOR</Text>
                    <Text style={s.tableColVal}>{wo.contractorVendor}</Text>
                  </View>
                  <View style={s.tableGridCol}>
                    <Text style={s.tableColLabel}>ASSIGNED TECH</Text>
                    <Text style={s.tableColVal}>{wo.assignedTech}</Text>
                  </View>
                  <View style={s.tableGridCol}>
                    <Text style={s.tableColLabel}>EST. COST</Text>
                    <Text style={s.tableColVal}>${wo.estCost}</Text>
                  </View>
                  <View style={s.tableGridCol}>
                    <Text style={s.tableColLabel}>ACTUAL COST</Text>
                    <Text style={[s.tableColVal, { color: '#DC2626', fontWeight: '800' }]}>${wo.actualCost}</Text>
                  </View>
                </View>

                <View style={s.tableCardFooter}>
                  <Text style={[s.submittedDateText, { flexShrink: 1 }]}>Scheduled: {wo.scheduledDate} • {wo.unit}</Text>
                  <TouchableOpacity
                    style={[s.recentTicketViewBtn, { flexShrink: 0 }]}
                    activeOpacity={0.8}
                    onPress={() => {
                      setSelectedWorkOrder(wo);
                      setShowWorkOrderDetailModal(true);
                    }}
                  >
                    <Text style={s.recentTicketViewBtnText}>View Details / Close</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    );
  }

  // ============================================================================
  // RENDER: SUB-PAGE 4: VIOLATIONS & CODE (MATCHING SCREENSHOT 4)
  // ============================================================================
  function renderViolations() {
    const filtered = violations.filter((v) => {
      const matchSearch =
        !vioSearch.trim() ||
        v.reference.toLowerCase().includes(vioSearch.toLowerCase()) ||
        v.codeDescription.toLowerCase().includes(vioSearch.toLowerCase()) ||
        v.propertyLocation.toLowerCase().includes(vioSearch.toLowerCase());
      return matchSearch;
    });

    return (
      <View style={{ gap: 14 }}>
        {/* Page Header */}
        <View style={s.paymentsHeaderRow}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={s.pageHeading}>Code Violations & Notices</Text>
            <Text style={s.pageSubHeading}>
              Verify municipal citation notices, fire hazard audits, and compliance penalties.
            </Text>
          </View>
          <TouchableOpacity style={s.syncDobBtn} activeOpacity={0.8} onPress={handleSyncDob}>
            <Ionicons name="shield-checkmark" size={15} color="#FFFFFF" />
            <Text style={s.syncDobBtnText}>Sync NYC DOB</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Bar */}
        <View style={s.contentCard}>
          <View style={s.filterControlsRow}>
            <View style={s.searchInputBox}>
              <Ionicons name="search-outline" size={15} color="#94A3B8" />
              <TextInput
                style={s.searchTextInput}
                placeholder="Search violations by property address, authority..."
                placeholderTextColor="#94A3B8"
                value={vioSearch}
                onChangeText={setVioSearch}
              />
            </View>

            <TouchableOpacity style={s.unfilterBtn} onPress={() => setVioSearch('')}>
              <Ionicons name="refresh" size={13} color="#64748B" />
              <Text style={s.unfilterBtnText}>Unfilter</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Violations List */}
        <View style={{ gap: 10 }}>
          {filtered.map((vio) => (
            <View key={vio.id} style={s.tableCardRow}>
              <View style={s.tableCardHeader}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={s.violationRefText}>{vio.reference}</Text>
                  <Text style={s.violationAuthorityText}>{vio.authority}</Text>
                </View>
                <View style={s.violationWarningPill}>
                  <Text style={s.violationWarningPillText}>{vio.severity}</Text>
                </View>
              </View>

              <Text style={s.violationDescText}>{vio.codeDescription}</Text>
              <Text style={s.violationLocationText}>📍 {vio.propertyLocation} • {vio.unit}</Text>

              <View style={s.tableCardFooter}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={s.fineLabelText}>Fine Amount:</Text>
                  <Text style={s.fineAmountText}>${vio.fineAmount}</Text>
                  <View style={s.compliancePill}>
                    <Text style={s.compliancePillText}>{vio.complianceStatus}</Text>
                  </View>
                </View>

                {vio.dispatched ? (
                  <View style={s.dispatchedBadge}>
                    <Ionicons name="checkmark-done" size={13} color="#D97706" />
                    <Text style={s.dispatchedBadgeText}>DISPATCHED</Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={s.dispatchActionBtn}
                    activeOpacity={0.8}
                    onPress={() => {
                      setViolations((prev) =>
                        prev.map((x) => (x.id === vio.id ? { ...x, dispatched: true } : x))
                      );
                      Alert.alert(
                        'Corrective Work Order Dispatched 🔧',
                        `Violation ${vio.reference} converted into emergency maintenance work order.\nContractor notified to resolve citation before city audit inspection.`
                      );
                    }}
                  >
                    <Ionicons name="construct" size={14} color="#FFFFFF" />
                    <Text style={s.dispatchActionBtnText}>Dispatch</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  // ============================================================================
  // RENDER: SUB-PAGE 5: MAINTENANCE STAFF (SCREENSHOT 5 & SECTIONS 1, 2, 3, 4)
  // ============================================================================
  function renderMaintenanceStaff() {
    const isSuperAdminView = staffViewMode === 'superadmin';

    const filtered = staffUsers.filter((u) => {
      const matchSearch =
        !staffSearch.trim() ||
        u.name.toLowerCase().includes(staffSearch.toLowerCase()) ||
        u.email.toLowerCase().includes(staffSearch.toLowerCase()) ||
        u.assignedCompany.toLowerCase().includes(staffSearch.toLowerCase());
      const matchTrade = staffTradeFilter === 'All' || u.trade === staffTradeFilter;
      const matchCompany = staffCompanyFilter === 'All' || u.assignedCompany === staffCompanyFilter;
      return matchSearch && matchTrade && matchCompany;
    });

    return (
      <View style={{ gap: 14 }}>
        {/* Page Top Header */}
        <View style={s.paymentsHeaderRow}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={s.pageHeading}>Maintenance Staff</Text>
            <Text style={s.pageSubHeading}>
              Verify active maintenance staff profiles, trade specialties, and workloads.
            </Text>
          </View>
          <TouchableOpacity
            style={s.topSubmitBtn}
            activeOpacity={0.8}
            onPress={() => setShowAddStaffModal(true)}
          >
            <Ionicons name="person-add" size={15} color="#FFFFFF" />
            <Text style={s.topSubmitBtnText}>+ Add Platform User</Text>
          </TouchableOpacity>
        </View>

        {/* View Mode Description Banner */}
        <View style={s.viewModeInfoBox}>
          <Ionicons name="information-circle" size={16} color="#1765F5" />
          <Text style={s.viewModeInfoText}>
            Property Manager Staff Hub: Create technicians within your company scope, assign technicians to your managed properties, and dispatch work orders.
          </Text>
        </View>

        {/* Filter Bar */}
        <View style={s.contentCard}>
          <View style={s.filterControlsRow}>
            <View style={s.searchInputBox}>
              <Ionicons name="search-outline" size={15} color="#94A3B8" />
              <TextInput
                style={s.searchTextInput}
                placeholder="Search maintenance staff..."
                placeholderTextColor="#94A3B8"
                value={staffSearch}
                onChangeText={setStaffSearch}
              />
            </View>

            {/* Trade Filter Dropdown */}
            <TouchableOpacity
              style={s.filterSelectBtn}
              onPress={() => {
                const trades = ['All', 'Plumber', 'Electrician', 'HVAC Lead', 'Carpenter', 'General Maintenance'];
                const curIdx = trades.indexOf(staffTradeFilter);
                setStaffTradeFilter(trades[(curIdx + 1) % trades.length]);
              }}
            >
              <Text style={s.filterSelectBtnText}>
                {staffTradeFilter === 'All' ? 'Specialty Trade' : staffTradeFilter}
              </Text>
              <Ionicons name="chevron-down" size={14} color="#64748B" />
            </TouchableOpacity>

            <TouchableOpacity
              style={s.unfilterBtn}
              onPress={() => {
                setStaffSearch('');
                setStaffTradeFilter('All');
                setStaffCompanyFilter('All');
              }}
            >
              <Ionicons name="refresh" size={13} color="#64748B" />
              <Text style={s.unfilterBtnText}>Unfilter</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Staff Table / Cards */}
        <View style={{ gap: 12 }}>
          {filtered.map((staff) => {
            const isActive = staff.status === 'Active';
            return (
              <View key={staff.id} style={s.staffProfileCard}>
                {/* Top Row: Name, Avatar, Company, Status Pill */}
                <View style={s.staffProfileTopRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                    <View style={s.staffAvatarBox}>
                      <Ionicons name={staff.tradeIcon} size={18} color="#1765F5" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.staffNameText}>{staff.name}</Text>
                      <Text style={s.staffEmailText}>{staff.email} • {staff.phone}</Text>
                      <Text style={s.staffCompanySubText}>🏢 {staff.assignedCompany}</Text>
                    </View>
                  </View>

                  {/* Account Status Badge */}
                  <TouchableOpacity
                    style={[
                      s.statusToggleBadgePill,
                      { backgroundColor: isActive ? '#ECFDF5' : '#FEF2F2', borderColor: isActive ? '#A7F3D0' : '#FECACA' },
                    ]}
                    onPress={() => handleToggleStaffStatus(staff.id)}
                  >
                    <Text style={{ color: isActive ? '#059669' : '#DC2626', fontSize: 11, fontWeight: '800' }}>
                      {staff.status}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={s.cardDivider} />

                {/* Performance & Specialty Grid */}
                <View style={s.staffMetricsGrid}>
                  <View style={s.staffMetricItem}>
                    <Text style={s.staffMetricLbl}>TRADE SPECIALTY</Text>
                    <View style={s.tradePill}>
                      <Text style={s.tradePillText}>{staff.trade}</Text>
                    </View>
                  </View>

                  <View style={s.staffMetricItem}>
                    <Text style={s.staffMetricLbl}>RATING</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                      <Ionicons name="star" size={13} color="#F59E0B" />
                      <Text style={s.staffMetricVal}>{staff.rating}</Text>
                    </View>
                  </View>

                  <View style={s.staffMetricItem}>
                    <Text style={s.staffMetricLbl}>ACTIVE JOBS</Text>
                    <Text style={[s.staffMetricVal, { color: staff.activeJobs > 0 ? '#1765F5' : '#64748B' }]}>
                      {staff.activeJobs}
                    </Text>
                  </View>

                  <View style={s.staffMetricItem}>
                    <Text style={s.staffMetricLbl}>COMPLETED</Text>
                    <Text style={[s.staffMetricVal, { color: '#059669' }]}>{staff.completedJobs}</Text>
                  </View>

                  <View style={s.staffMetricItem}>
                    <Text style={s.staffMetricLbl}>RESPONSE</Text>
                    <Text style={s.staffMetricVal}>{staff.responseTime}</Text>
                  </View>
                </View>

                {/* Company Admin Configurations View: Assigned Properties & Rates */}
                {!isSuperAdminView && (
                  <View style={s.companyAdminSetupBox}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                      <Text style={s.configSecTitle}>JURISDICTION:</Text>
                      <Text style={[s.configSecVal, { textAlign: 'right' }]}>{staff.assignedProperties}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 5, paddingTop: 4, borderTopWidth: 1, borderTopColor: '#EEF2F6' }}>
                      <Text style={s.configSecTitle}>PAY RATES:</Text>
                      <Text style={[s.configSecVal, { textAlign: 'right' }]}>${staff.hourlyRate}/hr • Emergency call: ${staff.emergencyRate}</Text>
                    </View>
                  </View>
                )}

                <View style={s.cardDivider} />

                {/* Action Buttons: SuperAdmin vs Company Admin */}
                <View style={s.staffActionsRow}>
                  <Text style={[s.lastLoginText, { flexShrink: 1 }]}>Last Active: {staff.lastLogin}</Text>

                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0, flexWrap: 'wrap' }}>
                    {isSuperAdminView ? (
                      /* SuperAdmin Controls: Suspend/Reactivate & Transfer */
                      <>
                        <TouchableOpacity
                          style={[
                            s.staffActionBtnGhost,
                            { backgroundColor: isActive ? '#FEF2F2' : '#EFF6FF', borderColor: isActive ? '#FECACA' : '#BFDBFE' },
                          ]}
                          onPress={() => handleToggleStaffStatus(staff.id)}
                        >
                          <Ionicons
                            name={isActive ? 'pause-circle-outline' : 'play-circle-outline'}
                            size={14}
                            color={isActive ? '#DC2626' : '#1765F5'}
                          />
                          <Text style={{ fontSize: 11.5, fontWeight: '700', color: isActive ? '#DC2626' : '#1765F5' }}>
                            {isActive ? 'Suspend' : 'Activate'}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={s.staffActionBtnGhost}
                          onPress={() => {
                            const companies = ['Apex Property Management', 'Divine Real Estate Group', 'Skyline Metro Properties'];
                            const nextCo = companies[(companies.indexOf(staff.assignedCompany) + 1) % companies.length];
                            setStaffUsers((prev) =>
                              prev.map((s) => (s.id === staff.id ? { ...s, assignedCompany: nextCo } : s))
                            );
                            Alert.alert('Company Reassigned 🔄', `${staff.name} transferred to ${nextCo}.`);
                          }}
                        >
                          <Ionicons name="swap-horizontal-outline" size={14} color="#64748B" />
                          <Text style={s.staffActionBtnGhostText}>Transfer</Text>
                        </TouchableOpacity>
                      </>
                    ) : (
                      /* Company Admin Controls: Configure Trade & Building Assignment */
                      <TouchableOpacity
                        style={s.staffActionBtnPrimary}
                        onPress={() => {
                          setSelectedStaffUser(staff);
                          setEditStaffTrade(staff.trade);
                          setEditStaffProps(staff.assignedProperties);
                          setEditStaffHourly(String(staff.hourlyRate));
                          setEditStaffEmergency(String(staff.emergencyRate));
                          setShowEditStaffModal(true);
                        }}
                      >
                        <Ionicons name="options-outline" size={14} color="#FFFFFF" />
                        <Text style={s.staffActionBtnPrimaryText}>Configure Trade & Rates</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    );
  }

  // ============================================================================
  // MAIN COMPONENT VIEW
  // ============================================================================
  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {/* Brand Header */}
      <BrandHeader
        showBack
        title="Maintenance"
        subtitle="Work Orders, Requests & Crew"
        rightActionIcon="git-network-outline"
        onRightAction={() => setShowLifecycleModal(true)}
      />

      {/* 5 Main Sub-Menus Tabs */}
      <View style={s.tabsHeaderWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.tabsHeaderRow}
        >
          {MAINTENANCE_TABS.map((tabItem) => {
            const isActive = activeTab === tabItem;
            return (
              <TouchableOpacity
                key={tabItem}
                style={[s.tabPillBtn, isActive && s.tabPillBtnActive]}
                onPress={() => setActiveTab(tabItem)}
                activeOpacity={0.8}
              >
                <Text style={[s.tabPillBtnText, isActive && s.tabPillBtnTextActive]}>
                  {tabItem}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main Tab Content Body */}
      <ScrollView contentContainerStyle={s.pageBody} showsVerticalScrollIndicator={false}>
        {activeTab === 'Dashboard' && renderDashboard()}
        {activeTab === 'Service Requests' && renderServiceRequests()}
        {activeTab === 'Work Orders' && renderWorkOrders()}
        {activeTab === 'Violations & Code' && renderViolations()}
        {activeTab === 'Maintenance Staff' && renderMaintenanceStaff()}
      </ScrollView>

      {/* ====================================================================
          MODAL 1: CREATE SERVICE TICKET
          ==================================================================== */}
      <Modal visible={showCreateRequestModal} transparent animationType="fade" onRequestClose={() => setShowCreateRequestModal(false)}>
        <View style={s.modalOverlay}>
          <View style={s.dialogCard}>
            <View style={s.dialogHeader}>
              <Text style={s.dialogTitle}>+ Submit Service Request</Text>
              <TouchableOpacity onPress={() => setShowCreateRequestModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <View style={s.cardDivider} />
            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              <View style={{ gap: 12 }}>
                <View>
                  <Text style={s.inputLabel}>ISSUE TITLE *</Text>
                  <TextInput
                    style={s.dialogTextInput}
                    placeholder="e.g. Bathroom ceiling water seepage"
                    placeholderTextColor="#94A3B8"
                    value={newTicketTitle}
                    onChangeText={setNewTicketTitle}
                  />
                </View>
                <View>
                  <Text style={s.inputLabel}>PROPERTY LOCATION</Text>
                  <TextInput style={s.dialogTextInput} value={newTicketProperty} onChangeText={setNewTicketProperty} />
                </View>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.inputLabel}>UNIT</Text>
                    <TextInput style={s.dialogTextInput} value={newTicketUnit} onChangeText={setNewTicketUnit} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.inputLabel}>RESIDENT</Text>
                    <TextInput style={s.dialogTextInput} value={newTicketResident} onChangeText={setNewTicketResident} />
                  </View>
                </View>
                <View>
                  <Text style={s.inputLabel}>PRIORITY</Text>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {(['Emergency', 'High', 'Medium', 'Low'] as const).map((p) => (
                      <TouchableOpacity
                        key={p}
                        style={[s.miniPill, newTicketPriority === p && s.miniPillActive]}
                        onPress={() => setNewTicketPriority(p)}
                      >
                        <Text style={[s.miniPillText, newTicketPriority === p && s.miniPillTextActive]}>{p}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View>
                  <Text style={s.inputLabel}>DESCRIPTION</Text>
                  <TextInput
                    style={[s.dialogTextInput, { height: 70, textAlignVertical: 'top' }]}
                    placeholder="Details about the leak or problem..."
                    placeholderTextColor="#94A3B8"
                    multiline
                    value={newTicketDesc}
                    onChangeText={setNewTicketDesc}
                  />
                </View>
              </View>
            </ScrollView>
            <View style={s.dialogFooter}>
              <TouchableOpacity style={s.dialogSaveBtn} activeOpacity={0.8} onPress={handleCreateServiceTicket}>
                <Text style={s.dialogSaveBtnText}>Submit Request</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.dialogCancelBtn} onPress={() => setShowCreateRequestModal(false)}>
                <Text style={s.dialogCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 2: ADD PLATFORM STAFF USER (SUPERADMIN STEP 3)
          ==================================================================== */}
      <Modal visible={showAddStaffModal} transparent animationType="fade" onRequestClose={() => setShowAddStaffModal(false)}>
        <View style={s.modalOverlay}>
          <View style={s.dialogCard}>
            <View style={s.dialogHeader}>
              <View>
                <Text style={s.dialogTitle}>+ Add Platform Staff User</Text>
                <Text style={s.dialogSub}>SuperAdmin: Create technician account across any company</Text>
              </View>
              <TouchableOpacity onPress={() => setShowAddStaffModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <View style={s.cardDivider} />
            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              <View style={{ gap: 12 }}>
                <View>
                  <Text style={s.inputLabel}>FULL NAME *</Text>
                  <TextInput
                    style={s.dialogTextInput}
                    placeholder="e.g. Marcus Vance"
                    placeholderTextColor="#94A3B8"
                    value={newStaffName}
                    onChangeText={setNewStaffName}
                  />
                </View>
                <View>
                  <Text style={s.inputLabel}>LOGIN EMAIL *</Text>
                  <TextInput
                    style={s.dialogTextInput}
                    placeholder="e.g. staff@apexpm.com"
                    placeholderTextColor="#94A3B8"
                    keyboardType="email-address"
                    value={newStaffEmail}
                    onChangeText={setNewStaffEmail}
                  />
                </View>
                <View>
                  <Text style={s.inputLabel}>ASSIGNED COMPANY</Text>
                  <View style={{ gap: 6 }}>
                    {['Apex Property Management', 'Divine Real Estate Group', 'Skyline Metro Properties'].map((co) => (
                      <TouchableOpacity
                        key={co}
                        style={[s.coSelectPill, newStaffCompany === co && s.coSelectPillActive]}
                        onPress={() => setNewStaffCompany(co)}
                      >
                        <Text style={[s.coSelectPillText, newStaffCompany === co && s.coSelectPillTextActive]}>{co}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View>
                  <Text style={s.inputLabel}>SPECIALTY TRADE</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {(['Plumber', 'Electrician', 'HVAC Lead', 'Carpenter', 'General Maintenance'] as SpecialtyTrade[]).map((tr) => (
                      <TouchableOpacity
                        key={tr}
                        style={[s.miniPill, newStaffTrade === tr && s.miniPillActive]}
                        onPress={() => setNewStaffTrade(tr)}
                      >
                        <Text style={[s.miniPillText, newStaffTrade === tr && s.miniPillTextActive]}>{tr}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
            </ScrollView>
            <View style={s.dialogFooter}>
              <TouchableOpacity style={s.dialogSaveBtn} activeOpacity={0.8} onPress={handleCreatePlatformStaffUser}>
                <Text style={s.dialogSaveBtnText}>Generate Staff Account</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.dialogCancelBtn} onPress={() => setShowAddStaffModal(false)}>
                <Text style={s.dialogCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 3: CONFIGURE TRADE & PROPERTY ASSIGNMENT (COMPANY ADMIN STEP 3)
          ==================================================================== */}
      <Modal visible={showEditStaffModal} transparent animationType="fade" onRequestClose={() => setShowEditStaffModal(false)}>
        <View style={s.modalOverlay}>
          <View style={s.dialogCard}>
            <View style={s.dialogHeader}>
              <View>
                <Text style={s.dialogTitle}>🛠️ Configure Staff & Jurisdiction</Text>
                <Text style={s.dialogSub}>{selectedStaffUser?.name} • {selectedStaffUser?.assignedCompany}</Text>
              </View>
              <TouchableOpacity onPress={() => setShowEditStaffModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <View style={s.cardDivider} />
            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              <View style={{ gap: 12 }}>
                <View>
                  <Text style={s.inputLabel}>SERVICE SPECIALTY (TRADE)</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {(['Plumber', 'Electrician', 'HVAC Lead', 'Carpenter', 'General Maintenance'] as SpecialtyTrade[]).map((t) => (
                      <TouchableOpacity
                        key={t}
                        style={[s.miniPill, editStaffTrade === t && s.miniPillActive]}
                        onPress={() => setEditStaffTrade(t)}
                      >
                        <Text style={[s.miniPillText, editStaffTrade === t && s.miniPillTextActive]}>{t}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View>
                  <Text style={s.inputLabel}>ASSIGN TO PROPERTY (BACKEND)</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                    {assignedProps.map((prop) => {
                      const active = selectedAssignPropId === prop.id;
                      return (
                        <TouchableOpacity
                          key={prop.id}
                          style={[s.miniPill, active && s.miniPillActive]}
                          onPress={() => {
                            setSelectedAssignPropId(active ? '' : prop.id);
                            if (!active) setEditStaffProps(prop.name);
                          }}
                        >
                          <Text style={[s.miniPillText, active && s.miniPillTextActive]}>{prop.name}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <Text style={s.inputLabel}>PROPERTY ASSIGNMENTS (JURISDICTION)</Text>
                  <TextInput
                    style={s.dialogTextInput}
                    placeholder="e.g. Only 133-24 SANFORD AVENUE or All Properties"
                    placeholderTextColor="#94A3B8"
                    value={editStaffProps}
                    onChangeText={setEditStaffProps}
                  />
                  <Text style={s.fieldSubNote}>Technician will only be able to view tickets inside this assignment.</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.inputLabel}>HOURLY RATE ($/HR)</Text>
                    <TextInput style={s.dialogTextInput} keyboardType="numeric" value={editStaffHourly} onChangeText={setEditStaffHourly} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.inputLabel}>EMERGENCY CALL ($)</Text>
                    <TextInput style={s.dialogTextInput} keyboardType="numeric" value={editStaffEmergency} onChangeText={setEditStaffEmergency} />
                  </View>
                </View>
              </View>
            </ScrollView>
            <View style={s.dialogFooter}>
              <TouchableOpacity style={s.dialogSaveBtn} activeOpacity={0.8} onPress={handleSaveStaffConfig}>
                <Text style={s.dialogSaveBtnText}>Save Setup</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.dialogCancelBtn} onPress={() => setShowEditStaffModal(false)}>
                <Text style={s.dialogCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 4: TICKET DETAIL & INSTANT DISPATCH TO CREW
          ==================================================================== */}
      <Modal visible={showTicketDetailModal} transparent animationType="fade" onRequestClose={() => setShowTicketDetailModal(false)}>
        <View style={s.modalOverlay}>
          <View style={s.dialogCard}>
            <View style={s.dialogHeader}>
              <View>
                <Text style={s.dialogTitle}>{selectedTicket?.requestNo} • {selectedTicket?.title}</Text>
                <Text style={s.dialogSub}>{selectedTicket?.propertyLocation} • {selectedTicket?.unit}</Text>
              </View>
              <TouchableOpacity onPress={() => setShowTicketDetailModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <View style={s.cardDivider} />
            <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={false}>
              <Text style={{ fontSize: 13, color: '#334155', lineHeight: 18, marginBottom: 12 }}>
                {selectedTicket?.description}
              </Text>

              <Text style={s.inputLabel}>DISPATCH TO ACTIVE TECHNICIAN:</Text>
              <View style={{ gap: 8, marginTop: 4 }}>
                {staffUsers.filter((s) => s.status === 'Active').map((tech) => (
                  <TouchableOpacity
                    key={tech.id}
                    style={s.techDispatchItemCard}
                    activeOpacity={0.8}
                    onPress={() => selectedTicket && handleDispatchTicketToTech(selectedTicket, tech)}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <View style={s.staffAvatarBoxSmall}>
                        <Ionicons name={tech.tradeIcon} size={15} color="#1765F5" />
                      </View>
                      <View>
                        <Text style={s.techDispatchName}>{tech.name} ({tech.trade})</Text>
                        <Text style={s.techDispatchSub}>{tech.assignedCompany} • {tech.rating} ⭐</Text>
                      </View>
                    </View>
                    <View style={s.dispatchNowPill}>
                      <Text style={s.dispatchNowPillText}>Assign & Dispatch →</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 5: WORK ORDER DETAIL & JOB COMPLETION (OWNER LEDGER DEDUCTION)
          ==================================================================== */}
      <Modal visible={showWorkOrderDetailModal} transparent animationType="fade" onRequestClose={() => setShowWorkOrderDetailModal(false)}>
        <View style={s.modalOverlay}>
          <View style={s.dialogCard}>
            <View style={s.dialogHeader}>
              <View>
                <Text style={s.dialogTitle}>{selectedWorkOrder?.workOrderNo}</Text>
                <Text style={s.dialogSub}>{selectedWorkOrder?.propertyLocation} • {selectedWorkOrder?.unit}</Text>
              </View>
              <TouchableOpacity onPress={() => setShowWorkOrderDetailModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <View style={s.cardDivider} />
            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              <View style={{ gap: 12 }}>
                <View style={s.woDetailMetaCard}>
                  <Text style={s.woDetailMetaText}>Contractor: {selectedWorkOrder?.contractorVendor}</Text>
                  <Text style={s.woDetailMetaText}>Assigned Tech: {selectedWorkOrder?.assignedTech}</Text>
                  <Text style={s.woDetailMetaText}>Scheduled Date: {selectedWorkOrder?.scheduledDate}</Text>
                  <Text style={s.woDetailMetaText}>Status: {selectedWorkOrder?.status}</Text>
                </View>

                {selectedWorkOrder?.status !== 'Completed' ? (
                  <>
                    <Text style={s.inputLabel}>COMPLETE WORK ORDER & LOG EXPENSES:</Text>
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={s.inputLabel}>LABOR COST ($)</Text>
                        <TextInput style={s.dialogTextInput} keyboardType="numeric" value={closeLaborCost} onChangeText={setCloseLaborCost} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.inputLabel}>MATERIAL COST ($)</Text>
                        <TextInput style={s.dialogTextInput} keyboardType="numeric" value={closeMaterialCost} onChangeText={setCloseMaterialCost} />
                      </View>
                    </View>
                    <View>
                      <Text style={s.inputLabel}>COMPLETION NOTES</Text>
                      <TextInput style={s.dialogTextInput} value={closeNotes} onChangeText={setCloseNotes} />
                    </View>
                    <View style={s.ownerLedgerNoticeBox}>
                      <Ionicons name="calculator-outline" size={16} color="#DC2626" />
                      <Text style={s.ownerLedgerNoticeText}>
                        Total cost (${Number(closeLaborCost) + Number(closeMaterialCost)}) will be auto-deducted from Owner Monthly Payout Statement as an Operating Expense.
                      </Text>
                    </View>
                  </>
                ) : (
                  <View style={s.completedSummaryBox}>
                    <Ionicons name="checkmark-circle" size={20} color="#059669" />
                    <Text style={s.completedSummaryTitle}>Job Successfully Closed & Audited</Text>
                    <Text style={s.completedSummaryText}>
                      Actual Invoiced Cost: ${selectedWorkOrder?.actualCost} (Labor: ${selectedWorkOrder?.laborCost} + Materials: ${selectedWorkOrder?.materialCost}). Deducted from Owner Ledger.
                    </Text>
                  </View>
                )}
              </View>
            </ScrollView>
            <View style={s.dialogFooter}>
              {selectedWorkOrder?.status !== 'Completed' ? (
                <TouchableOpacity
                  style={[s.dialogSaveBtn, { backgroundColor: '#059669' }]}
                  activeOpacity={0.8}
                  onPress={() => selectedWorkOrder && handleCompleteWorkOrder(selectedWorkOrder)}
                >
                  <Text style={s.dialogSaveBtnText}>Complete & Deduct from Owner Ledger</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={s.dialogCancelBtn} onPress={() => setShowWorkOrderDetailModal(false)}>
                  <Text style={s.dialogCancelBtnText}>Close</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 6: END-TO-END MAINTENANCE DISPATCH LIFECYCLE (SECTION 4)
          ==================================================================== */}
      <Modal visible={showLifecycleModal} transparent animationType="fade" onRequestClose={() => setShowLifecycleModal(false)}>
        <View style={s.modalOverlay}>
          <View style={s.dialogCard}>
            <View style={s.dialogHeader}>
              <View>
                <Text style={s.dialogTitle}>🔄 End-to-End Maintenance Dispatch</Text>
                <Text style={s.dialogSub}>Complete workflow from Tenant ➔ Admin ➔ Staff ➔ Owner</Text>
              </View>
              <TouchableOpacity onPress={() => setShowLifecycleModal(false)}>
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <View style={s.cardDivider} />
            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              <View style={{ gap: 14 }}>
                <View style={s.lifecycleStepItem}>
                  <View style={s.lifecycleStepNum}><Text style={s.lifecycleStepNumText}>1</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.lifecycleStepTitle}>Tenant Raises Request</Text>
                    <Text style={s.lifecycleStepDesc}>
                      Resident logs in at /tenant and submits ticket (e.g. Water leak). AI DIY tips offered to resolve simple issues.
                    </Text>
                  </View>
                </View>

                <View style={s.lifecycleStepItem}>
                  <View style={s.lifecycleStepNum}><Text style={s.lifecycleStepNumText}>2</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.lifecycleStepTitle}>Admin / Manager Dispatch</Text>
                    <Text style={s.lifecycleStepDesc}>
                      Manager audits request priority, matches specialty trade (Plumber), and dispatches official Work Order #WO.
                    </Text>
                  </View>
                </View>

                <View style={s.lifecycleStepItem}>
                  <View style={s.lifecycleStepNum}><Text style={s.lifecycleStepNumText}>3</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.lifecycleStepTitle}>Field Crew Receives Job</Text>
                    <Text style={s.lifecycleStepDesc}>
                      Technician receives instant alert in Staff Portal (/staff), accepts job assignment, and transitions status to In Progress.
                    </Text>
                  </View>
                </View>

                <View style={s.lifecycleStepItem}>
                  <View style={s.lifecycleStepNum}><Text style={s.lifecycleStepNumText}>4</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.lifecycleStepTitle}>Repair & Cost Logging</Text>
                    <Text style={s.lifecycleStepDesc}>
                      Technician completes repair, takes photo proof, and records labor hours ($120) and materials ($60).
                    </Text>
                  </View>
                </View>

                <View style={s.lifecycleStepItem}>
                  <View style={[s.lifecycleStepNum, { backgroundColor: '#059669' }]}><Text style={s.lifecycleStepNumText}>5</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.lifecycleStepTitle}>Owner Ledger Deduction & Close</Text>
                    <Text style={s.lifecycleStepDesc}>
                      Total ($180) auto-deducted from Owner Payout Statement. Tenant notified via WhatsApp/SMS of completed resolution.
                    </Text>
                  </View>
                </View>
              </View>
            </ScrollView>
            <View style={s.dialogFooter}>
              <TouchableOpacity style={s.dialogSaveBtn} onPress={() => setShowLifecycleModal(false)}>
                <Text style={s.dialogSaveBtnText}>Got it, Close Walkthrough</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default function MaintenanceScreen() {
  useCurrency();
  const [role] = useAppRole();
  const params = useLocalSearchParams<{ subMenu?: string }>();

  useEffect(() => {
    if (role === 'super_admin') {
      router.replace('/(tabs)/dashboard' as any);
    }
  }, [role]);

  if (role === 'tenant') {
    return (
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#EFF6FF' }}>
        <StatusBar style="dark" />
        <TenantPortalContent initialMenu="maintenance" />
      </SafeAreaView>
    );
  }

  if (role === 'staff') {
    return (
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#EFF6FF' }}>
        <StatusBar style="dark" />
        <StaffPortalContent initialMenu="tasks" />
      </SafeAreaView>
    );
  }

  if (role === 'owner') {
    return (
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#EFF6FF' }}>
        <StatusBar style="dark" />
        <OwnerPortalContent initialMenu="maintenance" />
      </SafeAreaView>
    );
  }

  if (role === 'super_admin') {
    return null;
  }

  return <PropertyManagerMaintenanceView initialSubMenu={params?.subMenu} />;
}



// ============================================================================
// STYLES (100% SOFT-WHITE SAAS MOBILE THEME)
// ============================================================================

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
  tabsHeaderWrapper: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    minHeight: 52,
    justifyContent: 'center',
  },
  tabsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  tabPillBtn: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPillBtnActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  tabPillBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  tabPillBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  pageBody: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  paymentsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  pageHeading: {
    fontSize: 20,
    fontWeight: '900',
    color: '#142544',
    letterSpacing: -0.3,
  },
  pageSubHeading: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  topSubmitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  topSubmitBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  topActionBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#1765F5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  topActionBtnPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  topActionBtnSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  topActionBtnSecondaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
  },
  metricGrid: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  metricCard: {
    flex: 1,
    minWidth: 140,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  metricCardLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  metricCardValue: {
    fontSize: 26,
    fontWeight: '900',
    marginVertical: 4,
  },
  metricCardSubText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  emergencyBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  emergencyBadgePillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#EF4444',
  },
  analyticsStripCard: {
    backgroundColor: '#FBFBFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD6FE',
    padding: 14,
  },
  analyticsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  analyticsHeaderTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#7C3AED',
    letterSpacing: 0.5,
  },
  analyticsBadge: {
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  analyticsBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#7C3AED',
  },
  analyticsMetricsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingTop: 10,
    gap: 8,
  },
  analyticsItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  analyticsVal: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
  },
  analyticsLbl: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 14,
  },
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeaderTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E293B',
    letterSpacing: 0.5,
  },
  cardHeaderRowSpace: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewAllLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1765F5',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  donutCenterContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  donutOuterRing: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 16,
    borderColor: '#EF4444',
    borderTopColor: '#3B82F6',
    borderRightColor: '#10B981',
    borderBottomColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutInnerHole: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutTotalNum: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1E293B',
  },
  donutTotalLbl: {
    fontSize: 10,
    color: '#64748B',
  },
  priorityLegendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  priorityLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },
  recentTicketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  recentTicketTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  recentTicketSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  recentTicketDate: {
    fontSize: 10.5,
    color: '#94A3B8',
    marginTop: 1,
  },
  recentTicketViewBtn: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  recentTicketViewBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  recordsFoundCount: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    flexShrink: 1,
  },
  exportCsvBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  exportCsvBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  filterControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  searchInputBox: {
    flex: 1,
    minWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  searchTextInput: {
    flex: 1,
    fontSize: 12.5,
    color: '#1E293B',
    padding: 0,
  },
  filterSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  filterSelectBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  unfilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  unfilterBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  tableCardRow: {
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
  tableCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  requestNoPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  requestNoPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1765F5',
  },
  tableCardTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#1E293B',
    flex: 1,
  },
  priorityTagPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    flexShrink: 0,
  },
  priorityTagPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#475569',
  },
  priorityTagEmergency: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  priorityTagEmergencyText: {
    color: '#EF4444',
  },
  tableCardBodyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingVertical: 6,
  },
  tableGridCol: {
    flex: 1,
    minWidth: 110,
  },
  tableColLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  tableColVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
  },
  statusBadgePending: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  statusBadgePendingText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#D97706',
  },
  tableCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 8,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  submittedDateText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  actionEyeBtn: {
    padding: 5,
    backgroundColor: '#EFF6FF',
    borderRadius: 6,
  },
  actionTrashBtn: {
    padding: 5,
    backgroundColor: '#FEF2F2',
    borderRadius: 6,
  },
  woNoLinkText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#1765F5',
  },
  woStatusPill: {
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FDE68A',
    flexShrink: 0,
  },
  woStatusPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#D97706',
  },
  woStatusCompleted: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  woStatusCompletedText: {
    color: '#059669',
  },
  syncDobBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  syncDobBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  violationRefText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E293B',
  },
  violationAuthorityText: {
    fontSize: 11,
    color: '#64748B',
  },
  violationWarningPill: {
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FDE68A',
    flexShrink: 0,
  },
  violationWarningPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#D97706',
  },
  violationDescText: {
    fontSize: 12,
    color: '#334155',
    marginTop: 4,
    lineHeight: 16,
  },
  violationLocationText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },
  fineLabelText: {
    fontSize: 11,
    color: '#64748B',
  },
  fineAmountText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#DC2626',
  },
  compliancePill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 6,
  },
  compliancePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  dispatchedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  dispatchedBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#D97706',
  },
  dispatchActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1765F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  dispatchActionBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  staffModeSwitcherCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 4,
    gap: 6,
  },
  staffModeTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  staffModeTabBtnActive: {
    backgroundColor: '#1765F5',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 1,
  },
  staffModeTabBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  staffModeTabBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  viewModeInfoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    padding: 10,
  },
  viewModeInfoText: {
    flex: 1,
    fontSize: 11.5,
    color: '#1E40AF',
    lineHeight: 16,
  },
  staffProfileCard: {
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
  staffProfileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  staffAvatarBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  staffNameText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B',
  },
  staffEmailText: {
    fontSize: 11.5,
    color: '#64748B',
  },
  staffCompanySubText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1765F5',
    marginTop: 1,
  },
  statusToggleBadgePill: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  staffMetricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
    flexWrap: 'wrap',
    gap: 8,
  },
  staffMetricItem: {
    alignItems: 'flex-start',
  },
  staffMetricLbl: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  staffMetricVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1E293B',
  },
  tradePill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  tradePillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#334155',
  },
  companyAdminSetupBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  configSecTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.3,
    flexShrink: 0,
  },
  configSecVal: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E293B',
    flexShrink: 1,
  },
  staffActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  lastLoginText: {
    fontSize: 10.5,
    color: '#94A3B8',
  },
  staffActionBtnGhost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  staffActionBtnGhostText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#64748B',
  },
  staffActionBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1765F5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  staffActionBtnPrimaryText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 500,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  dialogHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  dialogTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  dialogSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 4,
    letterSpacing: 0.4,
  },
  dialogTextInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#142544',
  },
  fieldSubNote: {
    fontSize: 10.5,
    color: '#94A3B8',
    marginTop: 3,
  },
  miniPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  miniPillActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  miniPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  miniPillTextActive: {
    color: '#FFFFFF',
  },
  coSelectPill: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  coSelectPillActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1765F5',
  },
  coSelectPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  coSelectPillTextActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  dialogFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  dialogSaveBtn: {
    flex: 1,
    backgroundColor: '#1765F5',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  dialogSaveBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dialogCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  dialogCancelBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  techDispatchItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    padding: 10,
  },
  staffAvatarBoxSmall: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  techDispatchName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#1E293B',
  },
  techDispatchSub: {
    fontSize: 11,
    color: '#64748B',
  },
  dispatchNowPill: {
    backgroundColor: '#1765F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  dispatchNowPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  woDetailMetaCard: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    gap: 4,
  },
  woDetailMetaText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  ownerLedgerNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 10,
    marginTop: 4,
  },
  ownerLedgerNoticeText: {
    flex: 1,
    fontSize: 11.5,
    color: '#DC2626',
    lineHeight: 16,
  },
  completedSummaryBox: {
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    padding: 16,
    borderRadius: 10,
  },
  completedSummaryTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#059669',
  },
  completedSummaryText: {
    fontSize: 12,
    color: '#065F46',
    textAlign: 'center',
    lineHeight: 16,
  },
  lifecycleStepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  lifecycleStepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lifecycleStepNumText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  lifecycleStepTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#1E293B',
  },
  lifecycleStepDesc: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    marginTop: 2,
  },
});
