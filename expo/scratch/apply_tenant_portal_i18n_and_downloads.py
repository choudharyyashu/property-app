# -*- coding: utf-8 -*-
import sys
import re

file_path = 'src/components/wll/TenantPortal.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add required imports at top
import_additions = """import { i18nStore, t as i18nT, TranslationKey, TenantLangCode } from '@/utils/i18n';
import {
  downloadLeaseAgreementPdf,
  downloadPaymentReceiptPdf,
  downloadTenantLedgerPdf,
  downloadTenantDocumentPdf,
  downloadMaintenanceWorkOrderPdf,
  DEFAULT_TENANT_INFO,
} from '@/utils/pdfGenerator';
"""

if "from '@/utils/pdfGenerator'" not in content:
    content = content.replace("import { FontFamilies } from '@/constants/theme';", "import { FontFamilies } from '@/constants/theme';\n" + import_additions)

# 2. Update language hook and state in TenantPortalContent
old_lang_block = """  // Language & Global Header State
  const [language, setLanguage] = useState<TenantLangCode>('EN');
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifications, setNotifications] = useState<TenantNotification[]>(INITIAL_NOTIFICATIONS);

  const t = (key: keyof typeof TENANT_I18N.EN) => {
    return TENANT_I18N[language]?.[key] || TENANT_I18N.EN[key] || key;
  };"""

new_lang_block = """  // Language & Global Header State
  const [language, setLanguageState] = useState<TenantLangCode>(roleStore.getLanguage());

  useEffect(() => {
    return roleStore.subscribeLanguage((newLang) => {
      setLanguageState(newLang);
    });
  }, []);

  const setLanguage = (lang: TenantLangCode) => {
    setLanguageState(lang);
    roleStore.setLanguage(lang);
  };

  const isES = language === 'ES';

  const t = (key: TranslationKey | keyof typeof TENANT_I18N.EN): string => {
    return i18nStore.t(key as any, language) || (TENANT_I18N as any)[language]?.[key] || (TENANT_I18N as any).EN?.[key] || String(key);
  };

  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifications, setNotifications] = useState<TenantNotification[]>(INITIAL_NOTIFICATIONS);"""

content = content.replace(old_lang_block, new_lang_block)

# 3. Update handleDownloadDoc to perform actual document PDF generation & download
old_download_doc = """  const handleDownloadDoc = (doc: TenantDoc) => {
    if (doc.hasFile === false) {
      Alert.alert(
        'No Document File',
        'Please contact your property manager to upload a copy.'
      );
      return;
    }
    // Show top toast banner: Download Started (Panel 6)
    setDownloadStartedToast('Download Started • Please check your downloads.');
    setTimeout(() => {
      setDownloadStartedToast(null);
    }, 4500);
  };"""

new_download_doc = """  const handleDownloadDoc = async (doc: TenantDoc) => {
    if (doc.hasFile === false) {
      Alert.alert(
        isES ? 'Archivo no disponible' : 'No Document File',
        isES
          ? 'Comuníquese con el administrador de su propiedad para cargar una copia.'
          : 'Please contact your property manager to upload a copy.'
      );
      return;
    }
    // Show top toast banner: Download Started
    setDownloadStartedToast(
      isES ? 'Descarga Iniciada • Por favor revise sus descargas.' : 'Download Started • Please check your downloads.'
    );
    setTimeout(() => {
      setDownloadStartedToast(null);
    }, 4500);

    // Actual PDF generation and download
    await downloadTenantDocumentPdf(doc, DEFAULT_TENANT_INFO);
  };"""

content = content.replace(old_download_doc, new_download_doc)

