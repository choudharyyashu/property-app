with open('src/app/(tabs)/dashboard.tsx', 'r', encoding='utf-8') as f:
    for idx, line in enumerate(f):
        if 'collection' in line.lower():
            print(f"Line {idx+1}: {line.strip()}")

