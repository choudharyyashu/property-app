import AsyncStorage from '@react-native-async-storage/async-storage';
// import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Local Backend URL (Active)
const DEFAULT_API_PORT = 3000;

// Live Railway Backend URL (Commented Out)
// const LIVE_API_BASE_URL = 'https://property-app-backend-yashwant-production.up.railway.app';
const ACCESS_TOKEN_KEY = '@whatslandlord_access_token';

/**
 * Resolves the backend API base URL:
 * 1. Explicit EXPO_PUBLIC_API_URL environment variable (if provided)
 * 2. Local backend fallback (10.0.2.2:3000 on Android, localhost:3000 on Web/iOS)
 */
export function getApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${DEFAULT_API_PORT}`;
  }

  return `http://localhost:${DEFAULT_API_PORT}`;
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

function inferMimeAndUti(filename: string): { mimeType: string; UTI?: string } {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.pdf')) return { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' };
  if (lower.endsWith('.png')) return { mimeType: 'image/png', UTI: 'public.png' };
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
    return { mimeType: 'image/jpeg', UTI: 'public.jpeg' };
  }
  if (lower.endsWith('.webp')) return { mimeType: 'image/webp', UTI: 'public.image' };
  return { mimeType: 'application/octet-stream' };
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

  if (!token) {
    throw new Error('Authentication required (401). Please sign in again.');
  }

  const { File, Paths } = await import('expo-file-system');
  const Sharing = await import('expo-sharing');

  const safeFilename = (filename || 'document.pdf').replace(/[^a-zA-Z0-9._-]/g, '_') || 'document.pdf';
  const targetFile = new File(Paths.cache, safeFilename);
  const { mimeType, UTI } = inferMimeAndUti(safeFilename);

  try {
    const downloaded = await File.downloadFileAsync(targetUrl, targetFile, {
      headers: { Authorization: `Bearer ${token}` },
      idempotent: true,
    });

    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      throw new Error('File sharing is not supported on this device.');
    }

    await Sharing.shareAsync(downloaded.uri, {
      mimeType,
      dialogTitle: safeFilename,
      ...(UTI ? { UTI } : {}),
    });
    return true;
  } catch (err: unknown) {
    try {
      if (targetFile.exists) {
        targetFile.delete();
      }
    } catch {
      // Ignore cleanup error on failed download
    }

    const msg = (err as Error)?.message || 'Download failed';
    if (msg.includes('401')) {
      throw new Error('Session expired or unauthorized (401). Please sign in again.');
    }
    if (msg.includes('403')) {
      throw new Error('You do not have permission to access this file (403).');
    }
    if (msg.includes('404')) {
      throw new Error('Requested file was not found (404).');
    }
    throw err instanceof Error ? err : new Error(msg);
  }
}
