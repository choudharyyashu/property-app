import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const RBAC_ROLES = [
  'Super Admin',
  'Property Manager',
  'Collection Manager',
  'Maintenance Staff',
  'Owner',
  'Tenant',
] as const;

export const RBAC_MODULES = [
  'Dashboard',
  'Properties',
  'Leasing',
  'Tenants',
  'Documents',
  'Owners (Owner Payouts)',
  'Rent & Payments (Tenant Payments)',
  'Accounting (Vendor Bills & Ledgers)',
  'Maintenance',
  'Reports',
  'Communication',
  'Notifications',
  'AI Assistant',
] as const;

export const RBAC_ACTIONS = ['VIEW', 'CREATE', 'EDIT', 'DELETE', 'APPROVE', 'EXPORT'] as const;

export type RbacRole = (typeof RBAC_ROLES)[number];
export type RbacModule = (typeof RBAC_MODULES)[number];
export type RbacAction = (typeof RBAC_ACTIONS)[number];
export type RbacMatrix = Record<string, Record<string, Record<string, boolean>>>;

const STORAGE_KEY_RBAC = '@whatslandlord_rbac_matrix_v1';

export function buildDefaultRbacMatrix(): RbacMatrix {
  return Object.fromEntries(
    RBAC_ROLES.map((r) => [
      r,
      Object.fromEntries(
        RBAC_MODULES.map((m) => [
          m,
          Object.fromEntries(
            RBAC_ACTIONS.map((a) => {
              if (r === 'Super Admin') return [a, true];
              if (r === 'Property Manager') return [a, a === 'VIEW' || a === 'CREATE' || a === 'EDIT'];
              if (r === 'Collection Manager') {
                const isFinance =
                  m === 'Dashboard' ||
                  m === 'Rent & Payments (Tenant Payments)' ||
                  m === 'Accounting (Vendor Bills & Ledgers)' ||
                  m === 'Reports' ||
                  m === 'Tenants' ||
                  m === 'Notifications';
                return [a, isFinance && (a === 'VIEW' || a === 'CREATE' || a === 'EDIT' || a === 'EXPORT')];
              }
              if (r === 'Maintenance Staff') {
                const isMaint =
                  m === 'Dashboard' || m === 'Maintenance' || m === 'Properties' || m === 'Notifications';
                return [a, isMaint && (a === 'VIEW' || a === 'EDIT')];
              }
              if (r === 'Owner') {
                const isOwner =
                  m === 'Dashboard' ||
                  m === 'Properties' ||
                  m === 'Owners (Owner Payouts)' ||
                  m === 'Reports' ||
                  m === 'Documents' ||
                  m === 'Notifications';
                return [a, isOwner && (a === 'VIEW' || a === 'EXPORT')];
              }
              if (r === 'Tenant') {
                const isTenant =
                  m === 'Dashboard' ||
                  m === 'Rent & Payments (Tenant Payments)' ||
                  m === 'Maintenance' ||
                  m === 'Documents' ||
                  m === 'Communication' ||
                  m === 'Notifications';
                return [a, isTenant && a === 'VIEW'];
              }
              return [a, a === 'VIEW'];
            }),
          ),
        ]),
      ),
    ]),
  );
}

let matrixState: RbacMatrix = buildDefaultRbacMatrix();
let initialized = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

async function initPermissionsStore() {
  if (initialized) return;
  initialized = true;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY_RBAC);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const defaults = buildDefaultRbacMatrix();
        const merged: RbacMatrix = { ...defaults };
        for (const role of RBAC_ROLES) {
          if (parsed[role]) {
            merged[role] = { ...defaults[role], ...parsed[role] };
          }
        }
        matrixState = merged;
      }
    }
  } catch {
    // Keep defaults
  }
  notify();
}

void initPermissionsStore();

export function normalizeRoleLabel(roleInput?: string | null): RbacRole {
  const r = (roleInput || '').toUpperCase();
  if (r.includes('SUPER')) return 'Super Admin';
  if (r.includes('COLLECTION')) return 'Collection Manager';
  if (r.includes('STAFF') || r.includes('MAINT')) return 'Maintenance Staff';
  if (r.includes('OWNER')) return 'Owner';
  if (r.includes('TENANT')) return 'Tenant';
  return 'Property Manager';
}

export const permissionsStore = {
  getMatrix: (): RbacMatrix => matrixState,

  setMatrix: async (next: RbacMatrix) => {
    matrixState = next;
    notify();
    await AsyncStorage.setItem(STORAGE_KEY_RBAC, JSON.stringify(next)).catch(() => {});
  },

  hasPermission: (roleInput: string | null | undefined, moduleName: RbacModule, action: RbacAction = 'VIEW'): boolean => {
    const role = normalizeRoleLabel(roleInput);
    if (role === 'Super Admin') return true;
    const modPerms = matrixState[role]?.[moduleName];
    if (!modPerms) return true;
    return Boolean(modPerms[action]);
  },

  subscribe: (fn: () => void) => {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};

export function usePermissions() {
  const [, setTick] = useState(0);

  useEffect(() => {
    void initPermissionsStore();
    return permissionsStore.subscribe(() => {
      setTick((t) => t + 1);
    });
  }, []);

  return {
    matrix: matrixState,
    setMatrix: permissionsStore.setMatrix,
    hasPermission: permissionsStore.hasPermission,
  };
}
