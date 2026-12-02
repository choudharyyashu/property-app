import React from 'react';
import { i18nStore, TenantLangCode } from '@/utils/i18n';

export type AppUserRole =
  | 'super_admin'
  | 'property_manager'
  | 'owner'
  | 'tenant'
  | 'staff'
  | 'collection'
  | 'admin';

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

export type StaffPortalMenu =
  | 'dashboard'
  | 'tasks'
  | 'completed'
  | 'profile';

export type TenantPortalMenu =
  | 'dashboard'
  | 'lease'
  | 'payments'
  | 'maintenance'
  | 'documents'
  | 'messages'
  | 'notifications'
  | 'profile';

export type CollectionPortalMenu =
  | 'dashboard'
  | 'invoices'
  | 'payments'
  | 'ledger'
  | 'maintenance'
  | 'reports'
  | 'profile';

export function mapUserRoleToAppRole(raw?: string | null): AppUserRole {
  const r = (raw || '').toUpperCase();
  if (r.includes('SUPER')) return 'super_admin';
  if (r === 'ADMIN') return 'admin';
  if (r.includes('COLLECTION')) return 'collection';
  if (r.includes('OWNER')) return 'owner';
  if (r.includes('TENANT')) return 'tenant';
  if (r.includes('STAFF') || r.includes('MAINT')) return 'staff';
  if (r.includes('MANAGER') || r === 'PROPERTY_MANAGER') return 'property_manager';
  return 'property_manager';
}

export function getAuthenticatedRoleSync(): AppUserRole | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const rawUser = window.localStorage.getItem('@whatslandlord_user');
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        if (parsed?.role) return mapUserRoleToAppRole(parsed.role);
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function getInitialRoleSync(): AppUserRole {
  return getAuthenticatedRoleSync() || 'property_manager';
}

let currentRole: AppUserRole = getInitialRoleSync();
let currentOwnerMenu: OwnerPortalMenu = 'dashboard';
let currentStaffMenu: StaffPortalMenu = 'dashboard';
let currentTenantMenu: TenantPortalMenu = 'dashboard';
let currentCollectionMenu: CollectionPortalMenu = 'dashboard';

const roleListeners = new Set<(role: AppUserRole) => void>();
const menuListeners = new Set<(menu: OwnerPortalMenu) => void>();
const staffMenuListeners = new Set<(menu: StaffPortalMenu) => void>();
const tenantMenuListeners = new Set<(menu: TenantPortalMenu) => void>();
const collectionMenuListeners = new Set<(menu: CollectionPortalMenu) => void>();

export const roleStore = {
  getRole: (): AppUserRole => currentRole,
  setRole: (role: AppUserRole) => {
    currentRole = role;
    roleListeners.forEach((listener) => listener(role));
  },
  subscribeRole: (listener: (role: AppUserRole) => void) => {
    roleListeners.add(listener);
    return () => {
      roleListeners.delete(listener);
    };
  },

  getOwnerMenu: (): OwnerPortalMenu => currentOwnerMenu,
  setOwnerMenu: (menu: OwnerPortalMenu) => {
    currentOwnerMenu = menu;
    menuListeners.forEach((listener) => listener(menu));
  },
  subscribeOwnerMenu: (listener: (menu: OwnerPortalMenu) => void) => {
    menuListeners.add(listener);
    return () => {
      menuListeners.delete(listener);
    };
  },

  getStaffMenu: (): StaffPortalMenu => currentStaffMenu,
  setStaffMenu: (menu: StaffPortalMenu) => {
    currentStaffMenu = menu;
    staffMenuListeners.forEach((listener) => listener(menu));
  },
  subscribeStaffMenu: (listener: (menu: StaffPortalMenu) => void) => {
    staffMenuListeners.add(listener);
    return () => {
      staffMenuListeners.delete(listener);
    };
  },

  getTenantMenu: (): TenantPortalMenu => currentTenantMenu,
  setTenantMenu: (menu: TenantPortalMenu) => {
    currentTenantMenu = menu;
    tenantMenuListeners.forEach((listener) => listener(menu));
  },
  subscribeTenantMenu: (listener: (menu: TenantPortalMenu) => void) => {
    tenantMenuListeners.add(listener);
    return () => {
      tenantMenuListeners.delete(listener);
    };
  },

  getCollectionMenu: (): CollectionPortalMenu => currentCollectionMenu,
  setCollectionMenu: (menu: CollectionPortalMenu) => {
    currentCollectionMenu = menu;
    collectionMenuListeners.forEach((listener) => listener(menu));
  },
  subscribeCollectionMenu: (listener: (menu: CollectionPortalMenu) => void) => {
    collectionMenuListeners.add(listener);
    return () => {
      collectionMenuListeners.delete(listener);
    };
  },

  getLanguage: (): TenantLangCode => i18nStore.getLanguage(),
  setLanguage: (lang: TenantLangCode) => i18nStore.setLanguage(lang),
  subscribeLanguage: (listener: (lang: TenantLangCode) => void) => i18nStore.subscribe(listener),
};

