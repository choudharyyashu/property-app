import re

filepath = 'src/components/wll/OwnerPortal.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add operatingExpenses to OWNER_I18N.EN and OWNER_I18N.ES if missing
if "operatingExpenses: 'Operating Expenses'" not in content:
    content = content.replace(
        "operatingRevenues: 'Operating Revenues',",
        "operatingRevenues: 'Operating Revenues',\n    operatingExpenses: 'Operating Expenses',"
    )
if "operatingExpenses: 'Gastos Operativos'" not in content:
    content = content.replace(
        "operatingRevenues: 'Ingresos Operativos',",
        "operatingRevenues: 'Ingresos Operativos',\n    operatingExpenses: 'Gastos Operativos',"
    )

# 2. In selectedStatement modal at line ~2501, ensure t('operatingExpenses') works
# (Since operatingExpenses is now in OWNER_I18N, t('operatingExpenses') is fully valid type-safe!)

# 3. Clean up the duplicate styles at line 9728 and line 13138, and fix the tail styles
# First let's inspect the exact lines between 9727 and 9797
old_stmt_styles = """              // Statements
              statementCard: {
                backgroundColor: '#FFFFFF',
              borderRadius: 14,
              padding: 16,
              borderWidth: 1,
              borderColor: '#DCE6F5',
  },
              statementCardHeader: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
  },
              stmtPeriod: {
                color: '#FFFFFF',
              fontSize: 16,
              fontWeight: '700',
  },
              stmtProp: {
                color: '#64748B',
              fontSize: 11.5,
  },
              paidBadge: {
                backgroundColor: '#10B98120',
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 6,
  },
              paidBadgeText: {
                color: '#10B981',
              fontSize: 11,
              fontWeight: '700',
  },
              stmtMetricRow: {
                flexDirection: 'row',
              justifyContent: 'space-between',
              backgroundColor: '#F8FAFF',
              padding: 12,
              borderRadius: 10,
              marginBottom: 12,
  },
              stmtMetaLabel: {
                color: '#64748B',
              fontSize: 9.5,
              fontWeight: '700',
  },
              stmtMetaVal: {
                fontSize: 15,
              fontWeight: '800',
              marginTop: 2,
  },
              stmtActionRow: {
                flexDirection: 'row',
              justifyContent: 'flex-end',
              gap: 12,
  },
              stmtActionBtn: {
                flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 10,
              paddingVertical: 6,
  },
              stmtActionText: {
                color: '#3B82F6',
              fontSize: 12,
              fontWeight: '600',
  },"""

# Replace old_stmt_styles with updated light styles
new_stmt_styles = """              // Statements (Mobile-App Native Sky Blue & White)
              statementCard: {
                backgroundColor: '#FFFFFF',
                borderRadius: 16,
                padding: 16,
                borderWidth: 1,
                borderColor: '#DCE7F5',
                marginBottom: 12,
              },
              statementCardHeader: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 12,
              },
              stmtPeriod: {
                color: '#172B4D',
                fontSize: 15,
                fontWeight: '800',
              },
              stmtProp: {
                color: '#64748B',
                fontSize: 12.5,
                fontWeight: '500',
              },
              paidBadge: {
                backgroundColor: '#ECFDF5',
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: '#A7F3D0',
              },
              paidBadgeText: {
                color: '#059669',
                fontSize: 11,
                fontWeight: '700',
              },
              stmtMetricRow: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                backgroundColor: '#F8FAFC',
                padding: 12,
                borderRadius: 12,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: '#E2E8F0',
              },
              stmtMetaLabel: {
                color: '#64748B',
                fontSize: 10,
                fontWeight: '700',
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
                color: '#1765F5',
                fontSize: 12.5,
                fontWeight: '700',
              },"""

if old_stmt_styles in content:
    content = content.replace(old_stmt_styles, new_stmt_styles, 1)
    print("Replaced old_stmt_styles successfully!")
else:
    print("old_stmt_styles not found exactly")

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)
print("Step 1 complete.")

