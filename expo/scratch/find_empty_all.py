import json

with open(r'C:/Users/admin/.gemini/antigravity/brain/54c655f4-724e-4270-a689-467b0142fd3c/.system_generated/logs/transcript_full.jsonl', 'r', encoding='utf-8') as f:
    for line in f:
        if 'emptyStateBox' in line:
            obj = json.loads(line)
            step = obj.get('step_index')
            source = obj.get('source')
            calls = obj.get('tool_calls', [])
            for c in calls:
                print(f"Step {step} ({source}): tool {c.get('name')}")
                if c.get('name') == 'run_command':
                    print('   ', c.get('args', {}).get('CommandLine', '')[:100])
                if c.get('name') in ['write_file', 'edit_file']:
                    print('   ', c.get('name'), c.get('args', {}).get('Path'))

