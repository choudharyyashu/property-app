import subprocess
import shutil

with open('tenant_more_capture.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace body/scroll-wrap or add a style tag to scroll down
scrolled_style = """
<style>
.scroll-wrap {
    transform: translateY(-260px) !important;
}
</style>
</head>
"""
html_scrolled = html.replace('</head>', scrolled_style)

with open('tenant_more_bottom.html', 'w', encoding='utf-8') as f:
    f.write(html_scrolled)

import os
import subprocess
import shutil

cwd = os.getcwd()
out_png_workspace = os.path.join(cwd, 'screenshot_tenant_more_bottom.png')
out_png_artifact = r'C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c\screenshot_tenant_more_bottom.png'

with open('tenant_more_capture.html', 'r', encoding='utf-8') as f:
    html = f.read()

scrolled_style = """
<style>
.scroll-area {
    margin-top: -380px !important;
}
</style>
</head>
"""
html_scrolled = html.replace('</head>', scrolled_style)

html_path = os.path.join(cwd, 'tenant_more_bottom.html')
with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html_scrolled)

file_url = f"file:///{os.path.abspath(html_path).replace(os.sep, '/')}"

cmd = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=412,890',
    f'--screenshot={out_png_workspace}',
    file_url,
]
subprocess.run(cmd, check=True)
shutil.copy2(out_png_workspace, out_png_artifact)
print('Scrolled screenshot successfully captured and copied to brain!')


