with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if 'const INITIAL_STATEMENTS' in line:
        for j in range(idx, min(idx + 70, len(lines))):
            print(f"{j+1}: {lines[j]}", end='')
        break

