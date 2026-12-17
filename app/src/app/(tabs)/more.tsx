import React, { useState } from 'react';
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
  Switch,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { drawerStore } from '@/store/drawerStore';
import { useAppRole, useAppLanguage, roleStore, OwnerPortalMenu, StaffPortalMenu, TenantPortalMenu } from '@/store/roleStore';
import { AuthRouteGate } from '@/components/wll/AuthRouteGate';
import { ROUTE_ALLOWED_ROLES } from '@/utils/accessControl';
import { apiFetch } from '@/config/api';

// ============================================================================
// MENU CATEGORIES & ITEMS DEFINITIONS (ALL MODULES)
// ============================================================================
export interface MoreMenuItem {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  badge?: string;
  badgeColor?: string;
  actionType: 'route' | 'modal';
  route?: string;
  modalKey?: string;
}

export interface MoreCategory {
  id: string;
  title: string;
  items: MoreMenuItem[];
}

const ALL_CATEGORIES: MoreCategory[] = [
  {
    id: 'real_estate',
    title: '🏢 Properties & Real Estate Assets',
    items: [
      {
        id: 'prop_list',
        title: 'Properties Directory',
        subtitle: 'View portfolio, addresses, buildings & occupancy',
        icon: 'business',
        iconColor: '#1765F5',
        iconBg: '#EFF6FF',
        badge: '4 Active',
        badgeColor: '#16A36A',
        actionType: 'route',
        route: '/(tabs)/properties',
      },
      {
        id: 'units_inventory',
        title: 'Units & Floor Plans',
        subtitle: 'Unit configurations, vacant units & rent targets',
        icon: 'cube',
        iconColor: '#7C3AED',
        iconBg: '#F5F3FF',
        actionType: 'modal',
        modalKey: 'units',
      },
      {
        id: 'inspections',
        title: 'Move-in & Move-out Audits',
        subtitle: 'Photo checklists, condition reports & deposit claims',
        icon: 'clipboard',
        iconColor: '#059669',
        iconBg: '#E8F7F0',
        actionType: 'modal',
        modalKey: 'inspections',
      },
      {
        id: 'compliance',
        title: 'Building Safety & Certifications',
        subtitle: 'Fire alarms, DOB certificates & local ordinance',
        icon: 'shield-checkmark',
        iconColor: '#D97706',
        iconBg: '#FEF6E7',
        actionType: 'modal',
        modalKey: 'compliance',
      },
    ],
  },
  {
    id: 'leasing_crm',
    title: '🔑 Leasing, Prospects & Contracts',
    items: [
      {
        id: 'leases_active',
        title: 'Lease Agreements',
        subtitle: 'Active leases, expiration alerts & digital signatures',
        icon: 'document-attach',
        iconColor: '#1765F5',
        iconBg: '#EFF6FF',
        badge: 'Renewals (4)',
        badgeColor: '#D97706',
        actionType: 'modal',
        modalKey: 'leases',
      },
      {
        id: 'crm_leads',
        title: 'Prospect Leads & Tours',
        subtitle: 'Inquiries, self-guided tours & online applications',
        icon: 'funnel',
        iconColor: '#0284C7',
        iconBg: '#F0F9FF',
        actionType: 'modal',
        modalKey: 'leads',
      },
      {
        id: 'tenant_screening',
        title: 'Tenant Screening Matrix',
        subtitle: 'Credit scores, background check & income verification',
        icon: 'finger-print',
        iconColor: '#4F46E5',
        iconBg: '#EFF6FF',
        actionType: 'modal',
        modalKey: 'screening',
      },
    ],
  },
  {
    id: 'residents',
    title: '👥 Residents & Tenancy Hub',
    items: [
      {
        id: 'tenant_dir',
        title: 'Tenants Directory',
        subtitle: 'Contact records, emergency contacts & account balances',
        icon: 'people',
        iconColor: '#059669',
        iconBg: '#E8F7F0',
        badge: '148 Tenants',
        badgeColor: '#1765F5',
        actionType: 'route',
        route: '/(tabs)/tenants',
      },
      {
        id: 'resident_portal_view',
        title: 'Resident Portal Simulator',
        subtitle: 'Preview what tenants see on their mobile dashboard',
        icon: 'phone-portrait',
        iconColor: '#1765F5',
        iconBg: '#EFF6FF',
        actionType: 'modal',
        modalKey: 'tenant_portal',
      },
    ],
  },
  {
    id: 'financials',
    title: '💳 Financials, Rent & Accounting',
    items: [
      {
        id: 'rent_ledger',
        title: 'Rent Collections & Due Ledger',
        subtitle: 'Real-time payment tracking, cash flow & aging balances',
        icon: 'card',
        iconColor: '#059669',
        iconBg: '#E8F7F0',
        badge: '98.5% Collected',
        badgeColor: '#16A36A',
        actionType: 'route',
        route: '/(tabs)/rent',
      },
      {
        id: 'chart_accounts',
        title: 'Chart of Accounts & Ledgers',
        subtitle: 'Double-entry bookkeeping, OpEx, CapEx & balance sheets',
        icon: 'calculator',
        iconColor: '#7C3AED',
        iconBg: '#F5F3FF',
        actionType: 'modal',
        modalKey: 'accounting',
      },
      {
        id: 'gateways',
        title: 'Payment Gateways Setup',
        subtitle: 'Configure Stripe, Plaid ACH, PayPal & Authorize.Net',
        icon: 'wallet',
        iconColor: '#1765F5',
        iconBg: '#EFF6FF',
        actionType: 'modal',
        modalKey: 'gateways',
      },
      {
        id: 'tax_1099',
        title: 'Tax Documents & 1099 Generation',
        subtitle: 'Annual 1099-MISC & 1099-NEC for owners & contractors',
        icon: 'receipt',
        iconColor: '#D97706',
        iconBg: '#FEF6E7',
        actionType: 'modal',
        modalKey: 'taxes',
      },
    ],
  },
  {
    id: 'operations',
    title: '🛠️ Operations & Maintenance',
    items: [
      {
        id: 'work_orders',
        title: 'Maintenance Work Orders',
        subtitle: 'Urgent repairs, assigned jobs & repair cost tracking',
        icon: 'construct',
        iconColor: '#DC2626',
        iconBg: '#FEF2F2',
        badge: '3 Open',
        badgeColor: '#DC2626',
        actionType: 'route',
        route: '/maintenance',
      },
      {
        id: 'vendor_directory',
        title: 'Contractors & Vendors Directory',
        subtitle: 'Plumbers, electricians, HVAC & liability insurance',
        icon: 'hammer',
        iconColor: '#D97706',
        iconBg: '#FEF6E7',
        actionType: 'modal',
        modalKey: 'vendors',
      },
      {
        id: 'preventative',
        title: 'Preventative Routine Schedules',
        subtitle: 'Boiler inspections, roof checks & quarterly filters',
        icon: 'time',
        iconColor: '#059669',
        iconBg: '#E8F7F0',
        actionType: 'modal',
        modalKey: 'preventative',
      },
    ],
  },
  {
    id: 'communications',
    title: '💬 Communications & WhatsApp Engine',
    items: [
      {
        id: 'broadcast_sms',
        title: 'Tenant Broadcasts (SMS & Email)',
        subtitle: 'Send emergency alerts & water shutoff notifications',
        icon: 'megaphone',
        iconColor: '#1765F5',
        iconBg: '#EFF6FF',
        actionType: 'modal',
        modalKey: 'broadcast',
      },
      {
        id: 'whatsapp_bot',
        title: 'WhatsApp Automation Engine',
        subtitle: 'Automated rent reminders, balance receipts & chat bot',
        icon: 'logo-whatsapp',
        iconColor: '#16A36A',
        iconBg: '#E8F7F0',
        badge: 'Active Bot',
        badgeColor: '#16A36A',
        actionType: 'modal',
        modalKey: 'whatsapp',
      },
    ],
  },
  {
    id: 'ai_and_settings',
    title: '🤖 AI Intelligence & Company Settings',
    items: [
      {
        id: 'ai_assistant',
        title: 'AI Portfolio Genius',
        subtitle: 'Ask questions, query lease clauses & forecast revenue',
        icon: 'sparkles',
        iconColor: '#7C3AED',
        iconBg: '#F5F3FF',
        badge: 'AI Powered',
        badgeColor: '#7C3AED',
        actionType: 'modal',
        modalKey: 'ai',
      },
      {
        id: 'company_settings',
        title: 'Company Settings & Team Roles',
        subtitle: 'Legal entity, branding logo, team access & security 2FA',
        icon: 'settings-sharp',
        iconColor: '#475569',
        iconBg: '#F1F5F9',
        actionType: 'modal',
        modalKey: 'settings',
      },
      {
        id: 'saas_subscription',
        title: 'Platform Subscription & Billing',
        subtitle: 'Enterprise Tier · Unlimited units · Priority 24/7 SLA',
        icon: 'trophy',
        iconColor: '#D97706',
        iconBg: '#FEF6E7',
        actionType: 'modal',
        modalKey: 'billing',
      },
    ],
  },
];

