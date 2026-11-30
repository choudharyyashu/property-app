import json

with open(r'C:/Users/admin/.gemini/antigravity/brain/54c655f4-724e-4270-a689-467b0142fd3c/.system_generated/logs/transcript_full.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        if '"step_index":2443' in line or '"step_index": 2443' in line:
            obj = json.loads(line)
            c = obj['tool_calls'][0]
            print('Step 2443 Target tail:', repr(c['args']['Target'][-300:]))
            print('Step 2443 Replacement tail:', repr(c['args']['Replacement'][-300:]))
            break

