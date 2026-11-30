with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in [14487, 14495, 14501, 14506, 14512, 14522, 14529, 14534, 14539, 14551, 14558, 14566, 14570, 14574, 14578, 14582, 14617, 14635]:
    if i < len(lines):
        print(f"Line {i}: {lines[i-1].strip()[:50]}")

