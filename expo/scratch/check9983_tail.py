import json

with open(r'C:/Users/admin/.gemini/antigravity/brain/54c655f4-724e-4270-a689-467b0142fd3c/.system_generated/logs/transcript_full.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        if '"step_index":9983' in line or '"step_index": 9983' in line:
            obj = json.loads(line)
            rep = obj['tool_calls'][0]['args']['Replacement']
            print('Length of replacement:', len(rep))
            print('Tail 200 chars:')
            print(repr(rep[-200:]))
            break

