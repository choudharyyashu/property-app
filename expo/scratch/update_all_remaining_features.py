import os

# 1. reports.tsx
path_reports = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\app\reports.tsx'
with open(path_reports, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in text:
    text = text.replace(
        "import { StatusBar } from 'expo-status-bar';",
        "import { StatusBar } from 'expo-status-bar';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_rep = """      {/* Top Enterprise Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.backToMenuBtn}"""

new_rep = """      {/* Top Enterprise Header */}
      <View style={styles.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <TouchableOpacity
            onPress={() => drawerStore.open('Reports')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              backgroundColor: 'rgba(255,255,255,0.12)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="menu" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.backToMenuBtn}"""

if old_rep in text:
    text = text.replace(old_rep, new_rep)
    with open(path_reports, 'w', encoding='utf-8') as f:
        f.write(text)
    print("reports.tsx updated!")
else:
    print("Could not update reports.tsx")


# 2. notifications.tsx
path_notif = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\app\notifications.tsx'
with open(path_notif, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in text:
    text = text.replace(
        "import { StatusBar } from 'expo-status-bar';",
        "import { StatusBar } from 'expo-status-bar';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_notif = """      {/* Top Soft White Light Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.backToMenuBtn}"""

new_notif = """      {/* Top Soft White Light Header */}
      <View style={styles.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <TouchableOpacity
            onPress={() => drawerStore.open('Notifications')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              backgroundColor: '#EFF6FF',
              borderWidth: 1,
              borderColor: '#DBEAFE',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="menu" size={20} color="#102A5C" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.backToMenuBtn}"""

if old_notif in text:
    text = text.replace(old_notif, new_notif)
    with open(path_notif, 'w', encoding='utf-8') as f:
        f.write(text)
    print("notifications.tsx updated!")
else:
    print("Could not update notifications.tsx")


# 3. CollectionProfileModule.tsx
path_prof = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\components\wll\CollectionProfileModule.tsx'
with open(path_prof, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in text:
    text = text.replace(
        "import { roleStore } from '@/store/roleStore';",
        "import { roleStore } from '@/store/roleStore';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_prof = """        <View style={styles.topHeader}>
          {/* Left: Brand Icon & Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={styles.headerBrandIconBox}>"""

new_prof = """        <View style={styles.topHeader}>
          {/* Left: Brand Icon & Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity
              onPress={() => drawerStore.open('Profile')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="menu" size={22} color="#102A5C" />
            </TouchableOpacity>
            <View style={styles.headerBrandIconBox}>"""

if old_prof in text:
    text = text.replace(old_prof, new_prof)
    with open(path_prof, 'w', encoding='utf-8') as f:
        f.write(text)
    print("CollectionProfileModule.tsx updated!")
else:
    print("Could not update CollectionProfileModule.tsx")


# 4. TenantInvoicesModule.tsx
path_inv = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\components\wll\TenantInvoicesModule.tsx'
with open(path_inv, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in text:
    text = text.replace(
        "import { Ionicons } from '@expo/vector-icons';",
        "import { Ionicons } from '@expo/vector-icons';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_inv = """        {/* Left: Brand or Back Arrow */}
        {currentView === 'list' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={styles.headerBrandIconBox}>"""

new_inv = """        {/* Left: Brand or Back Arrow */}
        {currentView === 'list' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity
              onPress={() => drawerStore.open('Accounting')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="menu" size={22} color="#102A5C" />
            </TouchableOpacity>
            <View style={styles.headerBrandIconBox}>"""

if old_inv in text:
    text = text.replace(old_inv, new_inv)
    with open(path_inv, 'w', encoding='utf-8') as f:
        f.write(text)
    print("TenantInvoicesModule.tsx updated!")
else:
    print("Could not update TenantInvoicesModule.tsx")


# 5. CollectionPaymentsModule.tsx
path_pay = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\components\wll\CollectionPaymentsModule.tsx'
with open(path_pay, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in text:
    text = text.replace(
        "import { Ionicons } from '@expo/vector-icons';",
        "import { Ionicons } from '@expo/vector-icons';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_pay = """        <View style={styles.topHeader}>
          {/* Left: Brand Icon & Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={styles.headerBrandIconBox}>"""

new_pay = """        <View style={styles.topHeader}>
          {/* Left: Brand Icon & Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity
              onPress={() => drawerStore.open('Rent & Payments')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="menu" size={22} color="#102A5C" />
            </TouchableOpacity>
            <View style={styles.headerBrandIconBox}>"""

if old_pay in text:
    text = text.replace(old_pay, new_pay)
    with open(path_pay, 'w', encoding='utf-8') as f:
        f.write(text)
    print("CollectionPaymentsModule.tsx updated!")
else:
    print("Could not update CollectionPaymentsModule.tsx")


# 6. RentLedgerModule.tsx
path_ledg = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\components\wll\RentLedgerModule.tsx'
with open(path_ledg, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in text:
    text = text.replace(
        "import { Ionicons } from '@expo/vector-icons';",
        "import { Ionicons } from '@expo/vector-icons';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_ledg = """        <View style={styles.topHeader}>
          {/* Left: Brand Icon & Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={styles.headerBrandIconBox}>"""

new_ledg = """        <View style={styles.topHeader}>
          {/* Left: Brand Icon & Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity
              onPress={() => drawerStore.open('Rent & Payments')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="menu" size={22} color="#102A5C" />
            </TouchableOpacity>
            <View style={styles.headerBrandIconBox}>"""

if old_ledg in text:
    text = text.replace(old_ledg, new_ledg)
    with open(path_ledg, 'w', encoding='utf-8') as f:
        f.write(text)
    print("RentLedgerModule.tsx updated!")
else:
    print("Could not update RentLedgerModule.tsx")


# 7. OwnerPortal.tsx
path_own = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\components\wll\OwnerPortal.tsx'
with open(path_own, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in text:
    text = text.replace(
        "import { roleStore, OwnerPortalMenu } from '@/store/roleStore';",
        "import { roleStore, OwnerPortalMenu } from '@/store/roleStore';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_own = """        <View style={styles.globalHeaderLeft}>
          {activeMenu !== 'dashboard' ? ("""

new_own = """        <View style={styles.globalHeaderLeft}>
          <TouchableOpacity
            onPress={() => drawerStore.open('Owners')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{ marginRight: 6 }}
          >
            <Ionicons name="menu" size={22} color="#1765F5" />
          </TouchableOpacity>
          {activeMenu !== 'dashboard' ? ("""

if old_own in text:
    text = text.replace(old_own, new_own)
    with open(path_own, 'w', encoding='utf-8') as f:
        f.write(text)
    print("OwnerPortal.tsx updated!")
else:
    print("Could not update OwnerPortal.tsx")


# 8. TenantPortal.tsx
path_ten = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\components\wll\TenantPortal.tsx'
with open(path_ten, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in text:
    text = text.replace(
        "import { roleStore, TenantPortalMenu } from '@/store/roleStore';",
        "import { roleStore, TenantPortalMenu } from '@/store/roleStore';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_ten1 = """            {/* Header Bar (Sidebar Drawer Removed - All Menus in More Footer Tab) */}
            <View style={styles.heroHeaderBar}>
              <View style={styles.headerLeft}>
                <View style={styles.brandContainerRow}>"""

new_ten1 = """            {/* Header Bar with Global Drawer Trigger */}
            <View style={styles.heroHeaderBar}>
              <View style={styles.headerLeft}>
                <TouchableOpacity
                  onPress={() => drawerStore.open('Tenants')}
                  activeOpacity={0.7}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={{ marginRight: 6 }}
                >
                  <Ionicons name="menu" size={22} color="#1765F5" />
                </TouchableOpacity>
                <View style={styles.brandContainerRow}>"""

old_ten2 = """        {/* Subpages Top Header (Matching Screenshot 1: WhatsLandlord / Tenant Portal + Bell '2' + DS Avatar) */}
        <View style={styles.tenantSubHeaderBar}>
          <View style={styles.brandContainerRow}>"""

new_ten2 = """        {/* Subpages Top Header (Matching Screenshot 1: WhatsLandlord / Tenant Portal + Bell '2' + DS Avatar) */}
        <View style={styles.tenantSubHeaderBar}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity
              onPress={() => drawerStore.open('Tenants')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={{ marginRight: 6 }}
            >
              <Ionicons name="menu" size={22} color="#1765F5" />
            </TouchableOpacity>
            <View style={styles.brandContainerRow}>"""

if old_ten1 in text:
    text = text.replace(old_ten1, new_ten1)
    if old_ten2 in text:
        text = text.replace(old_ten2, new_ten2)
    with open(path_ten, 'w', encoding='utf-8') as f:
        f.write(text)
    print("TenantPortal.tsx updated!")
else:
    print("Could not update TenantPortal.tsx")
