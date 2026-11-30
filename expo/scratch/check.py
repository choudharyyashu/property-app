import json

with open(r'C:/Users/admin/.gemini/antigravity/brain/54c655f4-724e-4270-a689-467b0142fd3c/.system_generated/logs/transcript_full.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        for pat in ["'w'", '"w"', "'a'", '"a"']:
            if 'OwnerPortal.tsx' in line and pat in line:
                try:
                    obj = json.loads(line)
                    print('Step:', obj.get('step_index'), 'source:', obj.get('source'), 'type:', obj.get('type'))
                    if obj.get('tool_calls'):
                        for tc in obj['tool_calls']:
                            print('   Tool:', tc.get('name'))
                            cmd = tc.get('args', {}).get('CommandLine', '')
                            if cmd:
                                print('   Cmd:', cmd[:150])
                except Exception:
                    pass
                break