# 4. Update downloadLeaseMainBtn to download actual signed Lease Agreement PDF
old_lease_btn = """          {/* Primary Action Button: Download Lease Agreement */}
          <TouchableOpacity
            style={styles.downloadLeaseMainBtn}
            onPress={() => {
              Alert.alert(
                'Download Lease Agreement',
                'Downloading official signed legal document "Lease_Agreement_Unit_Room2.pdf" (2.8 MB) to device storage...',
                [{ text: 'OK' }]
              );
            }}
            activeOpacity={0.88}
          >
            <Ionicons name="download-outline" size={18} color="#FFFFFF" />
            <Text style={styles.downloadLeaseMainBtnText}>Download Lease Agreement</Text>
          </TouchableOpacity>"""

new_lease_btn = """          {/* Primary Action Button: Download Lease Agreement */}
          <TouchableOpacity
            style={styles.downloadLeaseMainBtn}
            onPress={async () => {
              setDownloadStartedToast(
                isES ? 'Descarga Iniciada • Por favor revise sus descargas.' : 'Download Started • Please check your downloads.'
              );
              setTimeout(() => {
                setDownloadStartedToast(null);
              }, 4500);
              await downloadLeaseAgreementPdf(DEFAULT_TENANT_INFO);
            }}
            activeOpacity={0.88}
          >
            <Ionicons name="download-outline" size={18} color="#FFFFFF" />
            <Text style={styles.downloadLeaseMainBtnText}>{t('downloadLeaseBtn')}</Text>
          </TouchableOpacity>"""

content = content.replace(old_lease_btn, new_lease_btn)

# 5. Update downloadReceiptPill in Payment receipts
old_receipt_pill = """                          <TouchableOpacity
                            style={styles.downloadReceiptPill}
                            onPress={() =>
                              Alert.alert(
                                'Official Receipt Downloaded 📄',
                                `Receipt #${r.refNumber} for ${r.period} (${r.amount}) has been saved to your downloads.`
                              )
                            }
                          >
                            <Ionicons name="receipt-outline" size={13} color="#1765F5" />
                            <Text style={styles.downloadReceiptPillText}>PDF</Text>
                          </TouchableOpacity>"""

new_receipt_pill = """                          <TouchableOpacity
                            style={styles.downloadReceiptPill}
                            onPress={async () => {
                              setDownloadStartedToast(
                                isES ? 'Descarga Iniciada • Por favor revise sus descargas.' : 'Download Started • Please check your downloads.'
                              );
                              setTimeout(() => {
                                setDownloadStartedToast(null);
                              }, 4500);
                              await downloadPaymentReceiptPdf(r, DEFAULT_TENANT_INFO);
                            }}
                          >
                            <Ionicons name="receipt-outline" size={13} color="#1765F5" />
                            <Text style={styles.downloadReceiptPillText}>PDF</Text>
                          </TouchableOpacity>"""

content = content.replace(old_receipt_pill, new_receipt_pill)

# 6. Update exportBtn PDF download in ledger
old_ledger_pdf = """                  {/* 2. PDF Download Button */}
                  <TouchableOpacity
                    style={styles.exportBtn}
                    activeOpacity={0.7}
                    onPress={() =>
                      Alert.alert(
                        'PDF Downloaded 📄',
                        'Official branded statement "tenant_ledger_sarah_connor.pdf" has been downloaded to your device documents.'
                      )
                    }
                  >
                    <Ionicons name="document-text-outline" size={14} color="#1765F5" />
                    <Text style={[styles.exportBtnText, { color: '#1765F5' }]}>PDF Download</Text>
                  </TouchableOpacity>"""

new_ledger_pdf = """                  {/* 2. PDF Download Button */}
                  <TouchableOpacity
                    style={styles.exportBtn}
                    activeOpacity={0.7}
                    onPress={async () => {
                      setDownloadStartedToast(
                        isES ? 'Descarga Iniciada • Por favor revise sus descargas.' : 'Download Started • Please check your downloads.'
                      );
                      setTimeout(() => {
                        setDownloadStartedToast(null);
                      }, 4500);
                      await downloadTenantLedgerPdf(ledgerEntries, DEFAULT_TENANT_INFO);
                    }}
                  >
                    <Ionicons name="document-text-outline" size={14} color="#1765F5" />
                    <Text style={[styles.exportBtnText, { color: '#1765F5' }]}>{t('downloadPdfPill')}</Text>
                  </TouchableOpacity>"""

