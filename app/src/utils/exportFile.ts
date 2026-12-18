import { Alert, Platform, Share } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

function escapeCsvCell(value: unknown): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerWebDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates an RFC-4180 CSV file and downloads it on web or shares it on native.
 */
export async function exportCsvFile(
  filename: string,
  headers: string[],
  rows: Array<Array<unknown>>,
): Promise<boolean> {
  if (rows.length === 0) {
    Alert.alert('Nothing to Export', 'There are no records matching the current view.');
    return false;
  }

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    triggerWebDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
    return true;
  }

  await Share.share({
    title: filename.endsWith('.csv') ? filename : `${filename}.csv`,
    message: csvContent,
  });
  return true;
}

/**
 * Generates an Excel-compatible spreadsheet (.xls) and downloads/shares it.
 */
export async function exportExcelFile(
  filename: string,
  title: string,
  headers: string[],
  rows: Array<Array<unknown>>,
): Promise<boolean> {
  if (rows.length === 0) {
    Alert.alert('Nothing to Export', 'There are no records matching the current view.');
    return false;
  }

  const headerHtml = headers.map((h) => `<th style="background:#102A5C;color:#fff;padding:6px 10px;">${escapeHtml(h)}</th>`).join('');
  const bodyHtml = rows
    .map(
      (r) =>
        `<tr>${r.map((cell) => `<td style="border:1px solid #CBD5E1;padding:5px 8px;">${escapeHtml(cell)}</td>`).join('')}</tr>`,
    )
    .join('');

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8" /></head><body><h3>${escapeHtml(title)}</h3><table border="1" cellspacing="0">${`<thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody>`}</table></body></html>`;
  const targetName = filename.replace(/\.(xlsx|xls|csv)$/i, '') + '.xls';

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    triggerWebDownload(blob, targetName);
    return true;
  }

  const csvFallback = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\r\n');
  await Share.share({ title: targetName, message: csvFallback });
  return true;
}

/**
 * Generates and downloads/prints a clean tabular PDF report.
 */
export async function exportTablePdfFile(
  filename: string,
  title: string,
  subtitle: string,
  headers: string[],
  rows: Array<Array<unknown>>,
): Promise<boolean> {
  if (rows.length === 0) {
    Alert.alert('Nothing to Export', 'There are no records matching the current view.');
    return false;
  }

  const headerHtml = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
  const bodyHtml = rows
    .map((r) => `<tr>${r.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
    .join('');

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8" /><style>
    body { font-family: Arial, sans-serif; padding: 24px; color: #0F172A; }
    h1 { font-size: 20px; color: #102A5C; margin-bottom: 4px; }
    p { font-size: 12px; color: #64748B; margin-top: 0; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th { background: #102A5C; color: #FFFFFF; text-align: left; padding: 8px; }
    td { border-bottom: 1px solid #E2E8F0; padding: 7px 8px; }
  </style></head><body>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(subtitle)} • Generated ${escapeHtml(new Date().toLocaleString())}</p>
    <table><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>
  </body></html>`;

  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return true;
  }

  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: filename });
  }
  return true;
}
