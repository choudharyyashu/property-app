export interface OpenInvoiceCandidate {
  id: string;
  tenantId?: string;
  tenant: string;
  dueDate: string;
  balanceAmount: number;
}

export function selectOldestOpenInvoice<T extends OpenInvoiceCandidate>(
  invoices: T[],
  tenantName: string,
  tenantId?: string,
): T | undefined {
  const normalizedName = tenantName.trim().toLowerCase();
  return invoices
    .filter((invoice) => {
      const isTenantMatch = tenantId && invoice.tenantId
        ? invoice.tenantId === tenantId
        : invoice.tenant.trim().toLowerCase() === normalizedName;
      return invoice.balanceAmount > 0 && isTenantMatch;
    })
    .sort((a, b) => {
      const aDueDate = Date.parse(a.dueDate);
      const bDueDate = Date.parse(b.dueDate);
      const aOrder = Number.isNaN(aDueDate) ? Number.POSITIVE_INFINITY : aDueDate;
      const bOrder = Number.isNaN(bDueDate) ? Number.POSITIVE_INFINITY : bDueDate;
      return aOrder - bOrder || a.id.localeCompare(b.id);
    })[0];
}

export function canPaySingleInvoiceAmount(
  amount: number,
  remainingBalance: number,
): boolean {
  if (!Number.isFinite(amount) || !Number.isFinite(remainingBalance)) return false;
  if (amount <= 0 || remainingBalance < 0) return false;
  return Math.round(amount * 100) <= Math.round(remainingBalance * 100);
}
