with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if 'selectedStatement &&' in line:
        for j in range(idx, min(idx + 130, len(lines))):
            print(f'{j+1}: {lines[j]}'.encode('ascii', errors='replace').decode('ascii'), end='')
        break

