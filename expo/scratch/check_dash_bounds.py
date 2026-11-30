with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

start = text.find('function renderDashboardPage()')
end = text.find('function renderPropertiesPage()')
print('start:', start, 'end:', end)
print('Length of renderDashboardPage:', end - start)

