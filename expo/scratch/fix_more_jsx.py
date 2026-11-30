path = r'C:\Users\admin\OneDrive\Desktop\whatslandlordapp\src\app\(tabs)\more.tsx'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read().replace('\r\n', '\n')

old_block = """          <Text style={styles.headerTitle}>
            {isTenant
              ? 'Tenant Resident Portal'
              : isStaff
              ? 'Staff & Maintenance Portal'
              : isOwner
              ? 'Owner Portal Menus'
              : 'All Platform Menus'}
          </Text>
        </View>

        <TouchableOpacity"""

new_block = """          <Text style={styles.headerTitle}>
            {isTenant
              ? 'Tenant Resident Portal'
              : isStaff
              ? 'Staff & Maintenance Portal'
              : isOwner
              ? 'Owner Portal Menus'
              : 'All Platform Menus'}
          </Text>
        </View>
      </View>

        <TouchableOpacity"""

if old_block in text:
    text = text.replace(old_block, new_block, 1)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    print("Fixed closing </View> in more.tsx!")
else:
    print("old_block not found in more.tsx")

