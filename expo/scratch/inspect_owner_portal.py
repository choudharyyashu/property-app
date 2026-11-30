with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

print('OwnerPortal length:', len(text))
lines = text.split('\n')
print('Lines count:', len(lines))

import re
matches = re.findall(r'function render[a-zA-Z0-9_]+|const render[a-zA-Z0-9_]+', text)
print('Render functions:', set(matches))

menus = re.findall(r'activeMenu === \'([^\']+)\'', text)
print('Active menus:', set(menus))

# Let's inspect imports and first 50 lines
print('=== First 40 lines ===')
for l in lines[:40]:
    print(l)

