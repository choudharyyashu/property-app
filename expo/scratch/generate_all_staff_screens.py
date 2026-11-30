import os
import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

CSS_MOBILE = """
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
body { width: 412px; height: 890px; margin: 0; padding: 0; overflow: hidden; background: #EFF6FF; display: flex; flex-direction: column; }
.status-bar { height: 38px; padding: 10px 20px 0 20px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 700; color: #172B4D; background: #EFF6FF; }
.header { height: 64px; background: #EFF6FF; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; border-bottom: 1px solid rgba(219, 234, 254, 0.6); }
.header-left { display: flex; align-items: center; gap: 10px; }
.header-icon { width: 40px; height: 40px; border-radius: 12px; background: #DBEAFE; display: flex; align-items: center; justify-content: center; font-size: 20px; }
.brand-title { font-size: 16px; font-weight: 800; color: #0F172A; letter-spacing: -0.3px; }
.header-sub { font-size: 10.5px; font-weight: 800; color: #2163EB; letter-spacing: 0.6px; margin-top: 1px; }
.header-right { display: flex; align-items: center; gap: 8px; }
.ctrl-btn { width: 36px; height: 36px; border-radius: 18px; background: #FFFFFF; border: 1px solid #E2E8F0; display: flex; align-items: center; justify-content: center; font-size: 16px; color: #0F172A; position: relative; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
.notif-badge { position: absolute; top: -2px; right: -2px; background: #EF4444; width: 15px; height: 15px; border-radius: 7.5px; color: #FFF; font-size: 8.5px; font-weight: 800; display: flex; align-items: center; justify-content: center; border: 1.5px solid #FFFFFF; }
.lang-badge { display: flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 700; color: #1E293B; padding: 6px 12px; background: #FFFFFF; border-radius: 20px; border: 1px solid #E2E8F0; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
.avatar-circle { width: 36px; height: 36px; border-radius: 18px; background: #1E40AF; color: #FFF; font-size: 12.5px; font-weight: 800; display: flex; align-items: center; justify-content: center; }

.scroll-area { flex: 1; overflow-y: auto; padding: 14px 16px 20px 16px; display: flex; flex-direction: column; gap: 14px; }
.scroll-area::-webkit-scrollbar { display: none; }

/* 4-Tab Bottom Bar (Exactly 4 menus) */
.bottom-tabs { height: 68px; background: #FFFFFF; border-top: 1px solid #E2E8F0; display: flex; align-items: center; justify-content: space-around; padding: 6px 0; }
.tab-item { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: #64748B; font-size: 11px; font-weight: 600; cursor: pointer; flex: 1; }
.tab-item.active { color: #2163EB; font-weight: 700; }
.tab-icon { font-size: 20px; }
"""

