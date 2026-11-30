import os
import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

# 1. Staff Dashboard HTML
html_staff_dashboard = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
body { width: 412px; height: 890px; margin: 0; padding: 0; overflow: hidden; background: #EFF6FF; display: flex; flex-direction: column; }
.status-bar { height: 38px; padding: 10px 20px 0 20px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 700; color: #172B4D; background: #FFFFFF; border-bottom: 1px solid #DCE6F2; }
.header { height: 60px; background: #FFFFFF; border-bottom: 1px solid #DCE6F2; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; }
.header-left { display: flex; align-items: center; gap: 10px; }
.header-icon { width: 34px; height: 34px; border-radius: 9px; background: #EFF6FF; border: 1px solid #DCE6F2; display: flex; align-items: center; justify-content: center; font-size: 16px; color: #2163EB; font-weight: 800; }
.brand-title { font-size: 15px; font-weight: 800; color: #172B4D; letter-spacing: -0.3px; }
.tag-row { display: flex; align-items: center; gap: 6px; margin-top: 1px; }
.staff-tag { font-size: 9.5px; font-weight: 800; color: #2163EB; letter-spacing: 0.6px; }
.duty-dot { width: 6px; height: 6px; border-radius: 3px; background: #16A36A; }
.duty-txt { font-size: 10px; font-weight: 700; color: #16A36A; }
.header-right { display: flex; align-items: center; gap: 8px; }
.ctrl-btn { width: 34px; height: 34px; border-radius: 9px; background: #F1F5F9; border: 1px solid #DCE6F2; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: #172B4D; position: relative; }
.notif-badge { position: absolute; top: -3px; right: -3px; background: #EF4444; width: 14px; height: 14px; border-radius: 7px; color: #FFF; font-size: 8.5px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
.avatar-circle { width: 34px; height: 34px; border-radius: 17px; background: #2163EB; color: #FFF; font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; }

.scroll-area { flex: 1; overflow-y: auto; padding: 14px 16px 20px 16px; display: flex; flex-direction: column; gap: 14px; }
.scroll-area::-webkit-scrollbar { display: none; }

/* Duty Hero */
.duty-hero { background: #FFFFFF; border-radius: 18px; padding: 14px; border: 1px solid #DCE6F2; box-shadow: 0 4px 12px rgba(33, 99, 235, 0.05); display: flex; align-items: center; justify-content: space-between; }
.duty-left { display: flex; align-items: center; gap: 10px; flex: 1; }
.duty-avatar { width: 44px; height: 44px; border-radius: 14px; background: #EFF6FF; border: 1.5px solid #2163EB; display: flex; align-items: center; justify-content: center; font-size: 20px; }
.duty-name { font-size: 14.5px; font-weight: 800; color: #172B4D; }
.duty-spec { font-size: 11px; color: #64748B; margin-top: 1px; }
.duty-pill { display: inline-flex; align-items: center; gap: 5px; background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 6px; padding: 2px 7px; margin-top: 4px; }
.duty-pill-txt { font-size: 10px; font-weight: 700; color: #16A36A; }
.clock-btn { background: #FEF2F2; border: 1px solid #FCA5A5; border-radius: 10px; padding: 8px 12px; display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 800; color: #EF4444; }

/* 4 KPI Cards */
.kpi-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.kpi-card { background: #FFFFFF; border-radius: 16px; padding: 13px; border: 1px solid #DCE6F2; box-shadow: 0 2px 8px rgba(0,0,0,0.03); display: flex; flex-direction: column; }
.kpi-top { display: flex; justify-content: space-between; align-items: center; }
.kpi-label { font-size: 10px; font-weight: 800; color: #64748B; letter-spacing: 0.5px; }
.kpi-icon { width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 14px; }
.kpi-val { font-size: 24px; font-weight: 800; margin: 4px 0 2px 0; }
.kpi-sub { font-size: 10px; color: #64748B; }

/* Search Box */
.search-box { background: #FFFFFF; border-radius: 14px; border: 1px solid #DCE6F2; padding: 11px 14px; display: flex; align-items: center; gap: 8px; font-size: 12px; color: #64748B; box-shadow: 0 2px 6px rgba(0,0,0,0.02); }

/* Section Header */
.section-head { display: flex; justify-content: space-between; align-items: center; margin-top: 2px; }
.section-title { font-size: 13px; font-weight: 800; color: #172B4D; }
.see-all { font-size: 11px; font-weight: 700; color: #2163EB; }

/* Task Card */
.task-card { background: #FFFFFF; border-radius: 18px; border: 1px solid #DCE6F2; border-left: 4px solid #EF4444; padding: 14px; box-shadow: 0 4px 12px rgba(0,0,0,0.04); display: flex; flex-direction: column; gap: 8px; }
.task-head { display: flex; justify-content: space-between; align-items: center; }
.wo-tag { font-size: 11.5px; font-weight: 800; color: #2163EB; }
.prio-badge { padding: 3px 8px; border-radius: 6px; font-size: 9.5px; font-weight: 800; background: #FEF2F2; color: #EF4444; }
.task-title { font-size: 13.5px; font-weight: 800; color: #172B4D; }
.task-meta { font-size: 11px; color: #64748B; display: flex; align-items: center; gap: 12px; }
.task-actions { display: flex; gap: 8px; margin-top: 4px; }
.btn-primary { flex: 1; background: #2163EB; color: #FFF; border-radius: 10px; padding: 8px 12px; font-size: 11.5px; font-weight: 700; text-align: center; border: none; }
.btn-outline { background: #F8FAFC; border: 1px solid #DCE6F2; color: #172B4D; border-radius: 10px; padding: 8px 12px; font-size: 11.5px; font-weight: 700; text-align: center; }

/* 4-Tab Bottom Navigation Bar */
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
    <div class="header-icon">🛠️</div>
    <div>
      <div class="brand-title">WhatsLandlord</div>
      <div class="tag-row">
        <span class="staff-tag">STAFF PORTAL</span>
        <span class="duty-dot"></span>
        <span class="duty-txt">On Duty</span>
      </div>
    </div>
  </div>
  <div class="header-right">
    <div class="ctrl-btn" style="background:#ECFDF5; color:#16A36A;">⚡</div>
    <div class="ctrl-btn">
      🔔
      <div class="notif-badge">3</div>
    </div>
    <div class="ctrl-btn">EN</div>
    <div class="avatar-circle">AM</div>
  </div>
</div>

<div class="scroll-area">
  <!-- Duty Shift Hero Card -->
  <div class="duty-hero">
    <div class="duty-left">
      <div class="duty-avatar">👨‍🔧</div>
      <div>
        <div class="duty-name">Alex Morgan</div>
        <div class="duty-spec">Lead HVAC & Plumbing Specialist</div>
        <div class="duty-pill">
          <span class="duty-dot"></span>
          <span class="duty-pill-txt">On Duty • Shift Start 08:00 AM</span>
        </div>
      </div>
    </div>
    <div class="clock-btn">
      <span>⏹️</span>
      <span>Clock Out</span>
    </div>
  </div>

  <!-- 4 Metric KPI Cards -->
  <div class="kpi-grid">
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">ASSIGNED TASKS</span>
        <div class="kpi-icon" style="background:#EFF6FF; color:#2163EB;">📋</div>
      </div>
      <div class="kpi-val" style="color:#2163EB;">4</div>
      <div class="kpi-sub">Active work orders</div>
    </div>

    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">IN PROGRESS</span>
        <div class="kpi-icon" style="background:#FEF3C7; color:#F59E0B;">⏳</div>
      </div>
      <div class="kpi-val" style="color:#F59E0B;">2</div>
      <div class="kpi-sub">Currently on-site</div>
    </div>

    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">COMPLETED</span>
        <div class="kpi-icon" style="background:#ECFDF5; color:#16A36A;">✅</div>
      </div>
      <div class="kpi-val" style="color:#16A36A;">18</div>
      <div class="kpi-sub">Successfully resolved</div>
    </div>

    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">REJECTED / URGENT</span>
        <div class="kpi-icon" style="background:#FEF2F2; color:#EF4444;">🚨</div>
      </div>
      <div class="kpi-val" style="color:#EF4444;">1</div>
      <div class="kpi-sub">Emergency repair</div>
    </div>
  </div>

  <!-- Search Bar -->
  <div class="search-box">
    <span>🔍</span>
    <span>Search work orders by WO#, property or unit...</span>
  </div>

  <!-- Active Work Orders Section -->
  <div class="section-head">
    <span class="section-title">Current Field Work Orders (4)</span>
    <span class="see-all">View All Tasks →</span>
  </div>

  <!-- Task Card 1 (Urgent) -->
  <div class="task-card">
    <div class="task-head">
      <span class="wo-tag">WO-0042 • Plumbing</span>
      <span class="prio-badge">🚨 Urgent Priority</span>
    </div>
    <div class="task-title">Kitchen Sink Garbage Disposal Jammed</div>
    <div class="task-meta">
      <span>📍 Sunset Gardens • Unit 304</span>
      <span>⏰ Today, 2:00 PM</span>
    </div>
    <div class="task-actions">
      <button class="btn-primary">Start On-Site Work</button>
      <button class="btn-outline">Inspection Sheet</button>
    </div>
  </div>

  <!-- Task Card 2 (In Progress) -->
  <div class="task-card" style="border-left-color:#F59E0B;">
    <div class="task-head">
      <span class="wo-tag" style="color:#F59E0B;">WO-0039 • HVAC / AC</span>
      <span class="prio-badge" style="background:#FEF3C7; color:#F59E0B;">⏳ In Progress</span>
    </div>
    <div class="task-title">Central AC Compressor Condenser Fan Faulty</div>
    <div class="task-meta">
      <span>📍 Skyline Towers • Unit 12B</span>
      <span>⏰ SLA Target: 5:00 PM</span>
    </div>
    <div class="task-actions">
      <button class="btn-primary" style="background:#16A36A;">Mark Complete & Bill</button>
      <button class="btn-outline">Details</button>
    </div>
  </div>
</div>

<!-- Bottom Navigation Bar (EXACTLY 4 MENUS) -->
<div class="bottom-bar">
  <div class="tab-item active">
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
  <div class="tab-item">
    <span class="tab-icon">👤</span>
    <span>Profile</span>
  </div>
</div>
</body>
</html>
"""

# 2. Staff Tasks HTML
html_staff_tasks = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
body { width: 412px; height: 890px; margin: 0; padding: 0; overflow: hidden; background: #EFF6FF; display: flex; flex-direction: column; }
.status-bar { height: 38px; padding: 10px 20px 0 20px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 700; color: #172B4D; background: #FFFFFF; border-bottom: 1px solid #DCE6F2; }
.header { height: 60px; background: #FFFFFF; border-bottom: 1px solid #DCE6F2; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; }
.header-title { font-size: 16px; font-weight: 800; color: #172B4D; }
.header-sub { font-size: 10px; font-weight: 800; color: #2163EB; letter-spacing: 0.5px; }

.scroll-area { flex: 1; overflow-y: auto; padding: 14px 16px 20px 16px; display: flex; flex-direction: column; gap: 12px; }
.scroll-area::-webkit-scrollbar { display: none; }

/* Filter Chips Bar */
.chips-bar { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; }
.chip { background: #FFFFFF; border: 1px solid #DCE6F2; border-radius: 12px; padding: 7px 14px; font-size: 11.5px; font-weight: 700; color: #64748B; white-space: nowrap; }
.chip.active { background: #2163EB; color: #FFFFFF; border-color: #2163EB; }

/* Search Box */
.search-box { background: #FFFFFF; border-radius: 14px; border: 1px solid #DCE6F2; padding: 11px 14px; display: flex; align-items: center; gap: 8px; font-size: 12px; color: #64748B; }

/* Task Cards */
.task-card { background: #FFFFFF; border-radius: 18px; border: 1px solid #DCE6F2; border-left: 4px solid #2163EB; padding: 14px; box-shadow: 0 4px 12px rgba(0,0,0,0.03); display: flex; flex-direction: column; gap: 8px; }
.task-head { display: flex; justify-content: space-between; align-items: center; }
.wo-tag { font-size: 11.5px; font-weight: 800; color: #2163EB; }
.status-pill { padding: 3px 8px; border-radius: 6px; font-size: 9.5px; font-weight: 800; }
.task-title { font-size: 13.5px; font-weight: 800; color: #172B4D; }
.task-meta { font-size: 11px; color: #64748B; display: flex; flex-direction: column; gap: 3px; }
.task-actions { display: flex; gap: 8px; margin-top: 4px; }
.btn-primary { flex: 1; background: #2163EB; color: #FFF; border-radius: 10px; padding: 8px 12px; font-size: 11.5px; font-weight: 700; text-align: center; border: none; }
.btn-outline { background: #F8FAFC; border: 1px solid #DCE6F2; color: #172B4D; border-radius: 10px; padding: 8px 12px; font-size: 11.5px; font-weight: 700; text-align: center; }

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
  <div>
    <div class="header-sub">STAFF PORTAL</div>
    <div class="header-title">My Operational Tasks</div>
  </div>
  <div style="font-size:12px; font-weight:700; color:#2163EB; background:#EFF6FF; border:1px solid #DCE6F2; border-radius:8px; padding:5px 10px;">
    4 Open Jobs
  </div>
</div>

<div class="scroll-area">
  <!-- Filter Chips -->
  <div class="chips-bar">
    <div class="chip active">All Active (4)</div>
    <div class="chip">New (1)</div>
    <div class="chip">Assigned (2)</div>
    <div class="chip">In Progress (1)</div>
    <div class="chip">Urgent (1)</div>
  </div>

  <div class="search-box">
    <span>🔍</span>
    <span>Search by ticket ID, tenant name, or equipment...</span>
  </div>

  <!-- Task 1 -->
  <div class="task-card" style="border-left-color:#EF4444;">
    <div class="task-head">
      <span class="wo-tag" style="color:#EF4444;">WO-0042 • Plumbing</span>
      <span class="status-pill" style="background:#FEF2F2; color:#EF4444;">🚨 Urgent • Assigned</span>
    </div>
    <div class="task-title">Kitchen Sink Garbage Disposal Jammed</div>
    <div class="task-meta">
      <span>📍 Sunset Gardens • Unit 304 (Divyansh Pal)</span>
      <span>⏰ Preferred Window: Today 2:00 PM – 4:00 PM</span>
      <span>💼 Est. Budget: $150.00 • Key Code: Ready</span>
    </div>
    <div class="task-actions">
      <button class="btn-primary">Start On-Site Task</button>
      <button class="btn-outline">Inspection Sheet</button>
    </div>
  </div>

  <!-- Task 2 -->
  <div class="task-card" style="border-left-color:#F59E0B;">
    <div class="task-head">
      <span class="wo-tag" style="color:#F59E0B;">WO-0039 • HVAC / AC</span>
      <span class="status-pill" style="background:#FEF3C7; color:#F59E0B;">⏳ In Progress</span>
    </div>
    <div class="task-title">Central AC Compressor Condenser Fan Faulty</div>
    <div class="task-meta">
      <span>📍 Skyline Towers • Unit 12B (Sarah Jenkins)</span>
      <span>⏰ Began: 10:15 AM • SLA Target: 5:00 PM</span>
      <span>🔧 Parts Used: OEM Capacitor #45/5 ($42.00)</span>
    </div>
    <div class="task-actions">
      <button class="btn-primary" style="background:#16A36A;">Mark Complete & Close</button>
      <button class="btn-outline">Add Notes / Parts</button>
    </div>
  </div>

  <!-- Task 3 -->
  <div class="task-card">
    <div class="task-head">
      <span class="wo-tag">WO-0035 • Electrical</span>
      <span class="status-pill" style="background:#EFF6FF; color:#2163EB;">New Dispatch</span>
    </div>
    <div class="task-title">Master Bedroom GFCI Breaker Tripping Repeatedly</div>
    <div class="task-meta">
      <span>📍 Highland Residences • Unit 501</span>
      <span>⏰ Tomorrow, 9:00 AM – 11:00 AM</span>
    </div>
    <div class="task-actions">
      <button class="btn-primary">Accept Work Order</button>
      <button class="btn-outline">Details</button>
    </div>
  </div>
</div>

<div class="bottom-bar">
  <div class="tab-item">
    <span class="tab-icon">🏠</span>
    <span>Dashboard</span>
  </div>
  <div class="tab-item active">
    <span class="tab-icon">📋</span>
    <span>My Tasks</span>
  </div>
  <div class="tab-item">
    <span class="tab-icon">⏱️</span>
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

screens = [
    ("staff_dashboard.html", "screenshot_staff_dashboard.png", html_staff_dashboard),
    ("staff_tasks.html", "screenshot_staff_tasks.png", html_staff_tasks),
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

print('Staff Portal screenshots generated successfully!')

