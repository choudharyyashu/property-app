with open('owner_fin_main.html', 'r', encoding='utf-8') as f:
    text = f.read()

print('Length of owner_fin_main.html:', len(text))
for line in text.splitlines()[:50]:
    print(line)

