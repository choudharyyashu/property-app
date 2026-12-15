export function toIsoDate(value: string): string | null {
  const trimmed = value.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  const dayFirstMatch = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(trimmed);
  const year = Number(isoMatch?.[1] || dayFirstMatch?.[3]);
  const month = Number(isoMatch?.[2] || dayFirstMatch?.[2]);
  const day = Number(isoMatch?.[3] || dayFirstMatch?.[1]);
  if (year < 1000 || !month || !day) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return [
    year.toString().padStart(4, '0'),
    month.toString().padStart(2, '0'),
    day.toString().padStart(2, '0'),
  ].join('-');
}
