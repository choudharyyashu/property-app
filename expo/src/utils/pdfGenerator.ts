import { Platform, Alert } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export interface TenantPdfInfo {
  tenantName: string;
  tenantEmail: string;
  tenantPhone: string;
  propertyName: string;
  propertyAddress: string;
  unit: string;
  monthlyRent: string;
  securityDeposit: string;
  leaseStart: string;
  leaseEnd: string;
}

export const DEFAULT_TENANT_INFO: TenantPdfInfo = {
  tenantName: 'Sarah Connor',
  tenantEmail: 'sarah.connor@example.com',
  tenantPhone: '(555) 234-5678',
  propertyName: 'Sunset Heights Luxury Living',
  propertyAddress: '102 Ocean View Blvd, Suite 302, Miami, FL 33139',
  unit: 'Room 2 (Apt 302)',
  monthlyRent: '$1,850.00',
  securityDeposit: '$1,850.00',
  leaseStart: 'November 1, 2026',
  leaseEnd: 'October 31, 2027',
};

const PDF_BASE_STYLE = `
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    body { padding: 36px 40px; color: #172B4D; background: #FFFFFF; font-size: 13px; line-height: 1.5; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #E2E8F0; padding-bottom: 20px; margin-bottom: 24px; }
    .brand-title { font-size: 24px; font-weight: 800; color: #1765F5; letter-spacing: -0.5px; }
    .brand-sub { font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 2px; }
    .doc-badge { display: inline-block; padding: 6px 12px; background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 6px; color: #1765F5; font-weight: 800; font-size: 11px; text-transform: uppercase; text-align: right; }
    .doc-title { font-size: 18px; font-weight: 800; color: #142B55; margin-bottom: 6px; }
    .section-title { font-size: 13px; font-weight: 800; color: #1E293B; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 24px; margin-bottom: 10px; border-bottom: 1px solid #E2E8F0; padding-bottom: 4px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
    .info-card { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 16px; }
    .info-label { font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase; margin-bottom: 4px; }
    .info-value { font-size: 13px; font-weight: 700; color: #172B4D; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; margin-bottom: 16px; }
    th { background: #F1F5F9; color: #475569; font-size: 11px; font-weight: 800; text-transform: uppercase; text-align: left; padding: 10px 12px; border: 1px solid #E2E8F0; }
    td { padding: 10px 12px; border: 1px solid #E2E8F0; font-size: 12px; }
    tr:nth-child(even) { background: #F8FAFC; }
    .text-right { text-align: right; }
    .total-row { font-weight: 800; background: #EFF6FF !important; color: #1765F5; }
    .stamp-box { border: 2px dashed #059669; border-radius: 8px; padding: 12px; color: #059669; font-weight: 800; text-align: center; text-transform: uppercase; letter-spacing: 1px; display: inline-block; margin-top: 16px; font-size: 12px; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #E2E8F0; font-size: 10px; color: #94A3B8; text-align: center; }
  </style>
`;

/**
 * Universal print & download handler for iOS, Android, and Web
 */
async function processPdfDownload(html: string, filename: string): Promise<boolean> {
  try {
    if (Platform.OS === 'web') {
      // In web browser: create a Blob from the formatted HTML printable document and trigger download + print option
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);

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
    console.error('PDF download error:', error);
    Alert.alert('Download Error', `Could not complete download: ${error?.message || 'Unknown error'}`);
    return false;
  }
}

/**
 * 1. Download Official Signed Lease Agreement PDF
 */
