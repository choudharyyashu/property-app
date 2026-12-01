import {
  AppNotification,
  ClientTestimonial,
  LeaseItem,
  MaintenanceRequest,
  PlatformFeature,
  PowerfulFeatureSection,
  Property,
  RentPayment,
  StoredFileItem,
  Tenant,
  VendorItem,
} from '@/types';

export const SMART_FEATURES: PlatformFeature[] = [
  {
    id: 'feat-property',
    title: 'Property\nManagement',
    subtitle: 'Track buildings, units, occupancy & amenities in real time',
    icon: 'home',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
    route: '/(tabs)/properties',
    badgeColor: '#FBBF24',
    statsLabel: '14 Properties • 86 Units',
  },
  {
    id: 'feat-tenant',
    title: 'Tenant\nManagement',
    subtitle: 'Centralized tenant profiles, screening, & lease history',
    icon: 'person-add',
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80',
    route: '/(tabs)/tenants',
    badgeColor: '#FBBF24',
    statsLabel: '79 Active Tenants',
  },
  {
    id: 'feat-rent',
    title: 'Rent &\nPayment\nTracking',
    subtitle: 'Automated invoicing, rent roll & real-time ledger tracking',
    icon: 'card',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80',
    route: '/(tabs)/rent',
    badgeColor: '#FBBF24',
    statsLabel: '96.4% Collected',
  },
  {
    id: 'feat-maintenance',
    title: 'Maintenance',
    subtitle: 'Work orders, priority dispatch & repair tracking',
    icon: 'construct',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80',
    route: '/maintenance',
    badgeColor: '#FBBF24',
    statsLabel: '5 Active Requests',
  },
  {
    id: 'feat-lease',
    title: 'Lease\nManagement',
    subtitle: 'Digital lease agreements, renewals & expiration alerts',
    icon: 'document-text',
    image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=800&q=80',
    route: '/(tabs)/features',
    badgeColor: '#FBBF24',
    statsLabel: '4 Renewals Due',
  },
  {
    id: 'feat-reports',
    title: 'Reports &\nInsights',
    subtitle: 'Financial visibility, NOI analytics & tax-ready statements',
    icon: 'bar-chart',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    route: '/reports',
    badgeColor: '#FBBF24',
    statsLabel: '+18.4% YoY Growth',
  },
  {
    id: 'feat-communications',
    title: 'Communications',
    subtitle: 'Instant owner-tenant messaging, broadcasts & alerts',
    icon: 'chatbubbles',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
    route: '/notifications',
    badgeColor: '#FBBF24',
    statsLabel: '3 Unread Alerts',
  },
  {
    id: 'feat-vendor',
    title: 'Vendor\nManagement',
    subtitle: 'Coordinate licensed contractors, quotes & SLA schedules',
    icon: 'people',
    image: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=800&q=80',
    route: '/maintenance',
    badgeColor: '#FBBF24',
    statsLabel: '12 Verified Vendors',
  },
  {
    id: 'feat-payments',
    title: 'Payments\nMade\nEasy',
    subtitle: 'One-tap ACH, card & auto-pay collection for tenants',
    icon: 'wallet',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80',
    route: '/(tabs)/rent',
    badgeColor: '#FBBF24',
    statsLabel: 'Instant Settlement',
  },
  {
    id: 'feat-storage',
    title: 'File\nStorage',
    subtitle: 'Secure cloud vault for leases, deeds, inspections & receipts',
    icon: 'cloud-upload',
    image: 'https://images.unsplash.com/photo-1544396821-4dd40b938ad3?auto=format&fit=crop&w=800&q=80',
    route: '/reports',
    badgeColor: '#FBBF24',
    statsLabel: '148 Cloud Documents',
  },
];

