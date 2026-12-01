import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
}

export const SUPPORTED_CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)' },
};

const STORAGE_KEY_CURRENCY = '@whatslandlord_currency_v1';
const STORAGE_KEY_RATES = '@whatslandlord_fx_rates_v1';
const COMPANY_PROFILE_STORAGE_KEY = '@whatslandlord_company_profile_v1';
const FX_API_URL = 'https://open.er-api.com/v6/latest/USD';

const DEFAULT_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  INR: 84.5,
};

let currentCode: CurrencyCode = 'USD';
let ratesMap: Record<string, number> = { ...DEFAULT_RATES };
let lastUpdatedAt: string | null = null;
let initialized = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

export function parseCurrencyCode(input?: string | null): CurrencyCode {
  const upper = (input || '').toUpperCase();
  if (upper.includes('EUR') || upper.includes('€')) return 'EUR';
  if (upper.includes('GBP') || upper.includes('£')) return 'GBP';
  if (upper.includes('INR') || upper.includes('₹')) return 'INR';
  return 'USD';
}

async function fetchLiveRates() {
  try {
    const res = await fetch(FX_API_URL);
    if (!res.ok) return;
    const data = await res.json();
    if (data?.result === 'success' && data?.rates && typeof data.rates === 'object') {
      ratesMap = {
        ...DEFAULT_RATES,
        ...data.rates,
        USD: 1,
      };
      lastUpdatedAt = data.time_last_update_utc || new Date().toISOString();
      await AsyncStorage.setItem(
        STORAGE_KEY_RATES,
        JSON.stringify({ rates: ratesMap, updatedAt: lastUpdatedAt }),
      ).catch(() => {});
      notify();
    }
  } catch {
    // Keep cached or default rates if offline
  }
}

async function initCurrencyStore() {
  if (initialized) return;
  initialized = true;

  try {
    const [storedCode, storedProfile, storedRates] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEY_CURRENCY),
      AsyncStorage.getItem(COMPANY_PROFILE_STORAGE_KEY),
      AsyncStorage.getItem(STORAGE_KEY_RATES),
    ]);

    if (storedCode) {
      currentCode = parseCurrencyCode(storedCode);
    } else if (storedProfile) {
      const parsed = JSON.parse(storedProfile);
      if (parsed?.cur) {
        currentCode = parseCurrencyCode(parsed.cur);
      }
    }

    if (storedRates) {
      const parsedRates = JSON.parse(storedRates);
      if (parsedRates?.rates) {
        ratesMap = { ...DEFAULT_RATES, ...parsedRates.rates, USD: 1 };
        lastUpdatedAt = parsedRates.updatedAt || null;
      }
    }
  } catch {
    // Fallback to defaults
  }

  notify();
  void fetchLiveRates();
}

void initCurrencyStore();

export const currencyStore = {
  getCode: (): CurrencyCode => currentCode,
  getLabel: (): string => SUPPORTED_CURRENCIES[currentCode].label,
  getSymbol: (): string => SUPPORTED_CURRENCIES[currentCode].symbol,
  getRate: (code: CurrencyCode = currentCode): number => ratesMap[code] ?? 1,
  getLastUpdated: (): string | null => lastUpdatedAt,

  setCurrency: async (labelOrCode: string) => {
    const nextCode = parseCurrencyCode(labelOrCode);
    currentCode = nextCode;
    notify();
    await AsyncStorage.setItem(STORAGE_KEY_CURRENCY, nextCode).catch(() => {});
    await fetchLiveRates();
  },

  refreshRates: async () => {
    await fetchLiveRates();
  },

  subscribe: (fn: () => void) => {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};

export function convertUsdAmount(usdAmount: number, targetCode: CurrencyCode = currentCode): number {
  const num = Number(usdAmount);
  if (!Number.isFinite(num)) return 0;
  const rate = ratesMap[targetCode] ?? 1;
  return num * rate;
}

export function formatCurrency(
  usdAmount: number | string | null | undefined,
  options?: { decimals?: number; includeCode?: boolean },
): string {
  const numeric = typeof usdAmount === 'string' ? parseFloat(usdAmount) : Number(usdAmount ?? 0);
  const safeNum = Number.isFinite(numeric) ? numeric : 0;
  const converted = convertUsdAmount(safeNum, currentCode);
  const symbol = SUPPORTED_CURRENCIES[currentCode].symbol;
  const abs = Math.abs(converted);
  const decimals = options?.decimals ?? (Number.isInteger(Math.round(abs * 100) / 100) && abs % 1 === 0 ? 0 : 2);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const sign = converted < 0 ? '-' : '';
  return options?.includeCode
    ? `${sign}${symbol}${formatted} ${currentCode}`
    : `${sign}${symbol}${formatted}`;
}

export function formatCompactCurrency(usdAmount: number | string | null | undefined): string {
  const numeric = typeof usdAmount === 'string' ? parseFloat(usdAmount) : Number(usdAmount ?? 0);
  const safeNum = Number.isFinite(numeric) ? numeric : 0;
  const converted = convertUsdAmount(safeNum, currentCode);
  const symbol = SUPPORTED_CURRENCIES[currentCode].symbol;
  const abs = Math.abs(converted);
  const sign = converted < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${symbol}${(abs / 1_000).toFixed(1)}k`;
  }
  return `${sign}${symbol}${Math.round(abs).toLocaleString('en-US')}`;
}

export function useCurrency() {
  const [, setTick] = useState(0);

  useEffect(() => {
    void initCurrencyStore();
    return currencyStore.subscribe(() => {
      setTick((t) => t + 1);
    });
  }, []);

  return {
    code: currentCode,
    symbol: SUPPORTED_CURRENCIES[currentCode].symbol,
    label: SUPPORTED_CURRENCIES[currentCode].label,
    rate: ratesMap[currentCode] ?? 1,
    lastUpdated: lastUpdatedAt,
    formatCurrency,
    formatCompactCurrency,
    convertUsdAmount,
    setCurrency: currencyStore.setCurrency,
  };
}