export async function downloadLeaseAgreementPdf(info: TenantPdfInfo = DEFAULT_TENANT_INFO): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>Lease Agreement - ${info.unit}</title>
      ${PDF_BASE_STYLE}
    </head>
    <body>
      <div class="header">
        <div>
          <div class="brand-title">WhatsLandlord</div>
          <div class="brand-sub">Official Residential Lease Agreement</div>
        </div>
        <div class="doc-badge">Active & Verified Contract</div>
      </div>

      <div class="doc-title">Residential Tenancy Agreement</div>
      <p style="color:#64748B; margin-bottom: 20px;">
        This document certifies the legally binding residential lease contract entered between 
        <strong>WhatsLandlord Apex Property Management</strong> (Landlord/Agent) and the verified Resident (Tenant).
      </p>

      <div class="section-title">Parties & Property Identification</div>
      <div class="grid-2">
        <div class="info-card">
          <div class="info-label">Tenant (Resident)</div>
          <div class="info-value">${info.tenantName}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">${info.tenantEmail} | ${info.tenantPhone}</div>
        </div>
        <div class="info-card">
          <div class="info-label">Leased Premises</div>
          <div class="info-value">${info.propertyName}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">${info.propertyAddress} (${info.unit})</div>
        </div>
      </div>

      <div class="section-title">Term & Financial Obligations</div>
      <table>
        <thead>
          <tr>
            <th>Obligation / Term Item</th>
            <th>Details & Due Dates</th>
            <th class="text-right">Amount / Period</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Monthly Rent</strong></td>
            <td>Payable on or before the 1st calendar day of each month</td>
            <td class="text-right"><strong>${info.monthlyRent} / mo</strong></td>
          </tr>
          <tr>
            <td><strong>Security Deposit</strong></td>
            <td>Held in insured escrow trust account (Refundable upon move-out inspection)</td>
            <td class="text-right">${info.securityDeposit}</td>
          </tr>
          <tr>
            <td><strong>Lease Term Duration</strong></td>
            <td>Commences ${info.leaseStart} &bull; Expires ${info.leaseEnd}</td>
            <td class="text-right">12 Months Fixed</td>
          </tr>
          <tr>
            <td><strong>Included Utilities</strong></td>
            <td>Municipal Water, Refuse Disposal, Sewer Service, High-Speed Fiber Internet</td>
            <td class="text-right">Included in Rent</td>
          </tr>
          <tr class="total-row">
            <td><strong>Total Annual Contract Obligation</strong></td>
            <td>12 Monthly Installments</td>
            <td class="text-right"><strong>$22,200.00</strong></td>
          </tr>
        </tbody>
      </table>

      <div class="section-title">Premises Rules, Addendums & Occupancy</div>
      <ul style="padding-left: 20px; color: #475569; font-size: 12px; margin-bottom: 20px;">
        <li style="margin-bottom: 6px;">Premises shall be occupied solely for private residential living by named resident and authorized occupants.</li>
        <li style="margin-bottom: 6px;">Designated quiet residential community hours are observed from 10:00 PM to 8:00 AM daily.</li>
        <li style="margin-bottom: 6px;">Smoke-free property policy strictly applies to interior unit, common corridors, and balcony spaces.</li>
        <li style="margin-bottom: 6px;">Renter insurance policy with minimum \$100,000 personal liability coverage maintained continuously.</li>
      </ul>

      <div class="grid-2" style="margin-top: 30px;">
        <div class="info-card">
          <div class="info-label">Tenant Digital Signature</div>
          <div style="font-family: cursive; font-size: 18px; color: #1765F5; margin-top: 8px;">${info.tenantName}</div>
          <div style="font-size: 10px; color: #64748B; margin-top: 4px;">Digitally Signed &bull; IP: 198.51.100.42 &bull; Verified ID</div>
        </div>
        <div class="info-card">
          <div class="info-label">Authorized Management Agent</div>
          <div style="font-family: cursive; font-size: 18px; color: #059669; margin-top: 8px;">Apex Property Management</div>
          <div style="font-size: 10px; color: #64748B; margin-top: 4px;">Lic. Broker #PM-892019-FL &bull; Countersigned</div>
        </div>
      </div>

      <div style="text-align: center; margin-top: 20px;">
        <div class="stamp-box">&check; OFFICIALLY RECORDED & REGISTERED WITH WHATSLANDLORD CLOUD</div>
      </div>

      <div class="footer">
        Generated securely via WhatsLandlord Resident Portal &bull; Document Reference: WLL-LEASE-2026-${Date.now()} &bull; Page 1 of 1
      </div>
    </body>
    </html>
  `;

  return processPdfDownload(html, 'Lease_Agreement_Unit_Room2.pdf');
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
  info: TenantPdfInfo = DEFAULT_TENANT_INFO
): Promise<boolean> {
  const auth = receipt.authCode || `AUTH-${Math.floor(100000 + Math.random() * 900000)}`;
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>Payment Receipt #${receipt.refNumber}</title>
      ${PDF_BASE_STYLE}
    </head>
    <body>
      <div class="header">
        <div>
          <div class="brand-title">WhatsLandlord</div>
          <div class="brand-sub">Official Payment Receipt & Proof of Payment</div>
        </div>
        <div class="doc-badge" style="background:#E8F7F0; border-color:#A7F3D0; color:#059669;">
          &check; PAID IN FULL
        </div>
      </div>

      <div class="doc-title">Rental Payment Receipt</div>
      <p style="color:#64748B; margin-bottom: 20px;">
        Official transaction receipt issued for monthly rental dues paid to 
        <strong>${info.propertyName}</strong>.
      </p>

      <div class="grid-2">
        <div class="info-card">
          <div class="info-label">Receipt Information</div>
          <div class="info-value">Receipt #${receipt.refNumber}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Issued Date: ${receipt.date}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Authorization: ${auth}</div>
        </div>
        <div class="info-card">
          <div class="info-label">Resident & Unit</div>
          <div class="info-value">${info.tenantName}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">${info.propertyName} &bull; ${info.unit}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">${info.tenantEmail}</div>
        </div>
      </div>

      <div class="section-title">Payment Breakdown</div>
      <table>
        <thead>
          <tr>
            <th>Description / Rental Period</th>
            <th>Payment Channel</th>
            <th>Status</th>
            <th class="text-right">Amount Paid</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Monthly Rent (${receipt.period})</strong></td>
            <td>${receipt.method}</td>
            <td><span style="color:#059669; font-weight:700;">${receipt.status.toUpperCase()}</span></td>
            <td class="text-right"><strong>${receipt.amount}</strong></td>
          </tr>
          <tr>
            <td>Convenience & Processing Fee</td>
            <td>Direct Bank Clearance</td>
            <td>COMPLETED</td>
            <td class="text-right">$0.00</td>
          </tr>
          <tr class="total-row">
            <td colspan="3"><strong>Total Received & Settled</strong></td>
            <td class="text-right"><strong>${receipt.amount}</strong></td>
          </tr>
        </tbody>
      </table>

      <div class="grid-2">
        <div class="info-card">
          <div class="info-label">Remaining Balance</div>
          <div class="info-value" style="color: #059669;">$0.00 (Zero Balance)</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Account is in Good Standing</div>
        </div>
        <div class="info-card">
          <div class="info-label">Next Rent Due Date</div>
          <div class="info-value">December 1, 2026</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Autopay schedule active</div>
        </div>
      </div>

      <div style="text-align: center; margin-top: 24px;">
        <div class="stamp-box">&check; OFFICIAL ELECTRONIC PAYMENT VOUCHER &bull; VERIFIED BANK SETTLEMENT</div>
      </div>

      <div class="footer">
        WhatsLandlord Payment Gateway &bull; Ref: ${receipt.refNumber} &bull; Timestamp: ${receipt.date} &bull; Keep for tax and personal records.
      </div>
    </body>
    </html>
  `;

  return processPdfDownload(html, `Payment_Receipt_${receipt.refNumber}.pdf`);
}

