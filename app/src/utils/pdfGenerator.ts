import { Platform, Alert } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import {
  DEFAULT_TENANT_INFO,
  OwnerLedgerItem,
  OwnerStatementRecord,
  TenantPdfInfo,
  buildLeaseAgreementHtml,
  buildMaintenanceWorkOrderHtml,
  buildOwnerFinancialLedgerHtml,
  buildOwnerStatementHtml,
  buildPaymentReceiptHtml,
  buildTenantDocumentHtml,
  buildTenantLedgerHtml,
  scheduleBlobUrlCleanup,
} from './pdfHtmlBuilders';

export {
  DEFAULT_TENANT_INFO,
  OwnerLedgerItem,
  OwnerStatementRecord,
  TenantPdfInfo,
  buildOwnerStatementHtml,
};

/**
 * Universal print & download handler for iOS, Android, and Web
 */
async function processPdfDownload(html: string, filename: string): Promise<boolean> {
  let blobUrl: string | null = null;
  try {
    if (Platform.OS === 'web') {
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      blobUrl = url;

      // Trigger automatic file download
      const link = document.createElement('a');
      link.href = url;
      link.download = filename.endsWith('.pdf') ? filename.replace(/\.pdf$/i, '.html') : `${filename}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Also open printable window for saving directly as PDF via browser print dialog
      const printWin = window.open(url, '_blank');
      if (printWin) {
        printWin.focus();
        setTimeout(() => {
          try {
            printWin.print();
          } catch {
            // Ignore print trigger error if blocked
          }
        }, 600);
      }

      scheduleBlobUrlCleanup(url, (u) => URL.revokeObjectURL(u), printWin);
      blobUrl = null;
      return true;
    } else {
      // Native iOS and Android: Use expo-print to generate PDF file in cache, then expo-sharing
      const { uri } = await Print.printToFileAsync({
        html,
        base64: false,
      });

      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(uri, {
          UTI: '.pdf',
          mimeType: 'application/pdf',
          dialogTitle: filename,
        });
      } else {
        Alert.alert('Download Complete', `Document saved to: ${uri}`);
      }
      return true;
    }
  } catch (error: any) {
    if (blobUrl) {
      try {
        URL.revokeObjectURL(blobUrl);
      } catch {
        // Ignore revoke error
      }
    }
    console.error('PDF download error:', error);
    Alert.alert('Download Error', `Could not complete download: ${error?.message || 'Unknown error'}`);
    return false;
  }
}

/**
 * 1. Download Official Signed Lease Agreement PDF
 */
export async function downloadLeaseAgreementPdf(info: TenantPdfInfo = DEFAULT_TENANT_INFO): Promise<boolean> {
  const html = buildLeaseAgreementHtml(info);
  return processPdfDownload(html, `Lease_Agreement_${String(info.unit || 'Unit').replace(/[^A-Za-z0-9]+/g, '_')}.pdf`);
}

/**
 * 2. Download Official Payment Receipt PDF
 */
export async function downloadPaymentReceiptPdf(
  receipt: {
    refNumber: string;
    period: string;
    amount: string;
    date: string;
    method: string;
    status: string;
    authCode?: string;
  },
  info: TenantPdfInfo = DEFAULT_TENANT_INFO,
): Promise<boolean> {
  const html = buildPaymentReceiptHtml(receipt, info);
  return processPdfDownload(html, `Payment_Receipt_${receipt.refNumber}.pdf`);
}

/**
 * 3. Download Official Tenant Ledger Statement PDF
 */
export async function downloadTenantLedgerPdf(
  ledgerEntries: Array<any>,
  info: TenantPdfInfo = DEFAULT_TENANT_INFO,
): Promise<boolean> {
  const html = buildTenantLedgerHtml(ledgerEntries, info);
  return processPdfDownload(html, 'tenant_ledger_statement.pdf');
}

/**
 * 4. Download Individual Tenant Document PDF
 */
export async function downloadTenantDocumentPdf(
  doc: {
    id: string;
    title: string;
    category: string;
    size?: string;
    date: string;
  },
  info: TenantPdfInfo = DEFAULT_TENANT_INFO,
): Promise<boolean> {
  const html = buildTenantDocumentHtml(doc, info);
  return processPdfDownload(html, doc.title);
}

/**
 * 5. Download Maintenance Work Order / Service Report PDF
 */
export async function downloadMaintenanceWorkOrderPdf(
  ticket: {
    id: string;
    title: string;
    category: string;
    priority: string;
    status: string;
    date: string;
    description: string;
  },
  info: TenantPdfInfo = DEFAULT_TENANT_INFO,
): Promise<boolean> {
  const html = buildMaintenanceWorkOrderHtml(ticket, info);
  return processPdfDownload(html, `Work_Order_${ticket.id}.pdf`);
}

/**
 * 6. Download Official Owner Financial Ledger PDF (Consolidated Audit Table)
 */
export async function downloadOwnerFinancialLedgerPdf(
  transactions: OwnerLedgerItem[],
  language: 'EN' | 'ES' = 'EN',
  ownerName: string = 'Property Portfolio Owner',
): Promise<boolean> {
  const { html, filename } = buildOwnerFinancialLedgerHtml(transactions, language, ownerName);
  return processPdfDownload(html, filename);
}

/**
 * 7. Download Official Owner Statement PDF (Investor Statement Report)
 */
export async function downloadOwnerStatementPdf(
  statement: OwnerStatementRecord,
  language: 'EN' | 'ES' = 'EN',
  ownerName: string = 'Divine Holdings Real Estate LLC',
): Promise<boolean> {
  const { html, filename } = buildOwnerStatementHtml(statement, language, ownerName);
  return processPdfDownload(html, filename);
}

export async function printOwnerStatementPdf(
  statement: OwnerStatementRecord,
  language: 'EN' | 'ES' = 'EN',
  ownerName: string = 'Divine Holdings Real Estate LLC',
): Promise<boolean> {
  const { html } = buildOwnerStatementHtml(statement, language, ownerName);
  let blobUrl: string | null = null;
  try {
    if (Platform.OS === 'web') {
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      blobUrl = url;
      const printWin = window.open(url, '_blank');
      if (printWin) {
        printWin.focus();
        setTimeout(() => {
          try {
            printWin.print();
          } catch {}
        }, 500);
      }
      scheduleBlobUrlCleanup(url, (u) => URL.revokeObjectURL(u), printWin);
      blobUrl = null;
      return true;
    } else {
      await Print.printAsync({ html });
      return true;
    }
  } catch (error: any) {
    if (blobUrl) {
      try {
        URL.revokeObjectURL(blobUrl);
      } catch {
        // Ignore revoke error
      }
    }
    console.error('Print statement error:', error);
    Alert.alert('Print Error', `Could not initiate print: ${error?.message || 'Unknown error'}`);
    return false;
  }
}
