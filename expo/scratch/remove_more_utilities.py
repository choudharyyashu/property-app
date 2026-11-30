with open('src/app/(tabs)/more.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

target = """            {/* Resident Quick Services & Utilities Card */}
            <View style={{ marginTop: 14 }}>
              <Text style={styles.categoryTitle}>⚡ RESIDENT LIVING UTILITIES</Text>
              <View style={[styles.menuItemsCard, { marginTop: 8 }]}>
                {/* 1. Active Visitor Passes */}
                <TouchableOpacity
                  style={[styles.menuItemRow, styles.menuItemRowBorder]}
                  activeOpacity={0.7}
                  onPress={() => {
                    roleStore.setTenantMenu('dashboard');
                    router.push('/(tabs)/dashboard' as any);
                  }}
                >
                  <View style={[styles.menuIconBox, { backgroundColor: '#EFF6FF' }]}>
                    <Ionicons name="qr-code-outline" size={20} color="#1765F5" />
                  </View>
                  <View style={styles.menuTextContent}>
                    <View style={styles.menuTitleRow}>
                      <Text style={styles.menuItemTitle}>Visitor Access Passes</Text>
                      <View style={[styles.itemBadge, { backgroundColor: '#10B98118' }]}>
                        <Text style={[styles.itemBadgeText, { color: '#10B981' }]}>2 Active</Text>
                      </View>
                    </View>
                    <Text style={styles.menuItemSub} numberOfLines={1}>
                      Generate digital QR entry passes for guests & deliveries
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                </TouchableOpacity>

                {/* 2. Package Deliveries */}
                <TouchableOpacity
                  style={[styles.menuItemRow, styles.menuItemRowBorder]}
                  activeOpacity={0.7}
                  onPress={() => {
                    roleStore.setTenantMenu('dashboard');
                    router.push('/(tabs)/dashboard' as any);
                  }}
                >
                  <View style={[styles.menuIconBox, { backgroundColor: '#FEF3C7' }]}>
                    <Ionicons name="cube-outline" size={20} color="#F59E0B" />
                  </View>
                  <View style={styles.menuTextContent}>
                    <View style={styles.menuTitleRow}>
                      <Text style={styles.menuItemTitle}>Front Desk Package Locker</Text>
                      <View style={[styles.itemBadge, { backgroundColor: '#F59E0B18' }]}>
                        <Text style={[styles.itemBadgeText, { color: '#F59E0B' }]}>1 Waiting</Text>
                      </View>
                    </View>
                    <Text style={styles.menuItemSub} numberOfLines={1}>
                      Locker #B4 PIN: 8492 • Amazon package ready for pickup
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                </TouchableOpacity>

                {/* 3. 24/7 AI Concierge Assistant */}
                <TouchableOpacity
                  style={[styles.menuItemRow, styles.menuItemRowBorder]}
                  activeOpacity={0.7}
                  onPress={() => {
                    roleStore.setTenantMenu('lease');
                    router.push('/(tabs)/dashboard' as any);
                  }}
                >
                  <View style={[styles.menuIconBox, { backgroundColor: '#ECFEFF' }]}>
                    <Ionicons name="sparkles" size={20} color="#0891B2" />
                  </View>
                  <View style={styles.menuTextContent}>
                    <View style={styles.menuTitleRow}>
                      <Text style={styles.menuItemTitle}>24/7 AI Lease Assistant</Text>
                      <View style={[styles.itemBadge, { backgroundColor: '#0891B218' }]}>
                        <Text style={[styles.itemBadgeText, { color: '#0891B2' }]}>Online</Text>
                      </View>
                    </View>
                    <Text style={styles.menuItemSub} numberOfLines={1}>
                      Instant answers to lease policies, pet rules & move-out terms
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                </TouchableOpacity>

                {/* 4. Language Selector */}
                <TouchableOpacity
                  style={styles.menuItemRow}
                  activeOpacity={0.7}
                  onPress={() => {
                    roleStore.setTenantMenu('profile');
                    router.push('/(tabs)/dashboard' as any);
                  }}
                >
                  <View style={[styles.menuIconBox, { backgroundColor: '#F1F5F9' }]}>
                    <Ionicons name="globe-outline" size={20} color="#142544" />
                  </View>
                  <View style={styles.menuTextContent}>
                    <View style={styles.menuTitleRow}>
                      <Text style={styles.menuItemTitle}>App Language Preference</Text>
                      <View style={[styles.itemBadge, { backgroundColor: '#1765F518' }]}>
                        <Text style={[styles.itemBadgeText, { color: '#1765F5' }]}>English (US)</Text>
                      </View>
                    </View>
                    <Text style={styles.menuItemSub} numberOfLines={1}>
                      Toggle between English (US) and Spanish (ES) translations
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            </View>
"""

# Normalize line endings for replacement
content_norm = content.replace('\r\n', '\n')
target_norm = target.replace('\r\n', '\n')

if target_norm in content_norm:
    content_norm = content_norm.replace(target_norm, '')
    with open('src/app/(tabs)/more.tsx', 'w', encoding='utf-8', newline='\n') as f:
        f.write(content_norm)
    print("SUCCESS: Target block removed from more.tsx!")
else:
    print("ERROR: Target block not found in more.tsx!")

