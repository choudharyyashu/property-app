import type { AppUserRole } from '@/store/roleStore';
import type { RbacAction, RbacModule } from '@/store/permissionsStore';

export const DRAWER_TO_RBAC_MODULE: Record<string, RbacModule> = {
  Overview: 'Dashboard',
  Properties: 'Properties',
  Tenants: 'Tenants',
  Owners: 'Owners (Owner Payouts)',
  'Property Managers': 'Properties',
  Leasing: 'Leasing',
  Maintenance: 'Maintenance',
  Accounting: 'Accounting (Vendor Bills & Ledgers)',
  'Rent & Payments': 'Rent & Payments (Tenant Payments)',
  Communications: 'Communication',
  Documents: 'Documents',
  Reports: 'Reports',
  Notifications: 'Notifications',
};

/**
 * Approved five-role drawer visibility matrix.
 * Every role must be explicitly enumerated; no menu bypasses this map by label.
 */
export const ROLE_ALLOWED_DRAWER_MENUS: Record<AppUserRole, readonly string[]> = {
  super_admin: ['Overview', 'Owners', 'Communications', 'Settings'],
  owner: ['Overview', 'Properties', 'Property Managers', 'Owners', 'Communications', 'Documents', 'Reports'],
  property_manager: [
    'Overview',
    'Properties',
    'Tenants',
    'Leasing',
    'Maintenance',
    'Rent & Payments',
    'Accounting',
    'Communications',
    'Documents',
    'Reports',
    'Settings',
  ],
  staff: ['Overview', 'Maintenance', 'Communications'],
  tenant: ['Overview', 'Rent & Payments', 'Maintenance', 'Documents', 'Communications'],
};

/**
 * Allowed authenticated roles per standalone Expo Stack route.
 */
export const ROUTE_ALLOWED_ROLES = {
  '/leasing': ['property_manager'] as readonly AppUserRole[],
  '/documents': ['property_manager', 'owner', 'tenant'] as readonly AppUserRole[],
  '/reports': ['property_manager', 'owner'] as readonly AppUserRole[],
  '/settings': ['super_admin', 'property_manager'] as readonly AppUserRole[],
  '/communications': ['super_admin', 'property_manager', 'owner', 'tenant', 'staff'] as readonly AppUserRole[],
  '/property/[id]': ['super_admin', 'property_manager', 'owner'] as readonly AppUserRole[],
  '/managers': ['owner'] as readonly AppUserRole[],
  '/owners': ['super_admin'] as readonly AppUserRole[],
  '/expenses': ['property_manager'] as readonly AppUserRole[],
  '/maintenance': ['property_manager', 'owner', 'staff', 'tenant'] as readonly AppUserRole[],
  '/notifications': ['super_admin', 'property_manager', 'owner', 'staff', 'tenant'] as readonly AppUserRole[],
  '/profile': ['super_admin', 'property_manager', 'owner', 'staff', 'tenant'] as readonly AppUserRole[],
  '/properties': ['property_manager', 'owner', 'staff', 'tenant'] as readonly AppUserRole[],
  '/rent': ['property_manager', 'owner', 'staff', 'tenant'] as readonly AppUserRole[],
  '/tenants': ['property_manager', 'owner', 'staff', 'tenant'] as readonly AppUserRole[],
  '/more': ['property_manager', 'owner', 'staff', 'tenant'] as readonly AppUserRole[],
} as const;

export function canViewDrawerMenu(
  role: AppUserRole,
  menuId: string,
  hasPermission: (roleInput: string | null | undefined, mod: RbacModule, action?: RbacAction) => boolean,
): boolean {
  const allowedForRole = ROLE_ALLOWED_DRAWER_MENUS[role];
  if (!allowedForRole || !allowedForRole.includes(menuId)) {
    return false;
  }

  if (menuId === 'Owners' && role !== 'owner' && role !== 'super_admin') {
    return false;
  }
  if (menuId === 'Property Managers' && role !== 'owner') {
    return false;
  }

  const mod = DRAWER_TO_RBAC_MODULE[menuId];
  if (!mod) {
    return true;
  }

  return hasPermission(role, mod, 'VIEW');
}

export function mapSessionUserRole(rawRole?: string | null): AppUserRole | null {
  const normalized = (rawRole || '').trim().toUpperCase();
  if (!normalized) return null;
  if (normalized === 'SUPER_ADMIN') return 'super_admin';
  if (normalized === 'OWNER') return 'owner';
  if (normalized === 'PROPERTY_MANAGER') return 'property_manager';
  if (normalized === 'STAFF') return 'staff';
  if (normalized === 'TENANT') return 'tenant';
  return null;
}

export interface ParsedAuthSession {
  authenticated: boolean;
  role: AppUserRole | null;
}

export function resolveAuthenticatedSession(
  accessToken: string | null | undefined,
  rawUserJson: string | null | undefined,
): ParsedAuthSession {
  const token = (accessToken || '').trim();
  if (!token || !rawUserJson) {
    return { authenticated: false, role: null };
  }

  try {
    const parsed = JSON.parse(rawUserJson);
    const mappedRole = mapSessionUserRole(parsed?.role);
    if (!mappedRole) {
      return { authenticated: false, role: null };
    }
    return { authenticated: true, role: mappedRole };
  } catch {
    return { authenticated: false, role: null };
  }
}

export type RouteGuardDecision = 'authorized' | 'unauthenticated' | 'forbidden';

export function evaluateRouteAccess(
  session: ParsedAuthSession,
  allowedRoles: readonly AppUserRole[],
): RouteGuardDecision {
  if (!session.authenticated || !session.role) {
    return 'unauthenticated';
  }
  if (!allowedRoles.includes(session.role)) {
    return 'forbidden';
  }
  return 'authorized';
}
