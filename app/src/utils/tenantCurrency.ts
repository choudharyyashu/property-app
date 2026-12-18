export type TenantCurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export const DEFAULT_TENANT_CURRENCY: TenantCurrencyCode = 'INR';

const CURRENCY_META: Record<
  TenantCurrencyCode,
  { code: TenantCurrencyCode; symbol: string; locale: string; defaultWholeDecimals: number }
> = {
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN', defaultWholeDecimals: 0 },
  USD: { code: 'USD', symbol: '$', locale: 'en-US', defaultWholeDecimals: 2 },
  EUR: { code: 'EUR', symbol: '€', locale: 'en-US', defaultWholeDecimals: 2 },
  GBP: { code: 'GBP', symbol: '£', locale: 'en-GB', defaultWholeDecimals: 2 },
};

/**
 * Normalizes a backend currency code to a supported Tenant Portal currency.
 * Falls back to the backend's default ('INR') when missing or unrecognized.
 */
export function normalizeTenantCurrency(raw?: string | null): TenantCurrencyCode {
  const upper = String(raw || '').trim().toUpperCase();
  if (upper === 'USD' || upper === '$') return 'USD';
  if (upper === 'EUR' || upper === '€') return 'EUR';
  if (upper === 'GBP' || upper === '£') return 'GBP';
  if (upper === 'INR' || upper === '₹') return 'INR';
  return DEFAULT_TENANT_CURRENCY;
}

export function getTenantCurrencySymbol(currency?: string | null): string {
  const code = normalizeTenantCurrency(currency);
  return CURRENCY_META[code].symbol;
}

/**
 * Formats a stored backend monetary amount in its authoritative currency WITHOUT
 * applying any exchange rate conversion.
 */
export function formatTenantAmount(
  amount: number | string | null | undefined,
  currency?: string | null,
  options?: { includeCode?: boolean; decimals?: number },
): string {
  const code = normalizeTenantCurrency(currency);
  const meta = CURRENCY_META[code];
  const parsed =
    typeof amount === 'string'
      ? parseFloat(amount.replace(/[^0-9.-]/g, ''))
      : Number(amount ?? 0);
  const safeNum = Number.isFinite(parsed) ? parsed : 0;
  const abs = Math.abs(safeNum);
  const isWhole = Math.abs(abs - Math.round(abs)) < 1e-6;
  const decimals =
    options?.decimals !== undefined
      ? options.decimals
      : isWhole
        ? meta.defaultWholeDecimals
        : 2;

  const formatted = abs.toLocaleString(meta.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const sign = safeNum < 0 ? '-' : '';
  const base = `${sign}${meta.symbol}${formatted}`;
  return options?.includeCode ? `${base} (${code})` : base;
}
