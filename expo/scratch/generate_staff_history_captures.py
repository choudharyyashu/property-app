import os
import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

# Common Header & Tab Bar Styles
CSS_COMMON = """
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

.scroll-area { flex: 1; overflow-y: auto; padding: 16px 16px 20px 16px; display: flex; flex-direction: column; gap: 14px; }
.scroll-area::-webkit-scrollbar { display: none; }

.page-title { font-size: 25px; font-weight: 800; color: #0F172A; letter-spacing: -0.5px; }
.page-sub { font-size: 13px; color: #64748B; margin-top: 4px; line-height: 18px; }

.search-box { background: #FFFFFF; border-radius: 14px; border: 1px solid #E2E8F0; padding: 12px 16px; display: flex; align-items: center; gap: 10px; box-shadow: 0 2px 6px rgba(0,0,0,0.03); }
.search-icon { font-size: 16px; color: #94A3B8; }
.search-text { font-size: 13.5px; color: #94A3B8; }

.section-counter { font-size: 12.5px; font-weight: 800; color: #475569; letter-spacing: 0.5px; margin-top: 4px; }

/* Bottom Tab Bar */
.bottom-tabs { height: 68px; background: #FFFFFF; border-top: 1px solid #E2E8F0; display: flex; align-items: center; justify-content: space-around; padding: 6px 0; }
.tab-item { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: #64748B; font-size: 10.5px; font-weight: 600; cursor: pointer; flex: 1; }
.tab-item.active { color: #2163EB; font-weight: 700; }
.tab-icon { font-size: 19px; }
"""

