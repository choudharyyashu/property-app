export type PropertyStatus = 'Occupied' | 'Partially Occupied' | 'Vacant' | 'Maintenance';

export interface PropertyUnit {
  id: string;
  unitNumber: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  rentAmount: number;
  status: 'Occupied' | 'Vacant' | 'Maintenance';
  tenantName?: string;
  tenantId?: string;
  leaseEnd?: string;
}

export interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  type: 'Multi-Family' | 'Commercial' | 'Single Family' | 'Luxury Condo' | 'Townhouse';
  totalUnits: number;
  occupiedUnits: number;
  monthlyRevenue: number;
  image: string;
  status: PropertyStatus;
  rating: number;
  yearBuilt: number;
  manager: string;
  amenities: string[];
  description: string;
  units: PropertyUnit[];
}

export interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  propertyId: string;
  propertyName: string;
  unitNumber: string;
  rentAmount: number;
  leaseStart: string;
  leaseEnd: string;
  paymentStatus: 'Paid' | 'Pending' | 'Overdue';
  securityDeposit: number;
  balance: number;
  verified: boolean;
  emergencyContact: string;
}

export interface RentPayment {
  id: string;
  tenantId: string;
  tenantName: string;
  tenantAvatar: string;
  propertyName: string;
  unitNumber: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  method?: 'ACH Bank Transfer' | 'Credit Card' | 'Auto-Pay' | 'Check';
  invoiceNo: string;
}

export interface MaintenanceRequest {
  id: string;
  title: string;
  category: 'Plumbing' | 'Electrical' | 'HVAC' | 'Appliance' | 'Structural' | 'General';
  priority: 'Urgent' | 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Scheduled' | 'Completed';
  propertyName: string;
  unitNumber: string;
  tenantName: string;
  reportedDate: string;
  assignedVendor?: string;
  estimatedCost?: number;
  description: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'rent' | 'maintenance' | 'lease' | 'system' | 'message';
  read: boolean;
  actionRoute?: string;
}

export interface PlatformFeature {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  image: string;
  route: string;
  badgeColor: string;
  statsLabel: string;
}

export interface PowerfulFeatureSection {
  id: string;
  titleDark: string;
  titleBlue: string;
  description: string;
  highlights: string[];
  route: string;
  moduleKey:
    | 'backoffice'
    | 'tenants'
    | 'rent'
    | 'maintenance'
    | 'vendors'
    | 'communication'
    | 'payments'
    | 'leases'
    | 'reports'
    | 'storage';
  collageImages: [string, string, string, string, string];
}

export interface ClientTestimonial {
  id: string;
  quote: string;
  role: string;
  author: string;
  avatar: string;
  rating: number;
}

export interface StoredFileItem {
  id: string;
  name: string;
  category: 'Lease Agreement' | 'Inspection Report' | 'Tax & Financial' | 'Insurance' | 'Vendor Invoice';
  propertyName: string;
  size: string;
  updatedAt: string;
}

export interface VendorItem {
  id: string;
  name: string;
  specialty: string;
  phone: string;
  email: string;
  rating: number;
  activeJobs: number;
  verified: boolean;
}

export interface LeaseItem {
  id: string;
  propertyName: string;
  unitNumber: string;
  tenantName: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  securityDeposit: number;
  status: 'Active' | 'Expiring Soon' | 'Renewal Sent';
}
