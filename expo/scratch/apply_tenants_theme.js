const fs = require('fs');

let content = fs.readFileSync('src/app/(tabs)/tenants.tsx', 'utf8');

// 1. Fix JSX inline icons & text in tenants.tsx
content = content.replace(
  '<Ionicons name="people-outline" size={20} color="#040711" />',
  '<Ionicons name="people-outline" size={20} color="#FFFFFF" />'
);
content = content.replace(
  '<Ionicons name="add" size={16} color="#040711" />',
  '<Ionicons name="add" size={16} color="#FFFFFF" />'
);
content = content.replace(
  '<Ionicons\n              name={subMenuDropdownOpen ? \'chevron-up\' : \'chevron-down\'}\n              size={18}\n              color="#040711"\n            />',
  '<Ionicons\n              name={subMenuDropdownOpen ? \'chevron-up\' : \'chevron-down\'}\n              size={18}\n              color="#FFFFFF"\n            />'
);
content = content.replace(
  '<Ionicons name="download-outline" size={14} color="#FFFFFF" />',
  '<Ionicons name="download-outline" size={14} color="#172033" />'
);
content = content.replace(
  '<Ionicons name="eye-off-outline" size={14} color="#FFFFFF" />',
  '<Ionicons name="eye-off-outline" size={14} color="#172033" />'
);
content = content.replace(
  '<Ionicons name="refresh" size={14} color="#FFFFFF" />',
  '<Ionicons name="refresh" size={14} color="#64748B" />'
);
content = content.replace(
  /color="#FFFFFF"\s*\/\>\s*(\r?\n)\s*\<Text style={styles\.exportCsvDarkBtnText}>Export CSV<\/Text>/g,
  'color="#172033" />$1              <Text style={styles.exportCsvDarkBtnText}>Export CSV</Text>'
);
content = content.replace(
  /color="#FFFFFF"\s*\/\>\s*(\r?\n)\s*\<Text style={styles\.columnsDarkBtnText}>Columns<\/Text>/g,
  'color="#172033" />$1            <Text style={styles.columnsDarkBtnText}>Columns</Text>'
);
content = content.replace(
  /placeholderTextColor="#64748B"/g,
  'placeholderTextColor="#94A3B8"'
);
content = content.replace(
  /placeholderTextColor="#475569"/g,
  'placeholderTextColor="#94A3B8"'
);
content = content.replace(
  /<Text style=\{\{ color: '#FFFFFF', fontWeight: '800' \}\}>/g,
  "<Text style={{ color: '#172033', fontWeight: '800' }}>"
);

// 2. Replace the styles block in tenants.tsx
const stylesStart = content.indexOf('const styles = StyleSheet.create({');
if (stylesStart === -1) {
  console.error('Could not find styles start in tenants.tsx');
  process.exit(1);
}

