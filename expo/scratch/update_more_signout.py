filepath = 'src/app/(tabs)/more.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Make sure handleSignOut supports both tenant and owner for Spanish localization
old_handle_signout = """  const handleSignOut = () => {
    Alert.alert(
      isTenant && isES ? 'Cerrar Sesión' : 'Sign Out',
      isTenant && isES
        ? '¿Está seguro de que desea cerrar sesión de forma segura de WhatsLandlord?'
        : 'Are you sure you want to securely log out of WhatsLandlord?',
      [
        { text: isTenant && isES ? 'Cancelar' : 'Cancel', style: 'cancel' },
        {
          text: isTenant && isES ? 'Cerrar Sesión' : 'Sign Out',
          style: 'destructive',
          onPress: () => {
            router.replace('/(auth)/login' as any);
          },
        },
      ]
    );
  };"""

new_handle_signout = """  const handleSignOut = () => {
    Alert.alert(
      isES ? 'Cerrar Sesión' : 'Sign Out',
      isES
        ? '¿Está seguro de que desea cerrar sesión de forma segura de WhatsLandlord?'
        : 'Are you sure you want to securely log out of WhatsLandlord?',
      [
        { text: isES ? 'Cancelar' : 'Cancel', style: 'cancel' },
        {
          text: isES ? 'Cerrar Sesión' : 'Sign Out',
          style: 'destructive',
          onPress: () => {
            router.replace('/(auth)/login' as any);
          },
        },
      ]
    );
  };"""

# Also update the sign out button text in more.tsx
old_signout_text = """          <Text style={styles.signOutText}>
            {isTenant && isES ? 'Cerrar Sesión de WhatsLandlord' : 'Sign Out of WhatsLandlord'}
          </Text>"""

new_signout_text = """          <Text style={styles.signOutText}>
            {isES ? 'Cerrar Sesión de WhatsLandlord' : 'Sign Out of WhatsLandlord'}
          </Text>"""

if old_handle_signout in content:
    content = content.replace(old_handle_signout, new_handle_signout, 1)
    print("Updated handleSignOut in more.tsx!")
else:
    print("old_handle_signout not found directly, checking variations...")

if old_signout_text in content:
    content = content.replace(old_signout_text, new_signout_text, 1)
    print("Updated signout text in more.tsx!")
else:
    print("old_signout_text not found directly, checking variations...")

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