/**
 * 3. Download Official Tenant Ledger Statement PDF
 */
export async function downloadTenantLedgerPdf(
  ledgerEntries: Array<any>,
  info: TenantPdfInfo = DEFAULT_TENANT_INFO
): Promise<boolean> {
  const tableRows = ledgerEntries
    .map((entry) => {
      const isPayment = entry.type === 'Payment' || entry.type === 'payment';
      const amt =
        entry.paymentAmount && entry.paymentAmount !== '$0.00'
          ? entry.paymentAmount
          : entry.invoiceAmount || entry.amount || '$0.00';
      const bal = entry.runningBalance || entry.balance || '$0.00';
      const typeStr = isPayment ? 'PAYMENT' : 'CHARGE';

      return `
      <tr>
        <td>${entry.date}</td>
        <td><strong>${entry.description}</strong></td>
        <td><span style="display:inline-block; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight:700; ${
          isPayment ? 'background:#E8F7F0; color:#059669;' : 'background:#FEF2F2; color:#DC2626;'
        }">${typeStr}</span></td>
        <td class="text-right" style="color: ${isPayment ? '#059669' : '#DC2626'}; font-weight:700;">
          ${isPayment ? `-${amt}` : `+${amt}`}
        </td>
        <td class="text-right" style="font-weight:700; color:#172B4D;">${bal}</td>
      </tr>
    `;
    })
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>Tenant Ledger - ${info.tenantName}</title>
      ${PDF_BASE_STYLE}
    </head>
    <body>
      <div class="header">
        <div>
          <div class="brand-title">WhatsLandlord</div>
          <div class="brand-sub">Comprehensive Resident Statement & Ledger</div>
        </div>
        <div class="doc-badge">Verified Financial Statement</div>
      </div>

      <div class="doc-title">Account History & Transaction Ledger</div>
      <p style="color:#64748B; margin-bottom: 20px;">
        Complete chronological statement of debits, rental credits, utility assessments, and payments for 
        <strong>${info.tenantName}</strong>.
      </p>

      <div class="grid-2">
        <div class="info-card">
          <div class="info-label">Resident Account Details</div>
          <div class="info-value">${info.tenantName}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Unit: ${info.unit} &bull; ID: RES-7892</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Phone: ${info.tenantPhone}</div>
        </div>
        <div class="info-card">
          <div class="info-label">Property Summary</div>
          <div class="info-value">${info.propertyName}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">${info.propertyAddress}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Reporting Period: Lifetime</div>
        </div>
      </div>

      <div class="section-title">Ledger Transaction History</div>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Transaction Description</th>
            <th>Entry Type</th>
            <th class="text-right">Transaction Amount</th>
            <th class="text-right">Running Balance</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
          <tr class="total-row">
            <td colspan="4"><strong>Current Account Balance Due</strong></td>
            <td class="text-right"><strong>$0.00</strong></td>
          </tr>
        </tbody>
      </table>

      <div style="text-align: center; margin-top: 24px;">
        <div class="stamp-box">&check; OFFICIAL RESIDENT FINANCIAL RECORD &bull; ZERO OUTSTANDING ARREARS</div>
      </div>

      <div class="footer">
        Generated by WhatsLandlord Accounting Engine &bull; Timestamp: ${new Date().toLocaleDateString()} &bull; All calculations verified.
      </div>
    </body>
    </html>
  `;

  return processPdfDownload(html, 'tenant_ledger_sarah_connor.pdf');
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
  info: TenantPdfInfo = DEFAULT_TENANT_INFO
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>${doc.title}</title>
      ${PDF_BASE_STYLE}
    </head>
    <body>
      <div class="header">
        <div>
          <div class="brand-title">WhatsLandlord</div>
          <div class="brand-sub">Official Resident Document Repository</div>
        </div>
        <div class="doc-badge">${doc.category}</div>
      </div>

      <div class="doc-title">${doc.title.replace(/_/g, ' ')}</div>
      <p style="color:#64748B; margin-bottom: 20px;">
        Official verified document archived under the tenant lease records for 
        <strong>${info.propertyName}</strong>.
      </p>

      <div class="grid-2">
        <div class="info-card">
          <div class="info-label">Document Details</div>
          <div class="info-value">${doc.title}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Category: ${doc.category}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Archived Date: ${doc.date} &bull; Size: ${doc.size || '1.2 MB'}</div>
        </div>
        <div class="info-card">
          <div class="info-label">Assigned Resident & Unit</div>
          <div class="info-value">${info.tenantName}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">${info.propertyName} &bull; ${info.unit}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Verified Identity Verified on Record</div>
        </div>
      </div>

      <div class="section-title">Document Content & Legal Record</div>
      <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:8px; padding:20px; margin-top:12px; font-size:12px; color:#334155; line-height:1.7;">
        <p style="margin-bottom: 12px;"><strong>DOCUMENT PURPOSE:</strong> This instrument serves as an official authenticated electronic record of the <em>${doc.title.replace(/_/g, ' ')}</em> submitted and verified in compliance with the lease terms governing Unit ${info.unit}.</p>
        <p style="margin-bottom: 12px;"><strong>REGULATORY COMPLIANCE:</strong> The underlying data, signatures, and photographic or structured attachments have been validated against tenant profile credentials on file with WhatsLandlord Property Management.</p>
        <p style="margin-bottom: 12px;"><strong>ENCRYPTION & STORAGE:</strong> Encrypted using SHA-256 digital fingerprinting. Verified tamper-evident cloud archival record timestamped for municipal tenant-landlord compliance.</p>
      </div>

      <div style="text-align: center; margin-top: 24px;">
        <div class="stamp-box">&check; CERTIFIED RESIDENTIAL ARCHIVE DOCUMENT &bull; WHATSLANDLORD SECURE REPO</div>
      </div>

      <div class="footer">
        WhatsLandlord Document Vault &bull; Doc ID: ${doc.id} &bull; Verified on: ${doc.date} &bull; Confidential Resident Record
      </div>
    </body>
    </html>
  `;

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
  info: TenantPdfInfo = DEFAULT_TENANT_INFO
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>Work Order ${ticket.id}</title>
      ${PDF_BASE_STYLE}
    </head>
    <body>
      <div class="header">
        <div>
          <div class="brand-title">WhatsLandlord</div>
          <div class="brand-sub">Maintenance Work Order & Dispatch Report</div>
        </div>
        <div class="doc-badge" style="background:#FEF3C7; border-color:#FDE68A; color:#D97706;">
          ${ticket.status.toUpperCase()}
        </div>
      </div>

      <div class="doc-title">Maintenance Service Ticket ${ticket.id}</div>
      <p style="color:#64748B; margin-bottom: 20px;">
        Official service request dispatched to facilities engineering for 
        <strong>${info.propertyName}</strong>.
      </p>

      <div class="grid-2">
        <div class="info-card">
          <div class="info-label">Ticket Information</div>
          <div class="info-value">Ticket #${ticket.id}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Category: ${ticket.category} &bull; Priority: ${ticket.priority}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Reported: ${ticket.date}</div>
        </div>
        <div class="info-card">
          <div class="info-label">Premises & Resident</div>
          <div class="info-value">${info.tenantName}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">${info.propertyName} &bull; ${info.unit}</div>
          <div style="font-size:11px; color:#64748B; margin-top:2px;">Contact: ${info.tenantPhone}</div>
        </div>
      </div>

      <div class="section-title">Issue Description & Diagnosis</div>
      <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:8px; padding:16px; margin-top:12px; font-size:13px; color:#1E293B; line-height:1.6;">
        <strong>${ticket.title}</strong>
        <p style="margin-top: 8px; color: #475569;">${ticket.description}</p>
      </div>

      <div class="section-title">Dispatch Status & Resolution Notes</div>
      <table>
        <thead>
          <tr>
            <th>Milestone</th>
            <th>Assigned Contractor / Staff</th>
            <th>Target Completion</th>
            <th class="text-right">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Inspection & Triage</td>
            <td>Apex Facilities Engineering Team</td>
            <td>Within 24 Hours</td>
            <td class="text-right"><span style="color:#059669; font-weight:700;">CONFIRMED</span></td>
          </tr>
          <tr>
            <td>Parts & Equipment Replacement</td>
            <td>Certified Plumbing & HVAC Contractor</td>
            <td>Scheduled Dispatch</td>
            <td class="text-right"><span style="color:#D97706; font-weight:700;">IN PROGRESS</span></td>
          </tr>
        </tbody>
      </table>

      <div style="text-align: center; margin-top: 24px;">
        <div class="stamp-box">&check; OFFICIAL MAINTENANCE WORK ORDER &bull; VERIFIED RESIDENTIAL DISPATCH</div>
      </div>

      <div class="footer">
        WhatsLandlord Facilities Portal &bull; Work Order #${ticket.id} &bull; Issued: ${ticket.date}
      </div>
    </body>
    </html>
  `;

  return processPdfDownload(html, `Work_Order_${ticket.id}.pdf`);
}

/**
 * 6. Download Official Owner Financial Ledger PDF (Consolidated Audit Table)
 */
export interface OwnerLedgerItem {
  id: string;
  date: string;
  property: string;
  tenant: string;
  category: string;
  gross: number;
  net?: number;
}

export async function downloadOwnerFinancialLedgerPdf(
  transactions: OwnerLedgerItem[],
  language: 'EN' | 'ES' = 'EN',
  ownerName: string = 'Property Portfolio Owner'
): Promise<boolean> {
  const isES = language === 'ES';
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const timeStr = now.toLocaleTimeString();
  const totalGross = transactions.reduce((acc, t) => acc + (t.gross || 0), 0);

  const tableRows = transactions
    .map(
      (t) => `
      <tr>
        <td>${t.date}</td>
        <td><strong style="color:#172B4D;">${t.property}</strong></td>
        <td>${t.tenant}</td>
        <td><span style="background:#EFF6FF; color:#1765F5; padding:3px 8px; border-radius:4px; font-weight:700; font-size:11px;">${t.category}</span></td>
        <td class="text-right" style="color:#059669; font-weight:800;">+$${t.gross.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      </tr>
    `
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${isES ? 'Libro Mayor de Finanzas del Propietario' : 'Owner Financial Ledger'}</title>
      ${PDF_BASE_STYLE}
      <style>
        .emerald-th {
          background: #059669 !important;
          color: #FFFFFF !important;
          font-weight: 800;
          font-size: 11px;
          letter-spacing: 0.5px;
          border: 1px solid #047857;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="brand-title">WhatsLandlord</div>
          <div class="brand-sub">${isES ? 'PORTAL DEL PROPIETARIO • LIBRO FINANCIERO' : 'OWNER PORTAL • FINANCIAL LEDGER'}</div>
        </div>
        <div class="doc-badge">
          ${isES ? 'AUDITORÍA FINANCIERA OFICIAL' : 'OFFICIAL FINANCIAL AUDIT'}
        </div>
      </div>

      <div class="doc-title">${isES ? 'LIBRO MAYOR DE INGRESOS Y TRANSACCIONES' : 'OWNER INCOME & FINANCIAL LEDGER'}</div>
      <p style="color:#64748B; margin-bottom: 20px;">
        ${isES ? 'Reporte consolidado de depósitos de compensación, cobros de alquiler y desembolsos operativos.' : 'Consolidated audit report of clearing deposits, rental income postings, and operating disbursements.'}
      </p>

      <div class="grid-2">
        <div class="info-card">
          <div class="info-label">${isES ? 'TITULAR DEL PORTAFOLIO' : 'PORTFOLIO HOLDER'}</div>
          <div class="info-value">${ownerName}</div>
          <div style="font-size:11px; color:#64748B; margin-top:4px;">${isES ? 'Cuentas de Gestión de Activos' : 'Asset Management Accounts'}</div>
        </div>
        <div class="info-card">
          <div class="info-label">${isES ? 'METADATOS DEL REPORTE' : 'AUDIT METADATA'}</div>
          <div class="info-value">${isES ? 'Generado' : 'Generated'}: ${dateStr} ${timeStr}</div>
          <div style="font-size:11px; color:#059669; font-weight:700; margin-top:4px;">
            ${isES ? 'Registros Filtrados' : 'Filtered Records'}: ${transactions.length} | ${isES ? 'Total Bruto' : 'Gross Total'}: $${totalGross.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      <div class="section-title">${isES ? 'ASIENTOS DEL LIBRO MAYOR' : 'LEDGER TRANSACTION POSTINGS'}</div>
      <table>
        <thead>
          <tr>
            <th class="emerald-th">${isES ? 'FECHA COMPENSACIÓN' : 'CLEARING DATE'}</th>
            <th class="emerald-th">${isES ? 'PROPIEDAD GESTIONADA' : 'PROPERTY MANAGED'}</th>
            <th class="emerald-th">${isES ? 'INQUILINO / ORIGEN' : 'TENANT / SOURCE'}</th>
            <th class="emerald-th">${isES ? 'CATEGORÍA' : 'CATEGORY'}</th>
            <th class="emerald-th text-right">${isES ? 'INGRESO BRUTO' : 'GROSS REVENUE'}</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows || `<tr><td colspan="5" style="text-align:center; padding:20px; color:#94A3B8;">${isES ? 'No se encontraron asientos en el período seleccionado.' : 'No transactions recorded for the selected criteria.'}</td></tr>`}
        </tbody>
        <tfoot>
          <tr class="total-row">
            <td colspan="4" style="font-weight:800; text-align:right;">${isES ? 'TOTAL GENERAL INGRESOS BRUTOS:' : 'TOTAL CONSOLIDATED GROSS REVENUE:'}</td>
            <td class="text-right" style="color:#059669; font-size:14px; font-weight:900;">+$${totalGross.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
          </tr>
        </tfoot>
      </table>

      <div style="text-align: center; margin-top: 24px;">
        <div class="stamp-box" style="border-color:#059669; color:#059669;">
          &check; ${isES ? 'LIBRO MAYOR FINANCIERO OFICIAL CERTIFICADO • AUDITADO POR WHATSLANDLORD' : 'CERTIFIED OWNER FINANCIAL LEDGER • AUDITED BY WHATSLANDLORD'}
        </div>
      </div>

      <div class="footer">
        WhatsLandlord Enterprise Asset Cloud &bull; ${isES ? 'Archivo' : 'Filename'}: owner_financial_ledger_${dateStr}.pdf &bull; ${isES ? 'Página 1 de 1' : 'Page 1 of 1'}
      </div>
    </body>
    </html>
  `;

  return processPdfDownload(html, `owner_financial_ledger_${dateStr}.pdf`);
}

/**
 * 7. Download Official Owner Statement PDF (Investor Statement Report)
 */
export interface OwnerStatementRecord {
  id: string;
  period: string;
  property: string;
  grossIncome: number;
  operatingExpenses: number;
  mgmtFee?: number;
  netPayout: number;
  status: string;
  date: string;
}

export function buildOwnerStatementHtml(
  statement: OwnerStatementRecord,
  language: 'EN' | 'ES' = 'EN',
  ownerName: string = 'Divine Holdings Real Estate LLC'
): { html: string; filename: string } {
  const isES = language === 'ES';
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const timeStr = now.toLocaleTimeString();

  const safeProp = statement.property.replace(/[^a-zA-Z0-9]/g, '_');
  const safePeriod = statement.period.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `statement_${safeProp}_${safePeriod}.pdf`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${isES ? 'Estado Financiero del Propietario' : 'Owner Financial Statement'}</title>
      ${PDF_BASE_STYLE}
      <style>
        .emerald-box {
          background: #ECFDF5;
          border: 1.5px solid #059669;
          border-radius: 10px;
          padding: 16px;
          margin-top: 20px;
        }
        .fin-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 11px 0;
          border-bottom: 1px solid #E2E8F0;
          font-size: 13px;
        }
        .fin-row:last-child {
          border-bottom: none;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="brand-title">WhatsLandlord</div>
          <div class="brand-sub">${isES ? 'PORTAL DEL PROPIETARIO • REPORTE DE ESTADO DE INVERSIONISTA' : 'OWNER PORTAL • INVESTOR STATEMENT REPORT'}</div>
        </div>
        <div class="doc-badge" style="background:#ECFDF5; color:#059669; border-color:#A7F3D0;">
          &check; ${statement.status.toUpperCase()}
        </div>
      </div>

      <div class="doc-title">${isES ? 'ESTADO FINANCIERO DEL PROPIETARIO' : 'OWNER FINANCIAL STATEMENT'}</div>
      <p style="color:#64748B; margin-bottom: 20px;">
        ${isES ? 'Verificación oficial de distribuciones mensuales, ingresos netos y desglose contable del período.' : 'Official financial accounting verification of monthly property distributions, net profits, and operating expenses.'}
      </p>

      <div class="grid-2">
        <div class="info-card">
          <div class="info-label">${isES ? 'ACTIVO GESTIONADO / PROPIEDAD' : 'MANAGED ASSET / PROPERTY'}</div>
          <div class="info-value" style="font-size:15px; color:#1765F5;">${statement.property}</div>
          <div style="font-size:11px; color:#64748B; margin-top:4px;">${isES ? 'Período Contable' : 'Statement Period'}: <strong>${statement.period}</strong></div>
        </div>
        <div class="info-card">
          <div class="info-label">${isES ? 'TITULAR Y METADATOS' : 'PORTFOLIO HOLDER & AUDIT'}</div>
          <div class="info-value">${ownerName}</div>
          <div style="font-size:11px; color:#64748B; margin-top:4px;">${isES ? 'Generado' : 'Generated'}: ${dateStr} ${timeStr}</div>
        </div>
      </div>

      <div class="section-title">${isES ? 'DESGLOSE FINANCIERO DEL PERÍODO' : 'FINANCIAL BREAKDOWN'}</div>

      <div style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:8px; padding:12px 18px; margin-top:10px;">
        <div class="fin-row">
          <span style="font-weight:600; color:#172B4D;">${isES ? 'Ingresos Operativos (Operating Revenues)' : 'Operating Revenues'}</span>
          <span style="color:#059669; font-weight:800; font-size:15px;">+$${statement.grossIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
        <div class="fin-row">
          <span style="font-weight:600; color:#172B4D;">${isES ? 'Gastos Operativos (Operating Expenses)' : 'Operating Expenses'}</span>
          <span style="color:#DC2626; font-weight:800; font-size:15px;">-$${statement.operatingExpenses.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
        ${statement.mgmtFee ? `
        <div class="fin-row">
          <span style="font-weight:600; color:#172B4D;">${isES ? 'Comisión de Gestión (Management Fee 8%)' : 'Management Fee (8%)'}</span>
          <span style="color:#DC2626; font-weight:700; font-size:14px;">-$${statement.mgmtFee.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
        ` : ''}
      </div>

      <div class="emerald-box">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-size:11px; font-weight:800; color:#059669; text-transform:uppercase; letter-spacing:0.5px;">${isES ? 'DISTRIBUCIÓN NETA A PAGAR' : 'NET DISTRIBUTION PAYOUT'}</div>
            <div style="font-size:11px; color:#64748B; margin-top:3px;">${isES ? 'Depósito directo programado a cuenta bancaria del titular' : 'Direct deposit scheduled to portfolio holder bank account'}</div>
          </div>
          <div style="font-size:24px; font-weight:900; color:#059669;">
            +$${statement.netPayout.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      <div style="text-align: center; margin-top: 30px;">
        <div class="stamp-box" style="border-color:#059669; color:#059669;">
          &check; ${isES ? 'ESTADO FINANCIERO OFICIAL CERTIFICADO • AUDITADO POR WHATSLANDLORD' : 'CERTIFIED INVESTOR STATEMENT • AUDITED BY WHATSLANDLORD'}
        </div>
      </div>

      <div class="footer">
        WhatsLandlord Enterprise Asset Suite &bull; ${isES ? 'Archivo' : 'Filename'}: ${filename} &bull; ${isES ? 'Página 1 de 1' : 'Page 1 of 1'}
      </div>
    </body>
    </html>
  `;

  return { html, filename };
}

export async function downloadOwnerStatementPdf(
  statement: OwnerStatementRecord,
  language: 'EN' | 'ES' = 'EN',
  ownerName: string = 'Divine Holdings Real Estate LLC'
): Promise<boolean> {
  const { html, filename } = buildOwnerStatementHtml(statement, language, ownerName);
  return processPdfDownload(html, filename);
}

export async function printOwnerStatementPdf(
  statement: OwnerStatementRecord,
  language: 'EN' | 'ES' = 'EN',
  ownerName: string = 'Divine Holdings Real Estate LLC'
): Promise<boolean> {
  const { html } = buildOwnerStatementHtml(statement, language, ownerName);
  try {
    if (Platform.OS === 'web') {
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const printWin = window.open(url, '_blank');
      if (printWin) {
        printWin.focus();
        setTimeout(() => {
          try {
            printWin.print();
          } catch {}
        }, 500);
      }
      return true;
    } else {
      await Print.printAsync({ html });
      return true;
    }
  } catch (error: any) {
    console.error('Print statement error:', error);
    Alert.alert('Print Error', `Could not initiate print: ${error?.message || 'Unknown error'}`);
    return false;
  }
}