# 1. SCREEN: Work History - Populated State
html_history_populated = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
""" + CSS_COMMON + """
.chips-row { display: flex; gap: 8px; margin-top: -4px; }
.chip { padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 600; background: #FFFFFF; border: 1px solid #E2E8F0; color: #64748B; }
.chip.active { background: #2163EB; border-color: #2163EB; color: #FFFFFF; font-weight: 700; }

.history-card { background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; border-left: 4px solid #F59E0B; padding: 16px; box-shadow: 0 3px 10px rgba(0,0,0,0.03); display: flex; flex-direction: column; gap: 10px; }
.card-rejected { border-left-color: #EF4444; }

.badges-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.pill-wo { background: #F1F5F9; color: #334155; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }
.pill-status-comp { background: #DCFCE7; color: #166534; border: 1px solid #BBF7D0; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }
.pill-status-rej { background: #FEE2E2; color: #991B1B; border: 1px solid #FECDD3; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }
.pill-priority { background: #FEF3C7; color: #B45309; border: 1px solid #FDE68A; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }
.pill-priority-red { background: #FEE2E2; color: #B91C1C; border: 1px solid #FECDD3; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }

.body-grid { display: flex; justify-content: space-between; gap: 12px; }
.title-text { font-size: 15px; font-weight: 800; color: #0F172A; line-height: 20px; }
.location-row { display: flex; align-items: center; gap: 4px; font-size: 12.5px; color: #64748B; margin-top: 4px; font-weight: 500; }
.desc-text { font-size: 12px; color: #475569; margin-top: 4px; line-height: 16px; }

.meta-right { text-align: right; min-width: 125px; }
.meta-lbl { font-size: 10px; color: #64748B; font-weight: 600; text-transform: uppercase; }
.meta-date { font-size: 12px; font-weight: 700; color: #1E293B; margin-bottom: 6px; margin-top: 1px; }
.cost-green { font-size: 13.5px; font-weight: 800; color: #16A36A; margin-top: 1px; }
.cost-red { font-size: 12.5px; font-weight: 700; color: #DC2626; margin-top: 1px; }

.card-divider { height: 1px; background: #F1F5F9; margin: 2px 0; }

.resolution-box { background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 10px; padding: 10px 12px; }
.box-hdr { display: flex; align-items: center; gap: 6px; font-size: 10.5px; font-weight: 800; color: #166534; letter-spacing: 0.5px; margin-bottom: 4px; }
.dot-green { width: 7px; height: 7px; border-radius: 3.5px; background: #16A36A; }
.box-quote { font-size: 12px; color: #15803D; font-style: italic; line-height: 17px; }

.rejection-box { background: #FEF2F2; border: 1px solid #FECDD3; border-radius: 10px; padding: 10px 12px; }
.box-hdr-rej { display: flex; align-items: center; gap: 6px; font-size: 10.5px; font-weight: 800; color: #991B1B; letter-spacing: 0.5px; margin-bottom: 4px; }
.dot-red { width: 7px; height: 7px; border-radius: 3.5px; background: #EF4444; }
.box-quote-rej { font-size: 12px; color: #B91C1C; font-style: italic; line-height: 17px; }

.actions-row { display: flex; justify-content: flex-end; align-items: center; gap: 8px; margin-top: 2px; }
.btn-receipt { padding: 6px 12px; border-radius: 8px; background: #F8FAFC; border: 1px solid #E2E8F0; font-size: 12px; font-weight: 600; color: #64748B; display: flex; align-items: center; gap: 4px; }
.btn-details { padding: 6px 14px; border-radius: 8px; background: #EFF6FF; border: 1px solid #BFDBFE; font-size: 12px; font-weight: 700; color: #2163EB; display: flex; align-items: center; gap: 4px; }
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
  <div>
    <div class="page-title">Work History</div>
    <div class="page-sub">Track completed or rejected jobs, actual repair costs, and resolution details.</div>
  </div>

  <div class="search-box">
    <div class="search-icon">🔍</div>
    <div class="search-text">Search tasks by ID, property, or issue...</div>
  </div>

  <div class="chips-row">
    <div class="chip active">All History (2)</div>
    <div class="chip">Completed (1)</div>
    <div class="chip">Rejected (1)</div>
  </div>

  <div class="section-counter">ARCHIVED LOGS (2)</div>

  <!-- Task 1: WO-1042 Completed -->
  <div class="history-card">
    <div class="badges-row">
      <span class="pill-wo">[WO-1042]</span>
      <span class="pill-status-comp">[COMPLETED]</span>
      <span class="pill-priority">[HIGH PRIORITY]</span>
    </div>

    <div class="body-grid">
      <div>
        <div class="title-text">AC Unit Not Cooling - Leaking Water</div>
        <div class="location-row">📍 Stark 007 • Unit Room2</div>
        <div class="desc-text">Water leaking from indoor evaporator coil and blowing warm air.</div>
      </div>
      <div class="meta-right">
        <div class="meta-lbl">Scheduled Date:</div>
        <div class="meta-date">15 Oct 2026</div>
        <div class="meta-lbl">FINAL COST:</div>
        <div class="cost-green">$145 (+$20 extra)</div>
      </div>
    </div>

    <div class="card-divider"></div>

    <div class="resolution-box">
      <div class="box-hdr">
        <div class="dot-green"></div>
        <span>RESOLUTION NOTES:</span>
      </div>
      <div class="box-quote">"Replaced coolant drain pipe and cleaned air filter. Cooling verified at 21°C."</div>
    </div>

    <div class="card-divider"></div>

    <div class="actions-row">
      <button class="btn-receipt">📄 Receipt</button>
      <button class="btn-details">👁️ Details</button>
    </div>
  </div>

  <!-- Task 2: WO-1036 Rejected -->
  <div class="history-card card-rejected">
    <div class="badges-row">
      <span class="pill-wo">[WO-1036]</span>
      <span class="pill-status-rej">[REJECTED]</span>
      <span class="pill-priority-red">[URGENT PRIORITY]</span>
    </div>

    <div class="body-grid">
      <div>
        <div class="title-text">Main Circuit Sub-Panel Rewiring</div>
        <div class="location-row">📍 Sunset Gardens • Building A</div>
        <div class="desc-text">Sub-panel breaker sparks when chiller boots up. High voltage risk.</div>
      </div>
      <div class="meta-right">
        <div class="meta-lbl">Scheduled Date:</div>
        <div class="meta-date">12 Oct 2026</div>
        <div class="meta-lbl">STATUS:</div>
        <div class="cost-red">Declined</div>
      </div>
    </div>

    <div class="card-divider"></div>

    <div class="rejection-box">
      <div class="box-hdr-rej">
        <div class="dot-red"></div>
        <span>REASON FOR REJECTION:</span>
      </div>
      <div class="box-quote-rej">"Requires certified electrician. Outside current plumbing scope."</div>
    </div>

    <div class="card-divider"></div>

    <div class="actions-row">
      <button class="btn-receipt">📄 Report</button>
      <button class="btn-details">👁️ Details</button>
    </div>
  </div>
</div>

<div class="bottom-tabs">
  <div class="tab-item">
    <span class="tab-icon">⊞</span>
    <span>Dashboard</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">📋</span>
    <span>My Tasks</span>
  </div>
  <div class="tab-item active">
    <span class="tab-icon">🕒</span>
    <span>History</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">👤</span>
    <span>Profile</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">•••</span>
    <span>More</span>
  </div>
</div>
</body>
</html>
"""

# 2. SCREEN: Work History - Empty State (Matches media_1793609987779_b59d0b49.jpg pixel-perfect)
html_history_empty = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
""" + CSS_COMMON + """
.empty-card { background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; padding: 56px 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(0,0,0,0.03); margin-top: 4px; }
.empty-circle { width: 62px; height: 62px; border-radius: 31px; background: #EFF6FF; display: flex; align-items: center; justify-content: center; font-size: 28px; margin-bottom: 18px; }
.empty-text { font-size: 14.5px; font-weight: 600; color: #1E293B; text-align: center; max-width: 260px; line-height: 22px; }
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
  <div>
    <div class="page-title">Work History</div>
    <div class="page-sub">Track completed or rejected jobs, actual repair costs, and resolution details.</div>
  </div>

  <div class="search-box">
    <div class="search-icon">🔍</div>
    <div class="search-text">Search tasks by ID, property, or issue...</div>
  </div>

  <div class="section-counter">ARCHIVED LOGS (0)</div>

  <div class="empty-card">
    <div class="empty-circle">📋</div>
    <div class="empty-text">No work orders matching your filters at this time.</div>
  </div>
</div>

<div class="bottom-tabs">
  <div class="tab-item">
    <span class="tab-icon">⊞</span>
    <span>Dashboard</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">📋</span>
    <span>My Tasks</span>
  </div>
  <div class="tab-item active">
    <span class="tab-icon">🕒</span>
    <span>History</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">👤</span>
    <span>Profile</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">•••</span>
    <span>More</span>
  </div>
</div>
</body>
</html>
"""

# 3. SCREEN: Work Order Audit Details View (/staff/tasks/:id)
html_history_details = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
""" + CSS_COMMON + """
.back-btn { display: flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 700; color: #2163EB; cursor: pointer; margin-bottom: 2px; }

/* Stepper Card */
.stepper-card { background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.03); }
.stepper-title { font-size: 11.5px; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; }
.stepper-row { display: flex; justify-content: space-between; position: relative; }
.step-item { display: flex; flex-direction: column; align-items: center; gap: 4px; z-index: 2; flex: 1; }
.step-circle { width: 26px; height: 26px; border-radius: 13px; background: #E2E8F0; color: #64748B; font-size: 11px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
.step-circle.done { background: #16A36A; color: #FFFFFF; }
.step-lbl { font-size: 10px; font-weight: 700; color: #64748B; }
.step-lbl.done { color: #16A36A; }

/* Main Order Details Card */
.details-card { background: #FFFFFF; border-radius: 18px; border: 1px solid #E2E8F0; padding: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.04); display: flex; flex-direction: column; gap: 12px; }
.details-hdr { display: flex; justify-content: space-between; align-items: flex-start; }
.wo-tag { font-size: 12px; font-weight: 800; color: #2163EB; }
.order-title { font-size: 16px; font-weight: 800; color: #0F172A; margin-top: 2px; }
.priority-pill { background: #FEF3C7; color: #B45309; border: 1px solid #FDE68A; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }

.meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: #F8FAFC; border-radius: 12px; padding: 12px; border: 1px solid #E2E8F0; }
.meta-box-lbl { font-size: 9.5px; font-weight: 800; color: #64748B; letter-spacing: 0.5px; }
.meta-box-val { font-size: 13px; font-weight: 700; color: #0F172A; margin-top: 2px; }
.meta-box-sub { font-size: 11px; color: #64748B; margin-top: 1px; }

.permission-banner { background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 10px; padding: 8px 12px; font-size: 11.5px; color: #166534; font-weight: 700; display: flex; align-items: center; gap: 6px; }

.sec-heading { font-size: 12px; font-weight: 800; color: #334155; text-transform: uppercase; letter-spacing: 0.5px; }
.desc-text-lg { font-size: 13px; color: #334155; line-height: 18px; }

/* Resident Profile */
.resident-card { background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.03); display: flex; align-items: center; justify-content: space-between; }
.resident-left { display: flex; align-items: center; gap: 10px; }
.res-avatar { width: 40px; height: 40px; border-radius: 20px; background: #EFF6FF; border: 1px solid #BFDBFE; display: flex; align-items: center; justify-content: center; font-size: 18px; }
.res-name { font-size: 14px; font-weight: 800; color: #0F172A; }
.res-sub { font-size: 11.5px; color: #64748B; margin-top: 1px; }
.btn-call { background: #2163EB; color: #FFF; border: none; border-radius: 10px; padding: 8px 14px; font-size: 12px; font-weight: 700; display: flex; align-items: center; gap: 5px; cursor: pointer; }

/* Photos Grid */
.photos-card { background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.03); display: flex; flex-direction: column; gap: 10px; }
.photos-grid { display: flex; gap: 10px; }
.photo-thumb { width: 115px; height: 80px; border-radius: 10px; overflow: hidden; position: relative; background: #E2E8F0; }
.photo-thumb img { width: 100%; height: 100%; object-fit: cover; }
.photo-tag { position: absolute; bottom: 4px; left: 4px; background: rgba(0,0,0,0.65); color: #FFF; font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 4px; }

/* Audit Timestamps */
.audit-card { background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.03); display: flex; flex-direction: column; gap: 10px; }
.audit-item { display: flex; align-items: center; gap: 10px; font-size: 12px; }
.audit-dot { width: 10px; height: 10px; border-radius: 5px; flex-shrink: 0; }
.dot-blue { background: #2163EB; }
.dot-amber { background: #F59E0B; }
.dot-emerald { background: #16A36A; }
.audit-lbl { font-size: 9.5px; font-weight: 800; color: #64748B; letter-spacing: 0.5px; }
.audit-val { font-size: 12.5px; font-weight: 700; color: #0F172A; }

/* Financial & Resolution */
.cost-card { background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; padding: 14px 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.03); }
.cost-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 8px; text-align: center; }
.cost-box { background: #F8FAFC; border-radius: 10px; padding: 8px; border: 1px solid #E2E8F0; }
.cost-num-green { font-size: 16px; font-weight: 800; color: #16A36A; margin-top: 2px; }
.cost-num-amber { font-size: 16px; font-weight: 800; color: #F59E0B; margin-top: 2px; }
.cost-num-dark { font-size: 16px; font-weight: 800; color: #1E293B; margin-top: 2px; }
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
  <div class="back-btn">
    <span>← Back to Work History</span>
  </div>

  <!-- Stepper -->
  <div class="stepper-card">
    <div class="stepper-title">Task Workflow Status</div>
    <div class="stepper-row">
      <div class="step-item">
        <div class="step-circle done">✓</div>
        <div class="step-lbl done">New</div>
      </div>
      <div class="step-item">
        <div class="step-circle done">✓</div>
        <div class="step-lbl done">Assigned</div>
      </div>
      <div class="step-item">
        <div class="step-circle done">✓</div>
        <div class="step-lbl done">In Progress</div>
      </div>
      <div class="step-item">
        <div class="step-circle done">✓</div>
        <div class="step-lbl done">Completed</div>
      </div>
    </div>
  </div>

  <!-- Main Order Card -->
  <div class="details-card">
    <div class="details-hdr">
      <div>
        <div class="wo-tag">[WO-1042] • COMPLETED</div>
        <div class="order-title">AC Unit Not Cooling - Leaking Water</div>
      </div>
      <div class="priority-pill">● HIGH PRIORITY</div>
    </div>

    <div class="meta-grid">
      <div>
        <div class="meta-box-lbl">LOCATION</div>
        <div class="meta-box-val">Stark 007</div>
        <div class="meta-box-sub">Unit Room2</div>
      </div>
      <div>
        <div class="meta-box-lbl">TARGET SCHEDULE</div>
        <div class="meta-box-val">15 Oct 2026</div>
        <div class="meta-box-sub">Morning 9 AM - 12 PM</div>
      </div>
    </div>

    <div class="permission-banner">
      <span>🔑 Master Key Access Permitted (Can enter without resident)</span>
    </div>

    <div>
      <div class="sec-heading">Issue Description</div>
      <div class="desc-text-lg">Water leaking from indoor evaporator coil and blowing warm air. Tenant requested urgent inspection.</div>
    </div>
  </div>

  <!-- Resident Profile -->
  <div class="resident-card">
    <div class="resident-left">
      <div class="res-avatar">👤</div>
      <div>
        <div class="res-name">Sarah Jenkins</div>
        <div class="res-sub">Unit Room2 • sarah.j@gmail.com</div>
        <div class="res-sub">(555) 601-3829</div>
      </div>
    </div>
    <button class="btn-call">📞 Call</button>
  </div>

  <!-- Attached Complaint Photos -->
  <div class="photos-card">
    <div class="sec-heading">Attached Inspection Photos</div>
    <div class="photos-grid">
      <div class="photo-thumb">
        <img src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80">
        <div class="photo-tag">Photo #1 • Coil Leak</div>
      </div>
      <div class="photo-thumb">
        <img src="https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=400&q=80">
        <div class="photo-tag">Photo #2 • Drain Line</div>
      </div>
    </div>
  </div>

  <!-- Audit Timestamps -->
  <div class="audit-card">
    <div class="sec-heading">Full Audit Trail & Timestamps</div>
    <div class="audit-item">
      <div class="audit-dot dot-blue"></div>
      <div>
        <div class="audit-lbl">TICKET CREATED</div>
        <div class="audit-val">15 Oct 2026, 09:30 AM</div>
      </div>
    </div>
    <div class="audit-item">
      <div class="audit-dot dot-amber"></div>
      <div>
        <div class="audit-lbl">WORK COMMENCED</div>
        <div class="audit-val">15 Oct 2026, 11:15 AM</div>
      </div>
    </div>
    <div class="audit-item">
      <div class="audit-dot dot-emerald"></div>
      <div>
        <div class="audit-lbl">RESOLVED & AUDITED</div>
        <div class="audit-val">15 Oct 2026, 01:45 PM</div>
      </div>
    </div>
  </div>

  <!-- Financials -->
  <div class="cost-card">
    <div class="sec-heading">Financial Quote & Reconciliation</div>
    <div class="cost-grid">
      <div class="cost-box">
        <div class="meta-box-lbl">BUDGET</div>
        <div class="cost-num-dark">$150</div>
      </div>
      <div class="cost-box">
        <div class="meta-box-lbl">ACTUAL LABOR</div>
        <div class="cost-num-green">$145</div>
      </div>
      <div class="cost-box">
        <div class="meta-box-lbl">EXTRA PARTS</div>
        <div class="cost-num-amber">+$20</div>
      </div>
    </div>
  </div>
</div>

<div class="bottom-tabs">
  <div class="tab-item">
    <span class="tab-icon">⊞</span>
    <span>Dashboard</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">📋</span>
    <span>My Tasks</span>
  </div>
  <div class="tab-item active">
    <span class="tab-icon">🕒</span>
    <span>History</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">👤</span>
    <span>Profile</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">•••</span>
    <span>More</span>
  </div>
</div>
</body>
</html>
"""

screens = [
    ("staff_history_populated.html", "screenshot_staff_history.png", html_history_populated),
    ("staff_history_empty.html", "screenshot_staff_history_empty.png", html_history_empty),
    ("staff_history_details.html", "screenshot_staff_history_details.png", html_history_details),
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

print('All Work History captures generated successfully!')