content = content.replace(old_ledger_pdf, new_ledger_pdf)

# 7. Update header subpages brand title
content = content.replace(
    '<Text style={styles.brandSubtitleText}>TENANT PORTAL</Text>',
    "<Text style={styles.brandSubtitleText}>{t('brandTitle')}</Text>"
)
content = content.replace(
    '<Text style={styles.brandSubtitleText}>Tenant Portal</Text>',
    "<Text style={styles.brandSubtitleText}>{t('brandTitle')}</Text>"
)

# 8. Update Dashboard greetings & texts
content = content.replace(
    '<Text style={styles.heroGreetingText}>Welcome Back,</Text>',
    "<Text style={styles.heroGreetingText}>{t('welcomeBack')}</Text>"
)
content = content.replace(
    '<Text style={styles.heroSubText}>\n                      Here\'s your latest rental information and up...\n                    </Text>',
    "<Text style={styles.heroSubText}>\n                      {t('dashboardSub')}\n                    </Text>"
)
content = content.replace(
    '<Text style={styles.kpiLabelV2}>CURRENT RENT DUE</Text>',
    "<Text style={styles.kpiLabelV2}>{t('currentRentDue')}</Text>"
)
content = content.replace(
    '<Text style={styles.kpiSubV2}>Due on November 1, 2026</Text>',
    "<Text style={styles.kpiSubV2}>{t('dueOnDate')}</Text>"
)
content = content.replace(
    '<Text style={styles.kpiLabelV2}>OUTSTANDING BALANCE</Text>',
    "<Text style={styles.kpiLabelV2}>{t('outstandingBalance')}</Text>"
)
content = content.replace(
    '<Text style={[styles.kpiSubV2, { color: \'#059669\', fontWeight: \'700\' }]}>Account Status: Paid in Full</Text>',
    "<Text style={[styles.kpiSubV2, { color: '#059669', fontWeight: '700' }]}>{t('statusPaidInFull')}</Text>"
)
content = content.replace(
    '<Text style={styles.kpiLabelV2}>ACTIVE VISITOR PASSES</Text>',
    "<Text style={styles.kpiLabelV2}>{t('activeVisitorPasses')}</Text>"
)
content = content.replace(
    '<Text style={styles.kpiValueV2}>1 Active</Text>',
    "<Text style={styles.kpiValueV2}>{t('activeVisitorCount')}</Text>"
)
content = content.replace(
    '<Text style={styles.kpiLabelV2}>WAITING PACKAGES</Text>',
    "<Text style={styles.kpiLabelV2}>{t('waitingPackages')}</Text>"
)
content = content.replace(
    '<Text style={styles.kpiValueV2}>1 Parcel</Text>',
    "<Text style={styles.kpiValueV2}>{t('packageCount')}</Text>"
)
content = content.replace(
    '<Text style={styles.kpiSubV2}>Smart Locker #14 • PIN: 8821</Text>',
    "<Text style={styles.kpiSubV2}>{t('packageLockerDetails')}</Text>"
)
content = content.replace(
    'Your lease expires on Oct 31, 2027. Lock in your rate for next year.',
    "{t('leaseRenewalNotice')}"
)

