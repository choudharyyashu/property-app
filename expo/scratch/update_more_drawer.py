import os

path = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\app\(tabs)\more.tsx'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

if 'drawerStore' not in text:
    text = text.replace(
        "import { StatusBar } from 'expo-status-bar';",
        "import { StatusBar } from 'expo-status-bar';\nimport { drawerStore } from '@/store/drawerStore';"
    )

old_header = """      <View style={styles.header}>
        <View>
          <Text style={styles.headerSubtitle}>"""

new_header = """      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            onPress={() => drawerStore.open('AI Assistant')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: '#EFF6FF',
              borderWidth: 1,
              borderColor: '#DBEAFE',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="menu" size={22} color="#102A5C" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerSubtitle}>"""

if old_header in text:
    text = text.replace(old_header, new_header)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    print('more.tsx updated!')
else:
    print('Could not find old_header in more.tsx')
