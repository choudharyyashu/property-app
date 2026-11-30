import os

# ==============================================================================
# 1. Update src/app/(tabs)/_layout.tsx
# ==============================================================================
path_tabs_layout = 'src/app/(tabs)/_layout.tsx'
with open(path_tabs_layout, 'r', encoding='utf-8') as f:
    text = f.read()

if 'drawerStore' not in text:
    text = text.replace(
        "import { useAppRole, useAppLanguage, roleStore } from '@/store/roleStore';",
        "import { useAppRole, useAppLanguage, roleStore } from '@/store/roleStore';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_more_screen = """      <Tabs.Screen
        name="more"
        options={{
          title: isES ? 'Más' : 'More',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={
                isStaff
                  ? focused
                    ? 'ellipsis-horizontal'
                    : 'ellipsis-horizontal-outline'
                  : focused
                  ? 'apps'
                  : 'apps-outline'
              }
              size={21}
              color={String(color)}
            />
          ),
        }}
      />"""

new_more_screen = """      <Tabs.Screen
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

if old_more_screen in text:
    text = text.replace(old_more_screen, new_more_screen)
    print("Updated _layout.tsx more tab successfully!")
else:
    # Try normalized newlines
    text_norm = text.replace('\r\n', '\n')
    old_more_norm = old_more_screen.replace('\r\n', '\n')
    if old_more_norm in text_norm:
        text = text_norm.replace(old_more_norm, new_more_screen)
        print("Updated _layout.tsx with normalized newlines!")

with open(path_tabs_layout, 'w', encoding='utf-8') as f:
    f.write(text)


