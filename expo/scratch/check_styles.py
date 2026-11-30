import re

with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

render_lines = lines[3986:4640]
render_text = ''.join(render_lines)

used_styles = set(re.findall(r'styles\.([a-zA-Z0-9_]+)', render_text))
print('Styles used in renderStatementsPage:', sorted(used_styles))

full_text = ''.join(lines)
styles_match = re.search(r'const styles = StyleSheet\.create\(\{([\s\S]*)\}\);', full_text)
if styles_match:
    styles_block = styles_match.group(1)
    defined_styles = set(re.findall(r'([a-zA-Z0-9_]+)\s*:\s*\{', styles_block))
    missing = used_styles - defined_styles
    print('Missing styles in styles object:', missing)
else:
    print('Could not find styles definition')

