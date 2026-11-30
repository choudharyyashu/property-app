import os

# 1. Properties
with open('src/app/(tabs)/properties.tsx', 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

old_str = """      <View style={styles.topHeader}>
        <Text style={styles.headerBrand}>WhatsLandlord</Text>"""

new_str = """      <View style={styles.topHeader}>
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

if old_str in text:
    text = text.replace(old_str, new_str)
    with open('src/app/(tabs)/properties.tsx', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Updated properties.tsx!")
else:
    print("Could not find old_str in properties.tsx")


# 2. Tenants
with open('src/app/(tabs)/tenants.tsx', 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in text:
    text = text.replace(
        "import { useAppRole } from '@/store/roleStore';",
        "import { useAppRole } from '@/store/roleStore';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_str = """      <View style={styles.topHeader}>
        <Text style={styles.headerBrand}>WhatsLandlord</Text>"""

new_str = """      <View style={styles.topHeader}>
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

if old_str in text:
    text = text.replace(old_str, new_str)
    with open('src/app/(tabs)/tenants.tsx', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Updated tenants.tsx!")
else:
    print("Could not find old_str in tenants.tsx")


# 3. Rent
with open('src/app/(tabs)/rent.tsx', 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in text:
    text = text.replace(
        "import { useAppRole } from '@/store/roleStore';",
        "import { useAppRole } from '@/store/roleStore';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_str = """      <View style={styles.topHeader}>
        <Text style={styles.headerBrand}>WhatsLandlord</Text>"""

new_str = """      <View style={styles.topHeader}>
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

if old_str in text:
    text = text.replace(old_str, new_str)
    with open('src/app/(tabs)/rent.tsx', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Updated rent.tsx!")
else:
    print("Could not find old_str in rent.tsx")
