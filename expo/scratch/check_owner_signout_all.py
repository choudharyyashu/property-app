with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if 'signOut' in line or 'Sign Out' in line:
        print(f'{idx+1}: {line}', end='')

