import re

# 1. Update src/app/(tabs)/_layout.tsx
with open('src/app/(tabs)/_layout.tsx', 'r', encoding='utf-8') as f:
    layout_code = f.read()

# dashboard title
layout_code = layout_code.replace(
    "title: isTenant ? 'Home' : 'Dashboard',",
    "title: isTenant || isOwner ? 'Home' : 'Dashboard',"
)

# properties title
layout_code = layout_code.replace(
    "title: isTenant ? 'Lease' : isStaff ? 'Tasks' : isOwner ? 'Assets' : 'Properties',",
    "title: isTenant ? 'Lease' : isStaff ? 'Tasks' : isOwner ? 'Properties' : 'Properties',"
)

# rent title
layout_code = layout_code.replace(
    "title: isTenant ? 'Payments' : isStaff ? 'History' : isOwner ? 'Ledger' : 'Rent',",
    "title: isTenant ? 'Payments' : isStaff ? 'History' : isOwner ? 'Financials' : 'Rent',"
)

# tenants screen options - hide for isOwner so bottom tabs are [Home | Properties | Financials | More]
old_tenants_options = """        options={{
          title: isTenant ? 'Repairs' : isStaff ? 'Duty' : isOwner ? 'Statements' : 'Tenants',"""

new_tenants_options = """        options={{
          href: isOwner ? null : undefined,
          title: isTenant ? 'Repairs' : isStaff ? 'Duty' : 'Tenants',"""

layout_code = layout_code.replace(old_tenants_options, new_tenants_options)

with open('src/app/(tabs)/_layout.tsx', 'w', encoding='utf-8', newline='\n') as f:
    f.write(layout_code)

print("Updated _layout.tsx successfully!")

