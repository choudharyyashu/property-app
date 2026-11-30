import re

with open('src/components/wll/TenantPortal.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Let's inspect the target function in content
target_start = content.find('  // ==========================================================================\n  // PAGE 8: RESIDENT PROFILE\n  // ==========================================================================\n  function renderProfilePage()')
if target_start == -1:
    target_start = content.find('function renderProfilePage()')
print('Found target_start at:', target_start)

# End of function renderProfilePage()
# Look for:
#       </View>
#     );
#   }
# }
target_end_marker = '    );\n  }\n}'
target_end = content.find(target_end_marker, target_start)
if target_end == -1:
    print("Could not find target_end_marker")
else:
    print('Found target_end at:', target_end + len('    );\n  }'))

