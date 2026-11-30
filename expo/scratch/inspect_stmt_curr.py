with open('scratch/current_renderStatements.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

print('Length of current_renderStatements:', len(text))
for line in text.splitlines()[:60]:
    print(line)

