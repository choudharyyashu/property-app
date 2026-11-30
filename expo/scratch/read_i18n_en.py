with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(576, 705):
    print(f'{i+1}: {lines[i]}'.encode('ascii', errors='replace').decode('ascii'), end='')

