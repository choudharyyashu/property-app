import os
import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

# 1. HTML for Screen 1: Collection Dashboard with NO SIDEBAR & NO HAMBURGER BUTTON
html_dashboard_no_sidebar = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>Collection Manager - Clean Native Mobile (No Sidebar)</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
body {
  background: #F1F5F9;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 16px;
}
.mobile-frame {
  width: 380px;
  height: 820px;
  background: #EAF5FF;
  border-radius: 40px;
  box-shadow: 0 25px 60px rgba(0,0,0,0.22), 0 0 0 10px #1E293B;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}
.status-bar {
  height: 38px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 22px;
  font-size: 13px;
  font-weight: 700;
  color: #0F172A;
  background: #EAF5FF;
}
/* CLEAN TOP HEADER - NO HAMBURGER - NO SIDEBAR */
.top-header {
  height: 56px;
  background: #EAF5FF;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  border-bottom: 1px solid rgba(217, 234, 254, 0.6);
}
.header-brand-box {
  display: flex;
  align-items: center;
  gap: 8px;
}
.header-brand-icon {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: #1677F9;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  font-size: 16px;
}
.header-brand-text {
  font-size: 18px;
  font-weight: 900;
  color: #102A5C;
  letter-spacing: -0.4px;
}
.header-right-group {
  display: flex;
  align-items: center;
  gap: 10px;
}
.bell-btn {
  width: 34px;
  height: 34px;
  border-radius: 17px;
  background: #FFFFFF;
  border: 1px solid #D9EAFE;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  font-size: 16px;
}
.bell-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  background: #EF4444;
  color: #FFFFFF;
  font-size: 9px;
  font-weight: 800;
  width: 15px;
  height: 15px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid #EAF5FF;
}
.avatar-btn {
  width: 32px;
  height: 32px;
  border-radius: 16px;
  background: #1677F9;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  font-size: 15px;
}

.scroll-area {
  flex: 1;
  overflow-y: auto;
  padding: 16px 14px 90px 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}
.page-title {
  font-size: 22px;
  font-weight: 900;
  color: #102A5C;
  letter-spacing: -0.5px;
}
.page-sub {
  font-size: 12px;
  color: #64748B;
  margin-top: 3px;
}
.btn-refresh {
  background: #FFFFFF;
  border: 1px solid #D9EAFE;
  padding: 6px 12px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 700;
  color: #1677F9;
}

/* 4 Metric Cards Grid */
.metrics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.metric-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 12px;
  border: 1px solid #D9EAFE;
  box-shadow: 0 2px 6px rgba(16, 42, 92, 0.04);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.metric-icon-box {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #EFF6FF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  margin-bottom: 2px;
}
.metric-label {
  font-size: 10px;
  font-weight: 800;
  color: #64748B;
  text-transform: uppercase;
}
.metric-val {
  font-size: 18px;
  font-weight: 900;
  color: #102A5C;
}
.metric-badge {
  font-size: 9.5px;
  font-weight: 800;
  color: #16A34A;
}

/* Follow-up card */
.followup-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 14px;
  border: 1px solid #D9EAFE;
  box-shadow: 0 2px 6px rgba(16, 42, 92, 0.04);
}
.followup-title {
  font-size: 13.5px;
  font-weight: 800;
  color: #102A5C;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.tenant-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #F1F5F9;
}
.tenant-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.tenant-avatar {
  width: 28px;
  height: 28px;
  border-radius: 14px;
  background: #EFF6FF;
  color: #1677F9;
  font-size: 10px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}
.tenant-name {
  font-size: 12px;
  font-weight: 700;
  color: #102A5C;
}
.tenant-late {
  font-size: 10px;
  color: #EF4444;
  font-weight: 600;
}
.tenant-amount {
  font-size: 13px;
  font-weight: 900;
  color: #EF4444;
}

