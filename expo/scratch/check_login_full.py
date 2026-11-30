with open('src/app/(auth)/login.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

print('Length:', len(text))
print('Imports and header:')
print(text[:1200])

