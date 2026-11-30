import json

with open(r'C:/Users/admin/.gemini/antigravity/brain/54c655f4-724e-4270-a689-467b0142fd3c/.system_generated/logs/transcript_full.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        if '"step_index":9009' in line or '"step_index": 9009' in line:
            obj = json.loads(line)
            for tc in obj.get('tool_calls', []):
                content = tc.get('args', {}).get('Content', '')
                print('Length of content:', len(content))
                print('End of content (last 1000 chars):')
                print(content[-1000:])
            break

