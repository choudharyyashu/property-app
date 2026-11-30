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

.section-counter-blue { font-size: 12.5px; font-weight: 800; color: #2563EB; letter-spacing: 0.5px; margin-top: 2px; }

/* Bottom Tab Bar */
.bottom-tabs { height: 68px; background: #FFFFFF; border-top: 1px solid #E2E8F0; display: flex; align-items: center; justify-content: space-around; padding: 6px 0; }
.tab-item { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: #64748B; font-size: 10.5px; font-weight: 600; cursor: pointer; flex: 1; }
.tab-item.active { color: #2163EB; font-weight: 700; }
.tab-icon { font-size: 19px; }
"""

# 1. SCREEN: My Tasks - Populated State
html_tasks_populated = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
""" + CSS_COMMON + """
.chips-row { display: flex; gap: 8px; margin-top: -4px; }
.chip { padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 600; background: #FFFFFF; border: 1px solid #E2E8F0; color: #64748B; }
.chip.active { background: #2163EB; border-color: #2163EB; color: #FFFFFF; font-weight: 700; }

.task-card { background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; border-left: 4px solid #EF4444; padding: 16px; box-shadow: 0 3px 10px rgba(0,0,0,0.03); display: flex; flex-direction: column; gap: 10px; }
.card-amber { border-left-color: #F59E0B; }
.card-blue { border-left-color: #3B82F6; }

.badges-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.pill-wo { background: #F1F5F9; color: #334155; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }
.pill-status-prog { background: #EFF6FF; color: #2163EB; border: 1px solid #BFDBFE; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }
.pill-status-new { background: #F0FDF4; color: #166534; border: 1px solid #BBF7D0; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }
.pill-status-asgn { background: #FEF3C7; color: #B45309; border: 1px solid #FDE68A; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }

.pill-priority-urgent { background: #FEE2E2; color: #B91C1C; border: 1px solid #FECDD3; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }
.pill-priority-high { background: #FEF3C7; color: #B45309; border: 1px solid #FDE68A; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }
.pill-priority-med { background: #EFF6FF; color: #2563EB; border: 1px solid #BFDBFE; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }

.body-grid { display: flex; justify-content: space-between; gap: 12px; }
.title-text { font-size: 15px; font-weight: 800; color: #0F172A; line-height: 20px; }
.pref-row { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #2563EB; font-weight: 600; margin-top: 4px; }
.location-row { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #64748B; margin-top: 2px; font-weight: 500; }
.note-text { font-size: 11.5px; color: #475569; font-style: italic; margin-top: 5px; line-height: 16px; }

.meta-right { text-align: right; min-width: 125px; }
.meta-lbl { font-size: 9.5px; color: #64748B; font-weight: 600; text-transform: uppercase; }
.meta-date { font-size: 12px; font-weight: 700; color: #1E293B; margin-bottom: 6px; margin-top: 1px; }
.budget-lbl { font-size: 9.5px; color: #64748B; font-weight: 700; text-transform: uppercase; }
.budget-val { font-size: 15.5px; font-weight: 800; color: #2163EB; margin-top: 1px; }

.card-divider { height: 1px; background: #F1F5F9; margin: 2px 0; }

.actions-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 2px; }
.btn-complete { padding: 7px 16px; border-radius: 8px; background: #16A36A; color: #FFFFFF; font-size: 12px; font-weight: 700; border: none; display: flex; align-items: center; gap: 5px; cursor: pointer; }
.btn-accept { padding: 7px 14px; border-radius: 8px; background: #2163EB; color: #FFFFFF; font-size: 12px; font-weight: 700; border: none; display: flex; align-items: center; gap: 5px; cursor: pointer; }
.btn-reject { padding: 7px 12px; border-radius: 8px; background: #FEF2F2; color: #EF4444; border: 1px solid #FECDD3; font-size: 12px; font-weight: 700; display: flex; align-items: center; gap: 5px; cursor: pointer; }
.btn-start { padding: 7px 16px; border-radius: 8px; background: #F59E0B; color: #FFFFFF; font-size: 12px; font-weight: 700; border: none; display: flex; align-items: center; gap: 5px; cursor: pointer; }
.btn-details { padding: 7px 14px; border-radius: 8px; background: #EFF6FF; border: 1px solid #BFDBFE; font-size: 12px; font-weight: 700; color: #2163EB; display: flex; align-items: center; gap: 4px; margin-left: auto; cursor: pointer; }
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
    <div class="page-title">My Work Orders</div>
    <div class="page-sub">Accept assignments, execute field operations, and update task statuses.</div>
  </div>

  <div class="search-box">
    <div class="search-icon">🔍</div>
    <div class="search-text">Search tasks by ID, property, or issue...</div>
  </div>

  <div class="chips-row">
    <div class="chip active">All Active (3)</div>
    <div class="chip">New (1)</div>
    <div class="chip">Assigned (1)</div>
    <div class="chip">In Progress (1)</div>
  </div>

  <div class="section-counter-blue">ACTIVE TASKS (3)</div>

  <!-- Task 1: WO-1045 In Progress (Sample from Prompt) -->
  <div class="task-card">
    <div class="badges-row">
      <span class="pill-wo">[WO-1045]</span>
      <span class="pill-status-prog">[IN PROGRESS]</span>
      <span class="pill-priority-urgent">[URGENT]</span>
    </div>

    <div class="body-grid">
      <div>
        <div class="title-text">Water Pipe Burst Under Kitchen Sink</div>
        <div class="pref-row">⏰ Preferred: Tomorrow Morning</div>
        <div class="location-row">📍 Stark 007 • Unit Room2</div>
        <div class="note-text">Tenant Note: "Continuous water leaking from main pipe under the sink."</div>
      </div>
      <div class="meta-right">
        <div class="meta-lbl">Scheduled Date:</div>
        <div class="meta-date">Today, 2:00 PM</div>
        <div class="budget-lbl">ESTIMATED BUDGET:</div>
        <div class="budget-val">$120</div>
      </div>
    </div>

    <div class="card-divider"></div>

    <div class="actions-row">
      <button class="btn-complete">✔️ Complete Job</button>
      <button class="btn-details">👁️ Details</button>
    </div>
  </div>

  <!-- Task 2: WO-1048 New (Accept/Reject Flow) -->
  <div class="task-card card-amber">
    <div class="badges-row">
      <span class="pill-wo">[WO-1048]</span>
      <span class="pill-status-new">[NEW]</span>
      <span class="pill-priority-high">[HIGH]</span>
    </div>

    <div class="body-grid">
      <div>
        <div class="title-text">Main Circuit Breaker Tripping Repeatedly</div>
        <div class="pref-row">⏰ Preferred: Morning 10 AM</div>
        <div class="location-row">📍 Stark 007 • Unit Room1</div>
        <div class="note-text">Tenant Note: "Kitchen GFI trips whenever heavy appliances run."</div>
      </div>
      <div class="meta-right">
        <div class="meta-lbl">Scheduled Date:</div>
        <div class="meta-date">Tomorrow, 10:00 AM</div>
        <div class="budget-lbl">ESTIMATED BUDGET:</div>
        <div class="budget-val">$95</div>
      </div>
    </div>

    <div class="card-divider"></div>

    <div class="actions-row">
      <div style="display: flex; gap: 8px;">
        <button class="btn-accept">✓ Accept</button>
        <button class="btn-reject">✕ Reject</button>
      </div>
      <button class="btn-details">👁️ Details</button>
    </div>
  </div>

  <!-- Task 3: WO-1046 Assigned (Start Work Flow) -->
  <div class="task-card card-blue">
    <div class="badges-row">
      <span class="pill-wo">[WO-1046]</span>
      <span class="pill-status-asgn">[ASSIGNED]</span>
      <span class="pill-priority-med">[MEDIUM]</span>
    </div>

    <div class="body-grid">
      <div>
        <div class="title-text">Kitchen Faucet Cartridge Replacement</div>
        <div class="pref-row">⏰ Preferred: Today Afternoon (2 PM - 5 PM)</div>
        <div class="location-row">📍 Sunset Gardens • Unit 104</div>
        <div class="note-text">Tenant Note: "Dripping hot water faucet in kitchen basin."</div>
      </div>
      <div class="meta-right">
        <div class="meta-lbl">Scheduled Date:</div>
        <div class="meta-date">Today, 4:00 PM</div>
        <div class="budget-lbl">ESTIMATED BUDGET:</div>
        <div class="budget-val">$85</div>
      </div>
    </div>

    <div class="card-divider"></div>

    <div class="actions-row">
      <button class="btn-start">▶️ Start Work</button>
      <button class="btn-details">👁️ Details</button>
    </div>
  </div>
</div>

<div class="bottom-tabs">
  <div class="tab-item">
    <span class="tab-icon">⊞</span>
    <span>Dashboard</span>
  </div>
  <div class="tab-item active">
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
  <div class="tab-item">
    <span class="tab-icon">•••</span>
    <span>More</span>
  </div>
</div>
</body>
</html>
"""

# 2. SCREEN: My Tasks - Empty State (Matches media_1793610365432_dfc33885.jpg pixel-perfect)
html_tasks_empty = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
""" + CSS_COMMON + """
.empty-card { background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; padding: 56px 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(0,0,0,0.03); margin-top: 4px; }
.empty-circle { width: 62px; height: 62px; border-radius: 31px; background: #EFF6FF; display: flex; align-items: center; justify-content: center; font-size: 30px; margin-bottom: 18px; position: relative; }
.empty-title { font-size: 15px; font-weight: 700; color: #0F172A; text-align: center; max-width: 270px; line-height: 22px; }
.empty-sub { font-size: 13px; color: #64748B; text-align: center; margin-top: 6px; }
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
    <div class="page-title">My Work Orders</div>
    <div class="page-sub">Accept assignments, execute field operations, and update task statuses.</div>
  </div>

  <div class="search-box">
    <div class="search-icon">🔍</div>
    <div class="search-text">Search tasks by ID, property, or issue...</div>
  </div>

  <div class="section-counter-blue">ACTIVE TASKS (0)</div>

  <div class="empty-card">
    <div class="empty-circle">📋</div>
    <div class="empty-title">No work orders matching your filters at this time.</div>
    <div class="empty-sub">Try adjusting your search or filters.</div>
  </div>
</div>

<div class="bottom-tabs">
  <div class="tab-item">
    <span class="tab-icon">⊞</span>
    <span>Dashboard</span>
  </div>
  <div class="tab-item active">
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
  <div class="tab-item">
    <span class="tab-icon">•••</span>
    <span>More</span>
  </div>
</div>
</body>
</html>
"""

# 3. SCREEN: Record Job Resolution Modal
html_tasks_modal = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
""" + CSS_COMMON + """
.modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 100; }
.modal-card { width: 100%; max-width: 380px; background: #FFFFFF; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.15); border: 1px solid #E2E8F0; padding: 20px; display: flex; flex-direction: column; gap: 14px; }
.modal-hdr { display: flex; justify-content: space-between; align-items: flex-start; }
.modal-title { font-size: 16px; font-weight: 800; color: #0F172A; display: flex; align-items: center; gap: 6px; }
.modal-sub { font-size: 11.5px; color: #64748B; margin-top: 2px; }
.modal-close { font-size: 20px; color: #94A3B8; cursor: pointer; line-height: 1; }

.cost-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.field-grp { display: flex; flex-direction: column; gap: 5px; }
.field-lbl { font-size: 11px; font-weight: 700; color: #334155; }
.input-box { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 10px; padding: 10px 12px; font-size: 13.5px; font-weight: 700; color: #0F172A; }

.total-strip { background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 10px; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; }
.total-lbl { font-size: 11.5px; font-weight: 700; color: #047857; }
.total-num { font-size: 15px; font-weight: 800; color: #065F46; }

.textarea-box { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 10px; padding: 10px 12px; font-size: 12.5px; color: #0F172A; min-height: 72px; line-height: 18px; font-family: inherit; resize: none; }

.modal-btns { display: flex; gap: 10px; margin-top: 4px; }
.btn-cancel { flex: 1; padding: 11px; border-radius: 10px; background: #F1F5F9; border: 1px solid #CBD5E1; font-size: 12.5px; font-weight: 700; color: #475569; cursor: pointer; text-align: center; }
.btn-submit { flex: 1.6; padding: 11px; border-radius: 10px; background: #16A36A; border: none; font-size: 12.5px; font-weight: 800; color: #FFFFFF; cursor: pointer; text-align: center; box-shadow: 0 2px 6px rgba(22, 163, 106, 0.25); }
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

<div class="scroll-area" style="filter: blur(1px);">
  <div class="page-title">My Work Orders</div>
</div>

<!-- Modal Dialog -->
<div class="modal-overlay">
  <div class="modal-card">
    <div class="modal-hdr">
      <div>
        <div class="modal-title">✔️ Record Job Resolution</div>
        <div class="modal-sub">WO-1045 • Water Pipe Burst Under Sink</div>
      </div>
      <div class="modal-close">✕</div>
    </div>

    <div class="cost-row">
      <div class="field-grp">
        <label class="field-lbl">Labor / Base Cost ($)</label>
        <input class="input-box" value="$85.00">
      </div>
      <div class="field-grp">
        <label class="field-lbl">Extra Expenses ($)</label>
        <input class="input-box" value="$15.00">
      </div>
    </div>

    <div class="total-strip">
      <span class="total-lbl">Total Reconciled Bill:</span>
      <span class="total-num">$100.00 ($85 Base + $15 Parts)</span>
    </div>

    <div class="field-grp">
      <label class="field-lbl">Materials Used & Resolution Notes</label>
      <textarea class="textarea-box">Replaced rubber gasket and tightened copper compression valve. Tested water pressure, zero leaks found.</textarea>
    </div>

    <div class="modal-btns">
      <button class="btn-cancel">Cancel</button>
      <button class="btn-submit">Submit & Finish Job</button>
    </div>
  </div>
</div>

<div class="bottom-tabs">
  <div class="tab-item">
    <span class="tab-icon">⊞</span>
    <span>Dashboard</span>
  </div>
  <div class="tab-item active">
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
  <div class="tab-item">
    <span class="tab-icon">•••</span>
    <span>More</span>
  </div>
</div>
</body>
</html>
"""

screens = [
    ("staff_tasks_populated.html", "screenshot_staff_tasks.png", html_tasks_populated),
    ("staff_tasks_empty.html", "screenshot_staff_tasks_empty.png", html_tasks_empty),
    ("staff_tasks_modal.html", "screenshot_staff_tasks_modal.png", html_tasks_modal),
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

print('All My Tasks captures generated successfully!')

