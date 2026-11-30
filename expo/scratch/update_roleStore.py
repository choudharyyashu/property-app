import re

filepath = 'src/store/roleStore.ts'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

old_roles = """export type AppUserRole =
  | 'tenant'
  | 'property_manager'
  | 'staff'
  | 'owner'
  | 'super_admin'
  | 'admin';"""

new_roles = """export type AppUserRole =
  | 'super_admin'
  | 'property_manager'
  | 'owner'
  | 'tenant'
  | 'staff'
  | 'collection'
  | 'admin';"""

if old_roles in content:
    content = content.replace(old_roles, new_roles)
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Updated AppUserRole in roleStore.ts!")
else:
    print("old_roles not found directly")

