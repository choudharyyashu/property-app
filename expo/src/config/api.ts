import AsyncStorage from '@react-native-async-storage/async-storage';
// import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Local Backend URL (Commented Out)
// const DEFAULT_API_PORT = 3000;

// Live Railway Backend URL (Active)
const LIVE_API_BASE_URL = 'https://property-app-backend-yashwant-production.up.railway.app';
const ACCESS_TOKEN_KEY = '@whatslandlord_access_token';

/**
 * Resolves the backend API base URL:
 * 1. Explicit EXPO_PUBLIC_API_URL environment variable (if provided)
 * 2. Live Railway backend fallback (with local fallback commented out)
 */
export function getApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }

  return LIVE_API_BASE_URL;

  // Local Backend Fallback (Commented Out)
  // if (Platform.OS === 'android') {
  //   return `http://10.0.2.2:${DEFAULT_API_PORT}`;
  // }
  // return `http://localhost:${DEFAULT_API_PORT}`;
}

export const API_BASE_URL = getApiBaseUrl();

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export async function getAuthHeaders(
  extraHeaders?: Record<string, string>,
  isFormData = false,
): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...extraHeaders,
  };

  try {
    const token = await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage read errors and proceed without Authorization header
  }

  return headers;
}

export async function apiFetch(
  pathOrUrl: string,
  options: RequestInit & { timeoutMs?: number } = {},
): Promise<Response> {
  const { timeoutMs = 30000, headers, signal, ...rest } = options;
  const isFormData = typeof FormData !== 'undefined' && rest.body instanceof FormData;
  const authHeaders = await getAuthHeaders(
    headers as Record<string, string> | undefined,
    isFormData,
  );

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(apiUrl(pathOrUrl), {
      ...rest,
      headers: authHeaders,
      signal: signal ?? controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

export function isNetworkOrTimeoutError(err: unknown): boolean {
  const e = err as { name?: string; message?: string } | undefined;
  return (
    e?.name === 'AbortError' ||
    err instanceof TypeError ||
    /network request failed|failed to fetch|connectexception|canceled|cancelled|aborted|timed out/i.test(
      String(e?.message || ''),
    )
  );
}

export async function downloadBackendFile(
  pathOrUrl: string,
  filename: string,
  preview = false,
): Promise<boolean> {
  const token = await AsyncStorage.getItem(ACCESS_TOKEN_KEY).catch(() => null);
  const targetUrl = apiUrl(
    preview && !pathOrUrl.includes('preview=')
      ? `${pathOrUrl}${pathOrUrl.includes('?') ? '&' : '?'}preview=true`
      : pathOrUrl,
  );

  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
    const res = await fetch(targetUrl, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) {
      throw new Error(`Download failed (${res.status})`);
    }
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    if (preview) {
      window.open(objectUrl, '_blank', 'noopener,noreferrer');
    } else {
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
    return true;
  }

  const WebBrowser = await import('expo-web-browser');
  await WebBrowser.openBrowserAsync(targetUrl);
  return true;
}
