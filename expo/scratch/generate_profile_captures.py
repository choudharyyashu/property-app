import os
import shutil
import subprocess

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

# 1. Overview Screen HTML (Matching media_1793616926633_2770728b.jpg)
html_overview = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=414, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>WhatsLandlord - User Profile & Security</title>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
  body {
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #EAF5FF;
    color: #102A5C;
    width: 414px;
    height: 896px;
    overflow-x: hidden;
    overflow-y: auto;
    position: relative;
    margin: 0 auto;
  }

  /* Status Bar */
  .status-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 22px 4px 22px;
    font-size: 13px;
    font-weight: 700;
    color: #102A5C;
  }
  .status-icons {
    display: flex;
    gap: 6px;
    font-size: 11px;
    align-items: center;
  }

  /* Top Header */
  .top-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 18px 10px 18px;
  }
  .menu-btn {
    width: 40px;
    height: 40px;
    background: #E1EFFF;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #1677F9;
    font-size: 18px;
  }
  .brand-logo {
    font-size: 22px;
    font-weight: 800;
    color: #1677F9;
    letter-spacing: -0.4px;
  }
  .header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .notif-btn {
    width: 38px;
    height: 38px;
    background: #FFFFFF;
    border: 1px solid #D9EAFE;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #102A5C;
    position: relative;
    box-shadow: 0 1px 3px rgba(16,42,92,0.04);
  }
  .notif-badge {
    position: absolute;
    top: -4px;
    right: -4px;
    background: #EF4444;
    color: #fff;
    font-size: 9px;
    font-weight: 800;
    padding: 1px 5px;
    border-radius: 10px;
    border: 1.5px solid #FFFFFF;
  }
  .avatar-btn {
    width: 38px;
    height: 38px;
    background: #1677F9;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
    font-size: 16px;
    border: 2px solid #FFFFFF;
    box-shadow: 0 2px 6px rgba(22,119,249,0.25);
  }

  .content {
    padding: 0 16px 90px 16px;
  }

  /* Title */
  .title-section {
    margin-bottom: 12px;
  }
  .title-section h1 {
    font-size: 24px;
    font-weight: 800;
    color: #102A5C;
    letter-spacing: -0.5px;
  }
  .title-section p {
    font-size: 12.5px;
    color: #64748B;
    margin-top: 2px;
  }

  /* Profile Header Card */
  .profile-header-card {
    background: #FFFFFF;
    border: 1px solid #D9EAFE;
    border-radius: 18px;
    padding: 16px;
    display: flex;
    align-items: center;
    gap: 14px;
    box-shadow: 0 2px 8px rgba(16,42,92,0.04);
    margin-bottom: 14px;
  }
  .avatar-wrap {
    position: relative;
  }
  .avatar-box {
    width: 82px;
    height: 82px;
    background: #E0F2FE;
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #1677F9;
    font-size: 44px;
  }
  .verified-badge {
    position: absolute;
    bottom: -2px;
    right: -2px;
    width: 22px;
    height: 22px;
    background: #16A34A;
    border-radius: 50%;
    border: 2px solid #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
    font-size: 11px;
  }
  .profile-info {
    flex: 1;
  }
  .profile-name {
    font-size: 18px;
    font-weight: 800;
    color: #102A5C;
    margin-bottom: 4px;
  }
  .role-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: #EFF6FF;
    border: 1px solid #BFDBFE;
    border-radius: 8px;
    padding: 3px 8px;
    color: #1677F9;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    margin-bottom: 6px;
  }
  .email-line {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 600;
    color: #102A5C;
    margin-bottom: 4px;
  }
  .meta-line {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 600;
    color: #102A5C;
  }
  .meta-divider {
    color: #CBD5E1;
    margin: 0 4px;
  }

  /* 3 Tabs */
  .tabs-row {
    display: flex;
    gap: 8px;
    margin-bottom: 14px;
  }
  .tab-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background: #FFFFFF;
    border: 1px solid #DCE6F2;
    border-radius: 12px;
    padding: 10px 0;
    font-size: 12px;
    font-weight: 700;
    color: #102A5C;
  }
  .tab-btn.active {
    background: #1677F9;
    border-color: #1677F9;
    color: #FFFFFF;
    box-shadow: 0 2px 6px rgba(22,119,249,0.25);
  }
  .tab-btn.active i {
    color: #FFFFFF !important;
  }

  /* Overview Card */
  .overview-card {
    background: #FFFFFF;
    border: 1px solid #D9EAFE;
    border-radius: 16px;
    padding: 14px 16px;
    margin-bottom: 12px;
    box-shadow: 0 2px 8px rgba(16,42,92,0.04);
  }
  .card-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #F1F5F9;
    padding-bottom: 10px;
    margin-bottom: 10px;
  }
  .card-title-left {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13.5px;
    font-weight: 800;
    color: #102A5C;
  }
  .title-icon {
    width: 26px;
    height: 26px;
    background: #1677F9;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
    font-size: 12px;
  }
  .title-icon.green {
    background: #10B981;
  }
  .card-edit-btn {
    background: #FFFFFF;
    border: 1px solid #BFDBFE;
    border-radius: 8px;
    padding: 4px 10px;
    color: #1677F9;
    font-size: 11.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  /* 2x3 Grid */
  .grid-row {
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid #F8FAFC;
    padding: 8px 0;
  }
  .grid-row:last-child {
    border-bottom: none;
  }
  .grid-col {
    flex: 1;
  }
  .field-lbl {
    font-size: 10px;
    font-weight: 600;
    color: #64748B;
    margin-bottom: 2px;
  }
  .field-val {
    font-size: 12.5px;
    font-weight: 700;
    color: #102A5C;
    display: flex;
    align-items: center;
    gap: 5px;
  }

  /* Status Rows */
  .status-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid #F8FAFC;
    font-size: 12.5px;
    font-weight: 600;
    color: #102A5C;
  }
  .pill-green {
    background: #DCFCE7;
    color: #16A34A;
    font-size: 11px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .pill-blue {
    background: #EFF6FF;
    color: #1677F9;
    font-size: 11px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .change-pass-btn {
    width: 100%;
    background: #EFF6FF;
    border: 1px solid #BFDBFE;
    border-radius: 10px;
    padding: 9px;
    color: #1677F9;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    margin-top: 10px;
  }

  /* Security Banner */
  .security-banner {
    background: #EFF6FF;
    border: 1px solid #BFDBFE;
    border-radius: 14px;
    padding: 12px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 14px;
  }
  .banner-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .shield-circle {
    width: 32px;
    height: 32px;
    background: #1677F9;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
    font-size: 15px;
  }
  .banner-title {
    font-size: 12px;
    font-weight: 700;
    color: #102A5C;
  }
  .banner-sub {
    font-size: 10.5px;
    color: #64748B;
    margin-top: 2px;
  }

  /* Fixed Bottom Nav */
  .bottom-nav {
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 414px;
    background: #FFFFFF;
    border-top: 1px solid #D9EAFE;
    display: flex;
    justify-content: space-around;
    padding: 6px 0 12px 0;
    box-shadow: 0 -3px 12px rgba(16,42,92,0.06);
    z-index: 100;
  }
  .nav-tab {
    display: flex;
    flex-direction: column;
    align-items: center;
    color: #64748B;
    font-size: 10px;
    font-weight: 600;
    gap: 3px;
  }
  .nav-tab i {
    font-size: 18px;
  }
  .nav-tab.active {
    color: #1677F9;
    font-weight: 800;
  }
  .active-pill {
    width: 38px;
    height: 28px;
    background: #1677F9;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
  }
  .active-pill i {
    font-size: 14px;
  }
</style>
</head>
<body>

  <!-- Status Bar -->
  <div class="status-bar">
    <span>9:41</span>
    <div class="status-icons">
      <i class="fa-solid fa-signal"></i>
      <i class="fa-solid fa-wifi"></i>
      <i class="fa-solid fa-battery-full"></i>
    </div>
  </div>

  <!-- Header -->
  <div class="top-header">
    <div class="menu-btn"><i class="fa-solid fa-bars"></i></div>
    <div class="brand-logo">WhatsLandlord</div>
    <div class="header-actions">
      <div class="notif-btn">
        <i class="fa-regular fa-bell"></i>
        <span class="notif-badge">11</span>
      </div>
      <div class="avatar-btn">
        <i class="fa-solid fa-user"></i>
      </div>
    </div>
  </div>

  <div class="content">
    <!-- Title -->
    <div class="title-section">
      <h1>User Profile & Security</h1>
      <p>Manage your personal details and account security.</p>
    </div>

    <!-- Profile Header Card (Exact Match) -->
    <div class="profile-header-card">
      <div class="avatar-wrap">
        <div class="avatar-box">
          <i class="fa-solid fa-user"></i>
        </div>
        <div class="verified-badge">
          <i class="fa-solid fa-check"></i>
        </div>
      </div>
      <div class="profile-info">
        <div class="profile-name">demo collection user</div>
        <div class="role-pill">
          <i class="fa-solid fa-shield-halved"></i>
          <span>COLLECTION MANAGER</span>
        </div>
        <div class="email-line">
          <i class="fa-solid fa-envelope" style="color:#1677F9;"></i>
          <span>collection@gmail.com</span>
        </div>
        <div class="meta-line">
          <i class="fa-solid fa-building" style="color:#1677F9;"></i>
          <span>Divine</span>
          <span class="meta-divider">|</span>
          <i class="fa-solid fa-briefcase" style="color:#1677F9;"></i>
          <span>Collections & Revenue</span>
        </div>
      </div>
    </div>

    <!-- 3 Tabs -->
    <div class="tabs-row">
      <div class="tab-btn active">
        <i class="fa-regular fa-user"></i>
        <span>Overview</span>
      </div>
      <div class="tab-btn">
        <i class="fa-solid fa-pen" style="color:#1677F9;"></i>
        <span>Edit Profile</span>
      </div>
      <div class="tab-btn">
        <i class="fa-solid fa-shield-halved" style="color:#1677F9;"></i>
        <span>Security</span>
      </div>
    </div>

    <!-- Card 1: Account & Personal Information -->
    <div class="overview-card">
      <div class="card-top">
        <div class="card-title-left">
          <div class="title-icon"><i class="fa-solid fa-user"></i></div>
          <span>Account & Personal Information</span>
        </div>
        <div class="card-edit-btn">
          <i class="fa-solid fa-pen"></i> Edit Profile
        </div>
      </div>

      <div class="grid-row">
        <div class="grid-col">
          <div class="field-lbl">Full Name</div>
          <div class="field-val">demo collection user</div>
        </div>
        <div class="grid-col">
          <div class="field-lbl">Email Address</div>
          <div class="field-val"><i class="fa-solid fa-envelope" style="color:#1677F9;"></i> collection@gmail.com</div>
        </div>
      </div>

      <div class="grid-row">
        <div class="grid-col">
          <div class="field-lbl">Phone Number</div>
          <div class="field-val"><i class="fa-solid fa-phone" style="color:#1677F9;"></i> (512) 555-0188</div>
        </div>
        <div class="grid-col">
          <div class="field-lbl">System Role</div>
          <div class="field-val" style="color:#1677F9;"><i class="fa-solid fa-star"></i> Collection Manager</div>
        </div>
      </div>

      <div class="grid-row">
        <div class="grid-col">
          <div class="field-lbl">Department</div>
          <div class="field-val"><i class="fa-solid fa-briefcase" style="color:#1677F9;"></i> Collections & Revenue</div>
        </div>
        <div class="grid-col">
          <div class="field-lbl">Company / Entity</div>
          <div class="field-val"><i class="fa-solid fa-building" style="color:#1677F9;"></i> Divine</div>
        </div>
      </div>
    </div>

    <!-- Card 2: Database Status -->
    <div class="overview-card">
      <div class="card-top">
        <div class="card-title-left">
          <div class="title-icon green"><i class="fa-solid fa-server"></i></div>
          <span>Database Status</span>
        </div>
      </div>

      <div class="status-row">
        <span>Database Engine</span>
        <div class="pill-green">
          <i class="fa-solid fa-check"></i> MySQL (Prisma)
        </div>
      </div>

      <div class="status-row">
        <span>2FA Security</span>
        <div class="pill-green">
          <i class="fa-solid fa-check"></i> Enabled
        </div>
      </div>

      <div class="status-row">
        <span>Session Status</span>
        <div class="pill-blue">
          <i class="fa-solid fa-chart-line"></i> Active
        </div>
      </div>

      <div class="change-pass-btn">
        <i class="fa-solid fa-lock"></i> Change Password
      </div>
    </div>

    <!-- Card 3: Security Status Banner -->
    <div class="security-banner">
      <div class="banner-left">
        <div class="shield-circle">
          <i class="fa-solid fa-shield-halved"></i>
        </div>
        <div>
          <div class="banner-title">Your account is secure and up to date.</div>
          <div class="banner-sub">Last active: Today, 9:41 AM</div>
        </div>
      </div>
      <i class="fa-solid fa-shield-halved" style="color:#60A5FA; font-size:22px; opacity:0.8;"></i>
    </div>

  </div>

  <!-- Fixed Bottom Navigation (With Ledger Active Pill matching screenshot) -->
  <div class="bottom-nav">
    <div class="nav-tab">
      <i class="fa-solid fa-house"></i>
      <span>Dashboard</span>
    </div>
    <div class="nav-tab">
      <i class="fa-regular fa-file-lines"></i>
      <span>Invoices</span>
    </div>
    <div class="nav-tab">
      <i class="fa-regular fa-credit-card"></i>
      <span>Payments</span>
    </div>
    <div class="nav-tab">
      <div class="active-pill">
        <i class="fa-solid fa-book-open"></i>
      </div>
      <span>Ledger</span>
    </div>
    <div class="nav-tab active">
      <i class="fa-regular fa-user" style="color:#1677F9;"></i>
      <span>Profile</span>
    </div>
  </div>

</body>
</html>
"""

with open("profile_overview_capture.html", "w", encoding="utf-8") as f:
    f.write(html_overview)

out_png_workspace_overview = os.path.abspath("screenshot_collection_profile_overview.png")
out_png_artifact_overview = os.path.join(OUT_DIR, "screenshot_collection_profile_overview.png")

cmd = [
    CHROME,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--window-size=414,896",
    f"--screenshot={out_png_workspace_overview}",
    "file:///" + os.path.abspath("profile_overview_capture.html").replace("\\", "/"),
]
print("Running chrome capture for Profile Overview screen...")
subprocess.run(cmd, check=True)
shutil.copy2(out_png_workspace_overview, out_png_artifact_overview)
print(f"Captured: {out_png_artifact_overview}")

# 2. Edit Profile Tab HTML
html_edit = html_overview.replace(
    """<div class="tabs-row">
      <div class="tab-btn active">
        <i class="fa-regular fa-user"></i>
        <span>Overview</span>
      </div>
      <div class="tab-btn">
        <i class="fa-solid fa-pen" style="color:#1677F9;"></i>
        <span>Edit Profile</span>
      </div>
      <div class="tab-btn">
        <i class="fa-solid fa-shield-halved" style="color:#1677F9;"></i>
        <span>Security</span>
      </div>
    </div>""",
    """<div class="tabs-row">
      <div class="tab-btn">
        <i class="fa-regular fa-user" style="color:#1677F9;"></i>
        <span>Overview</span>
      </div>
      <div class="tab-btn active">
        <i class="fa-solid fa-pen"></i>
        <span>Edit Profile</span>
      </div>
      <div class="tab-btn">
        <i class="fa-solid fa-shield-halved" style="color:#1677F9;"></i>
        <span>Security</span>
      </div>
    </div>"""
)

edit_content = """
    <div style="background:#fff;border:1px solid #D9EAFE;border-radius:16px;padding:16px;margin-bottom:12px;box-shadow:0 2px 8px rgba(16,42,92,0.04);">
      <div style="border-bottom:1px solid #F1F5F9;padding-bottom:10px;margin-bottom:12px;">
        <h2 style="font-size:16px;font-weight:800;color:#102A5C;">Edit Profile Details</h2>
        <p style="font-size:11.5px;color:#64748B;margin-top:2px;">Update your official administrative contact info in MySQL DB.</p>
      </div>

      <div style="margin-bottom:10px;">
        <label style="font-size:11px;font-weight:700;color:#102A5C;display:block;margin-bottom:4px;">Full Name <span style="color:#EF4444;">*</span></label>
        <input type="text" value="demo collection user" style="width:100%;border:1px solid #DCE6F2;border-radius:8px;padding:8px 10px;font-size:12.5px;color:#102A5C;font-family:inherit;">
      </div>

      <div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
          <label style="font-size:11px;font-weight:700;color:#102A5C;">Email Address</label>
          <span style="font-size:9.5px;color:#64748B;background:#F1F5F9;padding:2px 6px;border-radius:4px;"><i class="fa-solid fa-lock"></i> Read-Only</span>
        </div>
        <input type="text" value="collection@gmail.com" readonly style="width:100%;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:8px 10px;font-size:12px;color:#64748B;font-family:inherit;">
        <small style="font-size:9.5px;color:#94A3B8;display:block;margin-top:2px;">Email is locked for account authentication security.</small>
      </div>

      <div style="margin-bottom:10px;">
        <label style="font-size:11px;font-weight:700;color:#102A5C;display:block;margin-bottom:4px;">Phone Number <span style="color:#EF4444;">*</span></label>
        <input type="text" value="(512) 555-0188" style="width:100%;border:1px solid #DCE6F2;border-radius:8px;padding:8px 10px;font-size:12.5px;color:#102A5C;font-family:inherit;">
      </div>

      <div style="margin-bottom:10px;">
        <label style="font-size:11px;font-weight:700;color:#102A5C;display:block;margin-bottom:4px;">Department <span style="color:#EF4444;">*</span></label>
        <input type="text" value="Collections & Revenue" style="width:100%;border:1px solid #DCE6F2;border-radius:8px;padding:8px 10px;font-size:12.5px;color:#102A5C;font-family:inherit;">
      </div>

      <div style="margin-bottom:12px;">
        <label style="font-size:11px;font-weight:700;color:#102A5C;display:block;margin-bottom:4px;">Company / Entity <span style="color:#EF4444;">*</span></label>
        <input type="text" value="Divine" style="width:100%;border:1px solid #DCE6F2;border-radius:8px;padding:8px 10px;font-size:12.5px;color:#102A5C;font-family:inherit;">
      </div>

      <div style="display:flex;gap:8px;margin-top:12px;">
        <div style="flex:1;background:#EFF6FF;border:1px solid #BFDBFE;color:#1677F9;font-weight:700;font-size:12px;padding:9px;border-radius:10px;text-align:center;">Cancel</div>
        <div style="flex:1.4;background:#1677F9;color:#FFFFFF;font-weight:700;font-size:12px;padding:9px;border-radius:10px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px;">
          <i class="fa-solid fa-check"></i> Save Changes to DB
        </div>
      </div>
    </div>
"""

# Replace the overview cards with the edit form
pos_start = html_edit.find('<div class="overview-card">')
pos_end = html_edit.find('<!-- Fixed Bottom Navigation')
html_edit = html_edit[:pos_start] + edit_content + "</div>\n" + html_edit[pos_end:]

with open("profile_edit_capture.html", "w", encoding="utf-8") as f:
    f.write(html_edit)

out_png_workspace_edit = os.path.abspath("screenshot_collection_profile_edit.png")
out_png_artifact_edit = os.path.join(OUT_DIR, "screenshot_collection_profile_edit.png")

cmd = [
    CHROME,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--window-size=414,896",
    f"--screenshot={out_png_workspace_edit}",
    "file:///" + os.path.abspath("profile_edit_capture.html").replace("\\", "/"),
]
subprocess.run(cmd, check=True)
shutil.copy2(out_png_workspace_edit, out_png_artifact_edit)
print(f"Captured: {out_png_artifact_edit}")

# 3. Security Tab HTML
html_sec = html_overview.replace(
    """<div class="tabs-row">
      <div class="tab-btn active">
        <i class="fa-regular fa-user"></i>
        <span>Overview</span>
      </div>
      <div class="tab-btn">
        <i class="fa-solid fa-pen" style="color:#1677F9;"></i>
        <span>Edit Profile</span>
      </div>
      <div class="tab-btn">
        <i class="fa-solid fa-shield-halved" style="color:#1677F9;"></i>
        <span>Security</span>
      </div>
    </div>""",
    """<div class="tabs-row">
      <div class="tab-btn">
        <i class="fa-regular fa-user" style="color:#1677F9;"></i>
        <span>Overview</span>
      </div>
      <div class="tab-btn">
        <i class="fa-solid fa-pen" style="color:#1677F9;"></i>
        <span>Edit Profile</span>
      </div>
      <div class="tab-btn active">
        <i class="fa-solid fa-shield-halved"></i>
        <span>Security</span>
      </div>
    </div>"""
)

sec_content = """
    <div style="background:#fff;border:1px solid #D9EAFE;border-radius:16px;padding:16px;margin-bottom:12px;box-shadow:0 2px 8px rgba(16,42,92,0.04);">
      <div style="border-bottom:1px solid #F1F5F9;padding-bottom:10px;margin-bottom:12px;">
        <h2 style="font-size:16px;font-weight:800;color:#102A5C;">Update Account Password</h2>
        <p style="font-size:11.5px;color:#64748B;margin-top:2px;">Protect your portal access with cryptographically hashed credentials.</p>
      </div>

      <div style="margin-bottom:10px;">
        <label style="font-size:11px;font-weight:700;color:#102A5C;display:block;margin-bottom:4px;">Current Password <span style="color:#EF4444;">*</span></label>
        <div style="display:flex;align-items:center;border:1px solid #DCE6F2;border-radius:8px;padding:0 10px;">
          <input type="password" value="password123" style="width:100%;border:none;outline:none;padding:8px 0;font-size:12.5px;color:#102A5C;font-family:inherit;">
          <i class="fa-regular fa-eye" style="color:#64748B;cursor:pointer;"></i>
        </div>
      </div>

      <div style="margin-bottom:10px;">
        <label style="font-size:11px;font-weight:700;color:#102A5C;display:block;margin-bottom:4px;">New Password (min 6 chars) <span style="color:#EF4444;">*</span></label>
        <div style="display:flex;align-items:center;border:1px solid #DCE6F2;border-radius:8px;padding:0 10px;">
          <input type="password" value="DemoSecure2026!" style="width:100%;border:none;outline:none;padding:8px 0;font-size:12.5px;color:#102A5C;font-family:inherit;">
          <i class="fa-regular fa-eye" style="color:#64748B;cursor:pointer;"></i>
        </div>
      </div>

      <div style="margin-bottom:12px;">
        <label style="font-size:11px;font-weight:700;color:#102A5C;display:block;margin-bottom:4px;">Confirm New Password <span style="color:#EF4444;">*</span></label>
        <div style="display:flex;align-items:center;border:1px solid #DCE6F2;border-radius:8px;padding:0 10px;">
          <input type="password" value="DemoSecure2026!" style="width:100%;border:none;outline:none;padding:8px 0;font-size:12.5px;color:#102A5C;font-family:inherit;">
          <i class="fa-regular fa-eye" style="color:#64748B;cursor:pointer;"></i>
        </div>
      </div>

      <div style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:8px;padding:8px 10px;margin-bottom:12px;display:flex;align-items:center;gap:6px;">
        <i class="fa-solid fa-shield-halved" style="color:#16A34A;font-size:13px;"></i>
        <span style="font-size:10.5px;color:#166534;line-height:1.3;">Passwords are authenticated and encrypted using SHA-256 / bcrypt hash algorithms before saving to the MySQL database.</span>
      </div>

      <div style="display:flex;gap:8px;">
        <div style="flex:1;background:#EFF6FF;border:1px solid #BFDBFE;color:#1677F9;font-weight:700;font-size:12px;padding:9px;border-radius:10px;text-align:center;">Cancel</div>
        <div style="flex:1.4;background:#1677F9;color:#FFFFFF;font-weight:700;font-size:12px;padding:9px;border-radius:10px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px;">
          <i class="fa-solid fa-key"></i> Update Password in DB
        </div>
      </div>
    </div>

    <!-- Sign Out Card -->
    <div style="background:#fff;border:1px solid #FEE2E2;border-radius:16px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;box-shadow:0 2px 8px rgba(16,42,92,0.03);">
      <div>
        <div style="font-size:13px;font-weight:700;color:#102A5C;">Session & Sign Out</div>
        <div style="font-size:11px;color:#64748B;margin-top:2px;">Clear auth tokens and end your active management session.</div>
      </div>
      <div style="background:#FEF2F2;border:1px solid #FECACA;color:#EF4444;font-size:11.5px;font-weight:700;padding:6px 12px;border-radius:8px;display:flex;align-items:center;gap:5px;">
        <i class="fa-solid fa-right-from-bracket"></i> Sign Out
      </div>
    </div>
"""

pos_start = html_sec.find('<div class="overview-card">')
pos_end = html_sec.find('<!-- Fixed Bottom Navigation')
html_sec = html_sec[:pos_start] + sec_content + "</div>\n" + html_sec[pos_end:]

with open("profile_sec_capture.html", "w", encoding="utf-8") as f:
    f.write(html_sec)

out_png_workspace_sec = os.path.abspath("screenshot_collection_profile_security.png")
out_png_artifact_sec = os.path.join(OUT_DIR, "screenshot_collection_profile_security.png")

cmd = [
    CHROME,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--window-size=414,896",
    f"--screenshot={out_png_workspace_sec}",
    "file:///" + os.path.abspath("profile_sec_capture.html").replace("\\", "/"),
]
subprocess.run(cmd, check=True)
shutil.copy2(out_png_workspace_sec, out_png_artifact_sec)
print(f"Captured: {out_png_artifact_sec}")

# 4. Composite 3-Device image
from PIL import Image

img1 = Image.open(out_png_artifact_overview)
img2 = Image.open(out_png_artifact_edit)
img3 = Image.open(out_png_artifact_sec)

w, h = img1.size
gap = 24
total_w = w * 3 + gap * 2
total_h = h

composite = Image.new("RGBA", (total_w, total_h), (234, 245, 255, 255))
composite.paste(img1, (0, 0))
composite.paste(img2, (w + gap, 0))
composite.paste(img3, ((w + gap) * 2, 0))

out_path = os.path.join(OUT_DIR, "screenshot_collection_profile_composite.png")
composite.save(out_path, "PNG")
print(f"Composite saved to: {out_path}")

print("All Profile captures generated successfully!")

