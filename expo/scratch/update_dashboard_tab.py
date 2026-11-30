filepath = 'src/app/(tabs)/dashboard.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add import
if "import { CollectionPortalContent }" not in content:
    content = content.replace(
        "import { TenantPortalContent } from '@/components/wll/TenantPortal';",
        "import { TenantPortalContent } from '@/components/wll/TenantPortal';\nimport { CollectionPortalContent } from '@/components/wll/CollectionPortal';"
    )
    print("Added CollectionPortalContent import!")

# 2. Add role handler
collection_block = """  if (activeDashboard === 'collection' || role === 'collection') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="dark" />
        <CollectionPortalContent />
      </SafeAreaView>
    );
  }"""

if "activeDashboard === 'collection'" not in content:
    content = content.replace(
        "  if (activeDashboard === 'tenant' || role === 'tenant') {",
        collection_block + "\n\n  if (activeDashboard === 'tenant' || role === 'tenant') {"
    )
    print("Added Collection handler to dashboard.tsx!")

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

