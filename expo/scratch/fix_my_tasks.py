file_path = r'src/components/wll/StaffPortal.tsx'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Fix handleConfirmReject -> handleSubmitRejection
content = content.replace('onPress={handleConfirmReject}', 'onPress={handleSubmitRejection}')

# 2. Add missing styles in styles
missing_styles = '''  taskWoPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  taskWoPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#334155',
  },
  taskStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  taskStatusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  taskPriorityPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  taskPriorityPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
'''

content = content.replace('  costColHalf: {\n    flex: 1,\n  },', '  costColHalf: {\n    flex: 1,\n  },\n' + missing_styles)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Fixes applied!')