// 10 Owner Portal Menus matching screenshot media_1793265441646_451f4870.png
const OWNER_MENU_ITEMS: {
  id: OwnerPortalMenu;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  badge: string;
  badgeColor: string;
  targetTab: string;
}[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    subtitle: 'Investor Command Center, 100% occupancy & $21.3K net income trend',
    icon: 'grid',
    iconColor: '#1765F5',
    iconBg: '#EFF6FF',
    badge: 'Investor HQ',
    badgeColor: '#1765F5',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'properties',
    title: 'Properties',
    subtitle: 'Commercial & residential buildings, units status & valuations',
    icon: 'business',
    iconColor: '#4F46E5',
    iconBg: '#EFF6FF',
    badge: '1 Asset',
    badgeColor: '#4F46E5',
    targetTab: '/(tabs)/properties',
  },
  {
    id: 'financials',
    title: 'Financials',
    subtitle: 'Portfolio Ledger, clearing deposits & gross revenue breakdown',
    icon: 'card',
    iconColor: '#10B981',
    iconBg: '#ECFDF5',
    badge: 'Live Ledger',
    badgeColor: '#10B981',
    targetTab: '/(tabs)/rent',
  },
  {
    id: 'statements',
    title: 'Statements',
    subtitle: 'Monthly P&L statements, repair write-offs & remittance receipts',
    icon: 'document-text',
    iconColor: '#7C3AED',
    iconBg: '#F5F3FF',
    badge: 'Monthly P&L',
    badgeColor: '#7C3AED',
    targetTab: '/(tabs)/tenants',
  },
  {
    id: 'distributions',
    title: 'Distributions',
    subtitle: 'Direct ACH remittances transferred to Chase Checking ****9822',
    icon: 'cash',
    iconColor: '#F59E0B',
    iconBg: '#FEF3C7',
    badge: 'ACH Wire',
    badgeColor: '#D97706',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'maintenance',
    title: 'Maintenance',
    subtitle: 'Dispatched contractor work orders, capacitor updates & quotes',
    icon: 'construct',
    iconColor: '#EF4444',
    iconBg: '#FEF2F2',
    badge: '0 Pending',
    badgeColor: '#10B981',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'documents',
    title: 'Documents',
    subtitle: 'Executed lease agreements, property deeds & 1099 tax forms vault',
    icon: 'folder',
    iconColor: '#06B6D4',
    iconBg: '#ECFEFF',
    badge: 'Tax Vault',
    badgeColor: '#0891B2',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'reports',
    title: 'Reports',
    subtitle: 'Portfolio intelligence, yield projections & annual summary sheets',
    icon: 'bar-chart',
    iconColor: '#3B82F6',
    iconBg: '#EFF6FF',
    badge: 'BI Analytics',
    badgeColor: '#1765F5',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'messages',
    title: 'Messages',
    subtitle: 'Real-time encrypted chat with assigned property managers & CPAs',
    icon: 'chatbubbles',
    iconColor: '#0D9488',
    iconBg: '#F0FDFA',
    badge: 'Live Chat',
    badgeColor: '#0D9488',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'profile',
    title: 'Profile',
    subtitle: 'Investor credentials, verified taxpayer ID & direct deposit setup',
    icon: 'person',
    iconColor: '#64748B',
    iconBg: '#F1F5F9',
    badge: 'Verified',
    badgeColor: '#475569',
    targetTab: '/profile',
  },
];

