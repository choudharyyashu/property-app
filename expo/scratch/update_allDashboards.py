import re

filepath = 'src/components/wll/dashboards/AllDashboards.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

old_dash_id = """export type DashboardId =
  | 'tenant'
  | 'property_manager'
  | 'staff'
  | 'owner'
  | 'super_admin';"""

new_dash_id = """export type DashboardId =
  | 'super_admin'
  | 'property_manager'
  | 'owner'
  | 'tenant'
  | 'staff'
  | 'collection';"""

if old_dash_id in content:
    content = content.replace(old_dash_id, new_dash_id)
    print("Updated DashboardId type in AllDashboards.tsx!")

collection_meta = """  {
    id: 'collection',
    category: 'role_based',
    title: 'Collection Portal',
    subtitle: 'Overdue rent track, recovery analytics & notices',
    icon: 'wallet',
    color: '#DC2626',
    badge: 'Finance / Recovery',
    roleOrDept: 'Collection Portal',
  },"""

if "id: 'collection'" not in content:
    content = content.replace(
        "ALL_DASHBOARDS: DashboardMeta[] = [",
        "ALL_DASHBOARDS: DashboardMeta[] = [\n" + collection_meta
    )
    print("Added Collection Portal to ALL_DASHBOARDS!")

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

