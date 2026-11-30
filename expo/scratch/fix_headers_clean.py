# Fix notifications.tsx
path_notif = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\app\notifications.tsx'
with open(path_notif, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

old_notif = """      {/* Top Soft White Light Header */}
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
            style={styles.backToMenuBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={16} color="#182230" />
          <Text style={styles.backToMenuText}>Back</Text>
        </TouchableOpacity>"""

clean_notif = """      {/* Top Soft White Light Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.backToMenuBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={16} color="#182230" />
          <Text style={styles.backToMenuText}>Back</Text>
        </TouchableOpacity>"""

if old_notif in text:
    text = text.replace(old_notif, clean_notif)
    with open(path_notif, 'w', encoding='utf-8') as f:
        f.write(text)
    print("Fixed notifications.tsx!")
else:
    print("old_notif not found")

# Fix reports.tsx
path_rep = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\app\reports.tsx'
with open(path_rep, 'r', encoding='utf-8') as f:
    r_text = f.read().replace('\r\n', '\n')

old_rep = """      {/* Top Enterprise Header */}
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
            style={styles.backToMenuBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={16} color="#FFFFFF" />
          <Text style={styles.backToMenuText}>Back</Text>
        </TouchableOpacity>"""

clean_rep = """      {/* Top Enterprise Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.backToMenuBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={16} color="#FFFFFF" />
          <Text style={styles.backToMenuText}>Back</Text>
        </TouchableOpacity>"""

if old_rep in r_text:
    r_text = r_text.replace(old_rep, clean_rep)
    with open(path_rep, 'w', encoding='utf-8') as f:
        f.write(r_text)
    print("Fixed reports.tsx!")
else:
    print("old_rep not found")