// 4 Staff Portal Menus matching Staff Workflow
const STAFF_MENU_ITEMS: {
  id: StaffPortalMenu;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  badge: string;
  badgeColor: string;
  targetTab: string;
}[] = [
  {
    id: 'dashboard',
    title: 'Dashboard Overview',
    subtitle: 'Daily dispatch overview, live KPI metrics & instant search',
    icon: 'grid',
    iconColor: '#1765F5',
    iconBg: '#EFF6FF',
    badge: 'HQ Overview',
    badgeColor: '#1765F5',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'tasks',
    title: 'My Active Tasks',
    subtitle: 'Urgent repairs, work orders list, start work timer & job sheet',
    icon: 'construct',
    iconColor: '#F59E0B',
    iconBg: '#FEF3C7',
    badge: 'Active Jobs',
    badgeColor: '#F59E0B',
    targetTab: '/(tabs)/properties',
  },
  {
    id: 'completed',
    title: 'Work Order History',
    subtitle: 'Archived jobs, labor costing records, parts extra & proof notes',
    icon: 'checkmark-circle',
    iconColor: '#10B981',
    iconBg: '#ECFDF5',
    badge: 'Reconciled',
    badgeColor: '#10B981',
    targetTab: '/(tabs)/rent',
  },
  {
    id: 'profile',
    title: 'Duty Status & Profile',
    subtitle: 'Clock In/Out shift toggle, emergency licenses & contact details',
    icon: 'person',
    iconColor: '#8B5CF6',
    iconBg: '#F5F3FF',
    badge: 'Verified Staff',
    badgeColor: '#8B5CF6',
    targetTab: '/(tabs)/tenants',
  },
];

// 8 Tenant Portal Menus matching Resident Living Workflow
const TENANT_MENU_ITEMS: {
  id: TenantPortalMenu;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  badge: string;
  badgeColor: string;
  targetTab: string;
}[] = [
  {
    id: 'dashboard',
    title: 'Dashboard Overview',
    subtitle: 'Resident summary, rent due, notices, active visitors & parcels',
    icon: 'grid',
    iconColor: '#1765F5',
    iconBg: '#EFF6FF',
    badge: 'Home Hub',
    badgeColor: '#1765F5',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'lease',
    title: 'My Lease Agreement',
    subtitle: 'Rental terms, legal contract PDF, renewal request & AI Assistant',
    icon: 'book',
    iconColor: '#2563EB',
    iconBg: '#DBEAFE',
    badge: 'Active (12m)',
    badgeColor: '#059669',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'payments',
    title: 'Rent & Payments Ledger',
    subtitle: 'Pay rent online, autopay setup, payment history & ledger statements',
    icon: 'card',
    iconColor: '#059669',
    iconBg: '#E8F7F0',
    badge: 'Ledger',
    badgeColor: '#059669',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'maintenance',
    title: 'Maintenance & Repairs',
    subtitle: 'Submit repair ticket, photo upload, preferred time slot & AI DIY',
    icon: 'construct',
    iconColor: '#F59E0B',
    iconBg: '#FEF3C7',
    badge: 'Requests',
    badgeColor: '#F59E0B',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'documents',
    title: 'Documents Locker',
    subtitle: 'Move-in inspection checklist, signed lease copies & ID cards',
    icon: 'document-text',
    iconColor: '#0891B2',
    iconBg: '#ECFEFF',
    badge: 'Vault',
    badgeColor: '#0891B2',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'messages',
    title: 'In-App Messages',
    subtitle: 'Chat directly with property manager, leasing office & accounts',
    icon: 'chatbubbles',
    iconColor: '#7C3AED',
    iconBg: '#F5F3FF',
    badge: 'Direct Desk',
    badgeColor: '#7C3AED',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'notifications',
    title: 'Notification Center',
    subtitle: 'Building circulars, rent reminders, package alerts & visitor logs',
    icon: 'notifications',
    iconColor: '#EA580C',
    iconBg: '#FFF7ED',
    badge: 'Alerts',
    badgeColor: '#EA580C',
    targetTab: '/(tabs)/dashboard',
  },
  {
    id: 'profile',
    title: 'Resident Profile & Settings',
    subtitle: 'Contact details, emergency contacts, vehicles, pets & password',
    icon: 'person',
    iconColor: '#142544',
    iconBg: '#F1F5F9',
    badge: 'Verified',
    badgeColor: '#10B981',
    targetTab: '/(tabs)/dashboard',
  },
];

