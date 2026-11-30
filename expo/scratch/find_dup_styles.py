import re

with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

styles_match = re.search(r'const styles = StyleSheet\.create\(\{([\s\S]*)\}\);', text)
if styles_match:
    styles_block = styles_match.group(1)
    
    # Find all property names at top level of styles
    props = re.findall(r'^\s*([a-zA-Z0-9_]+)\s*:\s*\{', styles_block, re.MULTILINE)
    
    counts = {}
    for p in props:
        counts[p] = counts.get(p, 0) + 1
        
    dups = {p: c for p, c in counts.items() if c > 1}
    print("Duplicate style keys found:", dups)
else:
    print("Styles block not found")

