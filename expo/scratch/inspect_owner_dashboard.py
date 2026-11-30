with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

import re
m = re.search(r'function renderDashboardPage\(\)', text)
if m:
    start = m.start()
    print('renderDashboardPage found at line:', text[:start].count('\n') + 1)
    snippet = text[start:start+2500]
    print(snippet.encode('ascii', errors='replace').decode('ascii'))
