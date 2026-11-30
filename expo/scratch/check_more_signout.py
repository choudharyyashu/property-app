with open('src/app/(tabs)/more.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(648, 668):
    print(f"{i+1}: {lines[i]}", end='')

print("---")
for i in range(1430, 1446):
    print(f"{i+1}: {lines[i]}", end='')

