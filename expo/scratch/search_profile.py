with open('src/components/wll/TenantPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if 'profile' in line.lower() and ('render' in line.lower() or 'case' in line.lower() or 'activemenu' in line.lower() or 'state' in line.lower() or 'password' in line.lower()):
        print(f"{i+1}: {line.strip()}")