const newStyles = `const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8EBF2',
  },
  headerBrand: {
    color: '#172033',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  topHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#EF4444',
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 28,
    paddingHorizontal: 7,
    borderRadius: 7,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  langText: {
    color: '#172033',
    fontSize: 10,
    fontWeight: '700',
  },
  userProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  userAvatarCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
    borderWidth: 1,
    borderColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userNameText: {
    color: '#172033',
    fontSize: 10,
    fontWeight: '800',
  },
  userRoleText: {
    color: '#64748B',
    fontSize: 8,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 48,
  },
  /* Submenu Tree Card */
  subMenuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  tenantsMainMenuBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#2563EB',
    borderRadius: 11,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  tenantsMainMenuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  tenantsMainMenuTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  subMenuTreeContainer: {
    marginTop: 8,
    marginLeft: 18,
    paddingLeft: 14,
    borderLeftWidth: 1.5,
    borderLeftColor: '#E2E8F0',
    gap: 4,
  },
  subMenuTreeItem: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 9,
  },
  subMenuTreeItemActive: {
    backgroundColor: '#EFF6FF',
  },
  subMenuTreeText: {
    color: '#64748B',
    fontSize: 13.5,
    fontWeight: '700',
  },
  subMenuTreeTextActive: {
    color: '#2563EB',
    fontWeight: '900',
  },
  /* Page Header Row */
  pageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  addPageHeaderWrap: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  pageMainTitle: {
    color: '#172033',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  pageSubtitle: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
  addTenantBlueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 9,
  },
  addTenantBlueBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
  },
  /* TOTAL: 2 RESIDENTS + Export CSV Row */
  totalAndExportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  totalResidentsLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  exportCsvDarkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  exportCsvDarkBtnText: {
    color: '#172033',
    fontSize: 11.5,
    fontWeight: '800',
  },
  /* Search & Filter Bar Card */
  filterContainerCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  searchInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInputText: {
    flex: 1,
    color: '#172033',
    fontSize: 13,
  },
  filterPillsScrollRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  filterDropdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 40,
    minWidth: 128,
  },
  filterDropdownPillText: {
    color: '#172033',
    fontSize: 12,
    fontWeight: '700',
  },
  unfilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 40,
  },
  unfilterBtnText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '800',
  },
  columnsBtnRow: {
    alignItems: 'flex-end',
  },
  columnsDarkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  columnsDarkBtnText: {
    color: '#172033',
    fontSize: 11.5,
    fontWeight: '800',
  },
  /* Data Table */
  tableWrapperCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  thCell: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  tdCell: {
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitialsText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '900',
  },
  tdBoldWhite: {
    color: '#172033',
    fontSize: 13,
    fontWeight: '800',
  },
  tdRegularText: {
    color: '#475569',
    fontSize: 12.5,
    fontWeight: '600',
  },
  tdRedBalanceText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '800',
  },
  activeGreenBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  activeGreenBadgeText: {
    color: '#059669',
    fontSize: 10.5,
    fontWeight: '800',
  },
  pendingAmberBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  pendingAmberBadgeText: {
    color: '#D97706',
    fontSize: 10.5,
    fontWeight: '800',
  },
  evictedRedBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  evictedRedBadgeText: {
    color: '#DC2626',
    fontSize: 10.5,
    fontWeight: '800',
  },
  /* Pagination Footer Row */
  paginationFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  showEntriesLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paginationMutedText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  entriesSelectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  entriesSelectText: {
    color: '#172033',
    fontSize: 12,
    fontWeight: '800',
  },
  paginationRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pageNavBtn: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  pageNavBtnText: {
    color: '#172033',
    fontSize: 11.5,
    fontWeight: '700',
  },
  /* Add Tenant Form Styles */
  formMainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeaderBlock: {
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 10,
    marginBottom: 14,
  },
  sectionHeaderWhiteText: {
    color: '#172033',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  threeColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  fieldLabel: {
    color: '#475569',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 7,
  },
  formInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 44,
    color: '#172033',
    fontSize: 13,
    fontWeight: '600',
  },
  inputWithRightIconBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 44,
  },
  inputWithRightIconText: {
    flex: 1,
    color: '#172033',
    fontSize: 13,
    fontWeight: '700',
    paddingRight: 6,
  },
  selectTriggerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 44,
  },
  selectTriggerBoxFocused: {
    borderColor: '#2563EB',
  },
  selectTriggerText: {
    color: '#172033',
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
    paddingRight: 6,
  },
  dropdownMenuBox: {
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  dropdownOptionRow: {
    paddingVertical: 11,
    paddingHorizontal: 13,
  },
  dropdownOptionRowSelected: {
    backgroundColor: '#2563EB',
  },
  dropdownOptionText: {
    color: '#172033',
    fontSize: 13,
    fontWeight: '600',
  },
  dropdownOptionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  /* Collapsible ADDITIONAL DETAILS */
  additionalDetailsToggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 14,
    marginTop: 6,
  },
  additionalDetailsTitle: {
    color: '#172033',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  additionalDetailsSubtitle: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 3,
  },
  showHideDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  showHideDetailsText: {
    color: '#2563EB',
    fontSize: 11.5,
    fontWeight: '800',
  },
  /* Pets & Vehicles Registry */
  registryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 10,
    marginTop: 10,
    marginBottom: 14,
  },
  addSmallDarkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  addSmallDarkBtnText: {
    color: '#172033',
    fontSize: 11.5,
    fontWeight: '800',
  },
  registryItemCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 11,
    padding: 12,
    marginBottom: 12,
  },
  registryTrashBtn: {
    width: 34,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  /* Dashed Upload Boxes */
  dashedUploadBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingVertical: 26,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dashedUploadBoxBlueHighlight: {
    borderColor: '#2563EB',
  },
  dashedUploadBoxActive: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
  },
  uploadMainText: {
    color: '#172033',
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 2,
  },
  uploadBrowseLink: {
    color: '#2563EB',
    fontWeight: '800',
  },
  uploadSubText: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  /* Form Footer Row */
  formFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 18,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  backTextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingRight: 12,
  },
  backTextBtnLabel: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '800',
  },
  saveTenantBlueBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 9,
  },
  saveTenantBlueBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
  },
  downloadSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    borderWidth: 1,
    borderColor: '#2563EB',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  downloadSmallBtnText: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '800',
  },
  /* Resident Portal Styles */
  residentPortalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 16,
    padding: 16,
  },
  residentPortalBadgeText: {
    color: '#2563EB',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  residentPortalMainTitle: {
    color: '#172033',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 3,
  },
  residentPortalSubText: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 2,
  },
  switchResidentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 9,
  },
  switchResidentBtnText: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '800',
  },
  portalNavPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  portalNavPillActive: {
    backgroundColor: '#2563EB',
    borderColor: '#1D4ED8',
  },
  portalNavPillText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
  },
  portalNavPillTextActive: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  urgentNoticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    borderRadius: 12,
    padding: 13,
  },
  urgentNoticeTitle: {
    color: '#D97706',
    fontSize: 12.5,
    fontWeight: '800',
  },
  urgentNoticeBody: {
    color: '#475569',
    fontSize: 11.5,
    marginTop: 2,
  },
  portalStatCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  portalStatValue: {
    color: '#172033',
    fontSize: 23,
    fontWeight: '900',
    marginTop: 4,
  },
  portalStatSub: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 4,
  },
  sixMonthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 70,
    marginTop: 14,
    paddingHorizontal: 8,
  },
  monthTrackItem: {
    alignItems: 'center',
    gap: 6,
  },
  monthBarFill: {
    width: 24,
    height: 42,
    borderRadius: 6,
    backgroundColor: '#10B981',
  },
  monthTrackLabel: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '700',
  },
  threeStageRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stagePillBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  stagePillBoxDone: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: '#10B981',
  },
  stagePillText: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '800',
  },
  stagePillTextDone: {
    color: '#059669',
  },
  aiBubble: {
    padding: 12,
    borderRadius: 11,
  },
  aiBubbleBot: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  aiBubbleUser: {
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    borderWidth: 1,
    borderColor: '#2563EB',
    alignSelf: 'flex-end',
  },
});
`;

content = content.slice(0, stylesStart) + newStyles;
fs.writeFileSync('src/app/(tabs)/tenants.tsx', content, 'utf8');
console.log('tenants.tsx updated successfully!');

