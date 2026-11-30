import json

with open(r'C:/Users/admin/.gemini/antigravity/brain/54c655f4-724e-4270-a689-467b0142fd3c/.system_generated/logs/transcript_full.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        if 'screenshot_owner_financials_main.png' in line:
            obj = json.loads(line)
            if obj.get('tool_calls'):
                for tc in obj['tool_calls']:
                    print('Tool:', tc.get('name'))
                    print('Cmd:', tc.get('args', {}).get('CommandLine'))
                    print('---')