# 9. Update Lease Page texts
content = content.replace(
    '<Text style={styles.leaseActiveBadgeText}>LEASE ACTIVE</Text>',
    "<Text style={styles.leaseActiveBadgeText}>{isES ? 'CONTRATO ACTIVO' : 'LEASE ACTIVE'}</Text>"
)
content = content.replace(
    '<Text style={styles.leaseMainTitle}>My Lease Agreement</Text>',
    "<Text style={styles.leaseMainTitle}>{t('leaseTitle')}</Text>"
)
content = content.replace(
    '<Text style={styles.leaseSubTitle}>Your home, your agreement, everything in one place.</Text>',
    "<Text style={styles.leaseSubTitle}>{isES ? 'Su hogar, su contrato, todo en un solo lugar.' : 'Your home, your agreement, everything in one place.'}</Text>"
)
content = content.replace(
    '<Text style={styles.leaseOverviewTitle}>Lease Overview</Text>',
    "<Text style={styles.leaseOverviewTitle}>{isES ? 'Resumen del Contrato' : 'Lease Overview'}</Text>"
)
content = content.replace(
    '<Text style={styles.leaseActionsCardTitle}>Lease Actions</Text>',
    "<Text style={styles.leaseActionsCardTitle}>{isES ? 'Acciones del Contrato' : 'Lease Actions'}</Text>"
)
content = content.replace(
    '<Text style={styles.requestRenewalSurfaceBtnText}>Request Renewal Form</Text>',
    "<Text style={styles.requestRenewalSurfaceBtnText}>{isES ? 'Solicitar Renovación' : 'Request Renewal Form'}</Text>"
)
content = content.replace(
    '<Text style={styles.moveOutNoticeSurfaceBtnText}>Move-Out Notice (30 Days)</Text>',
    "<Text style={styles.moveOutNoticeSurfaceBtnText}>{isES ? 'Aviso de Desocupación (30 Días)' : 'Move-Out Notice (30 Days)'}</Text>"
)

# 10. Update Payments Page texts
content = content.replace(
    '<Text style={styles.pageHeading}>Rent Payments & Autopay</Text>',
    "<Text style={styles.pageHeading}>{t('paymentsTitle')}</Text>"
)
content = content.replace(
    'Verify monthly rent balances, enable ACH direct deposits, and download historical payment receipts.',
    "{t('paymentsSubtitle')}"
)
content = content.replace(
    '<Text style={styles.submitPaymentHeaderBtnText}>Submit Rent Payment</Text>',
    "<Text style={styles.submitPaymentHeaderBtnText}>{t('payRentNowBtn')}</Text>"
)
content = content.replace(
    'Payments & Invoices',
    "{t('tabOverview')}"
)
content = content.replace(
    'Complete Financial Ledger Statement',
    "{t('tabLedger')}"
)
content = content.replace(
    '<Text style={styles.recentReceiptsTitle}>Recent Payment Receipts</Text>',
    "<Text style={styles.recentReceiptsTitle}>{t('recentReceiptsTitle')}</Text>"
)
content = content.replace(
    '<Text style={styles.btnPayRentLargeText}>Pay Rent Online ($1,850.00)</Text>',
    "<Text style={styles.btnPayRentLargeText}>{isES ? 'Pagar Renta en Línea ($1,850.00)' : 'Pay Rent Online ($1,850.00)'}</Text>"
)

# 11. Update Documents Page texts
content = content.replace(
    '<Text style={styles.mobileDocTitle}>My Documents</Text>',
    "<Text style={styles.mobileDocTitle}>{t('documentsTitle')}</Text>"
)
content = content.replace(
    '<Text style={styles.mobileDocSubtitle}>Manage your important rental documents.</Text>',
    "<Text style={styles.mobileDocSubtitle}>{t('documentsSubtitle')}</Text>"
)
content = content.replace(
    '<Text style={styles.mobileUploadDocBtnText}>Upload Document</Text>',
    "<Text style={styles.mobileUploadDocBtnText}>{t('btnUploadDoc')}</Text>"
)
content = content.replace(
    'placeholder="Search files by name..."',
    'placeholder={t(\'searchDocPlaceholder\')}'
)
content = content.replace(
    '<Text style={styles.mobileFilterBtnText}>Category: {selectedDocCategory}</Text>',
    "<Text style={styles.mobileFilterBtnText}>{isES ? 'Categoría: ' : 'Category: '}{selectedDocCategory === 'All' ? (isES ? 'Todos' : 'All') : selectedDocCategory}</Text>"
)

