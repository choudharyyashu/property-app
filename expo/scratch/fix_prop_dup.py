with open('src/app/(tabs)/properties.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
found = False
for l in lines:
    if "import { drawerStore } from '@/store/drawerStore';" in l:
        if not found:
            found = True
            new_lines.append(l)
    else:
        new_lines.append(l)

with open('src/app/(tabs)/properties.tsx', 'w', encoding='utf-8') as f:
    f.writelines(new_lines)
print('Duplicate removed!')
