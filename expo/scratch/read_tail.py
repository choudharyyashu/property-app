with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(14450, len(lines)):
    print(f"{i+1}: {lines[i]}", end='')

