with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(1434, 1462):
    print(f"{i+1}: {lines[i]}", end='')