export function useAppRole(): [AppUserRole, (role: AppUserRole) => void] {
  const [role, setRoleState] = React.useState<AppUserRole>(roleStore.getRole());

  React.useEffect(() => {
    return roleStore.subscribeRole((newRole) => {
      setRoleState(newRole);
    });
  }, []);

  const setRole = React.useCallback((newRole: AppUserRole) => {
    roleStore.setRole(newRole);
  }, []);

  return [role, setRole];
}

export function useOwnerMenu(): [OwnerPortalMenu, (menu: OwnerPortalMenu) => void] {
  const [menu, setMenuState] = React.useState<OwnerPortalMenu>(roleStore.getOwnerMenu());

  React.useEffect(() => {
    return roleStore.subscribeOwnerMenu((newMenu) => {
      setMenuState(newMenu);
    });
  }, []);

  const setMenu = React.useCallback((newMenu: OwnerPortalMenu) => {
    roleStore.setOwnerMenu(newMenu);
  }, []);

  return [menu, setMenu];
}

export function useStaffMenu(): [StaffPortalMenu, (menu: StaffPortalMenu) => void] {
  const [menu, setMenuState] = React.useState<StaffPortalMenu>(roleStore.getStaffMenu());

  React.useEffect(() => {
    return roleStore.subscribeStaffMenu((newMenu) => {
      setMenuState(newMenu);
    });
  }, []);

  const setMenu = React.useCallback((newMenu: StaffPortalMenu) => {
    roleStore.setStaffMenu(newMenu);
  }, []);

  return [menu, setMenu];
}

export function useTenantMenu(): [TenantPortalMenu, (menu: TenantPortalMenu) => void] {
  const [menu, setMenuState] = React.useState<TenantPortalMenu>(roleStore.getTenantMenu());

  React.useEffect(() => {
    return roleStore.subscribeTenantMenu((newMenu) => {
      setMenuState(newMenu);
    });
  }, []);

  const setMenu = React.useCallback((newMenu: TenantPortalMenu) => {
    roleStore.setTenantMenu(newMenu);
  }, []);

  return [menu, setMenu];
}

export function useCollectionMenu(): [CollectionPortalMenu, (menu: CollectionPortalMenu) => void] {
  const [menu, setMenuState] = React.useState<CollectionPortalMenu>(roleStore.getCollectionMenu());

  React.useEffect(() => {
    return roleStore.subscribeCollectionMenu((newMenu) => {
      setMenuState(newMenu);
    });
  }, []);

  const setMenu = React.useCallback((newMenu: CollectionPortalMenu) => {
    roleStore.setCollectionMenu(newMenu);
  }, []);

  return [menu, setMenu];
}

export function useAppLanguage(): [TenantLangCode, (lang: TenantLangCode) => void] {
  const [lang, setLangState] = React.useState<TenantLangCode>(roleStore.getLanguage());

  React.useEffect(() => {
    return roleStore.subscribeLanguage((newLang) => {
      setLangState(newLang);
    });
  }, []);

  const setLang = React.useCallback((newLang: TenantLangCode) => {
    roleStore.setLanguage(newLang);
  }, []);

  return [lang, setLang];
}