/* 5-TAB BOTTOM NAVIGATION WITH MORE BUTTON */
.bottom-nav {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 68px;
  background: #FFFFFF;
  border-top: 1px solid #D9EAFE;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding-bottom: 6px;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.03);
}
.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  color: #64748B;
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;
  flex: 1;
}
.tab-item.active {
  color: #1677F9;
  font-weight: 800;
}
.tab-icon {
  font-size: 18px;
}
</style>
</head>
<body>
<div class="mobile-frame">
  <div class="status-bar">
    <span>9:41</span>
    <div>📶 🔋</div>
  </div>

  <!-- CLEAN TOP HEADER (NO HAMBURGER - NO SIDEBAR) -->
  <div class="top-header">
    <div class="header-brand-box">
      <div class="header-brand-icon">🛡️</div>
      <div class="header-brand-text">WhatsLandlord</div>
    </div>
    <div class="header-right-group">
      <div class="bell-btn">
        🔔
        <div class="bell-badge">11</div>
      </div>
      <div class="avatar-btn">👤</div>
    </div>
  </div>

  <div class="scroll-area">
    <div class="title-row">
      <div>
        <div class="page-title">Cashflow & Collections</div>
        <div class="page-sub">Monitor tenant rent receipts & overdue accounts.</div>
      </div>
      <button class="btn-refresh">🔄 Refresh</button>
    </div>

    <!-- 4 Metrics Cards -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon-box">👤</div>
        <div class="metric-label">Tenant Collections</div>
        <div class="metric-val">$7,500</div>
        <div class="metric-badge">↗ +12.4% Gross inflow</div>
      </div>
      <div class="metric-card">
        <div class="metric-icon-box">💳</div>
        <div class="metric-label">Overdue Balance</div>
        <div class="metric-val">$0</div>
        <div class="metric-badge" style="color:#64748B;">Pending follow-up</div>
      </div>
      <div class="metric-card">
        <div class="metric-icon-box">🏢</div>
        <div class="metric-label">Owner Payouts</div>
        <div class="metric-val">$5,400</div>
        <div class="metric-badge" style="color:#1677F9;">Distributions processed</div>
      </div>
      <div class="metric-card">
        <div class="metric-icon-box">🔧</div>
        <div class="metric-label">Maintenance Exp.</div>
        <div class="metric-val">$750</div>
        <div class="metric-badge" style="color:#D97706;">Invoices paid to vendors</div>
      </div>
    </div>

    <!-- Follow up -->
    <div class="followup-card">
      <div class="followup-title">📅 Follow-Up Required</div>
      <div class="tenant-item">
        <div class="tenant-left">
          <div class="tenant-avatar">RJ</div>
          <div>
            <div class="tenant-name">Robert Johnson</div>
            <div class="tenant-late">Unit 205 • 12 days late</div>
          </div>
        </div>
        <div class="tenant-amount">$1,450</div>
      </div>
      <div class="tenant-item" style="border:none;">
        <div class="tenant-left">
          <div class="tenant-avatar">ED</div>
          <div>
            <div class="tenant-name">Emily Davis</div>
            <div class="tenant-late">Unit 104 • 8 days late</div>
          </div>
        </div>
        <div class="tenant-amount">$850</div>
      </div>
    </div>
  </div>

  <!-- 5-TAB BOTTOM NAVIGATION -->
  <div class="bottom-nav">
    <div class="tab-item active">
      <div class="tab-icon">🏠</div>
      <span>Dashboard</span>
    </div>
    <div class="tab-item">
      <div class="tab-icon">🧾</div>
      <span>Invoices</span>
    </div>
    <div class="tab-item">
      <div class="tab-icon">💳</div>
      <span>Payments</span>
    </div>
    <div class="tab-item">
      <div class="tab-icon">📖</div>
      <span>Ledger</span>
    </div>
    <div class="tab-item">
      <div class="tab-icon">⋯</div>
      <span>More</span>
    </div>
  </div>
