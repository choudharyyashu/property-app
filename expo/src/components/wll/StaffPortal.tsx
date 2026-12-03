import React, { useState, useEffect } from 'react';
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
  Linking,
  Image,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { roleStore, StaffPortalMenu } from '@/store/roleStore';
import { drawerStore } from '@/store/drawerStore';
import { apiFetch } from '@/config/api';

// ============================================================================
// STAFF / MAINTENANCE TECHNICIAN DATA TYPES & MODELS
// ============================================================================

export type TaskPriority = 'Urgent' | 'High' | 'Medium' | 'Low';
export type TaskStatus = 'New' | 'Assigned' | 'In Progress' | 'Completed' | 'Rejected';
export type TaskCategory =
  | 'Plumbing'
  | 'HVAC / AC'
  | 'Electrical'
  | 'Appliances'
  | 'Carpentry'
  | 'General';

export interface StaffTask {
  id: string;
  woNumber: string; // e.g. "WO-0042"
  title: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  property: string;
  unit: string;
  tenantName: string;
  tenantPhone: string;
  tenantEmail: string;
  preferredTime: string;
  scheduledDate: string;
  estimatedBudget: number;
  actualCost?: number;
  extraExpenses?: number;
  resolutionNotes?: string;
  rejectionReason?: string;
  description: string;
  createdAt: string;
  completedAt?: string;
  canEnterWithoutTenant: boolean;
  partsUsed?: string[];
  startedAt?: string;
  photos?: string[];
}

export interface TechProfile {
  name: string;
  specialty: string;
  phone: string;
  email: string;
  licenseNumber: string;
  rating: number;
  totalJobs: number;
  avgResponseMins: number;
  emergencyContact: string;
  securityRole?: string;
  assignedProperties?: string;
  joinedDate?: string;
}

// Initial Comprehensive Work Orders (Real-world maintenance dataset)
const INITIAL_STAFF_TASKS: StaffTask[] = [
  {
    id: 'wo-1045',
    woNumber: 'WO-1045',
    title: 'Water Pipe Burst Under Kitchen Sink',
    category: 'Plumbing',
    priority: 'Urgent',
    status: 'In Progress',
    property: 'Stark 007',
    unit: 'Unit Room2',
    tenantName: 'Sarah Jenkins',
    tenantPhone: '(555) 601-3829',
    tenantEmail: 'sarah.j@gmail.com',
    preferredTime: 'Tomorrow Morning',
    scheduledDate: 'Today, 2:00 PM',
    estimatedBudget: 120,
    description: 'Continuous water leaking from main pipe under the sink.',
    createdAt: 'Today, 01:15 PM',
    startedAt: 'Today, 01:45 PM',
    canEnterWithoutTenant: true,
    partsUsed: ['Copper Slip Gasket', 'Compression Angle Stop Valve'],
    photos: [
      'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=400&q=80',
    ],
  },
  {
    id: 'wo-1046',
    woNumber: 'WO-1046',
    title: 'Kitchen Faucet Cartridge Replacement',
    category: 'Plumbing',
    priority: 'Medium',
    status: 'Assigned',
    property: 'Sunset Gardens Luxury Living',
    unit: 'Unit 104 • 1st Floor',
    tenantName: 'Marcus Vance',
    tenantPhone: '(555) 714-2209',
    tenantEmail: 'marcus.v@skylineapartments.com',
    preferredTime: 'Today Afternoon (2 PM - 5 PM)',
    scheduledDate: 'Today, 4:00 PM',
    estimatedBudget: 85,
    description: 'Dripping hot water faucet in kitchen basin. Tenant reports worn cartridge.',
    createdAt: 'Today, 11:30 AM',
    canEnterWithoutTenant: false,
  },
  {
    id: 'wo-1048',
    woNumber: 'WO-1048',
    title: 'Main Circuit Breaker Tripping Repeatedly',
    category: 'Electrical',
    priority: 'High',
    status: 'New',
    property: 'Stark 007',
    unit: 'Unit Room1',
    tenantName: 'Elena Rostova',
    tenantPhone: '(555) 829-4401',
    tenantEmail: 'elena.rostova@oakridgemgmt.com',
    preferredTime: 'Morning 10 AM',
    scheduledDate: 'Tomorrow, 10:00 AM',
    estimatedBudget: 95,
    description: 'Kitchen GFI circuit trips whenever heavy appliances run.',
    createdAt: 'Today, 12:45 PM',
    canEnterWithoutTenant: true,
  },
  {
    id: 'wo-1042',
    woNumber: 'WO-1042',
    title: 'AC Unit Not Cooling - Leaking Water',
    category: 'HVAC / AC',
    priority: 'High',
    status: 'Completed',
    property: 'Stark 007',
    unit: 'Unit Room2',
    tenantName: 'Sarah Jenkins',
    tenantPhone: '(555) 601-3829',
    tenantEmail: 'sarah.j@gmail.com',
    preferredTime: 'Morning 9 AM - 12 PM',
    scheduledDate: '15 Oct 2026',
    estimatedBudget: 150,
    actualCost: 145,
    extraExpenses: 20,
    resolutionNotes:
      'Replaced coolant drain pipe and cleaned air filter. Cooling verified at 21°C.',
    description:
      'Water leaking from indoor evaporator coil and blowing warm air. Tenant requested urgent inspection.',
    createdAt: '15 Oct 2026, 09:30 AM',
    startedAt: '15 Oct 2026, 11:15 AM',
    completedAt: '15 Oct 2026, 01:45 PM',
    canEnterWithoutTenant: true,
    partsUsed: ['Coolant Drain Pipe (3/4" PVC)', 'High-Flow Air Filter'],
    photos: [
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=400&q=80',
    ],
  },
  {
    id: 'wo-1036',
    woNumber: 'WO-1036',
    title: 'Main Circuit Sub-Panel Rewiring',
    category: 'Electrical',
    priority: 'Urgent',
    status: 'Rejected',
    property: 'Sunset Gardens Luxury Living',
    unit: 'Building A • Sub-Level 1',
    tenantName: 'Facility Dispatch',
    tenantPhone: '(555) 912-7001',
    tenantEmail: 'dispatch@sunsetgardens.com',
    preferredTime: 'Immediate',
    scheduledDate: '12 Oct 2026',
    estimatedBudget: 350,
    rejectionReason:
      'Requires certified electrician. Outside current plumbing scope.',
    description:
      'Sub-panel breaker sparks when chiller unit boots up. High voltage risk.',
    createdAt: '12 Oct 2026, 08:15 AM',
    startedAt: '12 Oct 2026, 08:45 AM',
    completedAt: '12 Oct 2026, 09:00 AM',
    canEnterWithoutTenant: true,
  },
  {
    id: 'wo-1',
    woNumber: 'WO-0042',
    title: 'Emergency AC Cooling Failure & Capacitor Swap',
    category: 'HVAC / AC',
    priority: 'Urgent',
    status: 'In Progress',
    property: 'Sunset Gardens Luxury Living',
    unit: 'Unit 101 • Ground Floor',
    tenantName: 'Divyansh Pal',
    tenantPhone: '(555) 392-8819',
    tenantEmail: 'divyansh@tenantmail.com',
    preferredTime: 'Immediate / Urgent',
    scheduledDate: '2026-10-29',
    estimatedBudget: 220,
    description:
      'Central AC unit condenser fan humming loudly without blowing cold air. Thermostat set to 68F but room is 82F. Urgent repair requested due to extreme ambient heat.',
    createdAt: 'Today, 08:30 AM',
    canEnterWithoutTenant: true,
    partsUsed: ['45/5 MFD Dual Run Capacitor', 'Contact Relay Switch'],
  },
  {
    id: 'wo-2',
    woNumber: 'WO-0045',
    title: 'Kitchen Sink Drain Leaking & P-Trap Corrosion',
    category: 'Plumbing',
    priority: 'High',
    status: 'Assigned',
    property: 'Sunset Gardens Luxury Living',
    unit: 'Unit 104 • 1st Floor',
    tenantName: 'Marcus Vance',
    tenantPhone: '(555) 714-2209',
    tenantEmail: 'marcus.v@skylineapartments.com',
    preferredTime: 'Monday Afternoon (1 PM - 4 PM)',
    scheduledDate: '2026-10-30',
    estimatedBudget: 140,
    description:
      'Water pooling under sink cabinet whenever kitchen faucet runs. P-trap slip joint is severely corroded. Please replace gasket and PVC slip extension.',
    createdAt: 'Today, 10:15 AM',
    canEnterWithoutTenant: false,
  },
  {
    id: 'wo-3',
    woNumber: 'WO-0048',
    title: 'Main Circuit Breaker Tripping Repeatedly',
    category: 'Electrical',
    priority: 'Urgent',
    status: 'New',
    property: 'Skyline Metro Towers',
    unit: 'Unit 202 • 2nd Floor',
    tenantName: 'Elena Rostova',
    tenantPhone: '(555) 829-4401',
    tenantEmail: 'elena.rostova@oakridgemgmt.com',
    preferredTime: 'Today Anytime',
    scheduledDate: '2026-10-29',
    estimatedBudget: 190,
    description:
      'Kitchen GFI circuit trips whenever microwave and coffee machine are plugged in together. Tenant notices burnt plastic odor near sub-panel.',
    createdAt: 'Today, 11:45 AM',
    canEnterWithoutTenant: true,
  },
  {
    id: 'wo-4',
    woNumber: 'WO-0039',
    title: 'Smoke Detector Battery Chirping & Annual Audit',
    category: 'General',
    priority: 'Low',
    status: 'Completed',
    property: 'Sunset Gardens Luxury Living',
    unit: 'Unit 305 • 3rd Floor',
    tenantName: 'Sarah Jenkins',
    tenantPhone: '(555) 601-3829',
    tenantEmail: 'sarah.j@gmail.com',
    preferredTime: 'Morning 9 AM - 12 PM',
    scheduledDate: '2026-10-28',
    estimatedBudget: 50,
    description:
      'Tenant reported periodic low-battery chirping sound from hallway smoke detector during nighttime. Requesting safety inspection and fresh battery replacement.',
    actualCost: 45,
    extraExpenses: 10,
    resolutionNotes:
      'Replaced 9V alkaline backup battery, cleaned dust sensor with pressurized air, and tested audible alarm horn. Detector passed NYC fire code test.',
    createdAt: '2026-10-28',
    completedAt: '2026-10-28 02:30 PM',
    canEnterWithoutTenant: true,
  },
  {
    id: 'wo-5',
    woNumber: 'WO-0036',
    title: 'Main Sewer Line Hydro-Jetting & Rooter',
    category: 'Plumbing',
    priority: 'Medium',
    status: 'Rejected',
    property: 'Oakridge Residential',
    unit: 'Building B • Basement Lateral',
    tenantName: 'Building Super (Common Area)',
    tenantPhone: '(555) 912-7001',
    tenantEmail: 'super@oakridgemgmt.com',
    preferredTime: 'Wednesday Morning',
    scheduledDate: '2026-10-27',
    estimatedBudget: 350,
    rejectionReason:
      'Requires heavy 4000 PSI sewer jetter and sewer camera snake which are currently out of stock in staff inventory. Dispatched to external plumbing vendor Apex Plumbing.',
    description:
      'Tree root intrusion in the main cleanout causing slow drainage across all ground-floor units.',
    createdAt: '2026-10-27',
    completedAt: '2026-10-27 11:00 AM',
    canEnterWithoutTenant: true,
  },
  {
    id: 'wo-6',
    woNumber: 'WO-0032',
    title: 'Dishwasher Drainage Impeller Pump Replacement',
    category: 'Appliances',
    priority: 'High',
    status: 'Completed',
    property: 'Skyline Metro Towers',
    unit: 'Unit 204 • 2nd Floor',
    tenantName: 'Carlos Diaz',
    tenantPhone: '(555) 438-9912',
    tenantEmail: 'carlos.diaz@skyline.org',
    preferredTime: 'Afternoon 2 PM - 5 PM',
    scheduledDate: '2026-10-26',
    estimatedBudget: 180,
    description:
      'Dishwasher stops mid-cycle and leaves standing water at bottom of tub. Heavy humming vibration heard from lower motor assembly.',
    actualCost: 210,
    extraExpenses: 35,
    resolutionNotes:
      'Removed broken glass shards from drain impeller. Replaced burned drain pump motor (OEM Whirlpool part #W10348269). Verified zero leaks across 45-min test cycle.',
    createdAt: '2026-10-26',
    completedAt: '2026-10-26 04:15 PM',
    canEnterWithoutTenant: true,
  },
];

export type StaffLangCode = 'EN' | 'ES';

const STAFF_I18N = {
  EN: {
    portalTitle: 'Staff Portal',
    portalSubTitle: 'MAINTENANCE & FIELD OPERATIONS',
    welcomeGreeting: 'WELCOME BACK',
    onDuty: 'On Duty',
    offDuty: 'Off Duty',
    clockInBtn: 'Clock In (On Duty)',
    clockOutBtn: 'Clock Out (Off Duty)',
    dashboard: 'Dashboard',
    myTasks: 'My Tasks',
    history: 'History',
    profile: 'Profile',
    assignedTasks: 'ASSIGNED TASKS',
    inProgress: 'IN PROGRESS',
    completed: 'COMPLETED',
    rejected: 'REJECTED',
    activeAssets: 'Active work orders',
    underRepair: 'Currently on-site',
    finishedJobs: 'Successfully resolved',
    declinedJobs: 'Cancelled or routed',
    searchPlaceholder: 'Search work orders by WO#, property, unit or title...',
    allActive: 'All Active',
    urgentTab: 'Urgent',
    accept: 'Accept',
    reject: 'Reject',
    startWork: 'Start Work',
    markCompleted: 'Complete',
    details: 'Details',
    taskDetailsTitle: 'Work Order Inspection Sheet',
    tenantContact: 'Resident Information',
    preferredTime: 'Resident Preferred Time',
    scheduledDate: 'Target Date',
    estBudget: 'Est. Budget',
    actualCostLabel: 'Actual Labor Cost',
    extraExpensesLabel: 'Extra Materials / Parts',
    resolutionNotesLabel: 'Resolution Notes & What Was Fixed',
    rejectionReasonLabel: 'Reason for Declining Work Order',
    completeJobModalTitle: 'Complete & Close Work Order',
    completeJobSub: 'Record billable labor costs, parts purchased, and repair proof notes.',
    rejectDialogTitle: 'Decline / Reject Work Order',
    rejectDialogSub: 'Notify the property manager why this work order cannot be fulfilled.',
    cancel: 'Cancel',
    submit: 'Submit',
    submitResolution: 'Submit Resolution & Complete',
    confirmReject: 'Confirm & Send to Manager',
    printJobSheet: 'Print Job Sheet',
    backToDashboard: '← Back to Dashboard',
    notificationsTitle: 'Field Dispatch Notifications',
    markAllRead: 'Mark all as read',
    clearAll: 'Clear all',
    signOut: 'Sign Out',
    confirmSignOut: 'Are you sure you want to sign out of the Staff Portal?',
  },
  ES: {
    portalTitle: 'Portal del Personal',
    portalSubTitle: 'MANTENIMIENTO Y OPERACIONES EN CAMPO',
    welcomeGreeting: 'BIENVENIDO',
    onDuty: 'En Servicio',
    offDuty: 'Fuera de Servicio',
    clockInBtn: 'Registrar Entrada (En Servicio)',
    clockOutBtn: 'Registrar Salida (Fuera de Servicio)',
    dashboard: 'Panel',
    myTasks: 'Mis Tareas',
    history: 'Historial',
    profile: 'Perfil',
    assignedTasks: 'TAREAS ASIGNADAS',
    inProgress: 'EN PROCESO',
    completed: 'COMPLETADAS',
    rejected: 'RECHAZADAS',
    activeAssets: 'Órdenes de trabajo activas',
    underRepair: 'Actualmente en sitio',
    finishedJobs: 'Resueltas con éxito',
    declinedJobs: 'Canceladas o desviadas',
    searchPlaceholder: 'Buscar por #OT, propiedad, unidad o título...',
    allActive: 'Todas Activas',
    urgentTab: 'Urgente',
    accept: 'Aceptar',
    reject: 'Rechazar',
    startWork: 'Iniciar Trabajo',
    markCompleted: 'Completar',
    details: 'Detalles',
    taskDetailsTitle: 'Hoja de Inspección de Orden de Trabajo',
    tenantContact: 'Información del Residente',
    preferredTime: 'Horario Preferido del Residente',
    scheduledDate: 'Fecha Programada',
    estBudget: 'Presupuesto Est.',
    actualCostLabel: 'Costo Real de Mano de Obra',
    extraExpensesLabel: 'Materiales y Repuestos Extras',
    resolutionNotesLabel: 'Notas de Reparación y Solución',
    rejectionReasonLabel: 'Motivo del Rechazo de la Orden',
    completeJobModalTitle: 'Completar y Cerrar Orden de Trabajo',
    completeJobSub: 'Registre costos de mano de obra, repuestos comprados y notas de prueba.',
    rejectDialogTitle: 'Rechazar Orden de Trabajo',
    rejectDialogSub: 'Notifique al administrador de la propiedad por qué no se puede atender esta orden.',
    cancel: 'Cancelar',
    submit: 'Enviar',
    submitResolution: 'Enviar Resolución y Completar',
    confirmReject: 'Confirmar y Enviar al Administrador',
    printJobSheet: 'Imprimir Hoja de Trabajo',
    backToDashboard: '← Volver al Panel',
    notificationsTitle: 'Notificaciones de Despacho',
    markAllRead: 'Marcar todas como leídas',
    clearAll: 'Borrar todas',
    signOut: 'Cerrar Sesión',
    confirmSignOut: '¿Está seguro de que desea salir del Portal del Personal?',
  },
};

