import os
import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

html_content = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>WhatsLandlord - Global Master Navigation Drawer</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
body {
  background: #0B132B;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 16px;
}
.mobile-frame {
  width: 380px;
  height: 820px;
  background: #0F172A;
  border-radius: 40px;
  box-shadow: 0 25px 60px rgba(0,0,0,0.5), 0 0 0 10px #1E293B;
  display: flex;
  position: relative;
  overflow: hidden;
}

/* Background preview of Dashboard */
.bg-screen {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, #1E293B 0%, #0F172A 100%);
  opacity: 0.35;
}

/* Slide-in Left Drawer (Exact match to media_1793772701477_27ffd029.jpg) */
.drawer-panel {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 78%;
  background: #FFFFFF;
  box-shadow: 4px 0 24px rgba(0,0,0,0.25);
  display: flex;
  flex-direction: column;
  padding: 44px 0 20px 0;
  z-index: 10;
}

/* User Profile Header */
.user-header {
  display: flex;
  align-items: center;
  padding: 0 18px 14px 18px;
  gap: 12px;
}
.avatar-circle {
  width: 44px;
  height: 44px;
  border-radius: 22px;
  background: #1E60EB;
  color: #FFFFFF;
  font-size: 20px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(30, 96, 235, 0.3);
}
.user-info {
  flex: 1;
  min-width: 0;
}
.user-name {
  font-size: 15.5px;
  font-weight: 800;
  color: #0F172A;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.role-badge {
  display: inline-block;
  background: #E0F2FE;
  color: #0284C7;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2.5px 8px;
  border-radius: 6px;
  margin-top: 3px;
}
.close-btn {
  font-size: 20px;
  color: #64748B;
  cursor: pointer;
  padding: 4px;
}

/* Menu Items Scroll */
.menu-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 6px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.menu-item {
  display: flex;
  align-items: center;
  padding: 9.5px 12px;
  border-radius: 10px;
  color: #334155;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  gap: 14px;
  text-decoration: none;
}
.menu-item.active {
  background: #E0F7FE;
  color: #0284C7;
  font-weight: 800;
}
.menu-icon {
  font-size: 18px;
  width: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.menu-label {
  flex: 1;
}
.pro-badge {
  background: #FEF3C7;
  border: 1px solid #FDE68A;
  color: #D97706;
  font-size: 10.5px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 6px;
  letter-spacing: 0.3px;
}
.chevron {
  color: #94A3B8;
  font-size: 16px;
  font-weight: 400;
}
.divider {
  height: 1px;
  background: #F1F5F9;
  margin: 10px 8px;
}

/* Logout button */
.logout-btn {
  margin: 10px 16px 4px 16px;
  background: #FEF2F2;
  border: 1px solid #FCA5A5;
  border-radius: 14px;
  padding: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #EF4444;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
}
</style>
</head>
<body>
<div class="mobile-frame">
  <div class="bg-screen"></div>

  <!-- Global Master Drawer -->
  <div class="drawer-panel">
    <!-- User Profile Header -->
    <div class="user-header">
      <div class="avatar-circle">A</div>
      <div class="user-info">
        <div class="user-name">Amalfi Arvelo castillo</div>
        <div class="role-badge">Property Manager</div>
      </div>
      <div class="close-btn">✕</div>
    </div>

    <!-- Scrollable Menu Items -->
    <div class="menu-scroll">
      <div class="menu-item active">
        <div class="menu-icon">🏠</div>
        <div class="menu-label">Overview</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">✨</div>
        <div class="menu-label">AI Assistant</div>
        <div class="pro-badge">✨ PRO</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">🏢</div>
        <div class="menu-label">Properties</div>
        <div class="chevron">›</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">👥</div>
        <div class="menu-label">Tenants</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">👤</div>
        <div class="menu-label">Owners</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">📄</div>
        <div class="menu-label">Leasing</div>
        <div class="chevron">›</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">🔨</div>
        <div class="menu-label">Maintenance</div>
        <div class="chevron">›</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">🧮</div>
        <div class="menu-label">Accounting</div>
        <div class="chevron">›</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">💳</div>
        <div class="menu-label">Rent & Payments</div>
        <div class="chevron">›</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">💬</div>
        <div class="menu-label">Communications</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">📁</div>
        <div class="menu-label">Documents</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">📊</div>
        <div class="menu-label">Reports</div>
      </div>

      <div class="divider"></div>

      <div class="menu-item">
        <div class="menu-icon">👤</div>
        <div class="menu-label">Profile</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">⚙️</div>
        <div class="menu-label">Settings</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon">🔔</div>
        <div class="menu-label">Notifications</div>
      </div>
    </div>

    <!-- Bottom Logout Button -->
    <div class="logout-btn">
      <span>↪</span>
      <span>Log Out</span>
    </div>
  </div>
</div>
</body>
</html>
"""

with open('global_drawer_master.html', 'w', encoding='utf-8') as f:
    f.write(html_content)

file_url = 'file:///' + os.path.abspath('global_drawer_master.html').replace('\\', '/')
out_ws = os.path.abspath('screenshot_global_drawer_master.png')
out_art = os.path.join(OUT_DIR, 'screenshot_global_drawer_master.png')

cmd = [
    CHROME,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=420,870',
    f'--screenshot={out_ws}',
    file_url,
]
print("Capturing screenshot_global_drawer_master.png...")
subprocess.run(cmd, check=True)
shutil.copy2(out_ws, out_art)
print(f"Saved: {out_art}")
