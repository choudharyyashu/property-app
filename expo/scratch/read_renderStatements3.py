with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(4420, min(4580, len(lines))):
    print(f'{i+1}: {lines[i]}'.encode('ascii', errors='replace').decode('ascii'), end='')

