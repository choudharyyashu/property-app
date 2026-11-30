import os
import shutil
import subprocess

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

# 1. Payments Mobile HTML
html_mobile = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=414, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>WhatsLandlord - Payments</title>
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
  .status-bar { display: flex; justify-content: space-between; align-items: center; padding: 10px 22px 4px 22px; font-size: 13px; font-weight: 700; color: #102A5C; }
  .status-icons { display: flex; gap: 6px; font-size: 11px; align-items: center; }
  .top-header { display: flex; justify-content: space-between; align-items: center; padding: 10px 18px 10px 18px; }
  .menu-btn { width: 40px; height: 40px; background: #E1EFFF; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: #1677F9; font-size: 18px; }
  .brand-logo { font-size: 22px; font-weight: 800; color: #1677F9; letter-spacing: -0.4px; }
  .header-actions { display: flex; align-items: center; gap: 10px; }
  .notif-btn { width: 38px; height: 38px; background: #FFFFFF; border: 1px solid #D9EAFE; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #102A5C; position: relative; }
  .notif-badge { position: absolute; top: -4px; right: -4px; background: #EF4444; color: #fff; font-size: 9px; font-weight: 800; padding: 1px 5px; border-radius: 10px; border: 1.5px solid #FFFFFF; }
  .avatar-btn { width: 38px; height: 38px; background: #1677F9; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #FFFFFF; font-size: 16px; border: 2px solid #FFFFFF; }
  .content { padding: 0 16px 90px 16px; }
  .title-section { margin-bottom: 12px; }
  .title-section h1 { font-size: 24px; font-weight: 800; color: #102A5C; letter-spacing: -0.5px; }
  .title-section p { font-size: 12.5px; color: #64748B; margin-top: 2px; }
  .record-btn { display: inline-flex; align-items: center; gap: 6px; background: #1677F9; color: #fff; font-size: 12.5px; font-weight: 700; padding: 8px 14px; border-radius: 10px; margin-top: 8px; }
  .kpi-row { display: flex; gap: 8px; margin-bottom: 12px; }
  .kpi-card { flex: 1; background: #FFFFFF; border: 1px solid #E2EEF9; border-radius: 14px; padding: 10px 4px; text-align: center; }
  .kpi-icon { width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 6px auto; font-size: 13px; }
  .kpi-lbl { font-size: 9px; font-weight: 600; color: #64748B; margin-bottom: 2px; white-space: nowrap; }
  .kpi-val { font-size: 14px; font-weight: 800; }
  .search-box { background: #FFFFFF; border: 1px solid #DCE6F2; border-radius: 12px; padding: 10px 14px; display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .search-box input { border: none; outline: none; font-size: 12.5px; color: #102A5C; width: 100%; font-family: inherit; }
  .filter-row { display: flex; gap: 6px; margin-bottom: 12px; }
  .filter-pill { flex: 1; background: #FFFFFF; border: 1px solid #DCE6F2; border-radius: 10px; padding: 7px 8px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; color: #102A5C; gap: 4px; }
  .reset-btn { width: 34px; height: 34px; background: #FFFFFF; border: 1px solid #DCE6F2; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #1677F9; }
  .pay-card { background: #FFFFFF; border: 1px solid #E5EDF6; border-radius: 16px; padding: 12px 14px; margin-bottom: 10px; }
  .card-top { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F8FAFC; padding-bottom: 6px; margin-bottom: 8px; }
  .card-date { font-size: 11.5px; font-weight: 700; color: #102A5C; display: flex; align-items: center; gap: 5px; }
  .badge-completed { background: #DCFCE7; color: #16A34A; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 10px; display: flex; align-items: center; gap: 4px; }
  .badge-pending { background: #FEF3C7; color: #D97706; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 10px; display: flex; align-items: center; gap: 4px; }
  .card-mid { display: flex; justify-content: space-between; margin-bottom: 10px; }
  .tenant-name { font-size: 13.5px; font-weight: 700; color: #102A5C; margin-bottom: 2px; }
  .tenant-unit { font-size: 11px; color: #64748B; margin-bottom: 3px; }
  .receipt-num { font-size: 10.5px; color: #1677F9; font-weight: 600; }
  .amt-val { font-size: 15px; font-weight: 800; color: #16A34A; margin-bottom: 3px; }
  .method-pill { display: inline-flex; align-items: center; gap: 4px; background: #EFF6FF; color: #1677F9; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 6px; }
  .card-actions { display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid #F1F5F9; padding-top: 8px; }
  .btn-outline { background: #FFFFFF; border: 1px solid #BFDBFE; color: #1677F9; font-size: 11px; font-weight: 700; padding: 5px 10px; border-radius: 8px; display: flex; align-items: center; gap: 4px; }
  .btn-solid { background: #1677F9; color: #FFFFFF; font-size: 11px; font-weight: 700; padding: 5px 10px; border-radius: 8px; display: flex; align-items: center; gap: 4px; }
  .bottom-nav { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 414px; background: #FFFFFF; border-top: 1px solid #D9EAFE; display: flex; justify-content: space-around; padding: 6px 0 12px 0; z-index: 100; }
  .nav-tab { display: flex; flex-direction: column; align-items: center; color: #64748B; font-size: 10px; font-weight: 600; gap: 3px; }
  .nav-tab i { font-size: 18px; }
  .nav-tab.active { color: #1677F9; font-weight: 800; }
  .active-pill { width: 38px; height: 28px; background: #1677F9; border-radius: 14px; display: flex; align-items: center; justify-content: center; color: #FFFFFF; }
</style>
</head>
<body>
  <div class="status-bar">
    <span>9:41</span>
    <div class="status-icons"><i class="fa-solid fa-signal"></i><i class="fa-solid fa-wifi"></i><i class="fa-solid fa-battery-full"></i></div>
  </div>
  <div class="top-header">
    <div class="menu-btn"><i class="fa-solid fa-bars"></i></div>
    <div class="brand-logo">WhatsLandlord</div>
    <div class="header-actions">
      <div class="notif-btn"><i class="fa-regular fa-bell"></i><span class="notif-badge">11</span></div>
      <div class="avatar-btn"><i class="fa-solid fa-user"></i></div>
    </div>
  </div>
  <div class="content">
    <div class="title-section">
      <h1>Payment History</h1>
      <p>Audit rent collections, gateway settlements, and receipts.</p>
      <div class="record-btn"><i class="fa-solid fa-plus"></i> Record Payment</div>
    </div>
    <div class="kpi-row">
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#DCFCE7;color:#16A34A;"><i class="fa-solid fa-wallet"></i></div>
        <div class="kpi-lbl">Total Collected</div>
        <div class="kpi-val" style="color:#16A34A;">$8,550</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#FEF3C7;color:#D97706;"><i class="fa-regular fa-clock"></i></div>
        <div class="kpi-lbl">Pending</div>
        <div class="kpi-val" style="color:#D97706;">$250</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#E0F2FE;color:#0284C7;"><i class="fa-regular fa-credit-card"></i></div>
        <div class="kpi-lbl">ACH Settled</div>
        <div class="kpi-val">$2,500</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#EDE9FE;color:#7C3AED;"><i class="fa-solid fa-money-bill-transfer"></i></div>
        <div class="kpi-lbl">Cash & Wire</div>
        <div class="kpi-val">$4,250</div>
      </div>
    </div>
    <div class="search-box">
      <i class="fa-solid fa-magnifying-glass" style="color:#64748B;"></i>
      <input type="text" placeholder="Search by tenant, receipt #...">
    </div>
    <div class="filter-row">
      <div class="filter-pill"><span>All Properties</span><i class="fa-solid fa-chevron-down" style="font-size:9px;color:#64748B;"></i></div>
      <div class="filter-pill"><span>All Statuses</span><i class="fa-solid fa-chevron-down" style="font-size:9px;color:#64748B;"></i></div>
      <div class="filter-pill"><span>All Methods</span><i class="fa-solid fa-chevron-down" style="font-size:9px;color:#64748B;"></i></div>
      <div class="reset-btn"><i class="fa-solid fa-rotate-right"></i></div>
    </div>

    <!-- Card 1 -->
    <div class="pay-card">
      <div class="card-top">
        <div class="card-date"><i class="fa-regular fa-calendar" style="color:#1677F9;"></i> Oct 31, 2026</div>
        <div class="badge-completed"><i class="fa-solid fa-check"></i> Completed</div>
      </div>
      <div class="card-mid">
        <div>
          <div class="tenant-name">dsd dsd</div>
          <div class="tenant-unit">Stark 007 (Unit Room2)</div>
          <div class="receipt-num">Ref# RCP-640838-ACH</div>
        </div>
        <div style="text-align:right;">
          <div class="amt-val">$1,500</div>
          <div class="method-pill"><i class="fa-regular fa-credit-card"></i> ACH</div>
        </div>
      </div>
      <div class="card-actions">
        <div class="btn-outline"><i class="fa-regular fa-file-lines"></i> View Receipt</div>
      </div>
    </div>

    <!-- Card 2 -->
    <div class="pay-card">
      <div class="card-top">
        <div class="card-date"><i class="fa-regular fa-calendar" style="color:#1677F9;"></i> Oct 31, 2026</div>
        <div class="badge-completed"><i class="fa-solid fa-check"></i> Completed</div>
      </div>
      <div class="card-mid">
        <div>
          <div class="tenant-name">Divyansh Pal</div>
          <div class="tenant-unit">Stark 007 (Unit Room2)</div>
          <div class="receipt-num">Ref# RCP-640837-ACH</div>
        </div>
        <div style="text-align:right;">
          <div class="amt-val">$1,000</div>
          <div class="method-pill"><i class="fa-regular fa-credit-card"></i> ACH</div>
        </div>
      </div>
      <div class="card-actions">
        <div class="btn-outline"><i class="fa-regular fa-file-lines"></i> View Receipt</div>
        <div class="btn-solid"><i class="fa-solid fa-pen"></i> Edit Payment</div>
      </div>
    </div>

    <!-- Card 3 -->
    <div class="pay-card">
      <div class="card-top">
        <div class="card-date"><i class="fa-regular fa-calendar" style="color:#1677F9;"></i> Oct 05, 2026</div>
        <div class="badge-completed"><i class="fa-solid fa-check"></i> Completed</div>
      </div>
      <div class="card-mid">
        <div>
          <div class="tenant-name">Robert Johnson</div>
          <div class="tenant-unit">Stark 007 (Unit 205)</div>
          <div class="receipt-num">Ref# RCP-640835-WIR</div>
        </div>
        <div style="text-align:right;">
          <div class="amt-val">$4,250</div>
          <div class="method-pill"><i class="fa-solid fa-money-bill-transfer"></i> Wire</div>
        </div>
      </div>
      <div class="card-actions">
        <div class="btn-outline"><i class="fa-regular fa-file-lines"></i> View Receipt</div>
        <div class="btn-solid"><i class="fa-solid fa-pen"></i> Edit Payment</div>
      </div>
    </div>

  </div>
  <div class="bottom-nav">
    <div class="nav-tab"><i class="fa-solid fa-house"></i><span>Dashboard</span></div>
    <div class="nav-tab"><i class="fa-regular fa-file-lines"></i><span>Invoices</span></div>
    <div class="nav-tab active">
      <div class="active-pill"><i class="fa-regular fa-credit-card"></i></div>
      <span>Payments</span>
    </div>
    <div class="nav-tab"><i class="fa-solid fa-book-open"></i><span>Ledger</span></div>
    <div class="nav-tab"><i class="fa-regular fa-user"></i><span>Profile</span></div>
  </div>
</body>
</html>
"""

with open("payments_mobile_capture.html", "w", encoding="utf-8") as f:
    f.write(html_mobile)

out_png_workspace_mobile = os.path.abspath("screenshot_collection_payments_mobile.png")
out_png_artifact_mobile = os.path.join(OUT_DIR, "screenshot_collection_payments_mobile.png")

cmd = [
    CHROME,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--window-size=414,896",
    f"--screenshot={out_png_workspace_mobile}",
    "file:///" + os.path.abspath("payments_mobile_capture.html").replace("\\", "/"),
]
print("Running chrome capture for Payments Mobile screen...")
subprocess.run(cmd, check=True)
shutil.copy2(out_png_workspace_mobile, out_png_artifact_mobile)
print(f"Captured: {out_png_artifact_mobile}")

# 2. Desktop Capture (1366x768)
html_desktop = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=1366, initial-scale=1.0">
<title>WhatsLandlord - Payments Desktop</title>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Plus Jakarta Sans', sans-serif;
    background: #EAF5FF;
    color: #102A5C;
    display: flex;
    width: 1366px;
    height: 768px;
    overflow: hidden;
  }
  .sidebar {
    width: 260px;
    background: #FFFFFF;
    border-right: 1px solid #D9EAFE;
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
  }
  .sidebar-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 28px;
    padding-left: 8px;
  }
  .brand-icon {
    width: 36px;
    height: 36px;
    background: #1677F9;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
    font-size: 16px;
  }
  .brand-text {
    font-size: 19px;
    font-weight: 800;
    color: #1677F9;
  }
  .brand-tag {
    font-size: 9.5px;
    font-weight: 700;
    color: #64748B;
    letter-spacing: 0.5px;
  }
  .nav-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 1;
  }
  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    color: #64748B;
    cursor: pointer;
  }
  .nav-item.active {
    background: #EFF6FF;
    color: #1677F9;
    font-weight: 800;
  }
  .main-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow-y: auto;
  }
  .desktop-topbar {
    height: 64px;
    background: #FFFFFF;
    border-bottom: 1px solid #D9EAFE;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 32px;
  }
  .page-container {
    padding: 24px 32px;
    flex: 1;
  }
  .title-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;
  }
  .btn-record {
    background: #1677F9;
    color: #FFFFFF;
    font-size: 13px;
    font-weight: 700;
    padding: 10px 18px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }
  .kpi-row {
    display: flex;
    gap: 16px;
    margin-bottom: 20px;
  }
  .kpi-card {
    flex: 1;
    background: #FFFFFF;
    border: 1px solid #D9EAFE;
    border-radius: 14px;
    padding: 14px 18px;
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .kpi-icon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
  }
  .table-card {
    background: #FFFFFF;
    border: 1px solid #D9EAFE;
    border-radius: 14px;
    overflow: hidden;
    box-shadow: 0 2px 10px rgba(16,42,92,0.04);
  }
  table {
    width: 100%;
    border-collapse: collapse;
  }
  th {
    background: #EFF6FF;
    color: #102A5C;
    font-size: 11.5px;
    font-weight: 800;
    text-transform: uppercase;
    text-align: left;
    padding: 12px 16px;
    border-bottom: 1px solid #D9EAFE;
  }
  td {
    padding: 12px 16px;
    border-bottom: 1px solid #F1F5F9;
    font-size: 12.5px;
    color: #102A5C;
    vertical-align: middle;
  }
  .badge-completed { background: #DCFCE7; color: #16A34A; padding: 4px 10px; border-radius: 12px; font-weight: 700; font-size: 11px; display: inline-flex; align-items: center; gap: 4px; }
  .badge-pending { background: #FEF3C7; color: #D97706; padding: 4px 10px; border-radius: 12px; font-weight: 700; font-size: 11px; display: inline-flex; align-items: center; gap: 4px; }
  .btn-receipt {
    background: #EFF6FF;
    border: 1px solid #BFDBFE;
    color: #1677F9;
    font-size: 11px;
    font-weight: 700;
    padding: 6px 12px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
</style>
</head>
<body>
  <div class="sidebar">
    <div class="sidebar-brand">
      <div class="brand-icon"><i class="fa-solid fa-shield-halved"></i></div>
      <div>
        <div class="brand-text">WhatsLandlord</div>
        <div class="brand-tag">COLLECTION PORTAL</div>
      </div>
    </div>
    <div class="nav-list">
      <div class="nav-item"><i class="fa-solid fa-house"></i><span>Dashboard</span></div>
      <div class="nav-item"><i class="fa-regular fa-file-lines"></i><span>Tenant Invoices</span></div>
      <div class="nav-item active"><i class="fa-regular fa-credit-card"></i><span>Payment History</span></div>
      <div class="nav-item"><i class="fa-solid fa-book-open"></i><span>Tenant Ledger</span></div>
      <div class="nav-item"><i class="fa-regular fa-user"></i><span>Profile & Security</span></div>
    </div>
  </div>

  <div class="main-panel">
    <div class="desktop-topbar">
      <div style="font-size: 13px; font-weight: 600; color: #64748B;">Collection Portal > Payment History</div>
      <div style="display: flex; align-items: center; gap: 14px;">
        <div style="position: relative;"><i class="fa-regular fa-bell" style="font-size: 18px; color: #102A5C;"></i><span style="position: absolute; top: -6px; right: -6px; background: #EF4444; color: #fff; font-size: 9px; font-weight: 800; padding: 1px 5px; border-radius: 8px;">11</span></div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <div style="width: 34px; height: 34px; background: #1677F9; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff;"><i class="fa-solid fa-user"></i></div>
          <div><div style="font-size: 12px; font-weight: 800;">demo collection user</div><div style="font-size: 10px; color: #64748B;">Collection Manager</div></div>
        </div>
      </div>
    </div>

    <div class="page-container">
      <div class="title-row">
        <div>
          <h1 style="font-size: 22px; font-weight: 800; color: #102A5C;">Rent Collection & Payment Audit Trail</h1>
          <p style="font-size: 12.5px; color: #64748B; margin-top: 2px;">Real-time ledger audit of electronic ACH, credit card, and manual payments.</p>
        </div>
        <div class="btn-record"><i class="fa-solid fa-plus"></i> Record Payment</div>
      </div>

      <div class="kpi-row">
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#DCFCE7;color:#16A34A;"><i class="fa-solid fa-wallet"></i></div>
          <div><div style="font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase;">Total Collected</div><div style="font-size: 20px; font-weight: 800; color: #16A34A;">$8,550</div></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#FEF3C7;color:#D97706;"><i class="fa-regular fa-clock"></i></div>
          <div><div style="font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase;">Pending Approvals</div><div style="font-size: 20px; font-weight: 800; color: #D97706;">$250</div></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#E0F2FE;color:#0284C7;"><i class="fa-regular fa-credit-card"></i></div>
          <div><div style="font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase;">ACH Gateway Settled</div><div style="font-size: 20px; font-weight: 800; color: #102A5C;">$2,500</div></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#EDE9FE;color:#7C3AED;"><i class="fa-solid fa-money-bill-transfer"></i></div>
          <div><div style="font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase;">Cash & Wire Escrow</div><div style="font-size: 20px; font-weight: 800; color: #102A5C;">$4,250</div></div>
        </div>
      </div>

      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Receipt Number</th>
              <th>Resident Name</th>
              <th>Property / Unit</th>
              <th>Date</th>
              <th>Method</th>
              <th>Amount ($)</th>
              <th>Status</th>
              <th style="text-align: right;">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>RCP-640838-ACH</strong></td>
              <td>dsd dsd</td>
              <td>Stark 007 (Unit Room2)</td>
              <td>Oct 31, 2026</td>
              <td><span style="background:#EFF6FF;color:#1677F9;padding:2px 8px;border-radius:6px;font-weight:700;font-size:11px;">ACH</span></td>
              <td><strong style="color:#16A34A;font-size:13.5px;">$1,500</strong></td>
              <td><span class="badge-completed"><i class="fa-solid fa-check"></i> Completed</span></td>
              <td style="text-align: right;"><div class="btn-receipt"><i class="fa-regular fa-file-lines"></i> View Receipt</div></td>
            </tr>
            <tr>
              <td><strong>RCP-640837-ACH</strong></td>
              <td>Divyansh Pal</td>
              <td>Stark 007 (Unit Room2)</td>
              <td>Oct 31, 2026</td>
              <td><span style="background:#EFF6FF;color:#1677F9;padding:2px 8px;border-radius:6px;font-weight:700;font-size:11px;">ACH</span></td>
              <td><strong style="color:#16A34A;font-size:13.5px;">$1,000</strong></td>
              <td><span class="badge-completed"><i class="fa-solid fa-check"></i> Completed</span></td>
              <td style="text-align: right;"><div class="btn-receipt"><i class="fa-regular fa-file-lines"></i> View Receipt</div></td>
            </tr>
            <tr>
              <td><strong>RCP-640835-WIR</strong></td>
              <td>Robert Johnson</td>
              <td>Stark 007 (Unit 205)</td>
              <td>Oct 05, 2026</td>
              <td><span style="background:#EFF6FF;color:#1677F9;padding:2px 8px;border-radius:6px;font-weight:700;font-size:11px;">Wire</span></td>
              <td><strong style="color:#16A34A;font-size:13.5px;">$4,250</strong></td>
              <td><span class="badge-completed"><i class="fa-solid fa-check"></i> Completed</span></td>
              <td style="text-align: right;"><div class="btn-receipt"><i class="fa-regular fa-file-lines"></i> View Receipt</div></td>
            </tr>
            <tr>
              <td><strong>RCP-640834-CRD</strong></td>
              <td>Michael Chang</td>
              <td>Stark 007 (Unit 310)</td>
              <td>Oct 02, 2026</td>
              <td><span style="background:#EFF6FF;color:#1677F9;padding:2px 8px;border-radius:6px;font-weight:700;font-size:11px;">Card</span></td>
              <td><strong style="color:#16A34A;font-size:13.5px;">$1,800</strong></td>
              <td><span class="badge-completed"><i class="fa-solid fa-check"></i> Completed</span></td>
              <td style="text-align: right;"><div class="btn-receipt"><i class="fa-regular fa-file-lines"></i> View Receipt</div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</body>
</html>
"""

with open("payments_desktop_capture.html", "w", encoding="utf-8") as f:
    f.write(html_desktop)

out_png_workspace_desktop = os.path.abspath("screenshot_collection_payments_desktop.png")
out_png_artifact_desktop = os.path.join(OUT_DIR, "screenshot_collection_payments_desktop.png")

cmd = [
    CHROME,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--window-size=1366,768",
    f"--screenshot={out_png_workspace_desktop}",
    "file:///" + os.path.abspath("payments_desktop_capture.html").replace("\\", "/"),
]
subprocess.run(cmd, check=True)
shutil.copy2(out_png_workspace_desktop, out_png_artifact_desktop)
print(f"Captured: {out_png_artifact_desktop}")

print("Responsive payment captures done!")

