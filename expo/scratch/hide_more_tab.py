p = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\app\(tabs)\_layout.tsx'
with open(p, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

old_more = """      <Tabs.Screen
        name="more"
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            drawerStore.open();
          },
        }}
        options={{
          title: isES ? 'Menú' : 'Menu',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'menu' : 'menu-outline'}
              size={22}
              color={String(color)}
            />
          ),
        }}
      />"""

new_more = """      <Tabs.Screen
        name="more"
        options={{
          href: null,
        }}
      />"""

if old_more in text:
    text = text.replace(old_more, new_more)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(text)
    print("more screen set to href: null successfully!")
else:
    print("old_more target not found!")

