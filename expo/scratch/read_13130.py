with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(13130, 13180):
    if i < len(lines):
        print(f"{i+1}: {lines[i]}", end='')

