import os

# 1. properties.tsx
path_prop = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\app\(tabs)\properties.tsx'
with open(path_prop, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

old_prop = """      <View style={styles.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            onPress={() => drawerStore.open('Properties')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="menu" size={24} color="#102A5C" />
          </TouchableOpacity>
          <Text style={styles.headerBrand}>WhatsLandlord</Text>
        </View>"""

clean_prop = """      <View style={styles.topHeader}>
        <Text style={styles.headerBrand}>WhatsLandlord</Text>"""

if old_prop in text:
    text = text.replace(old_prop, clean_prop)
    with open(path_prop, 'w', encoding='utf-8') as f:
        f.write(text)
    print("properties.tsx restored!")

# 2. tenants.tsx
path_ten = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\app\(tabs)\tenants.tsx'
with open(path_ten, 'r', encoding='utf-8') as f:
    t_text = f.read().replace('\r\n', '\n')

old_ten = """      <View style={styles.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            onPress={() => drawerStore.open('Tenants')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="menu" size={24} color="#102A5C" />
          </TouchableOpacity>
          <Text style={styles.headerBrand}>WhatsLandlord</Text>
        </View>"""

clean_ten = """      <View style={styles.topHeader}>
        <Text style={styles.headerBrand}>WhatsLandlord</Text>"""

if old_ten in t_text:
    t_text = t_text.replace(old_ten, clean_ten)
    with open(path_ten, 'w', encoding='utf-8') as f:
        f.write(t_text)
    print("tenants.tsx restored!")

# 3. rent.tsx
path_rent = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\app\(tabs)\rent.tsx'
with open(path_rent, 'r', encoding='utf-8') as f:
    r_text = f.read().replace('\r\n', '\n')

old_rent = """      <View style={styles.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            onPress={() => drawerStore.open('Rent & Payments')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="menu" size={24} color="#102A5C" />
          </TouchableOpacity>
          <Text style={styles.headerBrand}>WhatsLandlord</Text>
        </View>"""

clean_rent = """      <View style={styles.topHeader}>
        <Text style={styles.headerBrand}>WhatsLandlord</Text>"""

if old_rent in r_text:
    r_text = r_text.replace(old_rent, clean_rent)
    with open(path_rent, 'w', encoding='utf-8') as f:
        f.write(r_text)
    print("rent.tsx restored!")

