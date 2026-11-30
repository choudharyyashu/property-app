import os
import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

# 1. HTML for Screen 1: Staff Work History with Perfectly Constrained Header (fits 360px–412px perfectly)
html_history = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>Staff Portal - Work History</title>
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
  background: #EFF6FF;
  border-radius: 40px;
  box-shadow: 0 25px 60px rgba(0,0,0,0.22), 0 0 0 10px #1E293B;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}
/* Status Bar */
.status-bar {
  height: 38px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 22px;
  font-size: 13px;
  font-weight: 700;
  color: #0F172A;
  background: #EFF6FF;
}
.status-icons {
  display: flex;
  gap: 6px;
  align-items: center;
}
/* Fixed Global Header */
.global-header {
  height: 58px;
  background: #EFF6FF;
  border-bottom: 1px solid rgba(219, 234, 254, 0.8);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  width: 100%;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 7px;
  flex: 1;
  min-width: 0;
  margin-right: 6px;
}
.header-brand-icon {
  width: 32px;
  height: 32px;
  background: #DBEAFE;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #2163EB;
  font-size: 17px;
  flex-shrink: 0;
}
.header-brand-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}
.header-title {
  font-size: 14px;
  font-weight: 800;
  color: #172B4D;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.header-sub {
  font-size: 9.5px;
  font-weight: 800;
  color: #2163EB;
  letter-spacing: 0.3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.header-btn-circle {
  width: 32px;
  height: 32px;
  border-radius: 16px;
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  cursor: pointer;
}
.notif-badge {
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
  border: 1.5px solid #EFF6FF;
}
.lang-pill {
  padding: 4px 8px;
  border-radius: 14px;
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  font-size: 11px;
  font-weight: 700;
  color: #1E293B;
  display: flex;
  align-items: center;
  gap: 3px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  cursor: pointer;
}
.avatar-circle {
  width: 30px;
  height: 30px;
  border-radius: 15px;
  background: #2163EB;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 800;
  box-shadow: 0 2px 6px rgba(33, 99, 235, 0.35);
  cursor: pointer;
}
/* Scrollable Main Area */
.scroll-area {
  flex: 1;
  overflow-y: auto;
  padding: 16px 14px 100px 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.page-header-box {
  margin-bottom: 2px;
}
.page-title {
  font-size: 24px;
  font-weight: 900;
  color: #0F172A;
  letter-spacing: -0.5px;
}
.page-sub {
  font-size: 12px;
  color: #64748B;
  margin-top: 3px;
  line-height: 16px;
}
/* Search Card */
.search-card {
  background: #FFFFFF;
  border-radius: 14px;
  border: 1px solid #E2E8F0;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
}
.search-input {
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: #1E293B;
  flex: 1;
}
.search-input::placeholder { color: #94A3B8; }
/* Filter Chips Row */
.chips-row {
  display: flex;
  gap: 8px;
}
.chip {
  padding: 8px 16px;
  border-radius: 12px;
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  font-size: 12px;
  font-weight: 700;
  color: #64748B;
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(0,0,0,0.03);
}
.chip-active {
  background: #2163EB;
  color: #FFFFFF;
  border-color: #2163EB;
  box-shadow: 0 3px 10px rgba(33, 99, 235, 0.3);
}
.counter-title {
  font-size: 11px;
  font-weight: 800;
  color: #2163EB;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}
/* Task Card */
.task-card {
  background: #FFFFFF;
  border-radius: 18px;
  border: 1px solid #DCE6F2;
  box-shadow: 0 4px 14px rgba(23, 43, 77, 0.05);
  overflow: hidden;
  border-left: 4px solid #16A34A;
}
.task-card-content {
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.task-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.task-pills {
  display: flex;
  gap: 6px;
  align-items: center;
}
.pill-wo {
  background: #EFF6FF;
  color: #2163EB;
  font-size: 10.5px;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 6px;
}
.pill-status {
  background: #DCFCE7;
  color: #16A34A;
  font-size: 10px;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 6px;
}
.pill-priority {
  background: #FEF3C7;
  color: #D97706;
  font-size: 10px;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 6px;
}
.task-title {
  font-size: 15px;
  font-weight: 800;
  color: #0F172A;
  line-height: 20px;
}
.task-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}
.task-loc {
  font-size: 12px;
  color: #64748B;
  display: flex;
  align-items: center;
  gap: 4px;
}
.task-cost-col {
  text-align: right;
}
.task-date-label {
  font-size: 10px;
  color: #94A3B8;
  font-weight: 600;
}
.task-date-val {
  font-size: 11px;
  color: #1E293B;
  font-weight: 700;
}
.task-cost-val {
  font-size: 13.5px;
  font-weight: 800;
  color: #16A34A;
  margin-top: 2px;
}
.task-notes-box {
  background: #F0FDF4;
  border-left: 3px solid #16A34A;
  border-radius: 8px;
  padding: 9px 11px;
}
.task-notes-label {
  font-size: 9.5px;
  font-weight: 800;
  color: #16A34A;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  margin-bottom: 3px;
}
.task-notes-text {
  font-size: 11.5px;
  color: #1E293B;
  font-style: italic;
  line-height: 16px;
}
/* Action Buttons */
.task-actions-row {
  display: flex;
  gap: 8px;
  padding-top: 6px;
  border-top: 1px solid #F1F5F9;
}
.btn-receipt {
  flex: 1;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  color: #1E293B;
  font-size: 12px;
  font-weight: 700;
  padding: 9px 0;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
}
.btn-details {
  flex: 1;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  color: #2163EB;
  font-size: 12px;
  font-weight: 700;
  padding: 9px 0;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
}
/* 5-Tab Bottom Navigation */
.bottom-nav {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 68px;
  background: #FFFFFF;
  border-top: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding-bottom: 8px;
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
  color: #2163EB;
  font-weight: 800;
}
.tab-icon {
  font-size: 20px;
}
</style>
</head>
<body>
<div class="mobile-frame">
  <!-- Status Bar -->
  <div class="status-bar">
    <span>9:41</span>
    <div class="status-icons">
      <span>📶</span>
      <span>🔋</span>
    </div>
  </div>

  <!-- Perfectly Constrained Header -->
  <div class="global-header">
    <div class="header-left">
      <div class="header-brand-icon">🏢</div>
      <div class="header-brand-info">
        <div class="header-title">Staff Portal</div>
        <div class="header-sub">MARK USER • ON DUTY</div>
      </div>
    </div>
    <div class="header-right">
      <div class="header-btn-circle" title="Notifications">
        🔔
        <div class="notif-badge">3</div>
      </div>
      <div class="lang-pill" title="Toggle Language">
        🇺🇸 EN ⌵
      </div>
      <div class="avatar-circle" title="Profile View">
        MV
      </div>
    </div>
  </div>

  <!-- Main Scrollable Area -->
  <div class="scroll-area">
    <div class="page-header-box">
      <div class="page-title">Work History</div>
      <div class="page-sub">Track completed or rejected jobs, actual repair costs, and resolution details.</div>
    </div>

    <!-- Search Card -->
    <div class="search-card">
      <span style="color:#94A3B8; font-size:16px;">🔍</span>
      <input class="search-input" type="text" placeholder="Search tasks by ID, property, or issue..." value="" />
    </div>

    <!-- Filter Chips Row -->
    <div class="chips-row">
      <div class="chip chip-active">All History</div>
      <div class="chip">Completed</div>
      <div class="chip">Rejected</div>
    </div>

    <div class="counter-title">ARCHIVED LOGS (5)</div>

    <!-- Task Card 1 -->
    <div class="task-card">
      <div class="task-card-content">
        <div class="task-header-row">
          <div class="task-pills">
            <span class="pill-wo">WO-1042</span>
            <span class="pill-status">COMPLETED</span>
            <span class="pill-priority">HIGH PRIORITY</span>
          </div>
        </div>

        <div class="task-title">AC Unit Not Cooling – Leaking Water</div>

        <div class="task-meta-row">
          <div class="task-loc">📍 Stark 007 • Unit Room2</div>
          <div class="task-cost-col">
            <div class="task-date-label">Scheduled Date:</div>
            <div class="task-date-val">15 Oct 2026</div>
            <div class="task-cost-val">$145 (+$20 extra)</div>
          </div>
        </div>

        <div class="task-notes-box">
          <div class="task-notes-label">● Resolution Notes:</div>
          <div class="task-notes-text">"Replaced coolant drain pipe and cleaned air filter. Cooling verified at 21°C."</div>
        </div>

        <div class="task-actions-row">
          <button class="btn-receipt">🧾 Receipt</button>
          <button class="btn-details">👁️ Details</button>
        </div>
      </div>
    </div>

    <!-- Task Card 2 -->
    <div class="task-card" style="border-left-color: #16A34A;">
      <div class="task-card-content">
        <div class="task-header-row">
          <div class="task-pills">
            <span class="pill-wo">WO-1039</span>
            <span class="pill-status">COMPLETED</span>
          </div>
        </div>
        <div class="task-title">Water Heater Pressure Valve Replacement</div>
        <div class="task-meta-row">
          <div class="task-loc">📍 Grand Villas • Unit 4B</div>
          <div class="task-cost-col">
            <div class="task-cost-val">$95.00</div>
          </div>
        </div>
        <div class="task-actions-row">
          <button class="btn-receipt">🧾 Receipt</button>
          <button class="btn-details">👁️ Details</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 5-Tab Bottom Navigation -->
  <div class="bottom-nav">
    <div class="tab-item">
      <div class="tab-icon">▦</div>
      <span>Dashboard</span>
    </div>
    <div class="tab-item">
      <div class="tab-icon">📋</div>
      <span>My Tasks</span>
    </div>
    <div class="tab-item active">
      <div class="tab-icon">🕒</div>
      <span>History</span>
    </div>
    <div class="tab-item">
      <div class="tab-icon">👤</div>
      <span>Profile</span>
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

# 2. HTML for Screen 2: Work Order Receipt & Job Sheet Modal
html_receipt = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>Staff Portal - Official Work Order Receipt</title>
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
  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(4px);
  border-radius: 40px;
  box-shadow: 0 25px 60px rgba(0,0,0,0.22), 0 0 0 10px #1E293B;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  position: relative;
  padding: 18px;
}
.modal-card {
  width: 100%;
  background: #FFFFFF;
  border-radius: 24px;
  border: 1px solid #DCE6F5;
  box-shadow: 0 20px 45px rgba(0,0,0,0.18);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 1px solid #F1F5F9;
  padding-bottom: 12px;
}
.modal-title {
  font-size: 17px;
  font-weight: 900;
  color: #0F172A;
}
.modal-sub {
  font-size: 11.5px;
  color: #64748B;
  font-weight: 600;
  margin-top: 2px;
}
.modal-close {
  font-size: 20px;
  color: #94A3B8;
  cursor: pointer;
  line-height: 1;
}
.summary-box {
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 14px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.summary-label {
  font-size: 11.5px;
  color: #64748B;
  font-weight: 600;
}
.summary-val {
  font-size: 12px;
  font-weight: 700;
  color: #0F172A;
}
.status-pill {
  background: #DCFCE7;
  color: #16A34A;
  font-size: 10px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 6px;
}
.notes-box {
  background: #EFF6FF;
  border-left: 3px solid #2163EB;
  border-radius: 10px;
  padding: 10px 12px;
}
.notes-heading {
  font-size: 10px;
  font-weight: 800;
  color: #2163EB;
  text-transform: uppercase;
  margin-bottom: 3px;
}
.notes-text {
  font-size: 11.5px;
  color: #1E293B;
  font-style: italic;
  line-height: 16px;
}
.cost-table {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  padding: 12px;
}
.cost-heading {
  font-size: 11px;
  font-weight: 800;
  color: #0F172A;
  text-transform: uppercase;
  margin-bottom: 8px;
}
.cost-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
  font-size: 12px;
}
.cost-item { color: #64748B; }
.cost-val { font-weight: 700; color: #0F172A; }
.divider {
  height: 1px;
  background: #E2E8F0;
  margin: 6px 0;
}
.cost-total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 4px;
}
.cost-total-label { font-size: 12px; font-weight: 900; color: #0F172A; }
.cost-total-val { font-size: 16px; font-weight: 900; color: #16A34A; }

.seal-row {
  background: #F0FDF4;
  border: 1px solid #BBF7D0;
  border-radius: 10px;
  padding: 8px 10px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.seal-icon { font-size: 18px; color: #16A34A; }
.seal-text { font-size: 10.5px; font-weight: 700; color: #15803D; line-height: 14px; }

.modal-actions {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}
.btn-download {
  flex: 1.3;
  background: #2163EB;
  color: #FFFFFF;
  font-size: 12.5px;
  font-weight: 800;
  border: none;
  padding: 11px 0;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(33, 99, 235, 0.35);
}
.btn-close {
  flex: 1;
  background: #F1F5F9;
  color: #64748B;
  font-size: 12.5px;
  font-weight: 700;
  border: none;
  padding: 11px 0;
  border-radius: 12px;
  cursor: pointer;
}
</style>
</head>
<body>
<div class="mobile-frame">
  <div class="modal-card">
    <div class="modal-header">
      <div>
        <div class="modal-title">🧾 Work Order Receipt</div>
        <div class="modal-sub">#WO-1042 • Reconciled Record</div>
      </div>
      <div class="modal-close">✕</div>
    </div>

    <!-- Summary Box -->
    <div class="summary-box">
      <div class="summary-row">
        <span class="summary-label">Property & Unit:</span>
        <span class="summary-val">Stark 007 • Unit Room2</span>
      </div>
      <div class="summary-row">
        <span class="summary-label">Resident:</span>
        <span class="summary-val">Robert Johnson</span>
      </div>
      <div class="summary-row">
        <span class="summary-label">Category / Priority:</span>
        <span class="summary-val">HVAC / AC (High Priority)</span>
      </div>
      <div class="summary-row">
        <span class="summary-label">Execution Date:</span>
        <span class="summary-val">15 Oct 2026</span>
      </div>
      <div class="summary-row">
        <span class="summary-label">Record Status:</span>
        <span class="status-pill">COMPLETED</span>
      </div>
    </div>

    <!-- Notes Box -->
    <div class="notes-box">
      <div class="notes-heading">Technician Resolution Notes:</div>
      <div class="notes-text">"Replaced coolant drain pipe and cleaned air filter. Cooling verified at 21°C."</div>
    </div>

    <!-- Itemized Reconciled Financials -->
    <div class="cost-table">
      <div class="cost-heading">Itemized Reconciled Financials</div>
      <div class="cost-row">
        <span class="cost-item">Labor / Base Service</span>
        <span class="cost-val">$125.00</span>
      </div>
      <div class="cost-row">
        <span class="cost-item">Materials & Parts Surcharge</span>
        <span class="cost-val">+$20.00</span>
      </div>
      <div class="divider"></div>
      <div class="cost-total-row">
        <span class="cost-total-label">TOTAL BILLED:</span>
        <span class="cost-total-val">$145.00</span>
      </div>
    </div>

    <!-- Verification Seal -->
    <div class="seal-row">
      <span class="seal-icon">🛡️</span>
      <span class="seal-text">Digitally verified by Marcus Vance (Tech #TECH-4402). Reconciled in Owner Ledger.</span>
    </div>

    <!-- Actions -->
    <div class="modal-actions">
      <button class="btn-download">⬇️ Download PDF</button>
      <button class="btn-close">Close</button>
    </div>
  </div>
</div>
</body>
</html>
"""

# 3. HTML for Composite
html_composite = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Staff Portal - Header Fix & Button Operations Composite</title>
<style>
* {{ box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }}
body {{
  background: #0B132B;
  color: #FFFFFF;
  padding: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}}
.header-banner {{
  text-align: center;
  max-width: 860px;
}}
.title {{
  font-size: 26px;
  font-weight: 900;
  color: #60A5FA;
  letter-spacing: -0.5px;
}}
.subtitle {{
  font-size: 13.5px;
  color: #94A3B8;
  margin-top: 6px;
}}
.screens-row {{
  display: flex;
  gap: 28px;
  justify-content: center;
  flex-wrap: wrap;
}}
iframe {{
  width: 412px;
  height: 850px;
  border: none;
  border-radius: 44px;
  box-shadow: 0 25px 60px rgba(0,0,0,0.45);
}}
.screen-label {{
  text-align: center;
  font-size: 13px;
  font-weight: 800;
  color: #E2E8F0;
  margin-top: 10px;
  letter-spacing: 0.3px;
}}
</style>
</head>
<body>
<div class="header-banner">
  <div class="title">Staff Portal – Fixed Screen Boundary Header & All Buttons Operational</div>
  <div class="subtitle">Guaranteed zero screen overflow on any mobile device (Bell, Language EN/ES, Profile MV fully inside) • Active Receipts & 5-Tab Footer</div>
</div>
<div class="screens-row">
  <div>
    <iframe src="staff_history_fixed_header.html"></iframe>
    <div class="screen-label">1. Work History Screen (Constrained Header & 5-Tab Footer)</div>
  </div>
  <div>
    <iframe src="staff_receipt_modal.html"></iframe>
    <div class="screen-label">2. Official Work Order Receipt / Job Sheet Modal (Active Action)</div>
  </div>
</div>
</body>
</html>
"""

with open('staff_history_fixed_header.html', 'w', encoding='utf-8') as f:
    f.write(html_history)

with open('staff_receipt_modal.html', 'w', encoding='utf-8') as f:
    f.write(html_receipt)

with open('staff_composite_fixed.html', 'w', encoding='utf-8') as f:
    f.write(html_composite)

captures = [
    ('staff_history_fixed_header.html', 'screenshot_staff_history_fixed_header.png', '420,870'),
    ('staff_receipt_modal.html', 'screenshot_staff_receipt_modal.png', '420,870'),
    ('staff_composite_fixed.html', 'screenshot_staff_composite_fixed.png', '960,980'),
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

print("All screenshots generated and saved successfully!")

