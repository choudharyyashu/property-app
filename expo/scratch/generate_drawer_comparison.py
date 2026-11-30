import os
import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

uploaded_img = os.path.join(OUT_DIR, ".user_uploaded", "media_1793772701477_27ffd029.jpg")
target_img = os.path.join(OUT_DIR, "user_drawer_reference.jpg")
if os.path.exists(uploaded_img):
    shutil.copy2(uploaded_img, target_img)
    print("Copied user reference image!")

composite_html = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>WhatsLandlord - Master Navigation Drawer Comparison</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
body {
  background: #0B132B;
  color: #FFFFFF;
  padding: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}
.header-banner {
  text-align: center;
  max-width: 860px;
}
.title {
  font-size: 26px;
  font-weight: 900;
  color: #60A5FA;
  letter-spacing: -0.5px;
}
.subtitle {
  font-size: 13.5px;
  color: #94A3B8;
  margin-top: 6px;
}
.screens-row {
  display: flex;
  gap: 28px;
  justify-content: center;
  flex-wrap: wrap;
}
.screen-card {
  display: flex;
  flex-direction: column;
  align-items: center;
}
iframe, img {
  width: 390px;
  height: 820px;
  border-radius: 40px;
  box-shadow: 0 25px 60px rgba(0,0,0,0.5);
  object-fit: cover;
  border: none;
}
.label {
  font-size: 13.5px;
  font-weight: 800;
  color: #E2E8F0;
  margin-top: 12px;
  letter-spacing: 0.3px;
}
</style>
</head>
<body>
<div class="header-banner">
  <div class="title">Global Master Navigation Drawer – Unified Across All Features</div>
  <div class="subtitle">Exact match to requested UI: Avatar, Amalfi Arvelo castillo, Role pill, All 15 features & Log Out • Accessible from everywhere</div>
</div>
<div class="screens-row">
  <div class="screen-card">
    <img src="user_drawer_reference.jpg" alt="User Reference Drawer" />
    <div class="label">1. Your Reference Design (Uploaded)</div>
  </div>
  <div class="screen-card">
    <iframe src="global_drawer_master.html"></iframe>
    <div class="label">2. Live Mobile Implementation (Opens on All Screens)</div>
  </div>
</div>
</body>
</html>
"""

with open('drawer_comparison_composite.html', 'w', encoding='utf-8') as f:
    f.write(composite_html)

file_url = 'file:///' + os.path.abspath('drawer_comparison_composite.html').replace('\\', '/')
out_ws = os.path.abspath('screenshot_drawer_comparison_composite.png')
out_art = os.path.join(OUT_DIR, 'screenshot_drawer_comparison_composite.png')

cmd = [
    CHROME,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=960,960',
    f'--screenshot={out_ws}',
    file_url,
]
print("Capturing screenshot_drawer_comparison_composite.png...")
subprocess.run(cmd, check=True)
shutil.copy2(out_ws, out_art)
print(f"Saved: {out_art}")