# HTML: Dashboard View
html_dashboard = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
""" + CSS_MOBILE + """
/* Duty Hero Card */
.duty-hero { background: #FFFFFF; border-radius: 16px; border: 1px solid #DCE6F2; padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.03); }
.duty-left { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
.duty-avatar { width: 44px; height: 44px; border-radius: 22px; background: #EFF6FF; border: 1px solid #BFDBFE; display: flex; align-items: center; justify-content: center; font-size: 20px; }
.duty-title { font-size: 14.5px; font-weight: 800; color: #0F172A; }
.duty-sub { font-size: 11px; color: #64748B; margin-top: 1px; }
.duty-pill { display: flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 700; color: #16A36A; margin-top: 3px; }
.dot-green { width: 7px; height: 7px; border-radius: 3.5px; background: #16A36A; }
.btn-clock { padding: 8px 14px; border-radius: 10px; background: #FEF2F2; border: 1px solid #FECDD3; color: #EF4444; font-size: 11.5px; font-weight: 800; display: flex; align-items: center; gap: 5px; }

/* 2-Column KPI Grid */
.kpi-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.kpi-card { background: #FFFFFF; border-radius: 16px; border: 1px solid #DCE6F2; padding: 14px; box-shadow: 0 2px 8px rgba(0,0,0,0.03); display: flex; flex-direction: column; gap: 4px; }
.kpi-top { display: flex; justify-content: space-between; align-items: center; }
.kpi-lbl { font-size: 10px; font-weight: 800; color: #64748B; letter-spacing: 0.5px; }
.kpi-icon { width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 14px; }
.kpi-num { font-size: 24px; font-weight: 800; margin-top: 2px; }
.kpi-desc { font-size: 11px; color: #64748B; }

.search-box { background: #FFFFFF; border-radius: 14px; border: 1px solid #E2E8F0; padding: 12px 16px; display: flex; align-items: center; gap: 10px; box-shadow: 0 2px 6px rgba(0,0,0,0.03); }
.search-icon { font-size: 16px; color: #94A3B8; }
.search-text { font-size: 13.5px; color: #94A3B8; }

.sec-hdr { display: flex; justify-content: space-between; align-items: center; margin-top: 2px; }
.sec-title { font-size: 13px; font-weight: 800; color: #0F172A; }
.see-all { font-size: 12px; font-weight: 700; color: #2163EB; }

/* Active Task Card */
.task-card { background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; border-left: 4px solid #EF4444; padding: 16px; box-shadow: 0 3px 10px rgba(0,0,0,0.03); display: flex; flex-direction: column; gap: 10px; }
.badges-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.pill-wo { background: #F1F5F9; color: #334155; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }
.pill-status { background: #EFF6FF; color: #2163EB; border: 1px solid #BFDBFE; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }
.pill-priority { background: #FEE2E2; color: #B91C1C; border: 1px solid #FECDD3; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }

.body-grid { display: flex; justify-content: space-between; gap: 12px; }
.title-text { font-size: 15px; font-weight: 800; color: #0F172A; line-height: 20px; }
.pref-row { font-size: 12px; color: #2563EB; font-weight: 600; margin-top: 4px; }
.location-row { font-size: 12px; color: #64748B; margin-top: 2px; font-weight: 500; }
.note-text { font-size: 11.5px; color: #475569; font-style: italic; margin-top: 4px; }

.meta-right { text-align: right; min-width: 120px; }
.meta-lbl { font-size: 9.5px; color: #64748B; font-weight: 600; text-transform: uppercase; }
.meta-date { font-size: 12px; font-weight: 700; color: #1E293B; margin-bottom: 6px; margin-top: 1px; }
.budget-val { font-size: 15px; font-weight: 800; color: #2163EB; margin-top: 1px; }

.card-divider { height: 1px; background: #F1F5F9; margin: 2px 0; }
.actions-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.btn-complete { padding: 7px 16px; border-radius: 8px; background: #16A36A; color: #FFFFFF; font-size: 12px; font-weight: 700; border: none; }
.btn-details { padding: 7px 14px; border-radius: 8px; background: #EFF6FF; border: 1px solid #BFDBFE; font-size: 12px; font-weight: 700; color: #2163EB; margin-left: auto; }
</style>
</head>
<body>
<div class="status-bar">
  <span>9:41</span>
  <span>📶 5G &nbsp; 🔋 100%</span>
</div>

<div class="header">
  <div class="header-left">
    <div class="header-icon">🏢</div>
    <div>
      <div class="brand-title">Staff Portal</div>
      <div class="header-sub">WELCOME BACK, MARK USER</div>
    </div>
  </div>
  <div class="header-right">
    <div class="ctrl-btn">
      🔔
      <div class="notif-badge">3</div>
    </div>
    <div class="lang-badge">🇺🇸 EN ⌵</div>
    <div class="avatar-circle">MV</div>
  </div>
</div>

<div class="scroll-area">
  <!-- Duty Card -->
  <div class="duty-hero">
    <div class="duty-left">
      <div class="duty-avatar">🔧</div>
      <div>
        <div class="duty-title">Marcus Vance</div>
        <div class="duty-sub">HVAC & Plumbing Lead</div>
        <div class="duty-pill">
          <div class="dot-green"></div>
          <span>On Duty (Shift Active)</span>
        </div>
      </div>
    </div>
    <button class="btn-clock">⏻ Clock Out</button>
  </div>

  <!-- 4 KPI Cards (2-Column Grid) -->
  <div class="kpi-grid">
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-lbl">ASSIGNED TASKS</span>
        <div class="kpi-icon" style="background: #EFF6FF; color: #2163EB;">📋</div>
      </div>
      <div class="kpi-num" style="color: #2163EB;">1</div>
      <div class="kpi-desc">Ready to start</div>
    </div>

    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-lbl">IN PROGRESS</span>
        <div class="kpi-icon" style="background: #FEF3C7; color: #F59E0B;">🕒</div>
      </div>
      <div class="kpi-num" style="color: #F59E0B;">1</div>
      <div class="kpi-desc">Currently on-site</div>
    </div>

    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-lbl">COMPLETED</span>
        <div class="kpi-icon" style="background: #ECFDF5; color: #16A36A;">✓</div>
      </div>
      <div class="kpi-num" style="color: #16A36A;">142</div>
      <div class="kpi-desc">Successfully fixed</div>
    </div>

    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-lbl">REJECTED</span>
        <div class="kpi-icon" style="background: #FEF2F2; color: #EF4444;">✕</div>
      </div>
      <div class="kpi-num" style="color: #EF4444;">2</div>
      <div class="kpi-desc">Re-routed jobs</div>
    </div>
  </div>

  <!-- Search -->
  <div class="search-box">
    <div class="search-icon">🔍</div>
    <div class="search-text">Search by Work Order ID, Property, Unit or Issue...</div>
  </div>

  <!-- Section Header -->
  <div class="sec-hdr">
    <span class="sec-title">Current Field Work Orders (3)</span>
    <span class="see-all">View All Tasks →</span>
  </div>

  <!-- Task Card -->
  <div class="task-card">
    <div class="badges-row">
      <span class="pill-wo">[WO-1045]</span>
      <span class="pill-status">[IN PROGRESS]</span>
      <span class="pill-priority">[URGENT]</span>
    </div>

    <div class="body-grid">
      <div>
        <div class="title-text">Water Pipe Burst Under Kitchen Sink</div>
        <div class="pref-row">⏰ Preferred: Tomorrow Morning</div>
        <div class="location-row">📍 Stark 007 • Unit Room2</div>
        <div class="note-text">Tenant Note: "Continuous water leaking from main pipe under the sink."</div>
      </div>
      <div class="meta-right">
        <div class="meta-lbl">Scheduled:</div>
        <div class="meta-date">Today, 2:00 PM</div>
        <div class="meta-lbl">EST. BUDGET:</div>
        <div class="budget-val">$120</div>
      </div>
    </div>

    <div class="card-divider"></div>

    <div class="actions-row">
      <button class="btn-complete">✔️ Complete Job</button>
      <button class="btn-details">👁️ Details</button>
    </div>
  </div>
</div>

<!-- Fixed Bottom Navigation (Strictly 4 Menus) -->
<div class="bottom-tabs">
  <div class="tab-item active">
    <span class="tab-icon">⊞</span>
    <span>Dashboard</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">📋</span>
    <span>My Tasks</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">🕒</span>
    <span>History</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">👤</span>
    <span>Profile</span>
  </div>
</div>
</body>
</html>
"""

# HTML: Desktop Responsive View (1200x800)
html_desktop = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
body { width: 1200px; height: 800px; margin: 0; padding: 0; overflow: hidden; background: #EFF6FF; display: flex; }

/* Left Sidebar (250px) */
.sidebar { width: 250px; background: #FFFFFF; border-right: 1px solid #DCE6F2; padding: 20px 16px; display: flex; flex-direction: column; }
.side-brand { display: flex; align-items: center; gap: 10px; margin-bottom: 22px; }
.side-icon { width: 36px; height: 36px; border-radius: 10px; background: #2163EB; color: #FFF; display: flex; align-items: center; justify-content: center; font-size: 18px; }
.side-title { font-size: 15px; font-weight: 800; color: #0F172A; }
.side-tag { font-size: 9.5px; font-weight: 800; color: #2163EB; letter-spacing: 0.5px; }

.side-profile { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 12px; display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
.side-av { width: 36px; height: 36px; border-radius: 18px; background: #2163EB; color: #FFF; font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
.side-name { font-size: 13px; font-weight: 800; color: #0F172A; }
.side-role { font-size: 10.5px; color: #64748B; }

.nav-list { display: flex; flex-direction: column; gap: 6px; flex: 1; }
.nav-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; color: #64748B; font-size: 13px; font-weight: 600; cursor: pointer; }
.nav-item.active { background: #EFF6FF; color: #2163EB; font-weight: 700; }
.nav-badge { margin-left: auto; background: #2163EB; color: #FFF; font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 10px; }

.btn-shift { padding: 10px; border-radius: 10px; background: #FEF2F2; color: #EF4444; font-size: 12px; font-weight: 700; border: 1px solid #FECDD3; display: flex; align-items: center; justify-content: center; gap: 6px; margin-bottom: 10px; }
.btn-logout { padding: 10px; border-radius: 10px; background: transparent; color: #EF4444; font-size: 12px; font-weight: 700; border: 1px solid transparent; display: flex; align-items: center; justify-content: center; gap: 6px; }

/* Main Area */
.main-content { flex: 1; display: flex; flex-direction: column; overflow-y: auto; }
.top-nav { height: 68px; background: #EFF6FF; border-bottom: 1px solid rgba(219, 234, 254, 0.8); display: flex; align-items: center; justify-content: space-between; padding: 0 28px; }
.top-title { font-size: 18px; font-weight: 800; color: #0F172A; }
.top-sub { font-size: 11px; font-weight: 800; color: #2163EB; }
.top-right { display: flex; align-items: center; gap: 10px; }
.top-btn { padding: 8px 14px; background: #FFF; border: 1px solid #E2E8F0; border-radius: 20px; font-size: 12.5px; font-weight: 700; color: #0F172A; }

.dash-body { padding: 24px 28px; display: flex; flex-direction: column; gap: 20px; }

/* 4 KPI Cards Row */
.kpi-row-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.kpi-box { background: #FFFFFF; border-radius: 16px; border: 1px solid #DCE6F2; padding: 18px; box-shadow: 0 2px 8px rgba(0,0,0,0.03); display: flex; flex-direction: column; gap: 6px; }
.kpi-num-lg { font-size: 28px; font-weight: 800; }

.task-grid-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
</style>
</head>
<body>
<!-- Desktop Sidebar -->
<div class="sidebar">
  <div class="side-brand">
    <div class="side-icon">🏢</div>
    <div>
      <div class="side-title">WhatsLandlord</div>
      <div class="side-tag">STAFF PORTAL</div>
    </div>
  </div>

  <div class="side-profile">
    <div class="side-av">MV</div>
    <div>
      <div class="side-name">Marcus Vance</div>
      <div class="side-role">HVAC & Plumbing Lead</div>
    </div>
  </div>

  <div class="nav-list">
    <div class="nav-item active">
      <span>⊞</span>
      <span>Dashboard</span>
    </div>
    <div class="nav-item">
      <span>📋</span>
      <span>My Tasks</span>
      <span class="nav-badge">3</span>
    </div>
    <div class="nav-item">
      <span>🕒</span>
      <span>History</span>
    </div>
    <div class="nav-item">
      <span>👤</span>
      <span>Profile</span>
    </div>
  </div>

  <button class="btn-shift">⏻ Clock Out (Off Duty)</button>
  <button class="btn-logout">🚪 Sign Out</button>
</div>

<!-- Main Area -->
<div class="main-content">
  <div class="top-nav">
    <div>
      <div class="top-title">Staff Operations Portal</div>
      <div class="top-sub">WELCOME BACK, MARCUS VANCE</div>
    </div>
    <div class="top-right">
      <div class="top-btn">🔔 Alerts (3)</div>
      <div class="top-btn">🇺🇸 English ⌵</div>
      <div style="width: 36px; height: 36px; border-radius: 18px; background: #1E40AF; color: #FFF; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px;">MV</div>
    </div>
  </div>

  <div class="dash-body">
    <!-- 4 KPI Cards -->
    <div class="kpi-row-4">
      <div class="kpi-box">
        <span style="font-size: 11px; font-weight: 800; color: #64748B;">ASSIGNED TASKS</span>
        <span class="kpi-num-lg" style="color: #2163EB;">1</span>
        <span style="font-size: 12px; color: #64748B;">New jobs in queue</span>
      </div>
      <div class="kpi-box">
        <span style="font-size: 11px; font-weight: 800; color: #64748B;">IN PROGRESS</span>
        <span class="kpi-num-lg" style="color: #F59E0B;">1</span>
        <span style="font-size: 12px; color: #64748B;">Currently working</span>
      </div>
      <div class="kpi-box">
        <span style="font-size: 11px; font-weight: 800; color: #64748B;">COMPLETED</span>
        <span class="kpi-num-lg" style="color: #16A36A;">142</span>
        <span style="font-size: 12px; color: #64748B;">Successfully closed</span>
      </div>
      <div class="kpi-box">
        <span style="font-size: 11px; font-weight: 800; color: #64748B;">REJECTED</span>
        <span class="kpi-num-lg" style="color: #EF4444;">2</span>
        <span style="font-size: 12px; color: #64748B;">Re-routed requests</span>
      </div>
    </div>

    <!-- Active Tasks in 2-Column Responsive Grid -->
    <div style="font-size: 15px; font-weight: 800; color: #0F172A;">Active Field Work Orders</div>
    <div class="task-grid-2col">
      <div style="background: #FFF; border-radius: 16px; border: 1px solid #E2E8F0; border-left: 4px solid #EF4444; padding: 18px; display: flex; flex-direction: column; gap: 10px;">
        <div style="display: flex; gap: 6px;">
          <span style="background: #F1F5F9; color: #334155; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 6px;">[WO-1045]</span>
          <span style="background: #EFF6FF; color: #2163EB; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 6px;">[IN PROGRESS]</span>
          <span style="background: #FEE2E2; color: #B91C1C; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 6px;">[URGENT]</span>
        </div>
        <div style="font-size: 16px; font-weight: 800; color: #0F172A;">Water Pipe Burst Under Kitchen Sink</div>
        <div style="font-size: 13px; color: #64748B;">📍 Stark 007 • Unit Room2</div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px; padding-top: 10px; border-top: 1px solid #F1F5F9;">
          <span style="font-size: 14px; font-weight: 800; color: #2163EB;">Budget: $120</span>
          <button style="padding: 8px 16px; border-radius: 8px; background: #16A36A; color: #FFF; font-weight: 800; border: none;">✔️ Complete Job</button>
        </div>
      </div>

      <div style="background: #FFF; border-radius: 16px; border: 1px solid #E2E8F0; border-left: 4px solid #F59E0B; padding: 18px; display: flex; flex-direction: column; gap: 10px;">
        <div style="display: flex; gap: 6px;">
          <span style="background: #F1F5F9; color: #334155; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 6px;">[WO-1048]</span>
          <span style="background: #F0FDF4; color: #166534; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 6px;">[NEW]</span>
          <span style="background: #FEF3C7; color: #B45309; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 6px;">[HIGH]</span>
        </div>
        <div style="font-size: 16px; font-weight: 800; color: #0F172A;">Main Circuit Breaker Tripping Repeatedly</div>
        <div style="font-size: 13px; color: #64748B;">📍 Stark 007 • Unit Room1</div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px; padding-top: 10px; border-top: 1px solid #F1F5F9;">
          <span style="font-size: 14px; font-weight: 800; color: #2163EB;">Budget: $95</span>
          <div style="display: flex; gap: 6px;">
            <button style="padding: 8px 14px; border-radius: 8px; background: #2163EB; color: #FFF; font-weight: 800; border: none;">Accept</button>
            <button style="padding: 8px 12px; border-radius: 8px; background: #FEF2F2; color: #EF4444; font-weight: 800; border: 1px solid #FECDD3;">Reject</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
</body>
</html>
"""

screens = [
    ("staff_dashboard_mobile.html", "screenshot_staff_dashboard.png", html_dashboard, 412, 890),
    ("staff_desktop_responsive.html", "screenshot_staff_desktop.png", html_desktop, 1200, 800),
]

for html_file, out_png, content, w, h in screens:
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
        f'--window-size={w},{h}',
        f'--screenshot={out_png_workspace}',
        file_url,
    ]
    print(f'Capturing {out_png} at {w}x{h}...')
    subprocess.run(cmd, check=True)
    shutil.copy2(out_png_workspace, out_png_artifact)
    print(f'Captured and copied: {out_png}')

print('All responsive captures generated successfully!')