export const POWERFUL_FEATURES_SHOWCASE: PowerfulFeatureSection[] = [
  {
    id: 'pf-back-office',
    titleDark: 'PROPERTY\nMANAGEMENT',
    titleBlue: 'BACK OFFICE',
    description:
      'Centralize properties, units, leases, financials, and daily operations into one intelligent back-office workspace built for owners and property teams.',
    highlights: [
      'Multi-portfolio & multi-unit real-time dashboard',
      'Automated occupancy & unit turnover tracking',
      'Role-based access for owners, managers, and staff',
    ],
    route: '/(tabs)/dashboard',
    moduleKey: 'backoffice',
    collageImages: [
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=500&q=80',
    ],
  },
  {
    id: 'pf-tenant',
    titleDark: 'TENANT',
    titleBlue: 'MANAGEMENT',
    description:
      'Streamline tenant onboarding, digital profiles, screening records, lease histories, and resident communications from a single unified hub.',
    highlights: [
      'Complete digital tenant directory & verification status',
      'Direct unit assignment & security deposit ledger',
      'One-tap call, email, and payment reminder actions',
    ],
    route: '/(tabs)/tenants',
    moduleKey: 'tenants',
    collageImages: [
      'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=500&q=80',
    ],
  },
  {
    id: 'pf-rent',
    titleDark: 'RENT &',
    titleBlue: 'PAYMENTS',
    description:
      'Automate monthly rent invoicing, track real-time payment statuses, send overdue reminders, and maintain complete financial ledger transparency.',
    highlights: [
      'Automated monthly rent roll & invoice generation',
      'Live Paid, Pending, and Overdue tracking filters',
      'Instant digital receipts & owner payout summaries',
    ],
    route: '/(tabs)/rent',
    moduleKey: 'rent',
    collageImages: [
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=500&q=80',
    ],
  },
  {
    id: 'pf-maintenance',
    titleDark: 'MAINTENANCE',
    titleBlue: 'MANAGEMENT',
    description:
      'Track work orders from tenant submission to final resolution with priority dispatch, photo attachments, cost estimates, and live status updates.',
    highlights: [
      'Urgent, High, Medium & Low priority work order triage',
      'Category tracking for HVAC, Plumbing, Electrical & Appliances',
      'Real-time status progression from Open to Completed',
    ],
    route: '/maintenance',
    moduleKey: 'maintenance',
    collageImages: [
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=500&q=80',
    ],
  },
  {
    id: 'pf-vendor',
    titleDark: 'VENDOR',
    titleBlue: 'MANAGEMENT',
    description:
      'Manage licensed contractors, service assignments, SLA schedules, ratings, and vendor invoices effortlessly from one centralized directory.',
    highlights: [
      'Verified contractor directory with specialty & SLA ratings',
      'One-tap vendor assignment to open maintenance tickets',
      'Cost estimate & invoice approval workflow',
    ],
    route: '/maintenance',
    moduleKey: 'vendors',
    collageImages: [
      'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=500&q=80',
    ],
  },
  {
    id: 'pf-communication',
    titleDark: 'COMMUNICATION',
    titleBlue: 'HUB',
    description:
      'Keep owners, property managers, tenants, and vendors connected with centralized messaging, building announcements, and instant push alerts.',
    highlights: [
      'Direct owner-to-tenant and manager-to-vendor threads',
      'Building-wide announcements & maintenance notices',
      'Automated rent & lease renewal notification feed',
    ],
    route: '/notifications',
    moduleKey: 'communication',
    collageImages: [
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80',
    ],
  },
  {
    id: 'pf-payments-easy',
    titleDark: 'PAYMENTS',
    titleBlue: 'MADE EASY',
    description:
      'Convenient ACH bank transfer, debit/credit card, and recurring auto-pay options designed for frictionless rent collection and rapid settlement.',
    highlights: [
      'Recurring Auto-Pay enrollment for 98% on-time collection',
      'ACH Bank Transfer & major credit/debit card support',
      'Automated late-fee rules & instant payment confirmation',
    ],
    route: '/(tabs)/rent',
    moduleKey: 'payments',
    collageImages: [
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1556742111-a301076d9d18?auto=format&fit=crop&w=500&q=80',
    ],
  },
  {
    id: 'pf-lease',
    titleDark: 'LEASE',
    titleBlue: 'MANAGEMENT',
    description:
      'Create, store, renew, and monitor residential and commercial lease agreements with automated 60-day expiration reminders and digital signatures.',
    highlights: [
      'Digital lease vault with start/end dates & rent terms',
      'Automated 30/60/90-day lease expiration alerts',
      'One-click lease renewal offer generation',
    ],
    route: '/(tabs)/properties',
    moduleKey: 'leases',
    collageImages: [
      'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1554224154-22dec7ec8818?auto=format&fit=crop&w=500&q=80',
    ],
  },
  {
    id: 'pf-reports',
    titleDark: 'REPORTS &',
    titleBlue: 'INSIGHTS',
    description:
      'Gain complete financial visibility with real-time revenue charts, expense breakdowns, net operating income (NOI), and exportable owner statements.',
    highlights: [
      'Monthly Revenue vs. Expenses visual analytics',
      'Portfolio-level Net Operating Income (NOI) & yield metrics',
      'Tax-ready PDF & CSV owner financial exports',
    ],
    route: '/reports',
    moduleKey: 'reports',
    collageImages: [
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1543286386-713bdd548da4?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=500&q=80',
    ],
  },
  {
    id: 'pf-storage',
    titleDark: 'FILE',
    titleBlue: 'STORAGE',
    description:
      'Securely store and organize signed lease documents, property deeds, inspection checklists, insurance policies, and vendor receipts in the cloud.',
    highlights: [
      'Encrypted cloud vault organized by property & category',
      'Instant access to leases, tax statements & inspection reports',
      'Share documents directly with owners, tenants, or accountants',
    ],
    route: '/reports',
    moduleKey: 'storage',
    collageImages: [
      'https://images.unsplash.com/photo-1544396821-4dd40b938ad3?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=500&q=80',
    ],
  },
];