</div>
</body>
</html>
"""

# 2. HTML for Screen 2: Bottom Sheet Menu Modal (Opened only by tapping More button in footer - NOT A SIDEBAR)
html_bottom_sheet = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>Collection Manager - Footer More Bottom Sheet</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
body {
  background: #F1F5F9;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 16px;
}
.mobile-frame {
  width: 380px;
  height: 820px;
  background: rgba(15, 23, 42, 0.62);
  backdrop-filter: blur(5px);
  border-radius: 40px;
  box-shadow: 0 25px 60px rgba(0,0,0,0.22), 0 0 0 10px #1E293B;
  display: flex;
  flex-direction: column;
  justify-content: flex-end; /* BOTTOM SHEET - NOT A SIDEBAR */
  overflow: hidden;
  position: relative;
}

/* BOTTOM SHEET CARD */
.bottom-sheet {
  background: #FFFFFF;
  border-top-left-radius: 28px;
  border-top-right-radius: 28px;
  padding: 14px 20px 24px 20px;
  box-shadow: 0 -10px 30px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.drag-handle {
  width: 44px;
  height: 5px;
  border-radius: 3px;
  background: #CBD5E1;
  align-self: center;
  margin-bottom: 6px;
}
.sheet-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  border-bottom: 1px solid #F1F5F9;
}
.sheet-brand-box {
  display: flex;
  align-items: center;
  gap: 10px;
}
.sheet-brand-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #1677F9;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  font-size: 18px;
}
.sheet-title {
  font-size: 16px;
  font-weight: 900;
  color: #102A5C;
}
.sheet-sub {
  font-size: 11px;
  color: #64748B;
  font-weight: 600;
}
.sheet-close {
  width: 28px;
  height: 28px;
  border-radius: 14px;
  background: #F1F5F9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  color: #64748B;
  cursor: pointer;
}

/* Menu Items List */
.menu-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 14px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  cursor: pointer;
}
.menu-item.active {
  background: #EFF6FF;
  border-color: #BFDBFE;
}
.menu-icon-box {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}
.menu-item.active .menu-icon-box {
  background: #DBEAFE;
  border-color: #93C5FD;
}
.menu-text-col {
  flex: 1;
}
.menu-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #1E293B;
}
.menu-item.active .menu-title {
  color: #1677F9;
  font-weight: 800;
}
.menu-sub {
  font-size: 10.5px;
  color: #64748B;
  margin-top: 1px;
}
.menu-arrow {
  color: #94A3B8;
  font-size: 14px;
}

.divider {
  height: 1px;
  background: #E2E8F0;
  margin: 4px 0;
}

.action-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 12px;
  border-radius: 12px;
  background: #FFFFFF;
  border: 1px solid #F1F5F9;
  cursor: pointer;
}
.action-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
}
.action-title {
  font-size: 12.5px;
  font-weight: 700;
  color: #1E293B;
}
.action-sub {
  font-size: 10px;
  color: #64748B;
}
</style>
</head>
<body>
<div class="mobile-frame">
  <!-- Bottom Sheet (Opened by tapping More button in footer) -->
  <div class="bottom-sheet">
    <div class="drag-handle"></div>

    <div class="sheet-header">
      <div class="sheet-brand-box">
        <div class="sheet-brand-icon">🛡️</div>
        <div>
          <div class="sheet-title">WhatsLandlord</div>
          <div class="sheet-sub">Collection Manager (More Options)</div>
        </div>
      </div>
      <div class="sheet-close">✕</div>
    </div>

    <div class="menu-list">
      <div class="menu-item active">
        <div class="menu-icon-box">📊</div>
        <div class="menu-text-col">
          <div class="menu-title">Financial Dashboard</div>
          <div class="menu-sub">Overdue balances, cashflow & metrics</div>
        </div>
        <div class="menu-arrow">›</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon-box">🧾</div>
        <div class="menu-text-col">
          <div class="menu-title">Tenant Invoices</div>
          <div class="menu-sub">Create invoices, overdue & paid bills</div>
        </div>
        <div class="menu-arrow">›</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon-box">💳</div>
        <div class="menu-text-col">
          <div class="menu-title">Payment History</div>
          <div class="menu-sub">Audit ledger, ACH, cards & receipts</div>
        </div>
        <div class="menu-arrow">›</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon-box">📖</div>
        <div class="menu-text-col">
          <div class="menu-title">Tenant Ledger</div>
          <div class="menu-sub">Running resident accounting balances</div>
        </div>
        <div class="menu-arrow">›</div>
      </div>

      <div class="menu-item">
        <div class="menu-icon-box">👤</div>
        <div class="menu-text-col">
          <div class="menu-title">Profile & Security</div>
          <div class="menu-sub">Account settings & security credentials</div>
        </div>
        <div class="menu-arrow">›</div>
      </div>
    </div>

    <div class="divider"></div>

    <div class="action-row">
      <div class="action-icon" style="background:#EFF6FF; color:#1677F9;">🌐</div>
      <div style="flex:1;">
        <div class="action-title">System Language</div>
        <div class="action-sub">🇺🇸 English (US) • Tap to switch</div>
      </div>
      <div style="background:#EFF6FF; border:1px solid #BFDBFE; padding:3px 8px; border-radius:6px; font-size:10px; font-weight:800; color:#1677F9;">EN</div>
    </div>

    <div class="action-row">
      <div class="action-icon" style="background:#FEF2F2; color:#DC2626;">🚪</div>
      <div style="flex:1;">
        <div class="action-title" style="color:#DC2626;">Sign Out</div>
        <div class="action-sub">Exit collection manager session</div>
      </div>
      <div style="color:#FCA5A5;">›</div>
    </div>
  </div>
</div>
</body>
</html>
"""

