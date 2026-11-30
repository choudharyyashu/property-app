with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if 'stmtDetailRow:' in line and idx < 14000:
        for j in range(max(0, idx - 2), min(idx + 45, len(lines))):
            print(f"{j+1}: {lines[j]}", end='')
        break