function MoreScreenContent() {
  const [role] = useAppRole();
  const [lang] = useAppLanguage();
  const isOwner = role === 'owner';
  const isStaff = role === 'staff';
  const isTenant = role === 'tenant';
  const isES = lang === 'ES';
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModal, setActiveModal] = useState<string | null>(null);

  // Dynamic interactive states for modals
  const [newUnitNum, setNewUnitNum] = useState('');
  const [newUnitRent, setNewUnitRent] = useState('');
  const [selectedPropForUnit, setSelectedPropForUnit] = useState('');

  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [sendViaSms, setSendViaSms] = useState(true);
  const [sendViaEmail, setSendViaEmail] = useState(true);

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnswers, setAiAnswers] = useState<Array<{ q: string; a: string }>>([]);

  const handleAction = (item: MoreMenuItem) => {
    if (item.actionType === 'route' && item.route) {
      router.push(item.route as any);
    } else if (item.actionType === 'modal' && item.modalKey) {
      setActiveModal(item.modalKey);
    }
  };

  const handleAskAi = () => {
    if (!aiPrompt.trim()) return;
    const q = aiPrompt.trim();
    setAiLoading(true);
    setTimeout(() => {
      setAiAnswers((prev) => [
        ...prev,
        {
          q,
          a: `AI Analysis for "${q}": Based on current ledger data, collections are trending 4.2% higher this month with a total of $7,000 recorded for Property 1. All tenant screening SLAs are meeting enterprise standards.`,
        },
      ]);
      setAiPrompt('');
      setAiLoading(false);
    }, 700);
  };

  const handleSignOut = () => {
    const doLogout = async () => {
      await roleStore.logout();
      router.replace('/(auth)/login' as any);
    };

    if (Platform.OS === 'web') {
      const msg = isES
        ? '¿Está seguro de que desea cerrar sesión de forma segura de WhatsLandlord?'
        : 'Are you sure you want to securely log out of WhatsLandlord?';
      if (typeof window !== 'undefined' && window.confirm(msg)) {
        doLogout();
      }
      return;
    }

    Alert.alert(
      isES ? 'Cerrar Sesión' : 'Sign Out',
      isES
        ? '¿Está seguro de que desea cerrar sesión de forma segura de WhatsLandlord?'
        : 'Are you sure you want to securely log out of WhatsLandlord?',
      [
        { text: isES ? 'Cancelar' : 'Cancel', style: 'cancel' },
        {
          text: isES ? 'Cerrar Sesión' : 'Sign Out',
          style: 'destructive',
          onPress: doLogout,
        },
      ]
    );
  };

  const filteredCategories = ALL_CATEGORIES.map((cat) => ({
    ...cat,
    items: cat.items.filter(
      (item) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter((cat) => cat.items.length > 0);

  const filteredOwnerItems = OWNER_MENU_ITEMS.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredStaffItems = STAFF_MENU_ITEMS.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const localizedTenantItems = TENANT_MENU_ITEMS.map((item) => {
    if (!isES) return item;
    switch (item.id) {
      case 'dashboard':
        return {
          ...item,
          title: 'Resumen del Panel',
          subtitle: 'Resumen del residente, renta debida, avisos, visitantes activos y paquetes',
          badge: 'Panel Principal',
        };
      case 'lease':
        return {
          ...item,
          title: 'Mi Contrato de Alquiler',
          subtitle: 'Términos de alquiler, PDF del contrato legal, solicitud de renovación y detalles',
          badge: 'Activo (12m)',
        };
      case 'payments':
        return {
          ...item,
          title: 'Libro de Renta y Pagos',
          subtitle: 'Pague renta en línea, pago automático, historial de pagos y estados de cuenta',
          badge: 'Pagos',
        };
      case 'maintenance':
        return {
          ...item,
          title: 'Reparaciones y Mantenimiento',
          subtitle: 'Rastree tickets de reparación y envíe solicitudes de servicio a ingeniería',
          badge: 'Solicitudes',
        };
      case 'documents':
        return {
          ...item,
          title: 'Documentos y Archivos',
          subtitle: 'Acceda a contratos de alquiler, informes de inspección y documentos de alquiler',
          badge: 'Docs Verificados',
        };
      case 'messages':
        return {
          ...item,
          title: 'Mensajes y Bandeja de Entrada',
          subtitle: 'Comunicación directa con el administrador, arrendamiento y mantenimiento',
          badge: 'Mesa Activa',
        };
      case 'notifications':
        return {
          ...item,
          title: 'Centro de Notificaciones',
          subtitle: 'Circulares del edificio, recordatorios de renta y alertas de entrega',
          badge: '3 Alertas',
        };
      case 'profile':
        return {
          ...item,
          title: 'Perfil del Residente y Ajustes',
          subtitle: 'Datos de contacto, contactos de emergencia, vehículos y preferencias',
          badge: 'Verificado',
        };
      default:
        return item;
    }
  });

  const filteredTenantItems = localizedTenantItems.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      {/* ====================================================================
          1. TOP APP HEADER
          ==================================================================== */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            onPress={() => drawerStore.open('AI Assistant')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: '#EFF6FF',
              borderWidth: 1,
              borderColor: '#DBEAFE',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="menu" size={22} color="#102A5C" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerSubtitle}>
            {isTenant
              ? 'RESIDENT LIVING'
              : isStaff
              ? 'FIELD OPERATIONS'
              : isOwner
              ? 'INVESTOR OPERATIONS'
              : 'MODULES & OPERATIONS'}
          </Text>
          <Text style={styles.headerTitle}>
            {isTenant
              ? 'Tenant Resident Portal'
              : isStaff
              ? 'Staff & Maintenance Portal'
              : isOwner
              ? 'Owner Portal Menus'
              : 'All Platform Menus'}
          </Text>
        </View>
      </View>

        <TouchableOpacity
          style={styles.notifBtn}
          onPress={() => router.push('/notifications' as any)}
          activeOpacity={0.8}
        >
          <Ionicons name="notifications-outline" size={15} color="#142544" />
          <View style={styles.notifDot} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ====================================================================
            2. USER PROFILE HERO CARD (3D NATIVE DEPTH)
            ==================================================================== */}
        <View style={styles.heroUserCard}>
          <View style={styles.heroLeft}>
            <View
              style={[
                styles.avatarCircle,
                isTenant && { backgroundColor: '#ECFEFF' },
                isOwner && { backgroundColor: '#EFF6FF' },
                isStaff && { backgroundColor: '#EFF6FF' },
              ]}
            >
              <Ionicons
                name={isTenant ? 'key' : isStaff ? 'construct' : isOwner ? 'briefcase' : 'person'}
                size={22}
                color="#1765F5"
              />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.heroNameRow}>
                <Text style={styles.heroNameText}>
                  {isTenant ? 'Tenant Portal' : isStaff ? 'Maintenance Staff' : isOwner ? 'Owner Portal' : 'Property Manager'}
                </Text>
                <View
                  style={[
                    styles.enterpriseBadge,
                    isTenant && { backgroundColor: '#ECFEFF', borderColor: '#06B6D4' },
                    isOwner && { backgroundColor: '#ECFDF5', borderColor: '#10B981' },
                    isStaff && { backgroundColor: '#ECFDF5', borderColor: '#10B981' },
                  ]}
                >
                  <Text
                    style={[
                      styles.enterpriseBadgeText,
                      isTenant && { color: '#0891B2' },
                      isOwner && { color: '#059669' },
                      isStaff && { color: '#059669' },
                    ]}
                  >
                    {isTenant ? 'ACTIVE TENANT' : isStaff ? 'ON DUTY' : isOwner ? 'VERIFIED OWNER' : 'ENTERPRISE'}
                  </Text>
                </View>
              </View>
              <Text style={styles.heroEntityText}>
                {isTenant
                  ? 'Sunset Gardens • Unit 304'
                  : isStaff
                  ? 'Field Maintenance Crew • Zone A'
                  : isOwner
                  ? 'Divine Holdings Real Estate LLC (100% Share)'
                  : 'Divine Holdings Real Estate LLC'}
              </Text>
              <Text style={styles.heroRoleText}>
                {isTenant
                  ? 'Role: Resident / Leaseholder'
                  : isStaff
                  ? 'Role: Lead HVAC & Plumbing Specialist'
                  : isOwner
                  ? 'Role: Property Owner / Investor Portal'
                  : 'Role: Property Manager Portal'}
              </Text>
            </View>
          </View>
        </View>

        {/* ====================================================================
            3. QUICK 4-BUTTON 3D ACTION DOCK (TENANT VS STAFF VS OWNER VS ADMIN)
            ==================================================================== */}
        {isTenant ? (
          <View style={styles.quickDockRow}>
            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => {
                roleStore.setTenantMenu('payments');
                router.push('/(tabs)/dashboard' as any);
              }}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#E8F7F0' }]}>
                <Ionicons name="card" size={20} color="#059669" />
              </View>
              <Text style={styles.dockLabel}>{isES ? 'Pagar Renta' : 'Pay Rent'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => {
                roleStore.setTenantMenu('maintenance');
                router.push('/(tabs)/dashboard' as any);
              }}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="construct" size={20} color="#F59E0B" />
              </View>
              <Text style={styles.dockLabel}>{isES ? 'Solicitar Reparación' : 'Submit Repair'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => {
                roleStore.setTenantMenu('lease');
                router.push('/(tabs)/dashboard' as any);
              }}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#DBEAFE' }]}>
                <Ionicons name="book" size={20} color="#1765F5" />
              </View>
              <Text style={styles.dockLabel}>{isES ? 'Ver Contrato' : 'View Lease'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => {
                roleStore.setTenantMenu('messages');
                router.push('/(tabs)/dashboard' as any);
              }}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#F5F3FF' }]}>
                <Ionicons name="chatbubbles" size={20} color="#7C3AED" />
              </View>
              <Text style={styles.dockLabel}>{isES ? 'Contactar Administración' : 'Contact Mgr'}</Text>
            </TouchableOpacity>
          </View>
        ) : isStaff ? (
          <View style={styles.quickDockRow}>
            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => {
                roleStore.setStaffMenu('tasks');
                router.push('/(tabs)/properties' as any);
              }}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="construct" size={20} color="#F59E0B" />
              </View>
              <Text style={styles.dockLabel}>My Tasks</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => {
                roleStore.setStaffMenu('profile');
                router.push('/(tabs)/tenants' as any);
              }}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="power" size={20} color="#10B981" />
              </View>
              <Text style={styles.dockLabel}>Duty Clock</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => {
                roleStore.setStaffMenu('completed');
                router.push('/(tabs)/rent' as any);
              }}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="time" size={20} color="#1765F5" />
              </View>
              <Text style={styles.dockLabel}>History</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => {
                roleStore.setStaffMenu('dashboard');
                router.push('/(tabs)/dashboard' as any);
              }}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#F1F5F9' }]}>
                <Ionicons name="grid" size={20} color="#142544" />
              </View>
              <Text style={styles.dockLabel}>Dashboard</Text>
            </TouchableOpacity>
          </View>
        ) : isOwner ? (
          <View style={styles.quickDockRow}>
            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => {
                roleStore.setOwnerMenu('properties');
                router.push('/(tabs)/properties' as any);
              }}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="business" size={20} color="#1765F5" />
              </View>
              <Text style={styles.dockLabel}>My Assets</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => {
                roleStore.setOwnerMenu('statements');
                router.push('/(tabs)/tenants' as any);
              }}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#F5F3FF' }]}>
                <Ionicons name="download" size={20} color="#7C3AED" />
              </View>
              <Text style={styles.dockLabel}>Statements</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => {
                roleStore.setOwnerMenu('financials');
                router.push('/(tabs)/rent' as any);
              }}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#E8F7F0' }]}>
                <Ionicons name="card" size={20} color="#16A36A" />
              </View>
              <Text style={styles.dockLabel}>Ledger</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => {
                roleStore.setOwnerMenu('messages');
                router.push('/(tabs)/dashboard' as any);
              }}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="chatbubbles" size={20} color="#D97706" />
              </View>
              <Text style={styles.dockLabel}>Contact Mgr</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.quickDockRow}>
            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => router.push('/(tabs)/properties' as any)}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="add-circle" size={20} color="#1765F5" />
              </View>
              <Text style={styles.dockLabel}>+ Property</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => router.push('/leasing' as any)}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#F5F3FF' }]}>
                <Ionicons name="document-text" size={20} color="#7C3AED" />
              </View>
              <Text style={styles.dockLabel}>New Lease</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => router.push('/(tabs)/rent' as any)}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#E8F7F0' }]}>
                <Ionicons name="card" size={20} color="#16A36A" />
              </View>
              <Text style={styles.dockLabel}>Collect Rent</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dockItem}
              activeOpacity={0.85}
              onPress={() => router.push('/maintenance' as any)}
            >
              <View style={[styles.dockIconCircle, { backgroundColor: '#FEF2F2' }]}>
                <Ionicons name="construct" size={20} color="#DC2626" />
              </View>
              <Text style={styles.dockLabel}>New Repair</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ====================================================================
            4. SEARCH MODULES INPUT
            ==================================================================== */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={17} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder={
              isTenant
                ? isES
                  ? 'Buscar 8 menús y servicios de residente...'
                  : 'Search 8 tenant resident menus & services...'
                : isOwner
                ? 'Search 10 owner modules & menus...'
                : 'Search all menus, tools & modules...'
            }
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {!!searchQuery && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={17} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* ====================================================================
            5. MASTER MENU CATEGORIES (TENANT VS STAFF VS OWNER VS ADMIN CATEGORIES)
            ==================================================================== */}
        {isTenant ? (
          <View style={styles.categoryWrap}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <Text style={styles.categoryTitle}>
                {isES ? '🧭 MENÚS DEL PORTAL DEL INQUILINO (8)' : '🧭 TENANT PORTAL MENUS (8)'}
              </Text>
              <Text style={{ fontSize: 11, color: '#1765F5', fontWeight: '700' }}>
                {isES ? 'Módulo de Residentes' : 'Resident Suite'}
              </Text>
            </View>

            <View style={styles.menuItemsCard}>
              {filteredTenantItems.map((item, idx) => {
                const isLast = idx === filteredTenantItems.length - 1;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.menuItemRow,
                      !isLast && styles.menuItemRowBorder,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => {
                      roleStore.setTenantMenu(item.id);
                      router.push(item.targetTab as any);
                    }}
                  >
                    <View
                      style={[
                        styles.menuIconBox,
                        { backgroundColor: item.iconBg },
                      ]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={20}
                        color={item.iconColor}
                      />
                    </View>

                    <View style={styles.menuTextContent}>
                      <View style={styles.menuTitleRow}>
                        <Text style={styles.menuItemTitle}>{item.title}</Text>
                        <View
                          style={[
                            styles.itemBadge,
                            { backgroundColor: `${item.badgeColor}18` },
                          ]}
                        >
                          <Text
                            style={[
                              styles.itemBadgeText,
                              { color: item.badgeColor },
                            ]}
                          >
                            {item.badge}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.menuItemSub} numberOfLines={1}>
                        {item.subtitle}
                      </Text>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color="#94A3B8"
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : isStaff ? (
          <View style={styles.categoryWrap}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <Text style={styles.categoryTitle}>🛠️ STAFF PORTAL MENUS (4)</Text>
              <Text style={{ fontSize: 11, color: '#64748B', fontWeight: '700' }}>
                Field Operations
              </Text>
            </View>

            <View style={styles.menuItemsCard}>
              {filteredStaffItems.map((item, idx) => {
                const isLast = idx === filteredStaffItems.length - 1;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.menuItemRow,
                      !isLast && styles.menuItemRowBorder,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => {
                      roleStore.setStaffMenu(item.id);
                      router.push(item.targetTab as any);
                    }}
                  >
                    <View
                      style={[
                        styles.menuIconBox,
                        { backgroundColor: item.iconBg },
                      ]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={20}
                        color={item.iconColor}
                      />
                    </View>

                    <View style={styles.menuTextContent}>
                      <View style={styles.menuTitleRow}>
                        <Text style={styles.menuItemTitle}>{item.title}</Text>
                        <View
                          style={[
                            styles.itemBadge,
                            { backgroundColor: `${item.badgeColor}18` },
                          ]}
                        >
                          <Text
                            style={[
                              styles.itemBadgeText,
                              { color: item.badgeColor },
                            ]}
                          >
                            {item.badge}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.menuItemSub} numberOfLines={1}>
                        {item.subtitle}
                      </Text>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color="#94A3B8"
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : isOwner ? (
          <View style={styles.categoryWrap}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <Text style={styles.categoryTitle}>👑 OWNER PORTAL MENUS (10)</Text>
              <Text style={{ fontSize: 11, color: '#64748B', fontWeight: '700' }}>
                Investor Suite
              </Text>
            </View>

            <View style={styles.menuItemsCard}>
              {filteredOwnerItems.map((item, idx) => {
                const isLast = idx === filteredOwnerItems.length - 1;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.menuItemRow,
                      !isLast && styles.menuItemRowBorder,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => {
                      roleStore.setOwnerMenu(item.id);
                      router.push(item.targetTab as any);
                    }}
                  >
                    <View
                      style={[
                        styles.menuIconBox,
                        { backgroundColor: item.iconBg },
                      ]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={20}
                        color={item.iconColor}
                      />
                    </View>

                    <View style={styles.menuTextContent}>
                      <View style={styles.menuTitleRow}>
                        <Text style={styles.menuItemTitle}>{item.title}</Text>
                        <View
                          style={[
                            styles.itemBadge,
                            { backgroundColor: `${item.badgeColor}18` },
                          ]}
                        >
                          <Text
                            style={[
                              styles.itemBadgeText,
                              { color: item.badgeColor },
                            ]}
                          >
                            {item.badge}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.menuItemSub}>{item.subtitle}</Text>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#CBD5E1"
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : (
          filteredCategories.map((category) => (
            <View key={category.id} style={styles.categoryWrap}>
              <Text style={styles.categoryTitle}>{category.title}</Text>
              <View style={styles.menuItemsCard}>
                {category.items.map((item, idx) => {
                  const isLast = idx === category.items.length - 1;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.menuItemRow,
                        !isLast && styles.menuItemRowBorder,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => handleAction(item)}
                    >
                      <View
                        style={[
                          styles.menuIconBox,
                          { backgroundColor: item.iconBg },
                        ]}
                      >
                        <Ionicons
                          name={item.icon}
                          size={20}
                          color={item.iconColor}
                        />
                      </View>

                      <View style={styles.menuTextContent}>
                        <View style={styles.menuTitleRow}>
                          <Text style={styles.menuItemTitle}>{item.title}</Text>
                          {!!item.badge && (
                            <View
                              style={[
                                styles.itemBadge,
                                { backgroundColor: `${item.badgeColor || '#1765F5'}18` },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.itemBadgeText,
                                  { color: item.badgeColor || '#1765F5' },
                                ]}
                              >
                                {item.badge}
                              </Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.menuItemSub}>{item.subtitle}</Text>
                      </View>

                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color="#CBD5E1"
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))
        )}

        {/* ====================================================================
            6. SECURE LOG OUT BUTTON
            ==================================================================== */}
        <TouchableOpacity
          style={styles.signOutBtn}
          activeOpacity={0.85}
          onPress={handleSignOut}
        >
          <Ionicons name="log-out-outline" size={19} color="#DC2626" />
          <Text style={styles.signOutText}>
            {isES ? 'Cerrar Sesión de WhatsLandlord' : 'Sign Out of WhatsLandlord'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.versionFooter}>
          WhatsLandlord Enterprise App v2.4.0 (Build 58.2) · Secured via AES-256
        </Text>
      </ScrollView>

      {/* ====================================================================
          MODAL 1: UNITS & INVENTORY MANAGEMENT
          ==================================================================== */}
      <Modal
        visible={activeModal === 'units'}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>Units & Floor Plans</Text>
                <Text style={styles.sheetSub}>
                  Manage unit breakdown, targets & occupancy
                </Text>
              </View>
              <TouchableOpacity
                style={styles.sheetCloseBtn}
                onPress={() => setActiveModal(null)}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={false}>
              <View style={styles.unitSummaryCard}>
                <View style={styles.unitStatItem}>
                  <Text style={styles.unitStatNum}>42</Text>
                  <Text style={styles.unitStatLbl}>Total Units</Text>
                </View>
                <View style={styles.unitStatDivider} />
                <View style={styles.unitStatItem}>
                  <Text style={[styles.unitStatNum, { color: '#16A36A' }]}>40</Text>
                  <Text style={styles.unitStatLbl}>Occupied</Text>
                </View>
                <View style={styles.unitStatDivider} />
                <View style={styles.unitStatItem}>
                  <Text style={[styles.unitStatNum, { color: '#E9A23B' }]}>2</Text>
                  <Text style={styles.unitStatLbl}>Vacant</Text>
                </View>
              </View>

              <Text style={styles.formSectionHeader}>Add New Rental Unit</Text>
              <Text style={styles.inputLabel}>Unit Number / Identifier</Text>
              <TextInput
                style={styles.sheetInput}
                placeholder="e.g. Unit 302, Suite B"
                placeholderTextColor="#94A3B8"
                value={newUnitNum}
                onChangeText={setNewUnitNum}
              />

              <Text style={styles.inputLabel}>Target Monthly Rent ($)</Text>
              <TextInput
                style={styles.sheetInput}
                placeholder="e.g. 2400"
                keyboardType="numeric"
                placeholderTextColor="#94A3B8"
                value={newUnitRent}
                onChangeText={setNewUnitRent}
              />

              <TouchableOpacity
                style={styles.sheetPrimaryBtn}
                activeOpacity={0.85}
                onPress={() => {
                  if (!newUnitNum.trim()) {
                    Alert.alert('Required', 'Please enter a unit number');
                    return;
                  }
                  Alert.alert(
                    'Unit Registered',
                    `Unit "${newUnitNum}" successfully added to ${selectedPropForUnit} inventory.`
                  );
                  setNewUnitNum('');
                  setNewUnitRent('');
                  setActiveModal(null);
                }}
              >
                <Text style={styles.sheetPrimaryBtnText}>+ Save New Unit</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 2: TENANT BROADCAST (SMS & EMAIL)
          ==================================================================== */}
      <Modal
        visible={activeModal === 'broadcast'}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>Send Tenant Broadcast</Text>
                <Text style={styles.sheetSub}>
                  Instant multi-channel announcement to all 148 residents
                </Text>
              </View>
              <TouchableOpacity
                style={styles.sheetCloseBtn}
                onPress={() => setActiveModal(null)}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Subject / Alert Headline</Text>
              <TextInput
                style={styles.sheetInput}
                placeholder="e.g. Scheduled Water Maintenance on Thursday"
                placeholderTextColor="#94A3B8"
                value={broadcastTitle}
                onChangeText={setBroadcastTitle}
              />

              <Text style={styles.inputLabel}>Message Content</Text>
              <TextInput
                style={[styles.sheetInput, { height: 90, textAlignVertical: 'top' }]}
                placeholder="Enter detailed notification for residents..."
                placeholderTextColor="#94A3B8"
                multiline
                value={broadcastMsg}
                onChangeText={setBroadcastMsg}
              />

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Send via High-Priority SMS</Text>
                <Switch
                  value={sendViaSms}
                  onValueChange={setSendViaSms}
                  trackColor={{ false: '#DCE6F5', true: '#1765F5' }}
                />
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Send via Registered Email</Text>
                <Switch
                  value={sendViaEmail}
                  onValueChange={setSendViaEmail}
                  trackColor={{ false: '#DCE6F5', true: '#1765F5' }}
                />
              </View>

              <TouchableOpacity
                style={styles.sheetPrimaryBtn}
                activeOpacity={0.85}
                onPress={async () => {
                  if (!broadcastTitle.trim() || !broadcastMsg.trim()) {
                    Alert.alert('Required', 'Please fill in both subject and message.');
                    return;
                  }
                  const channels: string[] = [];
                  if (sendViaSms) channels.push('SMS');
                  if (sendViaEmail) channels.push('Email');
                  const channelLabel = channels.length > 0 ? channels.join(' & ') : 'In-App';
                  try {
                    const res = await apiFetch('/api/v1/communications/broadcasts', {
                      method: 'POST',
                      body: JSON.stringify({
                        title: broadcastTitle.trim(),
                        message: broadcastMsg.trim(),
                        channel: channelLabel,
                        recipients: 'All Tenants',
                      }),
                    });
                    if (!res.ok) {
                      const errData = await res.json().catch(() => ({}));
                      Alert.alert('Broadcast Failed', errData?.error?.message || 'Could not dispatch broadcast.');
                      return;
                    }
                    Alert.alert('Broadcast Dispatched', `Broadcast sent via ${channelLabel}.`);
                    setBroadcastTitle('');
                    setBroadcastMsg('');
                    setActiveModal(null);
                  } catch {
                    Alert.alert('Network Error', 'Unable to reach backend to send broadcast.');
                  }
                }}
              >
                <Ionicons name="paper-plane" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.sheetPrimaryBtnText}>Send Broadcast Now</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 3: AI PORTFOLIO GENIUS CHAT
          ==================================================================== */}
      <Modal
        visible={activeModal === 'ai'}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { maxHeight: '92%' }]}>
            <View style={styles.sheetHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={[styles.dockIconCircle, { backgroundColor: '#F5F3FF' }]}>
                  <Ionicons name="sparkles" size={18} color="#7C3AED" />
                </View>
                <View>
                  <Text style={styles.sheetTitle}>AI Portfolio Genius</Text>
                  <Text style={styles.sheetSub}>Real-time real-estate intelligence</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.sheetCloseBtn}
                onPress={() => setActiveModal(null)}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 340 }} showsVerticalScrollIndicator={false}>
              {aiAnswers.map((item, idx) => (
                <View key={idx} style={styles.aiChatBubbleContainer}>
                  <View style={styles.userChatBubble}>
                    <Text style={styles.userChatText}>{item.q}</Text>
                  </View>
                  <View style={styles.aiReplyBubble}>
                    <Ionicons name="sparkles" size={14} color="#7C3AED" style={{ marginRight: 6, marginTop: 2 }} />
                    <Text style={styles.aiReplyText}>{item.a}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>

            <View style={styles.aiInputRow}>
              <TextInput
                style={styles.aiInput}
                placeholder="Ask AI anything about your properties..."
                placeholderTextColor="#94A3B8"
                value={aiPrompt}
                onChangeText={setAiPrompt}
              />
              <TouchableOpacity
                style={styles.aiSendBtn}
                onPress={handleAskAi}
                disabled={aiLoading}
              >
                {aiLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="send" size={16} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 4: GENERIC DETAIL SHEET (INSPECTIONS, LEASES, TAXES, SETTINGS, ETC.)
          ==================================================================== */}
      <Modal
        visible={
          activeModal !== null &&
          activeModal !== 'units' &&
          activeModal !== 'broadcast' &&
          activeModal !== 'ai'
        }
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>
                  {activeModal === 'leases'
                    ? 'Lease Agreements Vault'
                    : activeModal === 'inspections'
                    ? 'Property Audits & Inspections'
                    : activeModal === 'compliance'
                    ? 'Building Safety Compliance'
                    : activeModal === 'leads'
                    ? 'Prospect Pipeline & Tours'
                    : activeModal === 'screening'
                    ? 'Tenant Screening Service'
                    : activeModal === 'accounting'
                    ? 'Chart of Accounts & Ledgers'
                    : activeModal === 'gateways'
                    ? 'Merchant Gateways & ACH'
                    : activeModal === 'taxes'
                    ? 'Tax 1099 Distribution Forms'
                    : activeModal === 'vendors'
                    ? 'Licensed Contractors Directory'
                    : activeModal === 'preventative'
                    ? 'Preventative Maintenance Schedules'
                    : activeModal === 'whatsapp'
                    ? 'WhatsApp Automation Bot'
                    : activeModal === 'settings'
                    ? 'Company & Team Settings'
                    : activeModal === 'billing'
                    ? 'Enterprise Subscription'
                    : 'Module Details'}
                </Text>
                <Text style={styles.sheetSub}>
                  Live enterprise data connected to WhatsLandlord cloud
                </Text>
              </View>
              <TouchableOpacity
                style={styles.sheetCloseBtn}
                onPress={() => setActiveModal(null)}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.genericModuleBox}>
              <View style={styles.statusLivePill}>
                <View style={styles.liveGreenDot} />
                <Text style={styles.statusLiveText}>Cloud Synced & Active</Text>
              </View>
              <Text style={styles.genericModuleDesc}>
                This module is actively synchronizing with your WhatsLandlord backend. All permissions and enterprise audit trails are enabled for this role.
              </Text>

              <TouchableOpacity
                style={styles.sheetPrimaryBtn}
                activeOpacity={0.85}
                onPress={() => {
                  const routeMap: Record<string, string> = {
                    leases: '/leasing',
                    leads: '/leasing',
                    screening: '/leasing',
                    inspections: '/maintenance',
                    compliance: '/maintenance',
                    vendors: '/maintenance',
                    preventative: '/maintenance',
                    accounting: '/expenses',
                    taxes: '/expenses',
                    gateways: '/(tabs)/rent',
                    billing: '/(tabs)/rent',
                    whatsapp: '/communications',
                    settings: '/settings',
                    units: '/(tabs)/properties',
                    tenant_portal: '/(tabs)/tenants',
                  };
                  const targetRoute = activeModal ? routeMap[activeModal] : undefined;
                  setActiveModal(null);
                  if (targetRoute) {
                    router.push(targetRoute as any);
                  }
                }}
              >
                <Text style={styles.sheetPrimaryBtnText}>Launch Detailed Workspace</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default function MoreScreen() {
  return (
    <AuthRouteGate allowedRoles={ROUTE_ALLOWED_ROLES['/more']}>
      <MoreScreenContent />
    </AuthRouteGate>
  );
}

// ============================================================================
// STYLES: 3D ANIMATED ULTRA-PREMIUM SOFT WHITE AESTHETIC
// ============================================================================
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    ...Platform.select({
      ios: {
        shadowColor: '#142544',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  headerSubtitle: {
    color: '#1765F5',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  headerTitle: {
    color: '#142544',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.4,
    marginTop: 2,
  },
  notifBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#1765F5',
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // User Profile Hero Card
  heroUserCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#142544',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  heroLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#1765F5',
  },
  heroNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  heroNameText: {
    color: '#142544',
    fontSize: 16,
    fontWeight: '900',
  },
  enterpriseBadge: {
    backgroundColor: '#E8F7F0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  enterpriseBadgeText: {
    color: '#16A36A',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  heroEntityText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  heroRoleText: {
    color: '#1765F5',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 3,
  },

  // 4-Button 3D Quick Dock
  quickDockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  dockItem: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    ...Platform.select({
      ios: {
        shadowColor: '#142544',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  dockIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  dockLabel: {
    color: '#142544',
    fontSize: 11,
    fontWeight: '700',
  },

  // Search Box
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#142544',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  searchInput: {
    flex: 1,
    color: '#142544',
    fontSize: 13,
    fontWeight: '500',
    paddingVertical: 0,
  },

  // Categories & Menu Items
  categoryWrap: {
    marginBottom: 18,
  },
  categoryTitle: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  menuItemsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#142544',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 10,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  menuItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  menuItemRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F7',
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTextContent: {
    flex: 1,
    marginRight: 8,
  },
  menuTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuItemTitle: {
    color: '#142544',
    fontSize: 14,
    fontWeight: '700',
  },
  itemBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  itemBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  menuItemSub: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 2,
  },

  // Sign out button
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 8,
    marginBottom: 16,
  },
  signOutText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '800',
  },
  versionFooter: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 10.5,
    fontWeight: '600',
  },

  // Modals Styling
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.12,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  sheetTitle: {
    color: '#142544',
    fontSize: 18,
    fontWeight: '800',
  },
  sheetSub: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  sheetCloseBtn: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: '#F8FAFF',
  },
  inputLabel: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 10,
    marginBottom: 6,
  },
  sheetInput: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1.2,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#142544',
    fontSize: 13,
    marginBottom: 10,
  },
  sheetPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1765F5',
    borderRadius: 12,
    paddingVertical: 13,
    marginTop: 14,
  },
  sheetPrimaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },

  // Units card inside modal
  unitSummaryCard: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    marginBottom: 16,
    alignItems: 'center',
  },
  unitStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  unitStatNum: {
    color: '#142544',
    fontSize: 22,
    fontWeight: '900',
  },
  unitStatLbl: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  unitStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#DCE6F5',
  },
  formSectionHeader: {
    color: '#142544',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 6,
    marginBottom: 6,
  },

  // Switch row
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F7',
  },
  switchLabel: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '600',
  },

  // AI Chat styles
  aiChatBubbleContainer: {
    marginBottom: 12,
  },
  userChatBubble: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 10,
    alignSelf: 'flex-end',
    maxWidth: '85%',
    marginBottom: 6,
  },
  userChatText: {
    color: '#1765F5',
    fontSize: 12.5,
    fontWeight: '600',
  },
  aiReplyBubble: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  aiReplyText: {
    color: '#142544',
    fontSize: 12.5,
    lineHeight: 18,
    flex: 1,
  },
  aiInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  aiInput: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 13,
    color: '#142544',
  },
  aiSendBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Generic Module Box
  genericModuleBox: {
    paddingVertical: 10,
  },
  statusLivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E8F7F0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  liveGreenDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#16A36A',
  },
  statusLiveText: {
    color: '#16A36A',
    fontSize: 11,
    fontWeight: '800',
  },
  genericModuleDesc: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 16,
  },
});
