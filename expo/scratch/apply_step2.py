filepath = 'src/components/wll/OwnerPortal.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace dark stmtDetailRow block
old_detail_block = """              stmtDetailRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              paddingVertical: 10,
              borderBottomWidth: 1,
              borderBottomColor: '#F8FAFF',
  },
              stmtDetailLabel: {
                color: '#94A3B8',
              fontSize: 13,
  },
              stmtDetailVal: {
                fontSize: 14,
              fontWeight: '700',
  },
              stmtTotalRow: {
                borderTopWidth: 2,
              borderTopColor: '#3B82F6',
              marginTop: 4,
              paddingTop: 12,
  },
              stmtTotalLabel: {
                color: '#FFFFFF',
              fontSize: 14,
              fontWeight: '800',
  },
              stmtTotalVal: {
                color: '#60A5FA',
              fontSize: 18,
              fontWeight: '800',
  },
              downloadPdfBtn: {
                flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 8,
              backgroundColor: '#1765F5',
              borderRadius: 10,
              paddingVertical: 12,
              marginTop: 16,
  },
              downloadPdfText: {
                color: '#FFFFFF',
              fontSize: 13,
              fontWeight: '700',
  },"""

new_detail_block = """              stmtDetailRow: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: '#F1F5F9',
              },
              stmtDetailLabel: {
                color: '#64748B',
                fontSize: 13,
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
                color: '#172B4D',
                fontSize: 13,
                fontWeight: '800',
              },
              stmtTotalVal: {
                color: '#059669',
                fontSize: 18,
                fontWeight: '900',
              },
              downloadPdfBtn: {
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 8,
                backgroundColor: '#1765F5',
                borderRadius: 10,
                paddingVertical: 12,
                marginTop: 16,
              },
              downloadPdfText: {
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: '700',
              },"""

if old_detail_block in content:
    content = content.replace(old_detail_block, new_detail_block, 1)
    print("Updated detail block successfully!")
else:
    print("old_detail_block not found")

# Now update the tail styles from stmtPageNavBtnText to the end
tail_marker = """  stmtPageNavBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1765F5',
  },"""

tail_idx = content.rfind(tail_marker)
if tail_idx != -1:
    content_before = content[:tail_idx + len(tail_marker)]
    new_tail = """

  // Statement Audit Dialog action buttons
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
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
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
});
"""
    content = content_before + new_tail
    print("Updated tail styles cleanly!")

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)
print("Step 2 complete.")

