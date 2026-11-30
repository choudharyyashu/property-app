import json

with open(r'C:/Users/admin/.gemini/antigravity/brain/54c655f4-724e-4270-a689-467b0142fd3c/.system_generated/logs/transcript_full.jsonl', 'r', encoding='utf-8') as f:
    for idx, line in enumerate(f):
        if 'truncated for diff preview' in line:
            obj = json.loads(line)
            step = obj.get('step_index')
            m_type = obj.get('type')
            print(f'Line {idx}: step {step}, type {m_type}')
            calls = obj.get('tool_calls', [])
            for c in calls:
                print('   Call:', c.get('name'))
                if c.get('name') == 'edit_file':
                    print('   Target tail:', repr(c.get('args', {}).get('Target', '')[-100:]))
                    print('   Replacement tail:', repr(c.get('args', {}).get('Replacement', '')[-100:]))
                elif c.get('name') == 'write_file':
                    print('   Write path:', c.get('args', {}).get('Path'))

