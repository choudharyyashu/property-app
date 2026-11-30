with open('src/app/(tabs)/dashboard.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(250, min(360, len(lines))):
    print(f"{i+1}: {lines[i]}".encode('ascii', errors='replace').decode('ascii'), end='')

