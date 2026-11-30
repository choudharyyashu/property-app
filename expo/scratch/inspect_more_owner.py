with open('src/app/(tabs)/more.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = [m.start() for m in re.finditer(r'isOwner', text)]
for m in matches[7:]:
    start = max(0, m - 50)
    end = min(len(text), m + 200)
    print(text[start:end].encode('ascii', errors='replace').decode('ascii'))
    print('='*40)
