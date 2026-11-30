files_to_fix = [
    ('src/components/wll/CollectionPaymentsModule.tsx', [
        ("router.push('/profile')", "router.push('/profile' as any)"),
        ("router.push('/notifications')", "router.push('/notifications' as any)"),
    ]),
    ('src/components/wll/CollectionPortal.tsx', [
        ("router.replace('/(auth)/login')", "router.replace('/(auth)/login' as any)"),
    ]),
    ('src/components/wll/CollectionProfileModule.tsx', [
        ("router.replace('/(auth)/login')", "router.replace('/(auth)/login' as any)"),
        ("router.push('/notifications')", "router.push('/notifications' as any)"),
    ]),
    ('src/components/wll/RentLedgerModule.tsx', [
        ("router.push('/profile')", "router.push('/profile' as any)"),
        ("router.push('/notifications')", "router.push('/notifications' as any)"),
    ]),
    ('src/components/wll/TenantInvoicesModule.tsx', [
        ("router.push('/profile')", "router.push('/profile' as any)"),
    ]),
]

for filepath, replacements in files_to_fix:
    with open(filepath, 'r', encoding='utf-8') as f:
        text = f.read()
    for old, new in replacements:
        text = text.replace(old, new)
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(text)
    print(f'Fixed casts in {filepath}')

