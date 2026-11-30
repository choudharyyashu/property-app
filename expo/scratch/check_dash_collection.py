with open('src/app/(tabs)/dashboard.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

print('is collection handled in dashboard.tsx?:', 'collection' in text.lower())

