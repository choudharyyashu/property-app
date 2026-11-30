with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(4260, min(4420, len(lines))):
    print(f'{i+1}: {lines[i]}'.encode('ascii', errors='replace').decode('ascii'), end='')

