import re

with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Locate where the diff preview truncated string starts
trunc_marker = '... [truncated for diff preview]'
idx = content.find(trunc_marker)

if idx != -1:
    print(f"Found truncated marker at char {idx}")
    # Back up to where emptyStateBox starts
    empty_idx = content.rfind('// Empty State matching screenshot', 0, idx)
    if empty_idx != -1:
        prefix = content[:empty_idx]
        
        closing_styles = """  // Empty State matching screenshot
  emptyStateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 46,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    backgroundColor: '#FFFFFF',
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#EFF6FF',
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
    color: '#172B4D',
  },
  emptyStateSub: {
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 320,
    marginBottom: 16,
    color: '#64748B',
  },
  emptyResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  emptyResetText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  // Native Mobile 3D Cards
  finCardsList: {
    gap: 12,
  },
  finLedgerCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    borderColor: '#DCE7F5',
    backgroundColor: '#FFFFFF',
  },
  finCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  finCategoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
  },
  finCategoryText: {
    color: '#1765F5',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  finDateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  finDateText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  finCardMidRow: {
    marginBottom: 12,
  },
  finTenantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tenantAvatarMini: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1765F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tenantAvatarInitials: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  finTenantName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172B4D',
  },
  verifiedTenantBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  verifiedTenantText: {
    color: '#059669',
    fontSize: 10,
    fontWeight: '700',
  },
  finPropertyName: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#64748B',
    marginTop: 2,
  },
  finCardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  finGrossLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: '#64748B',
  },
  finGrossAmount: {
    color: '#059669',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  finStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  finStatusText: {
    color: '#059669',
    fontSize: 11.5,
    fontWeight: '700',
  },

  // 3-State Sorting Chips Bar
  sortChipsSection: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  sortChipsLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sortChipsScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 2,
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7F5',
  },
  sortChipActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  sortChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#172B4D',
  },
  sortChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // Pagination Controls
  finPaginationCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginTop: 14,
    marginBottom: 24,
    borderColor: '#DCE7F5',
    backgroundColor: '#FFFFFF',
  },
  pageSizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  pageSizeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  pageSizeButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  pageSizeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pageSizeBtnActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  pageSizeBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  pageSizeBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  pageNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pageIndicatorText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#172B4D',
  },
  pageNavButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  pageNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  pageNavBtnDisabled: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    opacity: 0.6,
  },
  pageNavBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1765F5',
  },
  pageNavBtnTextDisabled: {
    color: '#94A3B8',
  },

  // Table specific styles
  thCol: {
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  tableCategoryPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tableCategoryText: {
    color: '#1765F5',
    fontSize: 11,
    fontWeight: '700',
  },

  // Modals styles for columns & live payment
  colToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  colToggleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  colSaveBtn: {
    backgroundColor: '#1765F5',
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 10,
  },
  colSaveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  catChoicePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },

  // ==========================================================================
  // OWNER STATEMENTS MODULE STYLES (Light Blue & White Mobile Theme)
  // ==========================================================================
  stmtHeaderSection: {
    marginBottom: 16,
  },
  stmtControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  stmtSearchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#DCE7F5',
  },
  stmtSearchInput: {
    flex: 1,
    fontSize: 13,
    padding: 0,
    marginLeft: 8,
    color: '#172B4D',
  },
  unfilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  unfilterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1765F5',
  },
  stmtSecondaryControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  stmtViewSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    padding: 3,
  },
  stmtViewSwitchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 7,
  },
  stmtViewSwitchBtnActive: {
    backgroundColor: '#1765F5',
  },
  stmtViewSwitchText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  columnsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  columnsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#172B4D',
  },
  stmtTableCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    marginBottom: 14,
  },
  stmtTableHeaderRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  stmtThCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stmtThText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  stmtTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  stmtTableRowEven: {
    backgroundColor: '#F8FAFC',
  },
  stmtTdPeriod: {
    fontSize: 13,
    fontWeight: '700',
    color: '#172B4D',
  },
  stmtTdProperty: {
    fontSize: 13,
    fontWeight: '600',
    color: '#172B4D',
  },
  stmtTdGross: {
    fontSize: 13,
    fontWeight: '700',
    color: '#059669',
  },
  stmtTdExpenses: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
  stmtTdNet: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#059669',
  },
  stmtPublishedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  stmtPublishedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  stmtActionsCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stmtActionIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stmtPaginationBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    marginBottom: 20,
  },
  stmtEntriesBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stmtEntriesLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  stmtPageSizePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE7F5',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  stmtPageSizeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#172B4D',
  },
  stmtPaginationControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stmtPageIndicatorText: {
    fontSize: 12,
    color: '#64748B',
  },
  stmtPageNavBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  stmtPageNavBtnDisabled: {
    opacity: 0.5,
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  stmtPageNavBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1765F5',
  },

  // Statements Mobile Cards
  statementCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE7F5',
    padding: 16,
    marginBottom: 12,
  },
  statementCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stmtPeriod: {
    fontSize: 15,
    fontWeight: '800',
    color: '#172B4D',
  },
  stmtProp: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#64748B',
    marginTop: 2,
  },
  stmtMetricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stmtMetaLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  stmtMetaVal: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  stmtActionRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 4,
  },
  stmtActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
  },
  stmtActionText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1765F5',
  },

  // Statement Audit Dialog styles
  stmtDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  stmtDetailLabel: {
    fontSize: 13,
    color: '#64748B',
  },
  stmtDetailVal: {
    fontSize: 14,
    fontWeight: '700',
  },
  stmtTotalRow: {
    marginTop: 10,
    borderBottomWidth: 0,
  },
  stmtTotalLabel: {
    fontSize: 13,
    fontWeight: '800',
  },
  stmtTotalVal: {
    fontSize: 18,
    fontWeight: '900',
  },
  stmtModalActionBtnsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  stmtModalCloseBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stmtModalCloseText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  stmtModalPrintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stmtModalPrintText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1765F5',
  },
  stmtModalDownloadBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingVertical: 10,
    borderRadius: 10,
  },
  downloadPdfText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
"""
        with open('src/components/wll/OwnerPortal.tsx', 'w', encoding='utf-8') as f:
            f.write(prefix + closing_styles)
        print("Successfully updated OwnerPortal.tsx tail!")
    else:
        print("Could not find emptyStateBox comment")
else:
    print("Marker not found")

