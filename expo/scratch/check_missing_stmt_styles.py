import re

with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

styles_start = text.find('const styles = StyleSheet.create({')
styles_block = text[styles_start:]

defined_styles = set(re.findall(r'^\s*([a-zA-Z0-9_]+)\s*:\s*\{', styles_block, re.MULTILINE))

render_start = text.find('function renderStatementsPage()')
render_end = text.find('function renderDistributionsPage()', render_start)
render_text = text[render_start:render_end]

used_styles = set(re.findall(r'styles\.([a-zA-Z0-9_]+)', render_text))

missing = used_styles - defined_styles
print('Missing styles in styles object for renderStatementsPage:', sorted(missing))

