with open('src/app/(auth)/login.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(280, 360):
    if i < len(lines):
        print(f"{i+1}: {lines[i]}", end='')

