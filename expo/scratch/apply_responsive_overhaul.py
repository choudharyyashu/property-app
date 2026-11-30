# Overhaul StaffPortal.tsx for complete responsiveness and strict mobile app experience
import re

file_path = r'src/components/wll/StaffPortal.tsx'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update dashboard search bar to match modern card style
old_dash_search = '''        {/* SEARCH BAR */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={18} color="#94A3B8" />
          <TextInput
            style={styles.searchInput}
            placeholder={t('searchPlaceholder')}
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>'''

new_dash_search = '''        {/* RESPONSIVE SEARCH BAR */}
        <View style={[styles.myTasksSearchCard, styles.cardShadow, { marginTop: 0 }]}>
          <Ionicons name="search-outline" size={19} color="#94A3B8" />
          <TextInput
            style={styles.myTasksSearchInput}
            placeholder={
              language === 'ES'
                ? 'Buscar por ID, propiedad o problema...'
                : 'Search by Work Order ID, Property, Unit or Issue...'
            }
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>'''

content = content.replace(old_dash_search, new_dash_search)

# 2. Update ScrollView contentContainerStyle to include safe bottom padding on mobile
old_scroll = '''      {/* Main Body Scrollable View */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >'''

new_scroll = '''      {/* Main Body Scrollable View */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[styles.scrollContent, !isTabletOrDesktop && { paddingBottom: 110 }]}
        showsVerticalScrollIndicator={false}
      >'''

content = content.replace(old_scroll, new_scroll)

# 3. Update styles:
# Header background to #EFF6FF matching reference screenshot
content = content.replace(
    '''  globalHeader: {
    height: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F2',''',
    '''  globalHeader: {
    height: 64,
    backgroundColor: '#EFF6FF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(219, 234, 254, 0.6)','''
)

# ActiveTaskActionsRow with flexWrap: 'wrap'
content = content.replace(
    '''  activeTaskActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },''',
    '''  activeTaskActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },'''
)

# Chips rows with flexWrap: 'wrap'
content = content.replace(
    '''  myTasksChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },''',
    '''  myTasksChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },'''
)

content = content.replace(
    '''  historyChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },''',
    '''  historyChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },'''
)

# Touch targets: ensure action buttons have proper minHeight
content = content.replace(
    '''  actionBtnAccept: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#2163EB',
  },''',
    '''  actionBtnAccept: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: '#2163EB',
  },'''
)

content = content.replace(
    '''  actionBtnReject: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
  },''',
    '''  actionBtnReject: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
  },'''
)

content = content.replace(
    '''  actionBtnStartWork: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F59E0B',
  },''',
    '''  actionBtnStartWork: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: '#F59E0B',
  },'''
)

content = content.replace(
    '''  actionBtnComplete: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#16A36A',
  },''',
    '''  actionBtnComplete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: '#16A36A',
  },'''
)

content = content.replace(
    '''  activeTaskDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginLeft: 'auto',
  },''',
    '''  activeTaskDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginLeft: 'auto',
  },'''
)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Responsive overhaul applied successfully!')