// ============================================================================
// MAIN COMPONENT: STAFF PORTAL CONTENT (FIELD TECHNICIAN DASHBOARD)
// ============================================================================

export function StaffPortalContent({
  initialMenu = 'dashboard',
}: {
  initialMenu?: StaffPortalMenu;
}) {
  const { width: windowWidth } = useWindowDimensions();
  const isTabletOrDesktop = windowWidth >= 768;

  // Navigation State
  const [activeMenu, setActiveMenuState] = useState<StaffPortalMenu>(
    initialMenu || roleStore.getStaffMenu()
  );
  const [selectedTask, setSelectedTask] = useState<StaffTask | null>(null);

  useEffect(() => {
    if (initialMenu) {
      setActiveMenuState(initialMenu);
      roleStore.setStaffMenu(initialMenu);
    }
  }, [initialMenu]);

  useEffect(() => {
    return roleStore.subscribeStaffMenu((newMenu) => {
      setActiveMenuState(newMenu);
    });
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [woRes, propRes, meRes] = await Promise.all([
          apiFetch('/api/v1/maintenance/work-orders'),
          apiFetch('/api/v1/maintenance/assigned-properties'),
          apiFetch('/api/v1/auth/me'),
        ]);
        if (meRes.ok) {
          const me = await meRes.json();
          if (me) {
            setTechProfile((prev) => ({
              ...prev,
              name: me.fullName || prev.name,
              email: me.email || prev.email,
              phone: me.phone || prev.phone,
            }));
            setEditName(me.fullName || '');
            setEditPhone(me.phone || '');
            setEditEmail(me.email || '');
          }
        }
        if (propRes.ok) {
          const props = await propRes.json();
          if (Array.isArray(props)) {
            const propNames = props.map((p: any) => p.property?.name || p.name).filter(Boolean).join(', ');
            if (propNames) {
              setTechProfile((prev) => ({ ...prev, assignedProperties: propNames }));
            }
          }
        }
        if (!woRes.ok) return;
        const data = await woRes.json();
        if (!Array.isArray(data)) return;
        const mapped: StaffTask[] = data.map((w: any) => ({
          id: w.id,
          woNumber: w.workOrderNo || `WO-${String(w.id).slice(-4).toUpperCase()}`,
          title: w.request?.title || w.title || 'Maintenance Task',
          description: w.instructions || w.request?.description || '',
          property: w.request?.property?.name || 'Property',
          unit: w.request?.unit?.unitNumber || 'Unit',
          tenantName: w.request?.tenant?.name || 'Resident',
          tenantPhone: '',
          tenantEmail: '',
          preferredTime: 'Morning (9 AM - 12 PM)',
          category: w.request?.category || 'General',
          priority:
            w.request?.priority === 'URGENT'
              ? 'Urgent'
              : w.request?.priority === 'HIGH'
                ? 'High'
                : w.request?.priority === 'LOW'
                  ? 'Low'
                  : 'Medium',
          status:
            w.status === 'COMPLETED'
              ? 'Completed'
              : w.status === 'IN_PROGRESS'
                ? 'In Progress'
                : w.status === 'CANCELLED'
                  ? 'Rejected'
                  : 'Assigned',
          scheduledDate: w.scheduledDate
            ? String(w.scheduledDate).slice(0, 10)
            : w.createdAt
              ? String(w.createdAt).slice(0, 10)
              : 'Today',
          estimatedBudget: Number(w.request?.estimatedCost || 0),
          actualCost: Number(w.actualCost || 0),
          extraExpenses: 0,
        }) as unknown as StaffTask);
        setTasks(mapped);
      } catch {
        // Keep empty list when offline
      }
    })();
  }, []);

  const setActiveMenu = (menu: StaffPortalMenu) => {
    setActiveMenuState(menu);
    roleStore.setStaffMenu(menu);
    setSelectedTask(null);
    if (menu === 'dashboard') {
      router.push('/(tabs)/dashboard' as any);
    } else if (menu === 'tasks') {
      router.push('/(tabs)/properties' as any);
    } else if (menu === 'completed') {
      router.push('/(tabs)/rent' as any);
    } else if (menu === 'profile') {
      router.push('/(tabs)/tenants' as any);
    }
  };

  // Technician Duty & Shift State
  const [onDuty, setOnDuty] = useState(true);
  const [clockInTime, setClockInTime] = useState('08:00 AM');

  // Technician Profile Info (Marcus Vance - Senior Maintenance Lead)
  const [techProfile, setTechProfile] = useState<TechProfile>({
    name: 'Marcus Vance',
    specialty: 'Senior Maintenance Lead',
    phone: '(512) 555-0199',
    email: 'marcus.vance@apexpm.com',
    licenseNumber: 'EPA Universal #HV-89210 • NYC Master Plumber #PL-4412',
    rating: 4.92,
    totalJobs: 142,
    avgResponseMins: 38,
    emergencyContact: '(512) 555-0911 (Dispatch Hotline)',
    securityRole: 'Maintenance Staff',
    assignedProperties: 'Sunset Villas, Apex Heights, Lakeside',
    joinedDate: 'January 15th, 2023',
  });

  // Dynamic Profile Alerts & Loading States
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);
  const [profileErrorMsg, setProfileErrorMsg] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Profile Edit State
  const [profileTab, setProfileTab] = useState<'view' | 'edit' | 'password'>('view');
  const [editName, setEditName] = useState(techProfile.name);
  const [editPhone, setEditPhone] = useState(techProfile.phone);
  const [editEmail, setEditEmail] = useState(techProfile.email);
  const [editSpecialty, setEditSpecialty] = useState(techProfile.specialty);
  const [editLicense, setEditLicense] = useState(techProfile.licenseNumber);
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  // Tasks Datasets & Search
  const [tasks, setTasks] = useState<StaffTask[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [taskFilter, setTaskFilter] = useState<
    'All Active' | 'New' | 'Assigned' | 'In Progress' | 'Urgent'
  >('All Active');
  const [historyFilter, setHistoryFilter] = useState<'All History' | 'Completed' | 'Rejected'>(
    'All History'
  );

  // Complete Work Order Modal State
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [taskToComplete, setTaskToComplete] = useState<StaffTask | null>(null);
  const [actualLaborCost, setActualLaborCost] = useState('120');
  const [extraExpensesInput, setExtraExpensesInput] = useState('25');
  const [resolutionNotesInput, setResolutionNotesInput] = useState('');

  // Reject Task Dialog State
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [taskToReject, setTaskToReject] = useState<StaffTask | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');

  // Notification Modal State
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifications, setNotifications] = useState<
    { id: string; title: string; desc: string; time: string; read: boolean }[]
  >([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch('/api/v1/notifications');
        if (res.ok) {
          const data = await res.json();
          const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
          setNotifications(
            items.map((n: any) => ({
              id: String(n.id),
              title: String(n.title || 'Notification'),
              desc: String(n.message || n.body || ''),
              time: n.createdAt ? new Date(n.createdAt).toLocaleDateString() : 'Recent',
              read: Boolean(n.read),
            }))
          );
        }
      } catch {
        // Keep empty list when offline
      }
    })();
  }, []);

  // Language State
  const [language, setLanguage] = useState<StaffLangCode>('EN');
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  // Receipt Modal State
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptTask, setReceiptTask] = useState<StaffTask | null>(null);

  const t = (key: keyof typeof STAFF_I18N.EN) => {
    return STAFF_I18N[language]?.[key] || STAFF_I18N.EN[key] || key;
  };

  // Live KPI Dynamic Calculations
  const assignedCount = tasks.filter((t) => t.status === 'New' || t.status === 'Assigned').length;
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length;
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const rejectedCount = tasks.filter((t) => t.status === 'Rejected').length;
  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  // Filter Active Tasks for Dashboard & My Tasks (supports both filter chips and search)
  const activeTasksList = tasks.filter((item) => {
    const isActiveStatus =
      item.status === 'New' || item.status === 'Assigned' || item.status === 'In Progress';
    if (!isActiveStatus) return false;

    if (taskFilter === 'New' && item.status !== 'New') return false;
    if (taskFilter === 'Assigned' && item.status !== 'Assigned') return false;
    if (taskFilter === 'In Progress' && item.status !== 'In Progress') return false;
    if (taskFilter === 'Urgent' && item.priority !== 'Urgent') return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.woNumber.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.property.toLowerCase().includes(q) ||
      item.unit.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q))
    );
  });

  // Filter History Tasks (supports both filter chips and search)
  const historyTasksList = tasks.filter((item) => {
    const isFinished = item.status === 'Completed' || item.status === 'Rejected';
    if (!isFinished) return false;

    if (historyFilter === 'Completed' && item.status !== 'Completed') return false;
    if (historyFilter === 'Rejected' && item.status !== 'Rejected') return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.woNumber.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.property.toLowerCase().includes(q) ||
      item.unit.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q))
    );
  });

  // ==========================================================================
  // OPERATIONAL WORKFLOW BUTTON ACTIONS
  // ==========================================================================

  // 1. Clock In / Out Toggle
  const handleToggleDuty = () => {
    if (onDuty) {
      setOnDuty(false);
      Alert.alert(
        'Shift Ended (Off Duty)',
        'You are now OFF DUTY. Dispatch manager has been notified. Active timers paused.'
      );
    } else {
      setOnDuty(true);
      const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setClockInTime(currentTime);
      Alert.alert(
        'Shift Started (On Duty)',
        `Clocked In at ${currentTime}. You are now ON DUTY and available for emergency work orders.`
      );
    }
  };

  const syncWorkOrderUpdate = async (
    workOrderId: string,
    payload: { status?: string; actualCost?: number; instructions?: string },
  ): Promise<boolean> => {
    try {
      const res = await apiFetch(`/api/v1/maintenance/work-orders/${workOrderId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg = Array.isArray(err?.message) ? err.message[0] : err?.message || 'Work order update failed';
        Alert.alert('Update Failed', msg);
        return false;
      }
      return true;
    } catch {
      Alert.alert('Network Error', 'Could not reach server to update work order.');
      return false;
    }
  };

  // 2. Accept Work Order (New -> Assigned)
  const handleAcceptTask = async (task: StaffTask) => {
    const ok = await syncWorkOrderUpdate(task.id, { status: 'SCHEDULED' });
    if (!ok) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: 'Assigned' as TaskStatus } : t))
    );
    if (selectedTask?.id === task.id) {
      setSelectedTask({ ...selectedTask, status: 'Assigned' });
    }
    Alert.alert(
      'Work Order Confirmed',
      `${task.woNumber} accepted! Status moved to ASSIGNED. Target schedule locked.`
    );
  };

  // 3. Open Reject Dialog
  const handleOpenRejectDialog = (task: StaffTask) => {
    setTaskToReject(task);
    setRejectionReasonInput('');
    setShowRejectModal(true);
  };

  // 4. Submit Rejection
  const handleSubmitRejection = async () => {
    if (!taskToReject) return;
    if (!rejectionReasonInput.trim()) {
      Alert.alert('Required Field', 'Please provide a clear reason for declining this work order.');
      return;
    }

    const ok = await syncWorkOrderUpdate(taskToReject.id, { status: 'CANCELLED' });
    if (!ok) return;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskToReject.id
          ? {
              ...t,
              status: 'Rejected' as TaskStatus,
              rejectionReason: rejectionReasonInput.trim(),
              completedAt: new Date().toLocaleDateString(),
            }
          : t
      )
    );

    if (selectedTask?.id === taskToReject.id) {
      setSelectedTask({
        ...selectedTask,
        status: 'Rejected',
        rejectionReason: rejectionReasonInput.trim(),
      });
    }

    setShowRejectModal(false);
    Alert.alert(
      'Work Order Declined',
      `${taskToReject.woNumber} marked as REJECTED. Dispatch supervisor notified to re-route to another vendor.`
    );
    setTaskToReject(null);
  };

  // 5. Start Work (Assigned -> In Progress)
  const handleStartWork = async (task: StaffTask) => {
    if (!onDuty) {
      Alert.alert(
        'Off Duty Alert',
        'Please Clock In (On Duty) before starting an on-site work order.'
      );
      return;
    }

    const ok = await syncWorkOrderUpdate(task.id, { status: 'IN_PROGRESS' });
    if (!ok) return;

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: 'In Progress' as TaskStatus } : t))
    );

    if (selectedTask?.id === task.id) {
      setSelectedTask({ ...selectedTask, status: 'In Progress' });
    }

    Alert.alert(
      'Timer Started (In Progress)',
      `Work on ${task.woNumber} (${task.title}) has commenced! On-site timer is now live.`
    );
  };

  // 6. Open Complete Modal
  const handleOpenCompleteModal = (task: StaffTask) => {
    setTaskToComplete(task);
    setActualLaborCost(String(task.estimatedBudget || 120));
    setExtraExpensesInput('20');
    setResolutionNotesInput(
      task.resolutionNotes ||
        `Replaced damaged components, tested water/power flow, and cleaned work area.`
    );
    setShowCompleteModal(true);
  };

  // 7. Submit Resolution & Complete Job
  const handleSubmitCompletion = async () => {
    if (!taskToComplete) return;
    const labor = parseFloat(actualLaborCost) || 0;
    const extra = parseFloat(extraExpensesInput) || 0;

    if (!resolutionNotesInput.trim()) {
      Alert.alert('Required Field', 'Please provide brief resolution notes of what was repaired.');
      return;
    }

    const ok = await syncWorkOrderUpdate(taskToComplete.id, {
      status: 'COMPLETED',
      actualCost: labor + extra,
    });
    if (!ok) return;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskToComplete.id
          ? {
              ...t,
              status: 'Completed' as TaskStatus,
              actualCost: labor,
              extraExpenses: extra,
              resolutionNotes: resolutionNotesInput.trim(),
              completedAt: new Date().toLocaleDateString(),
            }
          : t
      )
    );

    if (selectedTask?.id === taskToComplete.id) {
      setSelectedTask({
        ...selectedTask,
        status: 'Completed',
        actualCost: labor,
        extraExpenses: extra,
        resolutionNotes: resolutionNotesInput.trim(),
      });
    }

    setShowCompleteModal(false);
    Alert.alert(
      'Work Order Completed! 🎉',
      `${taskToComplete.woNumber} closed successfully!\nTotal Billed: $${(
        labor + extra
      ).toLocaleString()} ($${labor} Labor + $${extra} Materials).\nLinked to owner ledger.`
    );
    setTaskToComplete(null);
  };

  // 8. Print Official Work Order Job Sheet & Receipt
  const handlePrintJobSheet = (task: StaffTask) => {
    setReceiptTask(task);
    setShowReceiptModal(true);
  };

  // 9. Call Resident / Tenant
  const handleCallResident = (phone: string, name: string) => {
    Alert.alert(
      `Call Resident ${name}`,
      `Dial ${phone} to coordinate unit access?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Dial Now',
          onPress: () => {
            Linking.openURL(`tel:${phone}`).catch(() => {
              Alert.alert('Calling...', `Connecting to ${phone}`);
            });
          },
        },
      ]
    );
  };

  // 10. Save Profile Details (persisted to backend PATCH /api/v1/auth/me)
  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      setProfileErrorMsg('Full name cannot be empty.');
      return;
    }
    setProfileErrorMsg(null);
    setIsSavingProfile(true);
    try {
      const res = await apiFetch('/api/v1/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: editName.trim(),
          phone: editPhone.trim() || undefined,
          email: editEmail.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setProfileErrorMsg(err?.message || 'Could not update profile.');
        return;
      }
      setTechProfile((prev) => ({
        ...prev,
        name: editName.trim(),
        phone: editPhone.trim(),
        email: editEmail.trim() || prev.email,
        specialty: editSpecialty.trim(),
      }));
      setProfileSuccessMsg('Staff profile updated successfully.');
      setProfileTab('view');
      setTimeout(() => {
        setProfileSuccessMsg(null);
      }, 4000);
    } catch {
      setProfileErrorMsg('Network error updating profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // 11. Update Password (persisted to backend POST /api/v1/auth/change-password)
  const handleUpdatePassword = async () => {
    setProfileErrorMsg(null);
    if (!oldPass) {
      setProfileErrorMsg('Current password is required.');
      return;
    }
    if (newPass.trim().length < 8) {
      setProfileErrorMsg('New password must be at least 8 characters.');
      return;
    }
    if (newPass !== confirmPass) {
      setProfileErrorMsg('New passwords do not match.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await apiFetch('/api/v1/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: oldPass, newPassword: newPass.trim() }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setProfileErrorMsg(err?.message || 'Password reset failed.');
        return;
      }
      setProfileSuccessMsg('Password reset successfully!');
      setOldPass('');
      setNewPass('');
      setConfirmPass('');
      setTimeout(() => {
        setProfileSuccessMsg(null);
        setProfileTab('view');
      }, 2500);
    } catch {
      setProfileErrorMsg('Network error updating password.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // 12. Sign Out
  const handleSignOut = () => {
    Alert.alert(t('signOut'), t('confirmSignOut'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('signOut'),
        style: 'destructive',
        onPress: async () => {
          await roleStore.logout();
          router.replace('/(auth)/login' as any);
        },
      },
    ]);
  };

  // Priority color helper
  const getPriorityColor = (p: TaskPriority) => {
    switch (p) {
      case 'Urgent':
        return '#EF4444';
      case 'High':
        return '#F97316';
      case 'Medium':
        return '#2163EB';
      case 'Low':
        return '#16A36A';
      default:
        return '#64748B';
    }
  };

  // Status color helper
  const getStatusColor = (s: TaskStatus) => {
    switch (s) {
      case 'In Progress':
        return '#F59E0B';
      case 'Completed':
        return '#16A36A';
      case 'Assigned':
        return '#2163EB';
      case 'New':
        return '#8B5CF6';
      case 'Rejected':
        return '#EF4444';
      default:
        return '#64748B';
    }
  };

  // ==========================================================================
  // VIEW RENDERERS
  // ==========================================================================

  // --------------------------------------------------------------------------
  // 1️⃣ DASHBOARD VIEW (/staff/dashboard)
  // --------------------------------------------------------------------------
  function renderDashboardView() {
    return (
      <View style={styles.viewContent}>
        {/* On-Duty / Clock-In Quick Hero Card */}
        <View style={styles.dutyHeroCard}>
          <View style={styles.dutyHeroLeft}>
            <View style={styles.dutyAvatarCircle}>
              <Ionicons name="construct" size={22} color="#2163EB" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.dutyHeroTitle}>{techProfile.name}</Text>
              <Text style={styles.dutyHeroSub}>{techProfile.specialty}</Text>
              <View style={styles.dutyStatusPillRow}>
                <View
                  style={[
                    styles.dutyDot,
                    { backgroundColor: onDuty ? '#16A36A' : '#EF4444' },
                  ]}
                />
                <Text
                  style={[
                    styles.dutyStatusPillText,
                    { color: onDuty ? '#16A36A' : '#DC2626' },
                  ]}
                >
                  {onDuty ? `On Duty (Clocked In ${clockInTime})` : `Off Duty (Shift Paused)`}
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.dutyToggleBtn,
              { backgroundColor: onDuty ? '#FEF2F2' : '#ECFDF5', borderColor: onDuty ? '#FCA5A5' : '#A7F3D0' },
            ]}
            onPress={handleToggleDuty}
            activeOpacity={0.8}
          >
            <Ionicons
              name="power"
              size={16}
              color={onDuty ? '#DC2626' : '#16A36A'}
            />
            <Text
              style={[
                styles.dutyToggleBtnText,
                { color: onDuty ? '#DC2626' : '#16A36A' },
              ]}
            >
              {onDuty ? 'Clock Out' : 'Clock In'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 4 KPI METRIC CARDS (LIVE COUNTS) */}
        <View style={styles.kpiGrid}>
          {/* 1. Assigned Tasks (Blue) */}
          <TouchableOpacity
            style={[styles.kpiCard, styles.cardShadow]}
            onPress={() => {
              setTaskFilter('Assigned');
              setActiveMenu('tasks');
            }}
            activeOpacity={0.8}
          >
            <View style={styles.kpiTopRow}>
              <Text style={styles.kpiLabel}>{t('assignedTasks')}</Text>
              <View style={[styles.kpiIconBox, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="clipboard-outline" size={17} color="#2163EB" />
              </View>
            </View>
            <Text style={[styles.kpiNumber, { color: '#2163EB' }]}>{assignedCount}</Text>
            <Text style={styles.kpiSubText}>{t('activeAssets')}</Text>
          </TouchableOpacity>

          {/* 2. In Progress (Amber) */}
          <TouchableOpacity
            style={[styles.kpiCard, styles.cardShadow]}
            onPress={() => {
              setTaskFilter('In Progress');
              setActiveMenu('tasks');
            }}
            activeOpacity={0.8}
          >
            <View style={styles.kpiTopRow}>
              <Text style={styles.kpiLabel}>{t('inProgress')}</Text>
              <View style={[styles.kpiIconBox, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="time-outline" size={17} color="#F59E0B" />
              </View>
            </View>
            <Text style={[styles.kpiNumber, { color: '#F59E0B' }]}>{inProgressCount}</Text>
            <Text style={styles.kpiSubText}>{t('underRepair')}</Text>
          </TouchableOpacity>

          {/* 3. Completed (Green) */}
          <TouchableOpacity
            style={[styles.kpiCard, styles.cardShadow]}
            onPress={() => setActiveMenu('completed')}
            activeOpacity={0.8}
          >
            <View style={styles.kpiTopRow}>
              <Text style={styles.kpiLabel}>{t('completed')}</Text>
              <View style={[styles.kpiIconBox, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="checkmark-circle-outline" size={17} color="#16A36A" />
              </View>
            </View>
            <Text style={[styles.kpiNumber, { color: '#16A36A' }]}>{completedCount}</Text>
            <Text style={styles.kpiSubText}>{t('finishedJobs')}</Text>
          </TouchableOpacity>

          {/* 4. Rejected (Rose) */}
          <TouchableOpacity
            style={[styles.kpiCard, styles.cardShadow]}
            onPress={() => {
              setHistoryFilter('Rejected');
              setActiveMenu('completed');
            }}
            activeOpacity={0.8}
          >
            <View style={styles.kpiTopRow}>
              <Text style={styles.kpiLabel}>{t('rejected')}</Text>
              <View style={[styles.kpiIconBox, { backgroundColor: '#FEF2F2' }]}>
                <Ionicons name="close-circle-outline" size={17} color="#EF4444" />
              </View>
            </View>
            <Text style={[styles.kpiNumber, { color: '#EF4444' }]}>{rejectedCount}</Text>
            <Text style={styles.kpiSubText}>{t('declinedJobs')}</Text>
          </TouchableOpacity>
        </View>

        {/* RESPONSIVE SEARCH BAR */}
        <View style={[styles.myTasksSearchCard, styles.cardShadow, { marginTop: 0 }]}>
          <Ionicons name="search-outline" size={19} color="#94A3B8" />
          <TextInput
            style={styles.myTasksSearchInput}
            placeholder={
              language === 'ES'
                ? 'Buscar por ID, propiedad o problema...'
                : 'Search by Work Order ID, Property, Unit or Issue...'
            }
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* ACTIVE TASKS SECTION WITH LIVE ACTION BUTTONS */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Current Field Work Orders ({activeTasksList.length})</Text>
          <TouchableOpacity
            onPress={() => setActiveMenu('tasks')}
            style={styles.seeAllBtn}
          >
            <Text style={styles.seeAllBtnText}>View All Tasks →</Text>
          </TouchableOpacity>
        </View>

        {activeTasksList.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="checkmark-done-circle-outline" size={48} color="#16A36A" />
            <Text style={styles.emptyTitle}>All Caught Up!</Text>
            <Text style={styles.emptySub}>No active work orders matching your current search.</Text>
          </View>
        ) : (
          activeTasksList.map((item) => renderTaskCard(item))
        )}
      </View>
    );
  }

  // --------------------------------------------------------------------------
  // 2️⃣ MY TASKS VIEW (/staff/tasks)
  // --------------------------------------------------------------------------
  function renderMyTasksView() {
    return (
      <View style={styles.viewContent}>
        {/* Top Header Title & Subtitle matching reference screenshot */}
        <View style={styles.myTasksHeaderBox}>
          <Text style={styles.myTasksMainTitle}>
            {language === 'ES' ? 'Mis Órdenes de Trabajo' : 'My Work Orders'}
          </Text>
          <Text style={styles.myTasksMainSub}>
            {language === 'ES'
              ? 'Acepte asignaciones, ejecute operaciones de campo y actualice estados.'
              : 'Accept assignments, execute field operations, and update task statuses.'}
          </Text>
        </View>

        {/* Search Input Bar matching reference screenshot */}
        <View style={[styles.myTasksSearchCard, styles.cardShadow]}>
          <Ionicons name="search-outline" size={19} color="#94A3B8" />
          <TextInput
            style={styles.myTasksSearchInput}
            placeholder={
              language === 'ES'
                ? 'Buscar por ID, propiedad o problema...'
                : 'Search tasks by ID, property, or issue...'
            }
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Quick Filter Chips (All Active, New, Assigned, In Progress) */}
        <View style={styles.myTasksChipsRow}>
          {(['All Active', 'New', 'Assigned', 'In Progress'] as const).map((tab) => {
            const isSelected = taskFilter === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.myTasksFilterChip, isSelected && styles.myTasksFilterChipActive]}
                onPress={() => setTaskFilter(tab)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.myTasksFilterChipText,
                    isSelected && styles.myTasksFilterChipTextActive,
                  ]}
                >
                  {language === 'ES'
                    ? tab === 'All Active'
                      ? 'Todos Activos'
                      : tab === 'New'
                      ? 'Nuevos'
                      : tab === 'Assigned'
                      ? 'Asignados'
                      : 'En Curso'
                    : tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Live Counter Header: ACTIVE TASKS (X) in blue */}
        <View style={styles.myTasksCounterRow}>
          <Text style={styles.myTasksCounterTitle}>
            {language === 'ES'
              ? `TAREAS ACTIVAS (${activeTasksList.length})`
              : `ACTIVE TASKS (${activeTasksList.length})`}
          </Text>
        </View>

        {/* Tasks List or Empty State (matching reference screenshot media_1793610365432_dfc33885.jpg) */}
        {activeTasksList.length === 0 ? (
          <View style={[styles.myTasksEmptyCard, styles.cardShadow]}>
            <View style={styles.myTasksEmptyIconCircle}>
              <Ionicons name="clipboard-outline" size={32} color="#2563EB" />
            </View>
            <Text style={styles.myTasksEmptyTitle}>
              {language === 'ES'
                ? 'No hay órdenes de trabajo que coincidan con sus filtros en este momento.'
                : 'No work orders matching your filters at this time.'}
            </Text>
            <Text style={styles.myTasksEmptySub}>
              {language === 'ES'
                ? 'Intente ajustar su búsqueda o filtros.'
                : 'Try adjusting your search or filters.'}
            </Text>
          </View>
        ) : (
          activeTasksList.map((item) => renderTaskCard(item))
        )}
      </View>
    );
  }

  // --------------------------------------------------------------------------
  // 3️⃣ HISTORY VIEW (/staff/completed)
  // --------------------------------------------------------------------------
  function renderHistoryView() {
    return (
      <View style={styles.viewContent}>
        {/* Top Header Title & Subtitle matching reference screenshot */}
        <View style={styles.historyHeaderBox}>
          <Text style={styles.historyMainTitle}>
            {language === 'ES' ? 'Historial de Trabajo' : 'Work History'}
          </Text>
          <Text style={styles.historyMainSub}>
            {language === 'ES'
              ? 'Rastree trabajos completados o rechazados, costos reales y detalles de resolución.'
              : 'Track completed or rejected jobs, actual repair costs, and resolution details.'}
          </Text>
        </View>

        {/* Search Input Bar matching screenshot */}
        <View style={[styles.historySearchCard, styles.cardShadow]}>
          <Ionicons name="search-outline" size={19} color="#94A3B8" />
          <TextInput
            style={styles.historySearchInput}
            placeholder={
              language === 'ES'
                ? 'Buscar por ID, propiedad o problema...'
                : 'Search tasks by ID, property, or issue...'
            }
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Quick Filter Chips (All History, Completed, Rejected) */}
        <View style={styles.historyChipsRow}>
          {(['All History', 'Completed', 'Rejected'] as const).map((hf) => {
            const isSelected = historyFilter === hf;
            return (
              <TouchableOpacity
                key={hf}
                style={[styles.historyFilterChip, isSelected && styles.historyFilterChipActive]}
                onPress={() => setHistoryFilter(hf)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.historyFilterChipText,
                    isSelected && styles.historyFilterChipTextActive,
                  ]}
                >
                  {language === 'ES'
                    ? hf === 'All History'
                      ? 'Todos'
                      : hf === 'Completed'
                      ? 'Completados'
                      : 'Rechazados'
                    : hf}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Live Counter Header: ARCHIVED LOGS (X) */}
        <View style={styles.historyCounterRow}>
          <Text style={styles.historyCounterTitle}>
            {language === 'ES'
              ? `REGISTROS ARCHIVADOS (${historyTasksList.length})`
              : `ARCHIVED LOGS (${historyTasksList.length})`}
          </Text>
        </View>

        {/* History Tasks List or Empty State */}
        {historyTasksList.length === 0 ? (
          <View style={[styles.historyEmptyCard, styles.cardShadow]}>
            <View style={styles.historyEmptyIconCircle}>
              <Ionicons name="clipboard-outline" size={30} color="#3B82F6" />
            </View>
            <Text style={styles.historyEmptyText}>
              {language === 'ES'
                ? 'No hay órdenes de trabajo que coincidan con sus filtros en este momento.'
                : 'No work orders matching your filters at this time.'}
            </Text>
          </View>
        ) : (
          historyTasksList.map((item) => {
            const isCompleted = item.status === 'Completed';
            const isRejected = item.status === 'Rejected';
            const stripeColor = getPriorityColor(item.priority);

            return (
              <View
                key={item.id}
                style={[
                  styles.historyCard,
                  styles.cardShadow,
                  { borderLeftColor: stripeColor },
                ]}
              >
                {/* Header Badges Row */}
                <View style={styles.historyCardHeader}>
                  <View style={styles.historyBadgesGroup}>
                    {/* Work Order ID Pill */}
                    <View style={styles.historyWoPill}>
                      <Text style={styles.historyWoPillText}>{item.woNumber}</Text>
                    </View>

                    {/* Status Badge */}
                    <View
                      style={[
                        styles.historyStatusBadge,
                        isCompleted
                          ? styles.historyStatusBadgeCompleted
                          : styles.historyStatusBadgeRejected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.historyStatusBadgeText,
                          isCompleted
                            ? styles.historyStatusBadgeTextCompleted
                            : styles.historyStatusBadgeTextRejected,
                        ]}
                      >
                        {item.status.toUpperCase()}
                      </Text>
                    </View>

                    {/* Priority Pill */}
                    <View
                      style={[
                        styles.historyPriorityPill,
                        {
                          backgroundColor: `${stripeColor}15`,
                          borderColor: `${stripeColor}40`,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.historyPriorityPillText,
                          { color: stripeColor },
                        ]}
                      >
                        {item.priority.toUpperCase()} PRIORITY
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Details & Financial Info Row */}
                <View style={styles.historyBodyRow}>
                  {/* Left Column: Title & Location */}
                  <View style={styles.historyLeftCol}>
                    <Text style={styles.historyTitleText}>{item.title}</Text>
                    <View style={styles.historyLocationRow}>
                      <Ionicons name="location" size={13} color="#EF4444" />
                      <Text style={styles.historyLocationText}>
                        {item.property} • {item.unit}
                      </Text>
                    </View>
                    {item.description ? (
                      <Text style={styles.historyDescText} numberOfLines={2}>
                        {item.description}
                      </Text>
                    ) : null}
                  </View>

                  {/* Right Column: Scheduled Date & Final Cost */}
                  <View style={styles.historyRightCol}>
                    <View style={styles.historyMetaField}>
                      <Text style={styles.historyMetaLabel}>Scheduled Date:</Text>
                      <Text style={styles.historyMetaDate}>
                        {item.scheduledDate}
                      </Text>
                    </View>

                    {isCompleted && (
                      <View style={styles.historyMetaField}>
                        <Text style={styles.historyMetaLabel}>FINAL COST:</Text>
                        <Text style={styles.historyCostGreen}>
                          ${item.actualCost || 0}
                          {item.extraExpenses ? ` (+$${item.extraExpenses} extra)` : ''}
                        </Text>
                      </View>
                    )}

                    {isRejected && (
                      <View style={styles.historyMetaField}>
                        <Text style={styles.historyMetaLabel}>STATUS:</Text>
                        <Text style={styles.historyCostRed}>Declined</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Divider Line */}
                <View style={styles.historyCardDivider} />

                {/* Resolution Notes Box (For Completed) */}
                {isCompleted && item.resolutionNotes && (
                  <View style={styles.resolutionBox}>
                    <View style={styles.resolutionBoxHeader}>
                      <View style={styles.resolutionGreenDot} />
                      <Text style={styles.resolutionBoxHeaderTitle}>
                        RESOLUTION NOTES:
                      </Text>
                    </View>
                    <Text style={styles.resolutionBoxContent}>
                      "{item.resolutionNotes}"
                    </Text>
                  </View>
                )}

                {/* Rejection Reason Box (For Rejected) */}
                {isRejected && item.rejectionReason && (
                  <View style={styles.rejectionBox}>
                    <View style={styles.rejectionBoxHeader}>
                      <View style={styles.rejectionRedDot} />
                      <Text style={styles.rejectionBoxHeaderTitle}>
                        REASON FOR REJECTION:
                      </Text>
                    </View>
                    <Text style={styles.rejectionBoxContent}>
                      "{item.rejectionReason}"
                    </Text>
                  </View>
                )}

                {/* Divider Line */}
                <View style={styles.historyCardDivider} />

                {/* Footer Action Buttons */}
                <View style={styles.historyFooterRow}>
                  <TouchableOpacity
                    style={styles.historyPrintBtn}
                    onPress={() => handlePrintJobSheet(item)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="receipt-outline" size={14} color="#64748B" />
                    <Text style={styles.historyPrintBtnText}>Receipt</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.historyDetailsBtn}
                    onPress={() => setSelectedTask(item)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="eye-outline" size={15} color="#2163EB" />
                    <Text style={styles.historyDetailsBtnText}>Details</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </View>
    );
  }

  // --------------------------------------------------------------------------
  // 4️⃣ PROFILE VIEW (/staff/profile)
  // --------------------------------------------------------------------------
  function renderProfileView() {
    return (
      <View style={styles.viewContent}>
        {/* Top Header Title & Subtitle */}
        <View style={styles.profileHeaderBox}>
          <Text style={styles.profileMainTitle}>{language === 'ES' ? 'Mi Perfil' : 'My Profile'}</Text>
          <Text style={styles.profileMainSub}>
            {language === 'ES'
              ? 'Vea sus credenciales de técnico, calificaciones de especialidad y estadísticas de trabajo.'
              : 'View your technician credentials, specialty ratings, and work statistics.'}
          </Text>
        </View>

        {/* 3 Work Performance Metric Cards */}
        <View style={styles.perfMetricsRow}>
          {/* Card 1: Completed Jobs */}
          <View style={[styles.perfMetricCard, styles.cardShadow]}>
            <View style={[styles.perfMetricIconCircle, { backgroundColor: '#ECFDF5' }]}>
              <Ionicons name="checkmark-circle" size={20} color="#16A36A" />
            </View>
            <Text style={styles.perfMetricLabel}>{language === 'ES' ? 'TRABAJOS COMPLETADOS' : 'COMPLETED JOBS'}</Text>
            <Text style={[styles.perfMetricValue, { color: '#16A36A' }]}>{techProfile.totalJobs}</Text>
          </View>

          {/* Card 2: Avg Response Time */}
          <View style={[styles.perfMetricCard, styles.cardShadow]}>
            <View style={[styles.perfMetricIconCircle, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="time" size={20} color="#2163EB" />
            </View>
            <Text style={styles.perfMetricLabel}>{language === 'ES' ? 'TIEMPO DE RESPUESTA' : 'AVG RESPONSE TIME'}</Text>
            <Text style={[styles.perfMetricValue, { color: '#2163EB' }]}>{techProfile.avgResponseMins} Min</Text>
          </View>

          {/* Card 3: Customer Rating */}
          <View style={[styles.perfMetricCard, styles.cardShadow]}>
            <View style={[styles.perfMetricIconCircle, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="star" size={20} color="#F59E0B" />
            </View>
            <Text style={styles.perfMetricLabel}>{language === 'ES' ? 'CALIFICACIÓN' : 'CUSTOMER RATING'}</Text>
            <Text style={[styles.perfMetricValue, { color: '#D97706' }]}>{techProfile.rating} / 5.0</Text>
          </View>
        </View>

        {/* Dynamic Success Alert Banner */}
        {profileSuccessMsg && (
          <View style={styles.successAlertBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#16A36A" />
            <Text style={styles.successAlertText}>{profileSuccessMsg}</Text>
          </View>
        )}

        {/* Dynamic Error Alert Banner */}
        {profileErrorMsg && (
          <View style={styles.errorAlertBanner}>
            <Ionicons name="alert-circle" size={18} color="#EF4444" />
            <Text style={styles.errorAlertText}>{profileErrorMsg}</Text>
          </View>
        )}

        {/* Main Combined Card: Left (Technician & Attendance) + Right (Credentials & 3 Modes) */}
        <View style={[styles.profileMainCard, styles.cardShadow, isTabletOrDesktop && { flexDirection: 'row' }]}>
          {/* LEFT SECTION: Technician Card & Attendance */}
          <View style={[styles.profileLeftCol, isTabletOrDesktop && { width: 280, borderRightWidth: 1, borderRightColor: '#DCE6F2' }]}>
            {/* Avatar with Live Indicator Dot */}
            <View style={styles.avatarWrap}>
              <View style={styles.avatarMainCircle}>
                <Ionicons name="person" size={44} color="#2163EB" />
              </View>
              <View
                style={[
                  styles.avatarLiveDot,
                  { backgroundColor: onDuty ? '#16A36A' : '#EF4444' },
                ]}
              />
            </View>

            <Text style={styles.profileTechName}>{techProfile.name}</Text>
            <View style={styles.profileTechSpecialtyRow}>
              <Ionicons name="briefcase-outline" size={14} color="#64748B" />
              <Text style={styles.profileTechSpecialtyText}>{techProfile.specialty}</Text>
            </View>

            <View style={styles.profileDutyDivider} />

            {/* Duty Status Display Row */}
            <View style={styles.dutyStatusDisplayRow}>
              <Text style={styles.dutyStatusLabel}>Duty Status:</Text>
              <Text style={[styles.dutyStatusValue, { color: onDuty ? '#16A36A' : '#EF4444' }]}>
                {onDuty ? (language === 'ES' ? 'En Turno y Activo' : 'On Duty & Active') : (language === 'ES' ? 'Fuera de Turno' : 'Off Duty & Offline')}
              </Text>
            </View>

            {/* Clock Out / Clock In Power Button */}
            <TouchableOpacity
              style={[
                styles.profileDutyToggleBtn,
                {
                  backgroundColor: onDuty ? '#FEF2F2' : '#ECFDF5',
                  borderColor: onDuty ? '#FCA5A5' : '#A7F3D0',
                },
              ]}
              onPress={handleToggleDuty}
              activeOpacity={0.8}
            >
              <Ionicons
                name="power"
                size={16}
                color={onDuty ? '#EF4444' : '#16A36A'}
              />
              <Text
                style={[
                  styles.profileDutyToggleBtnText,
                  { color: onDuty ? '#EF4444' : '#16A36A' },
                ]}
              >
                {onDuty
                  ? (language === 'ES' ? 'Registrar Salida / Desconectar' : 'Clock Out / Go Offline')
                  : (language === 'ES' ? 'Registrar Entrada / Conectar' : 'Clock In / Go Online')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* RIGHT SECTION: Staff Credentials & Security (3 Dynamic Modes) */}
          <View style={styles.profileRightCol}>
            {/* Header with Mode Switch Buttons */}
            <View style={styles.credentialsHeaderRow}>
              <View>
                <Text style={styles.credentialsHeaderTitle}>
                  {language === 'ES' ? 'CREDENCIALES PROFESIONALES' : 'PROFESSIONAL CREDENTIALS'}
                </Text>
              </View>

              <View style={styles.credentialsActionsRow}>
                {/* Mode 2: Edit Profile Button */}
                <TouchableOpacity
                  style={[
                    styles.modeSwitchBtn,
                    styles.modeSwitchBtnBlue,
                    profileTab === 'edit' && styles.modeSwitchBtnActiveBlue,
                  ]}
                  onPress={() => {
                    setProfileErrorMsg(null);
                    setProfileSuccessMsg(null);
                    setEditName(techProfile.name);
                    setEditPhone(techProfile.phone);
                    setEditSpecialty(techProfile.specialty);
                    setProfileTab(profileTab === 'edit' ? 'view' : 'edit');
                  }}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name="pencil-outline"
                    size={14}
                    color={profileTab === 'edit' ? '#FFFFFF' : '#2163EB'}
                  />
                  <Text
                    style={[
                      styles.modeSwitchBtnTextBlue,
                      profileTab === 'edit' && { color: '#FFFFFF' },
                    ]}
                  >
                    {language === 'ES' ? 'Editar Perfil' : 'Edit Profile'}
                  </Text>
                </TouchableOpacity>

                {/* Mode 3: Reset Password Button */}
                <TouchableOpacity
                  style={[
                    styles.modeSwitchBtn,
                    styles.modeSwitchBtnAmber,
                    profileTab === 'password' && styles.modeSwitchBtnActiveAmber,
                  ]}
                  onPress={() => {
                    setProfileErrorMsg(null);
                    setProfileSuccessMsg(null);
                    setOldPass('');
                    setNewPass('');
                    setConfirmPass('');
                    setProfileTab(profileTab === 'password' ? 'view' : 'password');
                  }}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name="key-outline"
                    size={14}
                    color={profileTab === 'password' ? '#FFFFFF' : '#D97706'}
                  />
                  <Text
                    style={[
                      styles.modeSwitchBtnTextAmber,
                      profileTab === 'password' && { color: '#FFFFFF' },
                    ]}
                  >
                    {language === 'ES' ? 'Cambiar Clave' : 'Reset Password'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* ============================================================== */}
            {/* MODE 1: VIEW MODE (DEFAULT READ-ONLY)                          */}
            {/* ============================================================== */}
            {profileTab === 'view' && (
              <View style={styles.credentialsList}>
                {/* 1. Full Name */}
                <View style={styles.credentialItemRow}>
                  <View style={styles.credentialIconBox}>
                    <Ionicons name="person-outline" size={17} color="#2163EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credentialFieldLabel}>{language === 'ES' ? 'NOMBRE COMPLETO' : 'FULL NAME'}</Text>
                    <Text style={styles.credentialFieldValue}>{techProfile.name}</Text>
                  </View>
                </View>

                {/* 2. Email Address with Locked Badge */}
                <View style={styles.credentialItemRow}>
                  <View style={styles.credentialIconBox}>
                    <Ionicons name="mail-outline" size={17} color="#2163EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credentialFieldLabel}>{language === 'ES' ? 'CORREO ELECTRÓNICO' : 'EMAIL ADDRESS'}</Text>
                    <View style={styles.emailValueRow}>
                      <Text style={styles.credentialFieldValue}>{techProfile.email}</Text>
                      <View style={styles.lockedBadge}>
                        <Ionicons name="lock-closed" size={11} color="#D97706" />
                        <Text style={styles.lockedBadgeText}>{language === 'ES' ? 'Bloqueado' : 'Locked'}</Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* 3. Security Role */}
                <View style={styles.credentialItemRow}>
                  <View style={styles.credentialIconBox}>
                    <Ionicons name="shield-checkmark-outline" size={17} color="#2163EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credentialFieldLabel}>{language === 'ES' ? 'ROL DE SEGURIDAD' : 'SECURITY ROLE'}</Text>
                    <Text style={styles.credentialFieldValue}>{techProfile.securityRole || 'Maintenance Staff'}</Text>
                  </View>
                </View>

                {/* 4. Assigned Properties */}
                <View style={styles.credentialItemRow}>
                  <View style={styles.credentialIconBox}>
                    <Ionicons name="location-outline" size={17} color="#2163EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credentialFieldLabel}>{language === 'ES' ? 'PROPIEDADES ASIGNADAS' : 'ASSIGNED PROPERTIES'}</Text>
                    <Text style={styles.credentialFieldValue}>{techProfile.assignedProperties || 'Sunset Villas, Apex Heights, Lakeside'}</Text>
                  </View>
                </View>

                {/* 5. Joined Date */}
                <View style={styles.credentialItemRow}>
                  <View style={styles.credentialIconBox}>
                    <Ionicons name="calendar-outline" size={17} color="#2163EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credentialFieldLabel}>{language === 'ES' ? 'FECHA DE INGRESO' : 'JOINED DATE'}</Text>
                    <Text style={styles.credentialFieldValue}>{techProfile.joinedDate || 'January 15th, 2023'}</Text>
                  </View>
                </View>

                {/* 6. Phone Number */}
                <View style={styles.credentialItemRow}>
                  <View style={styles.credentialIconBox}>
                    <Ionicons name="call-outline" size={17} color="#2163EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.credentialFieldLabel}>{language === 'ES' ? 'TELÉFONO DE CONTACTO' : 'CONTACT PHONE'}</Text>
                    <Text style={styles.credentialFieldValue}>{techProfile.phone}</Text>
                  </View>
                </View>
              </View>
            )}

            {/* ============================================================== */}
            {/* MODE 2: EDIT PROFILE MODE                                      */}
            {/* ============================================================== */}
            {profileTab === 'edit' && (
              <View style={styles.formContainer}>
                <Text style={styles.formModeHeader}>
                  {language === 'ES' ? 'Editar Información del Técnico' : 'Edit Profile Details'}
                </Text>

                {/* Full Name */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Nombre Completo' : 'Full Name *'}</Text>
                <TextInput
                  style={styles.formInputBox}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="e.g. Marcus Vance"
                  placeholderTextColor="#94A3B8"
                />

                {/* Contact Phone */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Teléfono de Contacto' : 'Contact Phone *'}</Text>
                <TextInput
                  style={styles.formInputBox}
                  value={editPhone}
                  onChangeText={setEditPhone}
                  keyboardType="phone-pad"
                  placeholder="e.g. (512) 555-0199"
                  placeholderTextColor="#94A3B8"
                />

                {/* Specialist Area */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Especialidad / Rol' : 'Specialist Area / Title *'}</Text>
                <TextInput
                  style={styles.formInputBox}
                  value={editSpecialty}
                  onChangeText={setEditSpecialty}
                  placeholder="e.g. Senior Maintenance Lead"
                  placeholderTextColor="#94A3B8"
                />

                {/* Locked Email Address */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Correo Electrónico (Bloqueado)' : 'Email Address (Locked 🔒)'}</Text>
                <View style={[styles.formInputBox, styles.formInputBoxDisabled]}>
                  <Text style={styles.disabledInputText}>{techProfile.email}</Text>
                  <Ionicons name="lock-closed" size={15} color="#94A3B8" />
                </View>
                <Text style={styles.inputHelperNote}>
                  {language === 'ES'
                    ? 'El correo electrónico no se puede cambiar por motivos de seguridad y registro de auditoría.'
                    : 'Email cannot be changed for security & system audit tracking.'}
                </Text>

                {/* Form Buttons */}
                <View style={styles.formButtonsRow}>
                  <TouchableOpacity
                    style={styles.formCancelBtn}
                    onPress={() => {
                      setProfileErrorMsg(null);
                      setProfileTab('view');
                    }}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.formCancelBtnText}>{language === 'ES' ? 'Cancelar' : 'Cancel'}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.formSubmitBtn, isSavingProfile && { opacity: 0.7 }]}
                    onPress={handleSaveProfile}
                    disabled={isSavingProfile}
                    activeOpacity={0.8}
                  >
                    {isSavingProfile ? (
                      <Text style={styles.formSubmitBtnText}>{language === 'ES' ? 'Guardando...' : 'Saving Changes...'}</Text>
                    ) : (
                      <>
                        <Ionicons name="checkmark-sharp" size={16} color="#FFFFFF" />
                        <Text style={styles.formSubmitBtnText}>{language === 'ES' ? 'Guardar Cambios' : 'Save Profile Changes'}</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* ============================================================== */}
            {/* MODE 3: RESET PASSWORD MODE                                    */}
            {/* ============================================================== */}
            {profileTab === 'password' && (
              <View style={styles.formContainer}>
                <Text style={styles.formModeHeader}>
                  {language === 'ES' ? 'Restablecer Contraseña de Seguridad' : 'Reset Security Password'}
                </Text>

                {/* Current Password */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Contraseña Actual' : 'Current Password *'}</Text>
                <TextInput
                  style={styles.formInputBox}
                  secureTextEntry
                  value={oldPass}
                  onChangeText={setOldPass}
                  placeholder={language === 'ES' ? 'Ingrese su contraseña actual' : 'Enter current password'}
                  placeholderTextColor="#94A3B8"
                />

                {/* New Password */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Nueva Contraseña (mínimo 6 caracteres)' : 'New Password (min 6 characters) *'}</Text>
                <TextInput
                  style={styles.formInputBox}
                  secureTextEntry
                  value={newPass}
                  onChangeText={setNewPass}
                  placeholder={language === 'ES' ? 'Mínimo 6 caracteres' : 'Min 6 characters'}
                  placeholderTextColor="#94A3B8"
                />

                {/* Confirm New Password */}
                <Text style={styles.inputFieldLabel}>{language === 'ES' ? 'Confirmar Nueva Contraseña' : 'Confirm New Password *'}</Text>
                <TextInput
                  style={styles.formInputBox}
                  secureTextEntry
                  value={confirmPass}
                  onChangeText={setConfirmPass}
                  placeholder={language === 'ES' ? 'Vuelva a ingresar su nueva contraseña' : 'Re-enter new password'}
                  placeholderTextColor="#94A3B8"
                />

                {/* Form Buttons */}
                <View style={styles.formButtonsRow}>
                  <TouchableOpacity
                    style={styles.formCancelBtn}
                    onPress={() => {
                      setProfileErrorMsg(null);
                      setProfileTab('view');
                    }}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.formCancelBtnText}>{language === 'ES' ? 'Cancelar' : 'Cancel'}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.formSubmitBtn, { backgroundColor: '#D97706' }, isUpdatingPassword && { opacity: 0.7 }]}
                    onPress={handleUpdatePassword}
                    disabled={isUpdatingPassword}
                    activeOpacity={0.8}
                  >
                    {isUpdatingPassword ? (
                      <Text style={styles.formSubmitBtnText}>{language === 'ES' ? 'Actualizando...' : 'Updating Password...'}</Text>
                    ) : (
                      <>
                        <Ionicons name="key" size={15} color="#FFFFFF" />
                        <Text style={styles.formSubmitBtnText}>{language === 'ES' ? 'Actualizar Contraseña' : 'Update Password'}</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Sign Out Button in Profile */}
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={handleSignOut}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={18} color="#EF4444" />
          <Text style={styles.signOutBtnText}>
            {language === 'ES' ? 'Cerrar Sesión del Portal de Personal' : 'Sign Out of Staff Portal'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderTaskDetailsView(task: StaffTask) {
    const steps = ['New', 'Assigned', 'In Progress', 'Completed'];
    const currentStepIdx =
      task.status === 'New'
        ? 0
        : task.status === 'Assigned'
        ? 1
        : task.status === 'In Progress'
        ? 2
        : 3;

    return (
      <View style={styles.viewContent}>
        {/* Back Button */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => setSelectedTask(null)}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={16} color="#2163EB" />
          <Text style={styles.backBtnText}>{activeMenu === 'completed' ? 'Back to Work History' : activeMenu === 'tasks' ? 'Back to My Tasks' : 'Back to Dashboard'}</Text>
        </TouchableOpacity>

        {/* Stepper Workflow Header */}
        <View style={[styles.stepperCard, styles.cardShadow]}>
          <Text style={styles.stepperTitle}>Task Workflow Status</Text>
          <View style={styles.stepperRow}>
            {steps.map((st, i) => {
              const isPassed = i <= currentStepIdx;
              const isCurrent = i === currentStepIdx;
              return (
                <View key={st} style={styles.stepItem}>
                  <View
                    style={[
                      styles.stepCircle,
                      isPassed && styles.stepCircleActive,
                      isCurrent && styles.stepCircleCurrent,
                    ]}
                  >
                    {isPassed && i < currentStepIdx ? (
                      <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                    ) : (
                      <Text
                        style={[
                          styles.stepNum,
                          isPassed && styles.stepNumActive,
                        ]}
                      >
                        {i + 1}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      isPassed && styles.stepLabelActive,
                    ]}
                  >
                    {st}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Work Order Info Header Card */}
        <View style={[styles.taskDetailMainCard, styles.cardShadow]}>
          <View style={styles.taskDetailHeaderRow}>
            <View>
              <Text style={styles.taskDetailWo}>{task.woNumber}</Text>
              <Text style={styles.taskDetailTitle}>{task.title}</Text>
            </View>
            <View
              style={[
                styles.priorityTagLarge,
                { backgroundColor: `${getPriorityColor(task.priority)}15` },
              ]}
            >
              <Text
                style={[
                  styles.priorityTagLargeText,
                  { color: getPriorityColor(task.priority) },
                ]}
              >
                ● {task.priority} Priority
              </Text>
            </View>
          </View>

          {/* Location & Timeslot */}
          <View style={styles.detailMetaGrid}>
            <View style={styles.detailMetaBox}>
              <Text style={styles.detailMetaLabel}>LOCATION</Text>
              <Text style={styles.detailMetaVal}>{task.property}</Text>
              <Text style={styles.detailMetaSub}>{task.unit}</Text>
            </View>
            <View style={styles.detailMetaBox}>
              <Text style={styles.detailMetaLabel}>TARGET SCHEDULE</Text>
              <Text style={styles.detailMetaVal}>{task.scheduledDate}</Text>
              <Text style={styles.detailMetaSub}>{task.preferredTime}</Text>
            </View>
          </View>

          {/* Permission to enter badge */}
          <View style={styles.permissionBadge}>
            <Ionicons
              name={task.canEnterWithoutTenant ? 'key' : 'lock-closed'}
              size={15}
              color={task.canEnterWithoutTenant ? '#16A36A' : '#D97706'}
            />
            <Text
              style={[
                styles.permissionText,
                { color: task.canEnterWithoutTenant ? '#16A36A' : '#D97706' },
              ]}
            >
              {task.canEnterWithoutTenant
                ? 'Master Key Access Permitted (Can enter without resident)'
                : 'Resident Must Be Present For Access'}
            </Text>
          </View>

          {/* Description */}
          <Text style={styles.detailSectionHeading}>Issue Description</Text>
          <Text style={styles.detailDescText}>{task.description}</Text>

          {/* Parts Used / Requested */}
          {task.partsUsed && task.partsUsed.length > 0 && (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.detailSectionHeading}>Equipment & Parts Required</Text>
              <View style={styles.partsRow}>
                {task.partsUsed.map((p, idx) => (
                  <View key={idx} style={styles.partPill}>
                    <Ionicons name="cube-outline" size={13} color="#2163EB" />
                    <Text style={styles.partPillText}>{p}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Resident Contact Card */}
        <View style={[styles.tenantContactCard, styles.cardShadow]}>
          <Text style={styles.tenantContactCardTitle}>Resident & Dispatch Contact</Text>
          <View style={styles.tenantContactRow}>
            <View style={styles.tenantAvatarCircle}>
              <Ionicons name="person" size={20} color="#2163EB" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.tenantContactName}>{task.tenantName}</Text>
              <Text style={styles.tenantContactSub}>{task.unit} • {task.tenantEmail}</Text>
              <Text style={styles.tenantContactSub}>{task.tenantPhone}</Text>
            </View>
            <TouchableOpacity
              style={styles.callResidentBtn}
              onPress={() => handleCallResident(task.tenantPhone, task.tenantName)}
              activeOpacity={0.8}
            >
              <Ionicons name="call" size={15} color="#FFFFFF" />
              <Text style={styles.callResidentBtnText}>Call Resident</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Attached Problem Proof Photos */}
        <View style={[styles.attachedPhotosCard, styles.cardShadow]}>
          <View style={styles.attachedPhotosHeader}>
            <Ionicons name="images-outline" size={16} color="#2163EB" />
            <Text style={styles.attachedPhotosTitle}>Attached Complaint Photos</Text>
          </View>
          <View style={styles.attachedPhotosRow}>
            {(task.photos || [
              'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80',
              'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=400&q=80',
            ]).map((photoUri, pIdx) => (
              <View key={pIdx} style={styles.photoThumbWrapper}>
                <Image source={{ uri: photoUri }} style={styles.photoThumbImg} />
                <View style={styles.photoOverlayBadge}>
                  <Text style={styles.photoOverlayText}>Evidence #{pIdx + 1}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Full Audit Trail & Timestamps */}
        <View style={[styles.auditCard, styles.cardShadow]}>
          <Text style={styles.auditCardTitle}>Full Audit Trail & Timestamps</Text>
          <View style={styles.auditTimeGrid}>
            <View style={styles.auditTimeItem}>
              <View style={styles.auditTimeDotBlue} />
              <View>
                <Text style={styles.auditTimeLabel}>TICKET CREATED</Text>
                <Text style={styles.auditTimeVal}>{task.createdAt}</Text>
              </View>
            </View>
            <View style={styles.auditTimeItem}>
              <View style={styles.auditTimeDotAmber} />
              <View>
                <Text style={styles.auditTimeLabel}>WORK COMMENCED</Text>
                <Text style={styles.auditTimeVal}>{task.startedAt || '15 Oct 2026, 11:15 AM'}</Text>
              </View>
            </View>
            <View style={styles.auditTimeItem}>
              <View style={styles.auditTimeDotGreen} />
              <View>
                <Text style={styles.auditTimeLabel}>RESOLVED & CLOSED</Text>
                <Text style={styles.auditTimeVal}>{task.completedAt || '15 Oct 2026, 01:45 PM'}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Costing Card */}
        <View style={[styles.costingCard, styles.cardShadow]}>
          <Text style={styles.costingTitle}>Financial Quote & Reconciliation</Text>
          <View style={styles.costingRow}>
            <View>
              <Text style={styles.costingLabel}>ESTIMATED BUDGET</Text>
              <Text style={styles.costingVal}>${task.estimatedBudget}</Text>
            </View>
            {task.actualCost !== undefined && (
              <View>
                <Text style={styles.costingLabel}>ACTUAL LABOR</Text>
                <Text style={styles.costingValGreen}>${task.actualCost}</Text>
              </View>
            )}
            {task.extraExpenses !== undefined && (
              <View>
                <Text style={styles.costingLabel}>EXTRA PARTS</Text>
                <Text style={styles.costingValOrange}>+${task.extraExpenses}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Action Footer Buttons */}
        <View style={styles.detailActionFooter}>
          {task.status === 'New' && (
            <View style={styles.flexRowGap}>
              <TouchableOpacity
                style={[styles.actionBtnReject, { flex: 1 }]}
                onPress={() => handleOpenRejectDialog(task)}
                activeOpacity={0.8}
              >
                <Ionicons name="close-circle-outline" size={16} color="#EF4444" />
                <Text style={styles.actionBtnRejectText}>Decline Task</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtnAccept, { flex: 2 }]}
                onPress={() => handleAcceptTask(task)}
                activeOpacity={0.8}
              >
                <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
                <Text style={styles.actionBtnAcceptText}>Accept Work Order</Text>
              </TouchableOpacity>
            </View>
          )}

          {task.status === 'Assigned' && (
            <TouchableOpacity
              style={styles.actionBtnStartWork}
              onPress={() => handleStartWork(task)}
              activeOpacity={0.8}
            >
              <Ionicons name="play" size={16} color="#FFFFFF" />
              <Text style={styles.actionBtnStartWorkText}>Start Work On-Site (▶️)</Text>
            </TouchableOpacity>
          )}

          {task.status === 'In Progress' && (
            <TouchableOpacity
              style={styles.actionBtnComplete}
              onPress={() => handleOpenCompleteModal(task)}
              activeOpacity={0.8}
            >
              <Ionicons name="checkmark-done" size={16} color="#FFFFFF" />
              <Text style={styles.actionBtnCompleteText}>Complete & Record Bill (✅)</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.printFullSheetBtn}
            onPress={() => handlePrintJobSheet(task)}
            activeOpacity={0.8}
          >
            <Ionicons name="print-outline" size={16} color="#2163EB" />
            <Text style={styles.printFullSheetBtnText}>{t('printJobSheet')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // --------------------------------------------------------------------------
  // REUSABLE TASK CARD (USED IN DASHBOARD & MY TASKS)
  // --------------------------------------------------------------------------
  function renderTaskCard(item: StaffTask) {
    const priorityColor = getPriorityColor(item.priority);
    const isNew = item.status === 'New';
    const isAssigned = item.status === 'Assigned';
    const isInProgress = item.status === 'In Progress';

    return (
      <View
        key={item.id}
        style={[
          styles.activeTaskCard,
          styles.cardShadow,
          { borderLeftColor: priorityColor },
        ]}
      >
        {/* Header: Priority & Work Order # */}
        <View style={styles.activeTaskHeader}>
          <View style={styles.activeTaskBadgesRow}>
            {/* Work Order ID Pill */}
            <View style={styles.taskWoPill}>
              <Text style={styles.taskWoPillText}>{item.woNumber}</Text>
            </View>

            {/* Status Badge */}
            <View
              style={[
                styles.taskStatusBadge,
                isNew
                  ? styles.taskStatusBadgeNew
                  : isAssigned
                  ? styles.taskStatusBadgeAssigned
                  : styles.taskStatusBadgeProgress,
              ]}
            >
              <Text
                style={[
                  styles.taskStatusBadgeText,
                  isNew
                    ? styles.taskStatusBadgeTextNew
                    : isAssigned
                    ? styles.taskStatusBadgeTextAssigned
                    : styles.taskStatusBadgeTextProgress,
                ]}
              >
                {item.status.toUpperCase()}
              </Text>
            </View>

            {/* Priority Pill */}
            <View
              style={[
                styles.taskPriorityPill,
                {
                  backgroundColor: `${priorityColor}15`,
                  borderColor: `${priorityColor}40`,
                },
              ]}
            >
              <Text
                style={[
                  styles.taskPriorityPillText,
                  { color: priorityColor },
                ]}
              >
                {item.priority.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        {/* Body Grid: Left Info & Right Schedule/Budget */}
        <View style={styles.activeTaskBodyRow}>
          {/* Left Column */}
          <View style={styles.activeTaskLeftCol}>
            <Text style={styles.activeTaskTitle}>{item.title}</Text>
            
            {item.preferredTime ? (
              <View style={styles.activeTaskPrefRow}>
                <Ionicons name="time" size={13} color="#2563EB" />
                <Text style={styles.activeTaskPrefText}>
                  Preferred: <Text style={{ fontWeight: '700' }}>{item.preferredTime}</Text>
                </Text>
              </View>
            ) : null}

            <View style={styles.activeTaskLocationRow}>
              <Ionicons name="location" size={13} color="#EF4444" />
              <Text style={styles.activeTaskLocationText}>
                {item.property} • <Text style={{ fontWeight: '700' }}>{item.unit}</Text>
              </Text>
            </View>

            {item.description ? (
              <Text style={styles.activeTaskNoteText} numberOfLines={2}>
                Tenant Note: "{item.description}"
              </Text>
            ) : null}
          </View>

          {/* Right Column: Scheduled Date & Budget */}
          <View style={styles.activeTaskRightCol}>
            <View style={styles.activeTaskMetaBox}>
              <Text style={styles.activeTaskMetaLabel}>Scheduled Date:</Text>
              <Text style={styles.activeTaskMetaDate}>{item.scheduledDate}</Text>
            </View>

            <View style={styles.activeTaskMetaBox}>
              <Text style={styles.activeTaskBudgetLabel}>ESTIMATED BUDGET:</Text>
              <Text style={styles.activeTaskBudgetValue}>${item.estimatedBudget}</Text>
            </View>
          </View>
        </View>

        {/* Divider Line */}
        <View style={styles.activeTaskDivider} />

        {/* Action Footer Buttons based on Status */}
        <View style={styles.activeTaskActionsRow}>
          {/* A. If Status is New -> Accept & Reject */}
          {isNew && (
            <View style={styles.flexRowGap}>
              <TouchableOpacity
                style={styles.actionBtnAccept}
                onPress={() => handleAcceptTask(item)}
                activeOpacity={0.8}
              >
                <Ionicons name="checkmark-circle" size={15} color="#FFFFFF" />
                <Text style={styles.actionBtnAcceptText}>Accept</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionBtnReject}
                onPress={() => handleOpenRejectDialog(item)}
                activeOpacity={0.8}
              >
                <Ionicons name="close-circle-outline" size={15} color="#EF4444" />
                <Text style={styles.actionBtnRejectText}>Reject</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* B. If Status is Assigned -> Start Work (Amber Play) */}
          {isAssigned && (
            <TouchableOpacity
              style={styles.actionBtnStartWork}
              onPress={() => handleStartWork(item)}
              activeOpacity={0.8}
            >
              <Ionicons name="play" size={15} color="#FFFFFF" />
              <Text style={styles.actionBtnStartWorkText}>Start Work (▶️)</Text>
            </TouchableOpacity>
          )}

          {/* C. If Status is In Progress -> Complete Job (Green Check) */}
          {isInProgress && (
            <TouchableOpacity
              style={styles.actionBtnComplete}
              onPress={() => handleOpenCompleteModal(item)}
              activeOpacity={0.8}
            >
              <Ionicons name="checkmark-done" size={16} color="#FFFFFF" />
              <Text style={styles.actionBtnCompleteText}>✔️ Complete Job</Text>
            </TouchableOpacity>
          )}

          {/* Details (Eye Icon) -> Always present on right */}
          <TouchableOpacity
            style={styles.activeTaskDetailsBtn}
            onPress={() => setSelectedTask(item)}
            activeOpacity={0.7}
          >
            <Ionicons name="eye-outline" size={15} color="#2163EB" />
            <Text style={styles.activeTaskDetailsBtnText}>Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ==========================================================================
  // TOP GLOBAL HEADER BAR
  // ==========================================================================
  return (
    <View style={styles.rootContainer}>
      {/* Main Content Container (Mobile Full-width, Unified Layout) */}
      <View style={{ flex: 1, minWidth: 0, width: '100%' }}>
        {/* Top Header - Mobile Reference Matching (Fixed Screen Boundary & Controls) */}
        <View style={styles.globalHeader}>
          {/* Left: Menu Trigger + Branding & Greeting */}
          <View style={styles.headerLeft}>
            <TouchableOpacity
              onPress={() => drawerStore.open('Maintenance')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="menu" size={22} color="#2163EB" />
            </TouchableOpacity>
            <View style={styles.headerAvatarBox}>
              <Ionicons name="business" size={18} color="#2163EB" />
            </View>
            <View style={{ flex: 1, minWidth: 0, justifyContent: 'center' }}>
              <Text style={styles.headerBrandTitle} numberOfLines={1}>Staff Portal</Text>
              <Text style={styles.headerGreetingSub} numberOfLines={1} ellipsizeMode="tail">
                {language === 'ES' ? 'MARK USER • EN TURNO' : 'MARK USER • ON DUTY'}
              </Text>
            </View>
          </View>

          {/* Right: Controls (Bell, Language Pill, Avatar) - Guaranteed No Overflow */}
          <View style={styles.headerRight}>
            {/* Notification Bell with Dynamic Red Badge */}
            <TouchableOpacity
              style={styles.headerControlCircle}
              onPress={() => setShowNotifModal(true)}
              activeOpacity={0.7}
              accessibilityLabel="Notifications"
            >
              <Ionicons name="notifications-outline" size={16} color="#0F172A" />
              {unreadNotifsCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{unreadNotifsCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Profile Avatar Circle */}
            <TouchableOpacity
              style={styles.headerAvatarCircle}
              onPress={() => setActiveMenu('profile')}
              activeOpacity={0.8}
              accessibilityLabel="Profile"
            >
              <Text style={styles.headerAvatarInitials}>MV</Text>
            </TouchableOpacity>
          </View>
        </View>

      {/* Main Body Scrollable View */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[styles.scrollContent, !isTabletOrDesktop && { paddingBottom: 110 }]}
        showsVerticalScrollIndicator={false}
      >
        {selectedTask ? (
          renderTaskDetailsView(selectedTask)
        ) : (
          <>
            {activeMenu === 'dashboard' && renderDashboardView()}
            {activeMenu === 'tasks' && renderMyTasksView()}
            {activeMenu === 'completed' && renderHistoryView()}
            {activeMenu === 'profile' && renderProfileView()}
          </>
        )}
      </ScrollView>
      </View>

      {/* ====================================================================
          MODAL 1: COMPLETE TASK & COSTING MODAL
          ==================================================================== */}
      <Modal visible={showCompleteModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, styles.cardShadow]}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>✔️ Record Job Resolution</Text>
                <Text style={styles.modalSub}>{taskToComplete?.woNumber} • {taskToComplete?.title}</Text>
              </View>
              <TouchableOpacity onPress={() => setShowCompleteModal(false)}>
                <Ionicons name="close-circle" size={24} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
              <View style={styles.costRow2Col}>
                <View style={styles.costColHalf}>
                  <Text style={styles.modalFieldLabel}>Labor / Base Cost ($)</Text>
                  <TextInput
                    style={styles.modalInput}
                    keyboardType="numeric"
                    value={actualLaborCost}
                    onChangeText={setActualLaborCost}
                    placeholder="85.00"
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                <View style={styles.costColHalf}>
                  <Text style={styles.modalFieldLabel}>Extra Expenses ($)</Text>
                  <TextInput
                    style={styles.modalInput}
                    keyboardType="numeric"
                    value={extraExpensesInput}
                    onChangeText={setExtraExpensesInput}
                    placeholder="15.00"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>

              <View style={styles.totalCalcRow}>
                <Text style={styles.totalCalcLabel}>Total Reconciled Bill:</Text>
                <Text style={styles.totalCalcVal}>
                  $
                  {(
                    (parseFloat(actualLaborCost) || 0) +
                    (parseFloat(extraExpensesInput) || 0)
                  ).toFixed(2)}
                </Text>
              </View>

              <Text style={styles.modalFieldLabel}>Materials Used & Resolution Notes</Text>
              <TextInput
                style={[styles.modalInput, { height: 75, textAlignVertical: 'top' }]}
                multiline
                numberOfLines={3}
                value={resolutionNotesInput}
                onChangeText={setResolutionNotesInput}
                placeholder="e.g. Replaced rubber gasket and tightened copper valve. Tested water pressure, no leaks found."
                placeholderTextColor="#94A3B8"
              />
            </ScrollView>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowCompleteModal(false)}
              >
                <Text style={styles.modalCancelBtnText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmitBtn, { backgroundColor: '#16A36A' }]}
                onPress={handleSubmitCompletion}
              >
                <Text style={styles.modalSubmitBtnText}>Submit & Finish Job</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 2: REJECT TASK DIALOG
          ==================================================================== */}
      <Modal visible={showRejectModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, styles.cardShadow]}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>✕ Decline Work Order Assignment</Text>
                <Text style={styles.modalSub}>{taskToReject?.woNumber} • {taskToReject?.title}</Text>
              </View>
              <TouchableOpacity onPress={() => setShowRejectModal(false)}>
                <Ionicons name="close-circle" size={24} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalFieldLabel}>
              Please provide a mandatory reason for declining this work order:
            </Text>
            <TextInput
              style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
              multiline
              numberOfLines={3}
              value={rejectionReasonInput}
              onChangeText={setRejectionReasonInput}
              placeholder="e.g. Currently on emergency HVAC repair, cannot attend before 5 PM"
              placeholderTextColor="#94A3B8"
            />

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowRejectModal(false)}
              >
                <Text style={styles.modalCancelBtnText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmitBtn, { backgroundColor: '#EF4444' }]}
                onPress={handleSubmitRejection}
              >
                <Text style={styles.modalSubmitBtnText}>Confirm Rejection</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 3: NOTIFICATIONS DRAWER
          ==================================================================== */}
      <Modal visible={showNotifModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, styles.cardShadow]}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>{t('notificationsTitle')}</Text>
                <Text style={styles.modalSub}>Recent field alerts and work updates</Text>
              </View>
              <TouchableOpacity onPress={() => setShowNotifModal(false)}>
                <Ionicons name="close-circle" size={24} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 300 }}>
              {notifications.length === 0 ? (
                <View style={{ alignItems: 'center', paddingVertical: 28, gap: 6 }}>
                  <Ionicons name="notifications-off-outline" size={28} color="#94A3B8" />
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>
                    No notifications yet
                  </Text>
                  <Text style={{ fontSize: 11.5, color: '#64748B', textAlign: 'center' }}>
                    You are all caught up on field alerts and work updates.
                  </Text>
                </View>
              ) : (
                notifications.map((n) => (
                <View
                  key={n.id}
                  style={[
                    styles.notifItem,
                    !n.read && styles.notifItemUnread,
                  ]}
                >
                  <Text style={styles.notifItemTitle}>{n.title}</Text>
                  <Text style={styles.notifItemDesc}>{n.desc}</Text>
                  <Text style={styles.notifItemTime}>{n.time}</Text>
                </View>
                ))
              )}
            </ScrollView>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => {
                  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                  apiFetch('/api/v1/notifications/read-all', { method: 'PATCH' }).catch(() => {});
                }}
              >
                <Text style={styles.modalCancelBtnText}>{t('markAllRead')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmitBtn, { backgroundColor: '#2163EB' }]}
                onPress={() => setShowNotifModal(false)}
              >
                <Text style={styles.modalSubmitBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 4: LANGUAGE TOGGLE MODAL
          ==================================================================== */}
      <Modal visible={showLanguageModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.langModalCard, styles.cardShadow]}>
            <Text style={styles.modalTitle}>Select Portal Language</Text>
            <TouchableOpacity
              style={[styles.langOptionBtn, language === 'EN' && styles.langOptionActive]}
              onPress={() => {
                setLanguage('EN');
                setShowLanguageModal(false);
              }}
            >
              <Text style={styles.langOptionText}>🇺🇸 English (US)</Text>
              {language === 'EN' && <Ionicons name="checkmark" size={18} color="#2163EB" />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.langOptionBtn, language === 'ES' && styles.langOptionActive]}
              onPress={() => {
                setLanguage('ES');
                setShowLanguageModal(false);
              }}
            >
              <Text style={styles.langOptionText}>🇪🇸 Español</Text>
              {language === 'ES' && <Ionicons name="checkmark" size={18} color="#2163EB" />}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 5: OFFICIAL WORK ORDER RECEIPT & JOB SHEET MODAL
          ==================================================================== */}
      <Modal visible={showReceiptModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, styles.cardShadow, { maxHeight: '90%' }]}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  🧾 {language === 'ES' ? 'Recibo de Orden' : 'Work Order Receipt'}
                </Text>
                <Text style={styles.modalSub} numberOfLines={1}>
                  #{receiptTask?.woNumber || 'WO-1042'} • {receiptTask?.title || 'Maintenance Repair'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowReceiptModal(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="close-circle" size={24} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {/* Receipt Summary Box */}
              <View style={styles.receiptSummaryBox}>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>{language === 'ES' ? 'Propiedad y Unidad:' : 'Property & Unit:'}</Text>
                  <Text style={styles.receiptValueBold}>
                    {receiptTask?.property} • {receiptTask?.unit}
                  </Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>{language === 'ES' ? 'Residente:' : 'Resident:'}</Text>
                  <Text style={styles.receiptValue}>{receiptTask?.tenantName || 'Robert Johnson'}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>{language === 'ES' ? 'Categoría / Prioridad:' : 'Category / Priority:'}</Text>
                  <Text style={styles.receiptValue}>
                    {receiptTask?.category} ({receiptTask?.priority})
                  </Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>{language === 'ES' ? 'Fecha de Ejecución:' : 'Execution Date:'}</Text>
                  <Text style={styles.receiptValue}>{receiptTask?.scheduledDate || '15 Oct 2026'}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>{language === 'ES' ? 'Estado del Registro:' : 'Record Status:'}</Text>
                  <View
                    style={[
                      styles.receiptStatusPill,
                      receiptTask?.status === 'Completed'
                        ? styles.receiptStatusGreen
                        : styles.receiptStatusRed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.receiptStatusText,
                        receiptTask?.status === 'Completed'
                          ? styles.receiptStatusTextGreen
                          : styles.receiptStatusTextRed,
                      ]}
                    >
                      {receiptTask?.status?.toUpperCase() || 'COMPLETED'}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Resolution Notes Box */}
              <View style={styles.receiptNotesBox}>
                <Text style={styles.receiptNotesHeading}>
                  {language === 'ES' ? 'Notas de Resolución del Técnico:' : 'Technician Resolution Notes:'}
                </Text>
                <Text style={styles.receiptNotesText}>
                  "{receiptTask?.resolutionNotes ||
                    (receiptTask?.status === 'Rejected'
                      ? receiptTask?.rejectionReason || 'Declined due to specialized vendor required.'
                      : 'Replaced coolant drain pipe and cleaned air filter. Cooling verified at 21°C.')}"
                </Text>
              </View>

              {/* Itemized Reconciled Financials Table */}
              <View style={styles.receiptCostTable}>
                <Text style={styles.receiptCostTableHeading}>
                  {language === 'ES' ? 'Costos Reconciliados' : 'Itemized Financial Reconcile'}
                </Text>
                <View style={styles.receiptCostRow}>
                  <Text style={styles.receiptCostItem}>{language === 'ES' ? 'Mano de Obra / Base' : 'Labor / Base Service'}</Text>
                  <Text style={styles.receiptCostPrice}>
                    ${receiptTask?.actualCost || receiptTask?.estimatedBudget || 125}.00
                  </Text>
                </View>
                <View style={styles.receiptCostRow}>
                  <Text style={styles.receiptCostItem}>{language === 'ES' ? 'Materiales / Gastos Extra' : 'Materials & Parts Surcharge'}</Text>
                  <Text style={styles.receiptCostPrice}>
                    +${receiptTask?.extraExpenses ?? 20}.00
                  </Text>
                </View>
                <View style={styles.receiptDivider} />
                <View style={styles.receiptCostRowTotal}>
                  <Text style={styles.receiptCostTotalLabel}>{language === 'ES' ? 'TOTAL FACTURADO' : 'TOTAL BILLED'}</Text>
                  <Text style={styles.receiptCostTotalValue}>
                    ${((receiptTask?.actualCost || receiptTask?.estimatedBudget || 125) + (receiptTask?.extraExpenses ?? 20)).toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Digital Seal & Verification Row */}
              <View style={styles.receiptSealRow}>
                <Ionicons name="shield-checkmark" size={20} color="#15803D" />
                <Text style={styles.receiptSealText}>
                  {language === 'ES'
                    ? 'Verificado digitalmente por Marcus Vance (Técnico #TECH-4402). Asignado al libro de cuentas del propietario.'
                    : 'Digitally verified by Marcus Vance (Field Technician ID #TECH-4402). Reconciled in Owner Ledger.'}
                </Text>
              </View>
            </ScrollView>

            {/* Modal Bottom Actions */}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  backgroundColor: '#2163EB',
                  paddingVertical: 12,
                  borderRadius: 12,
                }}
                onPress={() => {
                  Alert.alert(
                    language === 'ES' ? 'PDF Descargado' : 'PDF Downloaded',
                    `${receiptTask?.woNumber || 'WO-1042'} official work receipt PDF has been saved to your downloads.`
                  );
                  setShowReceiptModal(false);
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="download-outline" size={16} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '700' }}>
                  {language === 'ES' ? 'Descargar PDF' : 'Download PDF'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#F1F5F9',
                  paddingVertical: 12,
                  borderRadius: 12,
                }}
                onPress={() => setShowReceiptModal(false)}
                activeOpacity={0.7}
              >
                <Text style={{ color: '#64748B', fontSize: 13, fontWeight: '700' }}>
                  {language === 'ES' ? 'Cerrar' : 'Close'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ============================================================================
// STYLESHEET: MODERN LIGHT SAAS DESIGN (#EFF6FF / #FFFFFF / #1765F5)
// ============================================================================

const styles = StyleSheet.create({

  desktopRootRow: {
    flexDirection: 'row',
  },
  desktopSidebar: {
    width: 250,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: '#DCE6F2',
    padding: 18,
    display: 'flex',
    flexDirection: 'column',
  },
  sidebarBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  sidebarBrandIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#2163EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarBrandTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#172B4D',
    letterSpacing: -0.3,
  },
  sidebarBrandSub: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#2163EB',
    letterSpacing: 0.8,
  },
  sidebarProfileBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    marginBottom: 20,
  },
  sidebarAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#2163EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarAvatarText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  sidebarProfileName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#172B4D',
  },
  sidebarProfileSpecialty: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 1,
  },
  sidebarDutyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  sidebarDutyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sidebarDutyText: {
    fontSize: 10,
    fontWeight: '700',
  },
  sidebarNavList: {
    gap: 6,
    flex: 1,
  },
  sidebarNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  sidebarNavItemActive: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
  },
  sidebarNavLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    flex: 1,
  },
  sidebarNavLabelActive: {
    fontWeight: '800',
    color: '#2163EB',
  },
  sidebarNavBadge: {
    backgroundColor: '#2163EB',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  sidebarNavBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  sidebarShiftBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    marginBottom: 10,
  },
  sidebarShiftText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sidebarLogoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  sidebarLogoutText: {
    color: '#EF4444',
    fontSize: 12.5,
    fontWeight: '800',
  },

  // Header Branding styles
  headerBrandTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#172B4D',
    letterSpacing: -0.3,
  },
  headerStaffTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 1,
  },
  headerStaffTag: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#2163EB',
    letterSpacing: 0.6,
  },

  rootContainer: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
  globalHeader: {
    height: 58,
    backgroundColor: '#EFF6FF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(219, 234, 254, 0.7)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    width: '100%',
    overflow: 'hidden',
  },
  headerLeft: {
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginRight: 6,
  },
  headerAvatarBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerGreeting: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#172B4D',
    letterSpacing: 0.3,
  },
  headerDutyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 1,
  },
  headerDutyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  headerDutyText: {
    fontSize: 10,
    fontWeight: '700',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  headerControlBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifBadge: {
    position: 'absolute',
    top: 3,
    right: 3,
    backgroundColor: '#EF4444',
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '800',
  },
  langText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#172B4D',
  },
  headerAvatarCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2163EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2163EB',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
  },
  headerAvatarInitials: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  viewContent: {
    gap: 16,
  },
  cardShadow: {
    shadowColor: '#172B4D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },


  // Modern Profile Screen Styles
  profileHeaderBox: {
    marginBottom: 6,
  },
  profileMainTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#172B4D',
    letterSpacing: -0.4,
  },
  profileMainSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 3,
  },

  // 3 Work Performance Metric Cards Row
  perfMetricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  perfMetricCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 13,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  perfMetricIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  perfMetricLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  perfMetricValue: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
  },

  // Alert Banners
  successAlertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    padding: 12,
    borderRadius: 12,
  },
  successAlertText: {
    fontSize: 12.5,
    color: '#16A36A',
    fontWeight: '700',
    flex: 1,
  },
  errorAlertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 12,
    borderRadius: 12,
  },
  errorAlertText: {
    fontSize: 12.5,
    color: '#EF4444',
    fontWeight: '700',
    flex: 1,
  },

  // Main Profile Combined Card
  profileMainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DCE6F2',
  },
  profileLeftCol: {
    padding: 18,
    alignItems: 'center',
  },
  avatarWrap: {
    position: 'relative',
    width: 84,
    height: 84,
    marginBottom: 8,
  },
  avatarMainCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#EFF6FF',
    borderWidth: 2,
    borderColor: '#2163EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLiveDot: {
    position: 'absolute',
    bottom: 2,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  profileTechName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#172B4D',
  },
  profileTechSpecialtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  profileTechSpecialtyText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  profileDutyDivider: {
    width: '100%',
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  dutyStatusDisplayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 10,
  },
  dutyStatusLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '700',
  },
  dutyStatusValue: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  profileDutyToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    width: '100%',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  profileDutyToggleBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },

  // Right Section
  profileRightCol: {
    padding: 18,
    flex: 1,
  },
  credentialsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  credentialsHeaderTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#172B4D',
    letterSpacing: 0.5,
  },
  credentialsActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modeSwitchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 9,
    borderWidth: 1,
  },
  modeSwitchBtnBlue: {
    borderColor: '#2163EB',
    backgroundColor: '#FFFFFF',
  },
  modeSwitchBtnAmber: {
    borderColor: '#D97706',
    backgroundColor: '#FFFFFF',
  },
  modeSwitchBtnActiveBlue: {
    backgroundColor: '#2163EB',
  },
  modeSwitchBtnActiveAmber: {
    backgroundColor: '#D97706',
  },
  modeSwitchBtnTextBlue: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2163EB',
  },
  modeSwitchBtnTextAmber: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#D97706',
  },

  // View Mode List
  credentialsList: {
    gap: 12,
  },
  credentialItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 4,
  },
  credentialIconBox: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  credentialFieldLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  credentialFieldValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#172B4D',
    marginTop: 2,
  },
  emailValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  lockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEF3C7',
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 6,
  },
  lockedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#D97706',
  },

  // Edit / Password Forms
  formContainer: {
    gap: 10,
  },
  formModeHeader: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#172B4D',
    marginBottom: 4,
  },
  inputFieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#172B4D',
  },
  formInputBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 13,
    color: '#172B4D',
  },
  formInputBoxDisabled: {
    backgroundColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  disabledInputText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },
  inputHelperNote: {
    fontSize: 10.5,
    color: '#64748B',
    fontStyle: 'italic',
    marginTop: -4,
    marginBottom: 4,
  },
  formButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  formCancelBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCancelBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#475569',
  },
  formSubmitBtn: {
    flex: 1.6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 11,
    backgroundColor: '#2163EB',
  },
  formSubmitBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  // Duty Hero Card
  dutyHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  dutyHeroLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dutyAvatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dutyHeroTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#172B4D',
  },
  dutyHeroSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  dutyStatusPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  dutyDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  dutyStatusPillText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  dutyToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  dutyToggleBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
  },

  // KPI Grid
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DCE6F2',
  },
  kpiTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.4,
  },
  kpiIconBox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiNumber: {
    fontSize: 22,
    fontWeight: '800',
    marginVertical: 4,
  },
  kpiSubText: {
    fontSize: 10,
    color: '#94A3B8',
  },

  // Search Bar
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
    color: '#172B4D',
  },

  // Section Header
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#172B4D',
  },
  seeAllBtn: {
    paddingVertical: 4,
  },
  seeAllBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2163EB',
  },

  // Task Card
  taskCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    borderLeftWidth: 4,
    gap: 8,
  },
  taskCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskWoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  taskWoText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#172B4D',
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  priorityPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
  },
  priorityPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  taskTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#172B4D',
    lineHeight: 18,
  },
  taskLocationText: {
    fontSize: 11.5,
    color: '#64748B',
  },
  taskDateText: {
    fontSize: 10.5,
    color: '#94A3B8',
  },
  taskMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  taskMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  taskMetaText: {
    fontSize: 11,
    color: '#64748B',
  },
  taskActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  flexRowGap: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  actionBtnAccept: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#2163EB',
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionBtnAcceptText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  actionBtnReject: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionBtnRejectText: {
    color: '#EF4444',
    fontSize: 11.5,
    fontWeight: '700',
  },
  actionBtnStartWork: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F59E0B',
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionBtnStartWorkText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  actionBtnComplete: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#16A36A',
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionBtnCompleteText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  detailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  detailsBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2163EB',
  },
  printJobBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  printJobBtnText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748B',
  },

  // Page Header
  pageHeaderRow: {
    marginBottom: 4,
  },
  pageTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#172B4D',
  },
  pageSubTitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },

  // Filter Chips
  filterChipsScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
  },
  filterChipActive: {
    backgroundColor: '#2163EB',
    borderColor: '#2163EB',
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // Empty Card
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#172B4D',
  },
  emptySub: {
    fontSize: 11.5,
    color: '#64748B',
    textAlign: 'center',
  },

  // History Summary Strip
  historySummaryStrip: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    alignItems: 'center',
  },
  historySummaryCol: {
    flex: 1,
    alignItems: 'center',
  },
  historySummaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#DCE6F2',
  },
  historySummaryLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#64748B',
  },
  historySummaryValGreen: {
    fontSize: 14,
    fontWeight: '800',
    color: '#16A36A',
    marginTop: 2,
  },
  historySummaryValBlue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2163EB',
    marginTop: 2,
  },
  historySummaryValOrange: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F59E0B',
    marginTop: 2,
  },
  resolutionQuoteBox: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 8,
    padding: 10,
    gap: 4,
  },
  resolutionQuoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  resolutionQuoteTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A36A',
  },
  resolutionQuoteText: {
    fontSize: 11,
    color: '#047857',
    fontStyle: 'italic',
  },
  rejectionQuoteBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 8,
    padding: 10,
    gap: 4,
  },
  rejectionQuoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rejectionQuoteTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
  },
  rejectionQuoteText: {
    fontSize: 11,
    color: '#B91C1C',
    fontStyle: 'italic',
  },

  // Profile View Styles
  profileHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    gap: 14,
  },
  profileHeroTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileAvatarBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  profileDutyDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileHeroName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#172B4D',
  },
  profileHeroSpecialty: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 1,
  },
  profileDutyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
    marginTop: 6,
  },
  profileDutyBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  clockInOutBigBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 10,
  },
  clockInOutBigBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  profileTabsBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 3,
    borderWidth: 1,
    borderColor: '#DCE6F2',
  },
  profileTabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  profileTabBtnActive: {
    backgroundColor: '#2163EB',
  },
  profileTabBtnText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748B',
  },
  profileTabBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  profileTabContent: {
    gap: 12,
  },
  techStatsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  techStatBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    alignItems: 'center',
  },
  techStatNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: '#172B4D',
  },
  techStatLabel: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  infoSectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    gap: 12,
  },
  infoSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#172B4D',
    marginBottom: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoRowLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
  },
  infoRowValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#172B4D',
    marginTop: 1,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    gap: 8,
  },
  formCardTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#172B4D',
    marginBottom: 4,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 4,
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 12.5,
    color: '#172B4D',
  },
  saveFormBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2163EB',
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  saveFormBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 6,
  },
  signOutBtnText: {
    color: '#EF4444',
    fontSize: 12.5,
    fontWeight: '700',
  },

  // Task Details View Styles
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  backBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2163EB',
  },
  stepperCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    gap: 10,
  },
  stepperTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepItem: {
    alignItems: 'center',
    gap: 4,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: {
    backgroundColor: '#16A36A',
  },
  stepCircleCurrent: {
    backgroundColor: '#2163EB',
  },
  stepNum: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#64748B',
  },
  stepNumActive: {
    color: '#FFFFFF',
  },
  stepLabel: {
    fontSize: 9.5,
    fontWeight: '600',
    color: '#94A3B8',
  },
  stepLabelActive: {
    color: '#172B4D',
    fontWeight: '700',
  },
  taskDetailMainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    gap: 10,
  },
  taskDetailHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  taskDetailWo: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2163EB',
  },
  taskDetailTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#172B4D',
    lineHeight: 20,
    marginTop: 2,
  },
  priorityTagLarge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityTagLargeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  detailMetaGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  detailMetaBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#DCE6F2',
  },
  detailMetaLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#64748B',
  },
  detailMetaVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#172B4D',
    marginTop: 2,
  },
  detailMetaSub: {
    fontSize: 10.5,
    color: '#64748B',
  },
  permissionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FDF4',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  permissionText: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  detailSectionHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  detailDescText: {
    fontSize: 12.5,
    color: '#172B4D',
    lineHeight: 18,
  },
  partsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  partPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  partPillText: {
    fontSize: 11,
    color: '#2163EB',
    fontWeight: '600',
  },
  tenantContactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    gap: 10,
  },
  tenantContactCardTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  tenantContactRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tenantAvatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tenantContactName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#172B4D',
  },
  tenantContactSub: {
    fontSize: 11,
    color: '#64748B',
  },
  callResidentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#16A36A',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  callResidentBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  costingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    gap: 8,
  },
  costingTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  costingRow: {
    flexDirection: 'row',
    gap: 20,
  },
  costingLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#64748B',
  },
  costingVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#172B4D',
    marginTop: 2,
  },
  costingValGreen: {
    fontSize: 15,
    fontWeight: '800',
    color: '#16A36A',
    marginTop: 2,
  },
  costingValOrange: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F59E0B',
    marginTop: 2,
  },
  detailActionFooter: {
    gap: 10,
    marginTop: 4,
  },
  printFullSheetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 10,
    borderRadius: 8,
  },
  printFullSheetBtnText: {
    color: '#2163EB',
    fontSize: 12,
    fontWeight: '700',
  },

  // Modal Shared Styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    width: '100%',
    maxWidth: 420,
    gap: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#172B4D',
  },
  modalSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  modalFieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 6,
  },
  modalInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12.5,
    color: '#172B4D',
    marginTop: 3,
  },
  totalCalcRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#ECFDF5',
    padding: 10,
    borderRadius: 8,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  totalCalcLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16A36A',
  },
  totalCalcVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#16A36A',
  },
  modalFooterRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  modalCancelBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  modalSubmitBtn: {
    flex: 2,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#16A36A',
  },
  modalSubmitBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  quickReasonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  quickReasonChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  quickReasonChipText: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  notifItem: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    marginBottom: 8,
    gap: 2,
  },
  notifItemUnread: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  notifItemTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#172B4D',
  },
  notifItemDesc: {
    fontSize: 11,
    color: '#64748B',
  },
  notifItemTime: {
    fontSize: 9.5,
    color: '#94A3B8',
    marginTop: 2,
  },
  langModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    width: '100%',
    maxWidth: 320,
    gap: 12,
  },
  langOptionBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F2',
  },
  langOptionActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2163EB',
  },
  langOptionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#172B4D',
  },

  /* ------------------------------------------------------------------------- */
  /* WORK HISTORY MENU STYLES (MATCHING MOBILE REFERENCE SCREENSHOT)          */
  /* ------------------------------------------------------------------------- */
  headerGreetingSub: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#2163EB',
    letterSpacing: 0.3,
    marginTop: 1,
    textTransform: 'uppercase',
  },
  headerControlCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    position: 'relative',
  },
  headerLangPill: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  headerLangPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E293B',
  },
  historyHeaderBox: {
    marginBottom: 6,
  },
  historyMainTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  historyMainSub: {
    fontSize: 13.5,
    color: '#64748B',
    marginTop: 4,
    lineHeight: 19,
  },
  historySearchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 14,
    gap: 10,
  },
  historySearchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    padding: 0,
  },
  historyChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  historyFilterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  historyFilterChipActive: {
    backgroundColor: '#2163EB',
    borderColor: '#2163EB',
  },
  historyFilterChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748B',
  },
  historyFilterChipTextActive: {
    color: '#FFFFFF',
  },
  historyCounterRow: {
    marginTop: 18,
    marginBottom: 10,
  },
  historyCounterTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.5,
  },
  historyEmptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 4,
  },
  historyEmptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  historyEmptyText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#1E293B',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 280,
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderLeftWidth: 4,
    marginBottom: 14,
  },
  historyCardHeader: {
    marginBottom: 10,
  },
  historyBadgesGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  historyWoPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  historyWoPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#334155',
  },
  historyStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  historyStatusBadgeCompleted: {
    backgroundColor: '#DCFCE7',
    borderColor: '#BBF7D0',
  },
  historyStatusBadgeRejected: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FECDD3',
  },
  historyStatusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  historyStatusBadgeTextCompleted: {
    color: '#166534',
  },
  historyStatusBadgeTextRejected: {
    color: '#991B1B',
  },
  historyPriorityPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  historyPriorityPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  historyBodyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  historyLeftCol: {
    flex: 1,
  },
  historyTitleText: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 21,
  },
  historyLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  historyLocationText: {
    fontSize: 12.5,
    color: '#64748B',
    fontWeight: '500',
  },
  historyDescText: {
    fontSize: 12,
    color: '#475569',
    marginTop: 4,
    lineHeight: 17,
  },
  historyRightCol: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    minWidth: 120,
  },
  historyMetaField: {
    alignItems: 'flex-end',
    marginBottom: 4,
  },
  historyMetaLabel: {
    fontSize: 10.5,
    color: '#64748B',
    fontWeight: '500',
  },
  historyMetaDate: {
    fontSize: 12.5,
    color: '#1E293B',
    fontWeight: '600',
    marginTop: 1,
  },
  historyCostGreen: {
    fontSize: 14,
    color: '#16A36A',
    fontWeight: '800',
    marginTop: 1,
  },
  historyCostRed: {
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '700',
    marginTop: 1,
  },
  historyCardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  resolutionBox: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 10,
    padding: 12,
  },
  resolutionBoxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  resolutionGreenDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#16A36A',
  },
  resolutionBoxHeaderTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#166534',
    letterSpacing: 0.5,
  },
  resolutionBoxContent: {
    fontSize: 12.5,
    color: '#15803D',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  rejectionBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 10,
    padding: 12,
  },
  rejectionBoxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  rejectionRedDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#EF4444',
  },
  rejectionBoxHeaderTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#991B1B',
    letterSpacing: 0.5,
  },
  rejectionBoxContent: {
    fontSize: 12.5,
    color: '#B91C1C',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  historyFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
  },
  historyPrintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  historyPrintBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  historyDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  historyDetailsBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#2163EB',
  },

  /* Attached Photos & Audit in Details View */
  attachedPhotosCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    marginTop: 12,
  },
  attachedPhotosHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  attachedPhotosTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#172B4D',
  },
  attachedPhotosRow: {
    flexDirection: 'row',
    gap: 10,
  },
  photoThumbWrapper: {
    width: 110,
    height: 80,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
    position: 'relative',
  },
  photoThumbImg: {
    width: '100%',
    height: '100%',
  },
  photoOverlayBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  photoOverlayText: {
    fontSize: 9,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  auditCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE6F2',
    marginTop: 12,
  },
  auditCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#172B4D',
    marginBottom: 10,
  },
  auditTimeGrid: {
    gap: 10,
  },
  auditTimeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  auditTimeDotBlue: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2163EB',
  },
  auditTimeDotAmber: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#F59E0B',
  },
  auditTimeDotGreen: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#16A36A',
  },
  auditTimeLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  auditTimeVal: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
    marginTop: 1,
  },


  /* ------------------------------------------------------------------------- */
  /* MY TASKS MENU STYLES (MATCHING MOBILE REFERENCE SCREENSHOT)               */
  /* ------------------------------------------------------------------------- */
  myTasksHeaderBox: {
    marginBottom: 6,
  },
  myTasksMainTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  myTasksMainSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
    lineHeight: 18,
  },
  myTasksSearchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 14,
    gap: 10,
  },
  myTasksSearchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    padding: 0,
  },
  myTasksChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  myTasksFilterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  myTasksFilterChipActive: {
    backgroundColor: '#2163EB',
    borderColor: '#2163EB',
  },
  myTasksFilterChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748B',
  },
  myTasksFilterChipTextActive: {
    color: '#FFFFFF',
  },
  myTasksCounterRow: {
    marginTop: 18,
    marginBottom: 10,
  },
  myTasksCounterTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#2563EB',
    letterSpacing: 0.5,
  },
  myTasksEmptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 56,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 4,
  },
  myTasksEmptyIconCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  myTasksEmptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 270,
  },
  myTasksEmptySub: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
  },
  activeTaskCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderLeftWidth: 4,
    marginBottom: 14,
  },
  activeTaskHeader: {
    marginBottom: 10,
  },
  activeTaskBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  taskStatusBadgeNew: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  taskStatusBadgeAssigned: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  taskStatusBadgeProgress: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  taskStatusBadgeTextNew: {
    color: '#166534',
  },
  taskStatusBadgeTextAssigned: {
    color: '#B45309',
  },
  taskStatusBadgeTextProgress: {
    color: '#2163EB',
  },
  activeTaskBodyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  activeTaskLeftCol: {
    flex: 1,
  },
  activeTaskTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 21,
  },
  activeTaskPrefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  activeTaskPrefText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#2563EB',
  },
  activeTaskLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  activeTaskLocationText: {
    fontSize: 12.5,
    color: '#64748B',
    fontWeight: '500',
  },
  activeTaskNoteText: {
    fontSize: 12,
    fontStyle: 'italic',
    color: '#475569',
    marginTop: 5,
    lineHeight: 17,
  },
  activeTaskRightCol: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    minWidth: 125,
  },
  activeTaskMetaBox: {
    alignItems: 'flex-end',
    marginBottom: 4,
  },
  activeTaskMetaLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  activeTaskMetaDate: {
    fontSize: 12.5,
    color: '#1E293B',
    fontWeight: '700',
    marginTop: 1,
  },
  activeTaskBudgetLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 4,
  },
  activeTaskBudgetValue: {
    fontSize: 16,
    color: '#2163EB',
    fontWeight: '800',
    marginTop: 1,
  },
  activeTaskDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  activeTaskActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  activeTaskDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginLeft: 'auto',
  },
  activeTaskDetailsBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#2163EB',
  },
  costRow2Col: {
    flexDirection: 'row',
    gap: 12,
  },
  costColHalf: {
    flex: 1,
  },
  taskWoPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  taskWoPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#334155',
  },
  taskStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  taskStatusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  taskPriorityPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  taskPriorityPillText: {
    fontSize: 11,
    fontWeight: '700',
  },


  /* Receipt Modal Styles */
  receiptSummaryBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
    marginBottom: 14,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  receiptValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
  },
  receiptValueBold: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  receiptStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  receiptStatusGreen: {
    backgroundColor: '#DCFCE7',
  },
  receiptStatusRed: {
    backgroundColor: '#FEE2E2',
  },
  receiptStatusText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  receiptStatusTextGreen: {
    color: '#16A34A',
  },
  receiptStatusTextRed: {
    color: '#DC2626',
  },
  receiptNotesBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#2163EB',
    marginBottom: 14,
  },
  receiptNotesHeading: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2163EB',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  receiptNotesText: {
    fontSize: 12,
    color: '#1E293B',
    lineHeight: 17,
    fontStyle: 'italic',
  },
  receiptCostTable: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  receiptCostTableHeading: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#172B4D',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  receiptCostRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  receiptCostItem: {
    fontSize: 12,
    color: '#64748B',
  },
  receiptCostPrice: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#172B4D',
  },
  receiptDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 8,
  },
  receiptCostRowTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptCostTotalLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  receiptCostTotalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#16A36A',
  },
  receiptSealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    marginBottom: 14,
  },
  receiptSealText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
    flex: 1,
  },
});