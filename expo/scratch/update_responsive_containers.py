with open('src/components/wll/TenantPortal.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update heroContentContainer
content = content.replace(
"""  heroContentContainer: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 12 : 8,
  },""",
"""  heroContentContainer: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 12 : 8,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },"""
)

# 2. Update mainScrollContent
content = content.replace(
"""  mainScrollContent: {
    padding: 16,
    paddingBottom: 110,
  },""",
"""  mainScrollContent: {
    padding: 16,
    paddingBottom: 110,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },"""
)

# 3. Update tenantSubHeaderBar
content = content.replace(
"""  tenantSubHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 14 : 10,
    paddingBottom: 12,
    backgroundColor: '#EFF6FF',
  },""",
"""  tenantSubHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 14 : 10,
    paddingBottom: 12,
    backgroundColor: '#EFF6FF',
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },"""
)

with open('src/components/wll/TenantPortal.tsx', 'w', encoding='utf-8', newline='\n') as f:
    f.write(content)

print("Successfully applied responsive container enhancements!")