# 12. Update Messages Page texts
content = content.replace(
    '<Text style={styles.messagesPageTitle}>Messages & Inbox</Text>',
    "<Text style={styles.messagesPageTitle}>{t('messagesTitle')}</Text>"
)
content = content.replace(
    '<Text style={styles.messagesPageSubtitle}>\n              Directly communicate with your property management team.\n            </Text>',
    "<Text style={styles.messagesPageSubtitle}>\n              {t('messagesSubtitle')}\n            </Text>"
)
content = content.replace(
    '<Text style={styles.composeBtnText}>+ Compose</Text>',
    "<Text style={styles.composeBtnText}>{t('btnCompose')}</Text>"
)
content = content.replace(
    '<Text style={styles.contactsSectionHeader}>CONTACTS</Text>',
    "<Text style={styles.contactsSectionHeader}>{t('sectionContacts')}</Text>"
)
content = content.replace(
    '<Text style={styles.contactsSectionHeader}>DIRECT CHANNELS</Text>',
    "<Text style={styles.contactsSectionHeader}>{t('sectionDirectChannels')}</Text>"
)
content = content.replace(
    'placeholder="Type your message here..."',
    'placeholder={t(\'chatInputPlaceholder\')}'
)

# 13. Update Notifications Page texts
content = content.replace(
    '<Text style={styles.notifPageTitle}>Tenant Notifications</Text>',
    "<Text style={styles.notifPageTitle}>{t('notificationsTitle')}</Text>"
)
content = content.replace(
    '<Text style={styles.notifPageSubtitle}>\n              Stay updated with your lease, payments, maintenance and announcements.\n            </Text>',
    "<Text style={styles.notifPageSubtitle}>\n              {t('notificationsSubtitle')}\n            </Text>"
)
content = content.replace(
    '<Text style={styles.markAllReadBtnText}>Mark All as Read</Text>',
    "<Text style={styles.markAllReadBtnText}>{t('btnMarkAllRead')}</Text>"
)
content = content.replace(
    '<Text style={styles.clearAllBtnText}>Clear All</Text>',
    "<Text style={styles.clearAllBtnText}>{t('btnClearAll')}</Text>"
)

# 14. Update Profile Page texts
content = content.replace(
    '<Text style={styles.profileHeaderTitle}>My Profile</Text>',
    "<Text style={styles.profileHeaderTitle}>{t('profileTitle')}</Text>"
)
content = content.replace(
    '<Text style={styles.profileHeaderSub}>Manage personal details, emergency contacts and settings</Text>',
    "<Text style={styles.profileHeaderSub}>{t('profileSubtitle')}</Text>"
)
content = content.replace(
    '<Text style={styles.profileCardTitle}>Personal Information</Text>',
    "<Text style={styles.profileCardTitle}>{t('sectionPersonalInfo')}</Text>"
)
content = content.replace(
    '<Text style={styles.editProfileBtnText}>Edit Profile</Text>',
    "<Text style={styles.editProfileBtnText}>{t('btnEditProfile')}</Text>"
)
content = content.replace(
    '<Text style={styles.resetPassBtnText}>Reset Password</Text>',
    "<Text style={styles.resetPassBtnText}>{t('btnResetPassword')}</Text>"
)
content = content.replace(
    '<Text style={styles.profileCardTitle}>Emergency Contact</Text>',
    "<Text style={styles.profileCardTitle}>{t('sectionEmergency')}</Text>"
)
content = content.replace(
    '<Text style={styles.profileCardTitle}>Vehicle & Parking Permits</Text>',
    "<Text style={styles.profileCardTitle}>{t('sectionPermits')}</Text>"
)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Updated TenantPortal.tsx successfully with full i18n & real PDF downloads!")

