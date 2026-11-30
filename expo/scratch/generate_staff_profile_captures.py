import os
import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

# 1. Staff Profile (View Mode)
html_profile_view = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
body { width: 412px; height: 890px; margin: 0; padding: 0; overflow: hidden; background: #EFF6FF; display: flex; flex-direction: column; }
.status-bar { height: 38px; padding: 10px 20px 0 20px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 700; color: #172B4D; background: #FFFFFF; border-bottom: 1px solid #DCE6F2; }
.header { height: 62px; background: #FFFFFF; border-bottom: 1px solid #DCE6F2; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; }
.header-left { display: flex; align-items: center; gap: 10px; }
.header-icon { width: 36px; height: 36px; border-radius: 10px; background: #EFF6FF; border: 1px solid #DCE6F2; display: flex; align-items: center; justify-content: center; font-size: 18px; color: #2163EB; font-weight: 800; }
.brand-title { font-size: 15.5px; font-weight: 800; color: #172B4D; letter-spacing: -0.3px; }
.header-sub { font-size: 9.5px; font-weight: 800; color: #2163EB; letter-spacing: 0.6px; margin-top: 1px; }
.header-right { display: flex; align-items: center; gap: 8px; }
.ctrl-btn { width: 34px; height: 34px; border-radius: 9px; background: #F1F5F9; border: 1px solid #DCE6F2; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: #172B4D; position: relative; }
.notif-badge { position: absolute; top: -3px; right: -3px; background: #EF4444; width: 14px; height: 14px; border-radius: 7px; color: #FFF; font-size: 8.5px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
.lang-badge { display: flex; align-items: center; gap: 3px; font-size: 11px; font-weight: 800; color: #172B4D; padding: 6px 9px; background: #F1F5F9; border-radius: 9px; border: 1px solid #DCE6F2; }
.avatar-circle { width: 34px; height: 34px; border-radius: 17px; background: #2163EB; color: #FFF; font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; }

.scroll-area { flex: 1; overflow-y: auto; padding: 14px 16px 20px 16px; display: flex; flex-direction: column; gap: 14px; }
.scroll-area::-webkit-scrollbar { display: none; }

/* Page Header */
.page-title { font-size: 22px; font-weight: 800; color: #172B4D; letter-spacing: -0.4px; }
.page-sub { font-size: 12px; color: #64748B; margin-top: 3px; }

/* 3 Performance Metric Cards */
.perf-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.perf-card { background: #FFFFFF; border-radius: 18px; border: 1px solid #DCE6F2; padding: 14px 8px; box-shadow: 0 4px 12px rgba(33, 99, 235, 0.04); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.perf-icon { width: 38px; height: 38px; border-radius: 19px; display: flex; align-items: center; justify-content: center; font-size: 16px; margin-bottom: 8px; }
.perf-lbl { font-size: 9px; font-weight: 800; color: #64748B; letter-spacing: 0.5px; }
.perf-val { font-size: 18px; font-weight: 800; margin-top: 4px; }

/* Main Profile Card */
.main-profile-card { background: #FFFFFF; border-radius: 20px; border: 1px solid #DCE6F2; padding: 16px; box-shadow: 0 4px 16px rgba(0,0,0,0.04); display: flex; flex-direction: column; gap: 16px; }

/* Left Tech Section */
.tech-profile-box { display: flex; flex-direction: column; align-items: center; text-align: center; padding-bottom: 14px; border-bottom: 1px solid #F1F5F9; }
.avatar-wrap { position: relative; width: 84px; height: 84px; margin-bottom: 8px; }
.avatar-img-circle { width: 84px; height: 84px; border-radius: 42px; background: #EFF6FF; border: 2px solid #2163EB; display: flex; align-items: center; justify-content: center; font-size: 38px; }
.live-dot { position: absolute; bottom: 2px; right: 4px; width: 16px; height: 16px; border-radius: 8px; background: #16A36A; border: 2.5px solid #FFFFFF; }
.tech-name { font-size: 17px; font-weight: 800; color: #172B4D; }
.tech-spec { font-size: 12px; color: #64748B; margin-top: 3px; display: flex; align-items: center; justify-content: center; gap: 5px; }
.duty-status-row { display: flex; align-items: center; justify-content: space-between; width: 100%; margin-top: 12px; padding: 0 4px; font-size: 12px; }
.duty-status-lbl { color: #64748B; font-weight: 700; }
.duty-status-val { font-weight: 800; color: #16A36A; }
.clock-toggle-btn { width: 100%; margin-top: 10px; background: #FEF2F2; border: 1px solid #FCA5A5; border-radius: 12px; padding: 10px; display: flex; align-items: center; justify-content: center; gap: 7px; color: #EF4444; font-size: 12px; font-weight: 800; }

/* Right Credentials Section */
.cred-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.cred-title { font-size: 12px; font-weight: 800; color: #172B4D; letter-spacing: 0.6px; }
.cred-btns { display: flex; gap: 6px; }
.btn-action { display: flex; align-items: center; gap: 4px; padding: 5px 9px; border-radius: 8px; font-size: 11px; font-weight: 700; background: #FFFFFF; border: 1px solid #2163EB; color: #2163EB; }
.btn-action.amber { border-color: #D97706; color: #D97706; }

/* Credential Items List */
.cred-list { display: flex; flex-direction: column; gap: 11px; }
.cred-item { display: flex; gap: 12px; align-items: flex-start; }
.cred-icon { width: 30px; height: 30px; border-radius: 8px; background: #EFF6FF; display: flex; align-items: center; justify-content: center; font-size: 14px; color: #2163EB; margin-top: 1px; }
.cred-field-lbl { font-size: 9.5px; font-weight: 800; color: #64748B; letter-spacing: 0.5px; }
.cred-field-val { font-size: 12.5px; font-weight: 700; color: #172B4D; margin-top: 2px; }
.locked-badge { display: inline-flex; align-items: center; gap: 3px; background: #FEF3C7; border: 1px solid #FDE68A; border-radius: 5px; padding: 2px 6px; font-size: 9.5px; font-weight: 800; color: #D97706; margin-left: 6px; }

/* Bottom Nav */
.bottom-bar { height: 68px; background: #FFFFFF; border-top: 1px solid #DCE6F2; display: flex; align-items: center; justify-content: space-around; padding-bottom: 8px; }
.tab-item { display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 10.5px; font-weight: 700; color: #64748B; flex: 1; }
.tab-item.active { color: #2163EB; }
.tab-icon { font-size: 18px; }
</style>
</head>
<body>
<div class="status-bar">
  <span>9:41</span>
  <span>••• 5G 100%</span>
</div>

<div class="header">
  <div class="header-left">
    <div class="header-icon">🏢</div>
    <div>
      <div class="brand-title">Staff Portal</div>
      <div class="header-sub">WELCOME BACK, MARCUS VANCE</div>
    </div>
  </div>
  <div class="header-right">
    <div class="ctrl-btn">
      🔔
      <div class="notif-badge">3</div>
    </div>
    <div class="lang-badge">
      <span>🇺🇸</span>
      <span>EN ∨</span>
    </div>
    <div class="avatar-circle">MV</div>
  </div>
</div>

<div class="scroll-area">
  <!-- Page Title -->
  <div>
    <div class="page-title">My Profile</div>
    <div class="page-sub">View your technician credentials, specialty ratings, and work statistics.</div>
  </div>

  <!-- 3 Performance Metric Cards -->
  <div class="perf-row">
    <div class="perf-card">
      <div class="perf-icon" style="background:#ECFDF5; color:#16A36A;">✔️</div>
      <div class="perf-lbl">COMPLETED JOBS</div>
      <div class="perf-val" style="color:#16A36A;">142</div>
    </div>

    <div class="perf-card">
      <div class="perf-icon" style="background:#EFF6FF; color:#2163EB;">⏱️</div>
      <div class="perf-lbl">AVG RESPONSE TIME</div>
      <div class="perf-val" style="color:#2163EB;">38 Min</div>
    </div>

    <div class="perf-card">
      <div class="perf-icon" style="background:#FEF3C7; color:#F59E0B;">⭐</div>
      <div class="perf-lbl">CUSTOMER RATING</div>
      <div class="perf-val" style="color:#D97706;">4.92 / 5.0</div>
    </div>
  </div>

  <!-- Main Profile & Credentials Card -->
  <div class="main-profile-card">
    <!-- Left Section: Tech Avatar & Attendance -->
    <div class="tech-profile-box">
      <div class="avatar-wrap">
        <div class="avatar-img-circle">👨‍🔧</div>
        <div class="live-dot"></div>
      </div>
      <div class="tech-name">Marcus Vance</div>
      <div class="tech-spec">
        <span>💼</span>
        <span>Senior Maintenance Lead</span>
      </div>
      <div class="duty-status-row">
        <span class="duty-status-lbl">Duty Status:</span>
        <span class="duty-status-val">On Duty & Active</span>
      </div>
      <div class="clock-toggle-btn">
        <span>⏻</span>
        <span>Clock Out / Go Offline</span>
      </div>
    </div>

    <!-- Right Section: Credentials (View Mode) -->
    <div>
      <div class="cred-header">
        <span class="cred-title">PROFESSIONAL CREDENTIALS</span>
        <div class="cred-btns">
          <div class="btn-action">
            <span>✏️</span>
            <span>Edit Profile</span>
          </div>
          <div class="btn-action amber">
            <span>🔑</span>
            <span>Reset Password</span>
          </div>
        </div>
      </div>

      <div class="cred-list">
        <div class="cred-item">
          <div class="cred-icon">👤</div>
          <div>
            <div class="cred-field-lbl">FULL NAME</div>
            <div class="cred-field-val">Marcus Vance</div>
          </div>
        </div>

        <div class="cred-item">
          <div class="cred-icon">✉️</div>
          <div>
            <div class="cred-field-lbl">EMAIL ADDRESS</div>
            <div class="cred-field-val">
              <span>marcus.vance@apexpm.com</span>
              <span class="locked-badge">🔒 Locked</span>
            </div>
          </div>
        </div>

        <div class="cred-item">
          <div class="cred-icon">🛡️</div>
          <div>
            <div class="cred-field-lbl">SECURITY ROLE</div>
            <div class="cred-field-val">Maintenance Staff</div>
          </div>
        </div>

        <div class="cred-item">
          <div class="cred-icon">📍</div>
          <div>
            <div class="cred-field-lbl">ASSIGNED PROPERTIES</div>
            <div class="cred-field-val">Sunset Villas, Apex Heights, Lakeside</div>
          </div>
        </div>

        <div class="cred-item">
          <div class="cred-icon">📅</div>
          <div>
            <div class="cred-field-lbl">JOINED DATE</div>
            <div class="cred-field-val">January 15th, 2023</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Bottom Navigation Bar -->
<div class="bottom-bar">
  <div class="tab-item">
    <span class="tab-icon">🏠</span>
    <span>Dashboard</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">📋</span>
    <span>My Tasks</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">⏱️</span>
    <span>History</span>
  </div>
  <div class="tab-item active">
    <span class="tab-icon">👤</span>
    <span>Profile</span>
  </div>
</div>
</body>
</html>
"""

# 2. Staff Profile (Edit Mode)
html_profile_edit = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
body { width: 412px; height: 890px; margin: 0; padding: 0; overflow: hidden; background: #EFF6FF; display: flex; flex-direction: column; }
.status-bar { height: 38px; padding: 10px 20px 0 20px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 700; color: #172B4D; background: #FFFFFF; border-bottom: 1px solid #DCE6F2; }
.header { height: 62px; background: #FFFFFF; border-bottom: 1px solid #DCE6F2; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; }
.header-left { display: flex; align-items: center; gap: 10px; }
.header-icon { width: 36px; height: 36px; border-radius: 10px; background: #EFF6FF; border: 1px solid #DCE6F2; display: flex; align-items: center; justify-content: center; font-size: 18px; color: #2163EB; font-weight: 800; }
.brand-title { font-size: 15.5px; font-weight: 800; color: #172B4D; }
.header-sub { font-size: 9.5px; font-weight: 800; color: #2163EB; }
.avatar-circle { width: 34px; height: 34px; border-radius: 17px; background: #2163EB; color: #FFF; font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; }

.scroll-area { flex: 1; overflow-y: auto; padding: 14px 16px 20px 16px; display: flex; flex-direction: column; gap: 14px; }
.scroll-area::-webkit-scrollbar { display: none; }

.page-title { font-size: 22px; font-weight: 800; color: #172B4D; }
.page-sub { font-size: 12px; color: #64748B; margin-top: 3px; }

/* Alert Banner */
.alert-banner { display: flex; align-items: center; gap: 8px; background: #ECFDF5; border: 1px solid #A7F3D0; padding: 12px; border-radius: 12px; font-size: 12.5px; font-weight: 700; color: #16A36A; }

/* Main Card */
.main-profile-card { background: #FFFFFF; border-radius: 20px; border: 1px solid #DCE6F2; padding: 18px; box-shadow: 0 4px 16px rgba(0,0,0,0.04); display: flex; flex-direction: column; gap: 12px; }
.form-title { font-size: 14px; font-weight: 800; color: #172B4D; margin-bottom: 4px; }
.input-lbl { font-size: 11px; font-weight: 700; color: #172B4D; }
.input-box { background: #F8FAFC; border: 1px solid #DCE6F2; border-radius: 10px; padding: 10px 12px; font-size: 13px; color: #172B4D; width: 100%; font-weight: 600; }
.input-disabled { background: #F1F5F9; color: #64748B; display: flex; justify-content: space-between; align-items: center; }
.helper-txt { font-size: 10.5px; color: #64748B; font-style: italic; margin-top: -4px; margin-bottom: 2px; }

.btn-row { display: flex; gap: 10px; margin-top: 8px; }
.btn-cancel { flex: 1; padding: 11px; border-radius: 10px; background: #F1F5F9; border: 1px solid #CBD5E1; color: #475569; font-size: 12.5px; font-weight: 700; text-align: center; }
.btn-save { flex: 1.6; padding: 11px; border-radius: 10px; background: #2163EB; color: #FFFFFF; font-size: 12.5px; font-weight: 800; text-align: center; border: none; display: flex; align-items: center; justify-content: center; gap: 6px; }

/* Bottom Nav */
.bottom-bar { height: 68px; background: #FFFFFF; border-top: 1px solid #DCE6F2; display: flex; align-items: center; justify-content: space-around; padding-bottom: 8px; }
.tab-item { display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 10.5px; font-weight: 700; color: #64748B; flex: 1; }
.tab-item.active { color: #2163EB; }
.tab-icon { font-size: 18px; }
</style>
</head>
<body>
<div class="status-bar">
  <span>9:41</span>
  <span>••• 5G 100%</span>
</div>

<div class="header">
  <div class="header-left">
    <div class="header-icon">🏢</div>
    <div>
      <div class="brand-title">Staff Portal</div>
      <div class="header-sub">WELCOME BACK, MARCUS VANCE</div>
    </div>
  </div>
  <div class="avatar-circle">MV</div>
</div>

<div class="scroll-area">
  <div>
    <div class="page-title">My Profile</div>
    <div class="page-sub">Mode 2: Edit Profile Details</div>
  </div>

  <div class="alert-banner">
    <span>✓</span>
    <span>Staff profile updated successfully.</span>
  </div>

  <div class="main-profile-card">
    <div class="form-title">✏️ Edit Technician Credentials</div>

    <div class="input-lbl">Full Name *</div>
    <input class="input-box" value="Marcus Vance" />

    <div class="input-lbl">Contact Phone *</div>
    <input class="input-box" value="(512) 555-0199" />

    <div class="input-lbl">Specialist Area / Title *</div>
    <input class="input-box" value="Senior Maintenance Lead" />

    <div class="input-lbl">Email Address (Locked 🔒)</div>
    <div class="input-box input-disabled">
      <span>marcus.vance@apexpm.com</span>
      <span>🔒</span>
    </div>
    <div class="helper-txt">Email cannot be changed for security & audit logs.</div>

    <div class="btn-row">
      <div class="btn-cancel">Cancel</div>
      <div class="btn-save">
        <span>✓</span>
        <span>Save Profile Changes</span>
      </div>
    </div>
  </div>
</div>

<div class="bottom-bar">
  <div class="tab-item">
    <span class="tab-icon">🏠</span>
    <span>Dashboard</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">📋</span>
    <span>My Tasks</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">⏱️</span>
    <span>History</span>
  </div>
  <div class="tab-item active">
    <span class="tab-icon">👤</span>
    <span>Profile</span>
  </div>
</div>
</body>
</html>
"""

screens = [
    ("staff_profile_view.html", "screenshot_staff_profile.png", html_profile_view),
    ("staff_profile_edit.html", "screenshot_staff_profile_edit.png", html_profile_edit),
]

for html_file, out_png, content in screens:
    with open(html_file, 'w', encoding='utf-8') as f:
        f.write(content)

    file_url = 'file:///' + os.path.abspath(html_file).replace('\\', '/')
    out_png_workspace = os.path.abspath(out_png)
    out_png_artifact = os.path.join(OUT_DIR, out_png)

    cmd = [
        CHROME,
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--window-size=412,890',
        f'--screenshot={out_png_workspace}',
        file_url,
    ]
    print(f'Capturing {out_png}...')
    subprocess.run(cmd, check=True)
    shutil.copy2(out_png_workspace, out_png_artifact)
    print(f'Captured and copied: {out_png}')

print('Profile captures generated successfully!')

