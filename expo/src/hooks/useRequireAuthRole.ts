import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { roleStore, type AppUserRole } from '@/store/roleStore';
import {
  evaluateRouteAccess,
  resolveAuthenticatedSession,
  type RouteGuardDecision,
} from '@/utils/accessControl';

export type RouteAuthStatus = 'checking' | RouteGuardDecision;

export interface RouteAuthState {
  status: RouteAuthStatus;
  role: AppUserRole | null;
}

/**
 * Reads the persisted authenticated session (`@whatslandlord_access_token` and
 * `@whatslandlord_user`) across AsyncStorage and web localStorage without relying
 * on query parameters or unverified synchronous defaults.
 */
export async function readPersistedSession() {
  let token: string | null = null;
  let rawUser: string | null = null;

  try {
    const entries = await AsyncStorage.multiGet([
      '@whatslandlord_access_token',
      '@whatslandlord_user',
    ]);
    token = entries[0]?.[1] ?? null;
    rawUser = entries[1]?.[1] ?? null;
  } catch {
    // Ignore AsyncStorage read failures and fall back to web localStorage if available
  }

  if ((!token || !rawUser) && typeof window !== 'undefined' && window.localStorage) {
    try {
      token = token || window.localStorage.getItem('@whatslandlord_access_token');
      rawUser = rawUser || window.localStorage.getItem('@whatslandlord_user');
    } catch {
      // Ignore storage access errors
    }
  }

  return resolveAuthenticatedSession(token, rawUser);
}

export function useRequireAuthRole(allowedRoles: readonly AppUserRole[]): RouteAuthState {
  const [state, setState] = useState<RouteAuthState>({
    status: 'checking',
    role: null,
  });

  const allowedKey = allowedRoles.join(',');

  useEffect(() => {
    let active = true;
    const allowedList = allowedKey.split(',').filter(Boolean) as AppUserRole[];

    (async () => {
      const session = await readPersistedSession();
      if (!active) return;

      const decision = evaluateRouteAccess(session, allowedList);
      if (decision !== 'unauthenticated' && session.role && roleStore.getRole() !== session.role) {
        roleStore.setRole(session.role);
      }

      setState({
        status: decision,
        role: session.role,
      });
    })();

    return () => {
      active = false;
    };
  }, [allowedKey]);

  return state;
}
