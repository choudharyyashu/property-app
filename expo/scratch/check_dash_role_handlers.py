with open('src/app/(tabs)/dashboard.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(324, 356):
    print(f"{i+1}: {lines[i]}", end='')