export const CLIENT_TESTIMONIALS: ClientTestimonial[] = [
  {
    id: 'test-1',
    quote:
      'Your platform brings property management, tenant communications, payments, and maintenance into one centralized system, making everyday operations easier to manage.',
    role: 'Property Management',
    author: 'Marcus Vance • Portfolio Director',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    rating: 5,
  },
  {
    id: 'test-2',
    quote:
      'A modern and effective property management platform that helps owners, property managers, tenants, and property teams manage operations from one centralized system. Property operations made easy!',
    role: 'Portfolio Owner',
    author: 'Elena Rostova • Manhasset Estates',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    rating: 5,
  },
  {
    id: 'test-3',
    quote:
      'From maintenance requests to property operations, the platform helps our team stay organized, track tasks, and keep everything moving smoothly.',
    role: 'Property Management Team',
    author: 'David Chen • Regional Operations',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    rating: 5,
  },
];

export const PLATFORM_SOLUTIONS = [
  'Property & Tenant Management',
  'Rent, Financials & Payment Tracking',
  'Maintenance & Lease Management',
];

export const COMPANY_CONTACT = {
  address: '1929 Northern Blvd Ste 401, Manhasset, NY 11030',
  phone: '(516) 232-8524',
  email: 'info@whatslandlord.com',
  website: 'https://whatslandlord.com',
};

export const PROPERTIES_DATA: Property[] = [];
export const TENANTS_DATA: Tenant[] = [];
export const RENT_PAYMENTS_DATA: RentPayment[] = [];
export const MAINTENANCE_DATA: MaintenanceRequest[] = [];
export const VENDORS_DATA: VendorItem[] = [];
export const LEASES_DATA: LeaseItem[] = [];
export const STORED_FILES_DATA: StoredFileItem[] = [];
export const NOTIFICATIONS_DATA: AppNotification[] = [];
export const MONTHLY_REVENUE_SERIES: Array<{ month: string; revenue: number; expenses: number }> = [];
