with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

start = None
end = None
for idx, line in enumerate(lines):
    if 'function renderStatementsPage()' in line:
        start = idx
    if 'function renderDistributionsPage()' in line and start is not None:
        end = idx
        break

print(f"renderStatementsPage from line {start+1} to {end+1}")
with open('scratch/current_renderStatements.tsx', 'w', encoding='utf-8') as out:
    out.writelines(lines[start:end])
print("Wrote to scratch/current_renderStatements.tsx")