# 3. HTML for Composite
html_composite = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Collection Manager - Zero Sidebar & Bottom Sheet More Verification</title>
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
iframe {
  width: 412px;
  height: 850px;
  border: none;
  border-radius: 44px;
  box-shadow: 0 25px 60px rgba(0,0,0,0.45);
}
.screen-label {
  text-align: center;
  font-size: 13px;
  font-weight: 800;
  color: #E2E8F0;
  margin-top: 10px;
  letter-spacing: 0.3px;
}
</style>
</head>
<body>
<div class="header-banner">
  <div class="title">WhatsLandlord – Sidebars Completely Removed • All Menus Under Footer "More"</div>
  <div class="subtitle">Zero Sidebars in Collection Manager & Staff Portal • Clean Native Mobile Headers • Bottom Sheet Menu from Footer</div>
</div>
<div class="screens-row">
  <div>
    <iframe src="collection_no_sidebar.html"></iframe>
    <div class="screen-label">1. Clean Mobile Screen (No Sidebar / No Hamburger Icon)</div>
  </div>
  <div>
    <iframe src="collection_bottom_sheet_more.html"></iframe>
    <div class="screen-label">2. Bottom Sheet Menus (Opens ONLY from Footer "More" Button)</div>
  </div>
</div>
</body>
</html>
"""

with open('collection_no_sidebar.html', 'w', encoding='utf-8') as f:
    f.write(html_dashboard_no_sidebar)

with open('collection_bottom_sheet_more.html', 'w', encoding='utf-8') as f:
    f.write(html_bottom_sheet)

with open('collection_no_sidebar_composite.html', 'w', encoding='utf-8') as f:
    f.write(html_composite)

captures = [
    ('collection_no_sidebar.html', 'screenshot_collection_no_sidebar.png', '420,870'),
    ('collection_bottom_sheet_more.html', 'screenshot_collection_bottom_sheet_more.png', '420,870'),
    ('collection_no_sidebar_composite.html', 'screenshot_collection_no_sidebar_composite.png', '960,980'),
]

for src_html, out_png, win_size in captures:
    file_url = 'file:///' + os.path.abspath(src_html).replace('\\', '/')
    out_ws = os.path.abspath(out_png)
    out_art = os.path.join(OUT_DIR, out_png)

    cmd = [
        CHROME,
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        f'--window-size={win_size}',
        f'--screenshot={out_ws}',
        file_url,
    ]
    print(f"Capturing {out_png}...")
    subprocess.run(cmd, check=True)
    shutil.copy2(out_ws, out_art)
    print(f"Saved: {out_png} -> {out_art}")

print("All screenshots captured and saved successfully!")

