filepath = 'src/components/wll/OwnerPortal.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

target = """        {/* Sidebar Bottom: Sign Out Button */}
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={() => {
            Alert.alert(
              'Sign Out',
              'Are you sure you want to end your session?',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Sign Out',
                  style: 'destructive',
                  onPress: () => router.replace('/(auth)/login' as any),
                },
              ]
            );
          }}
        >
          <Ionicons name="log-out-outline" size={18} color="#EF4444" />
          <Text style={styles.signOutText}>SIGN OUT</Text>
        </TouchableOpacity>
      </ScrollView>"""

replacement = """      </ScrollView>"""

if target in content:
    content = content.replace(target, replacement, 1)
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Successfully removed Sign Out button from OwnerPortal.tsx!")
else:
    print("Target block not found!")