# ==============================================================================
# 2. Update src/app/(tabs)/dashboard.tsx
# ==============================================================================
path_dash = 'src/app/(tabs)/dashboard.tsx'
with open(path_dash, 'r', encoding='utf-8') as f:
    dash_text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in dash_text:
    dash_text = dash_text.replace(
        "import { useAppRole, useOwnerMenu, useStaffMenu, useTenantMenu, roleStore } from '@/store/roleStore';",
        "import { useAppRole, useOwnerMenu, useStaffMenu, useTenantMenu, roleStore } from '@/store/roleStore';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_dash_header = """      <View style={styles.topHeader}>
        <View>
          <Text style={styles.headerBrand}>WhatsLandlord</Text>
          <Text style={styles.headerSub}>"""

new_dash_header = """      <View style={styles.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            onPress={() => drawerStore.open('Overview')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="menu" size={24} color="#102A5C" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerBrand}>WhatsLandlord</Text>
            <Text style={styles.headerSub}>"""

if old_dash_header in dash_text:
    dash_text = dash_text.replace(old_dash_header, new_dash_header)
    dash_text = dash_text.replace(
        "        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>\n          <TouchableOpacity\n            onPress={() => drawerStore.open('Overview')}\n            activeOpacity={0.7}\n            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}\n          >\n            <Ionicons name=\"menu\" size={24} color=\"#102A5C\" />\n          </TouchableOpacity>\n          <View>\n            <Text style={styles.headerBrand}>WhatsLandlord</Text>\n            <Text style={styles.headerSub}>\n            {ALL_DASHBOARDS.find((d) => d.id === activeDashboard)?.title ||\n              'Property Manager'}\n          </Text>\n        </View>",
        "        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>\n          <TouchableOpacity\n            onPress={() => drawerStore.open('Overview')}\n            activeOpacity={0.7}\n            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}\n          >\n            <Ionicons name=\"menu\" size={24} color=\"#102A5C\" />\n          </TouchableOpacity>\n          <View>\n            <Text style={styles.headerBrand}>WhatsLandlord</Text>\n            <Text style={styles.headerSub}>\n              {ALL_DASHBOARDS.find((d) => d.id === activeDashboard)?.title || 'Property Manager'}\n            </Text>\n          </View>\n        </View>"
    )
    print("Updated dashboard.tsx header!")

with open(path_dash, 'w', encoding='utf-8') as f:
    f.write(dash_text)


# ==============================================================================
# 3. Update src/app/(tabs)/properties.tsx
# ==============================================================================
path_props = 'src/app/(tabs)/properties.tsx'
with open(path_props, 'r', encoding='utf-8') as f:
    props_text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in props_text:
    props_text = props_text.replace(
        "import { useAppRole } from '@/store/roleStore';",
        "import { useAppRole } from '@/store/roleStore';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_props_header = """        <View style={styles.topHeader}>
          <Text style={styles.headerBrand}>WhatsLandlord</Text>"""

new_props_header = """        <View style={styles.topHeader}>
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

if old_props_header in props_text:
    props_text = props_text.replace(old_props_header, new_props_header)
    print("Updated properties.tsx header!")

with open(path_props, 'w', encoding='utf-8') as f:
    f.write(props_text)


# ==============================================================================
# 4. Update src/app/(tabs)/tenants.tsx
# ==============================================================================
path_tenants = 'src/app/(tabs)/tenants.tsx'
with open(path_tenants, 'r', encoding='utf-8') as f:
    tenants_text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in tenants_text:
    tenants_text = tenants_text.replace(
        "import { useAppRole } from '@/store/roleStore';",
        "import { useAppRole } from '@/store/roleStore';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_tenants_header = """        <View style={styles.topHeader}>
          <Text style={styles.headerBrand}>WhatsLandlord</Text>"""

new_tenants_header = """        <View style={styles.topHeader}>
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

if old_tenants_header in tenants_text:
    tenants_text = tenants_text.replace(old_tenants_header, new_tenants_header)
    print("Updated tenants.tsx header!")

with open(path_tenants, 'w', encoding='utf-8') as f:
    f.write(tenants_text)


# ==============================================================================
# 5. Update src/app/(tabs)/rent.tsx
# ==============================================================================
path_rent = 'src/app/(tabs)/rent.tsx'
with open(path_rent, 'r', encoding='utf-8') as f:
    rent_text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in rent_text:
    rent_text = rent_text.replace(
        "import { useAppRole } from '@/store/roleStore';",
        "import { useAppRole } from '@/store/roleStore';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_rent_header = """        <View style={styles.topHeader}>
          <Text style={styles.headerBrand}>WhatsLandlord</Text>"""

new_rent_header = """        <View style={styles.topHeader}>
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

if old_rent_header in rent_text:
    rent_text = rent_text.replace(old_rent_header, new_rent_header)
    print("Updated rent.tsx header!")

with open(path_rent, 'w', encoding='utf-8') as f:
    f.write(rent_text)


# ==============================================================================
# 6. Update src/components/wll/CollectionPortal.tsx
# ==============================================================================
path_cp = 'src/components/wll/CollectionPortal.tsx'
with open(path_cp, 'r', encoding='utf-8') as f:
    cp_text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in cp_text:
    cp_text = cp_text.replace(
        "import { CollectionMoreDrawer } from '@/components/wll/CollectionMoreDrawer';",
        "import { CollectionMoreDrawer } from '@/components/wll/CollectionMoreDrawer';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_cp_bar = """          {/* HEADER BAR (Clean Native Mobile Header - No Sidebar) */}
          <View style={styles.mobileHeaderBar}>
            {/* Left: Brand Icon + Title */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={styles.headerBrandIconBox}>
                <Ionicons name="shield-checkmark" size={17} color="#FFFFFF" />
              </View>
              <Text style={styles.headerBrandText}>WhatsLandlord</Text>
            </View>"""

new_cp_bar = """          {/* HEADER BAR (Native Mobile Header with Master Menu Trigger) */}
          <View style={styles.mobileHeaderBar}>
            {/* Left: Menu Trigger + Brand Icon + Title */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TouchableOpacity
                onPress={() => drawerStore.open('Accounting')}
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="menu" size={22} color="#1677F9" />
              </TouchableOpacity>
              <View style={styles.headerBrandIconBox}>
                <Ionicons name="shield-checkmark" size={17} color="#FFFFFF" />
              </View>
              <Text style={styles.headerBrandText}>WhatsLandlord</Text>
            </View>"""

if old_cp_bar in cp_text:
    cp_text = cp_text.replace(old_cp_bar, new_cp_bar)
    print("Updated CollectionPortal.tsx header with master drawer trigger!")

with open(path_cp, 'w', encoding='utf-8') as f:
    f.write(cp_text)


# ==============================================================================
# 7. Update src/components/wll/StaffPortal.tsx
# ==============================================================================
path_sp = 'src/components/wll/StaffPortal.tsx'
with open(path_sp, 'r', encoding='utf-8') as f:
    sp_text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in sp_text:
    sp_text = sp_text.replace(
        "import { roleStore, StaffPortalMenu } from '@/store/roleStore';",
        "import { roleStore, StaffPortalMenu } from '@/store/roleStore';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_sp_left = """          {/* Left: Branding & Greeting */}
          <View style={styles.headerLeft}>
            <View style={styles.headerAvatarBox}>
              <Ionicons name="business" size={18} color="#2163EB" />
            </View>"""

new_sp_left = """          {/* Left: Menu Trigger + Branding & Greeting */}
          <View style={styles.headerLeft}>
            <TouchableOpacity
              onPress={() => drawerStore.open('Maintenance')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="menu" size={22} color="#2163EB" />
            </TouchableOpacity>
            <View style={styles.headerAvatarBox}>
              <Ionicons name="business" size={18} color="#2163EB" />
            </View>"""

if old_sp_left in sp_text:
    sp_text = sp_text.replace(old_sp_left, new_sp_left)
    print("Updated StaffPortal.tsx header with master drawer trigger!")

with open(path_sp, 'w', encoding='utf-8') as f:
    f.write(sp_text)

print("All screens updated with Global Navigation Drawer triggers!")
