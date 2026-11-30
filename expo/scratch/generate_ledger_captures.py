import os
import shutil
import subprocess

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
cur_dir = os.path.abspath(os.getcwd())

# 1. Main Rent Ledger Screen HTML (Exact match with media_1793616362768_28fd1942.jpg)
html_main = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=414, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>WhatsLandlord - Rent Ledger</title>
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

  /* Header */
  .top-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 18px 12px 18px;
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

  /* Main Container */
  .content {
    padding: 0 16px 90px 16px;
  }

  /* Title Row */
  .title-section {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 14px;
  }
  .title-left h1 {
    font-size: 24px;
    font-weight: 800;
    color: #102A5C;
    letter-spacing: -0.5px;
    line-height: 1.1;
  }
  .title-left p {
    font-size: 12px;
    color: #64748B;
    margin-top: 3px;
    font-weight: 500;
  }
  .export-pdf-btn {
    background: #1677F9;
    color: #FFFFFF;
    border-radius: 10px;
    padding: 8px 14px;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 2px 6px rgba(22,119,249,0.25);
    white-space: nowrap;
  }

  /* 4 KPI Summary Cards */
  .kpi-row {
    display: flex;
    gap: 8px;
    margin-bottom: 14px;
  }
  .kpi-card {
    flex: 1;
    background: #FFFFFF;
    border: 1px solid #E2EEF9;
    border-radius: 14px;
    padding: 10px 4px;
    text-align: center;
    box-shadow: 0 2px 6px rgba(16,42,92,0.03);
  }
  .kpi-icon {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 6px auto;
    font-size: 13px;
  }
  .kpi-lbl {
    font-size: 9.5px;
    font-weight: 600;
    color: #64748B;
    margin-bottom: 2px;
    white-space: nowrap;
  }
  .kpi-val {
    font-size: 14px;
    font-weight: 800;
    color: #102A5C;
  }

  /* Search */
  .search-box {
    background: #FFFFFF;
    border: 1px solid #DCE6F2;
    border-radius: 12px;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
    box-shadow: 0 1px 4px rgba(16,42,92,0.02);
  }
  .search-box input {
    border: none;
    outline: none;
    font-size: 12.5px;
    font-family: inherit;
    color: #102A5C;
    width: 100%;
  }
  .search-box input::placeholder {
    color: #94A3B8;
  }

  /* Filters */
  .filter-row {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
  }
  .filter-pill {
    flex: 1;
    background: #FFFFFF;
    border: 1px solid #DCE6F2;
    border-radius: 12px;
    padding: 9px 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 600;
    color: #102A5C;
    gap: 6px;
    box-shadow: 0 1px 3px rgba(16,42,92,0.02);
  }
  .reset-btn {
    width: 38px;
    height: 38px;
    background: #FFFFFF;
    border: 1px solid #DCE6F2;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #1677F9;
    font-size: 14px;
  }
  .columns-row {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 10px;
  }
  .columns-pill {
    background: #FFFFFF;
    border: 1px solid #DCE6F2;
    border-radius: 10px;
    padding: 6px 12px;
    font-size: 11.5px;
    font-weight: 600;
    color: #102A5C;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  /* Transaction Cards */
  .tx-card {
    background: #FFFFFF;
    border: 1px solid #E5EDF6;
    border-radius: 16px;
    padding: 12px 14px;
    margin-bottom: 10px;
    box-shadow: 0 2px 8px rgba(16,42,92,0.04);
  }
  .tx-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    padding-bottom: 6px;
    border-bottom: 1px solid #F8FAFC;
  }
  .tx-date {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 700;
    color: #102A5C;
  }
  .tx-badge {
    background: #DCFCE7;
    color: #16A34A;
    font-size: 10.5px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .tx-body {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  .col-tenant {
    flex: 1.1;
  }
  .tenant-name {
    font-size: 13px;
    font-weight: 700;
    color: #102A5C;
    display: flex;
    align-items: center;
    gap: 5px;
    margin-bottom: 3px;
  }
  .tenant-unit {
    font-size: 11px;
    color: #64748B;
    display: flex;
    align-items: center;
    gap: 5px;
    margin-bottom: 6px;
  }
  .type-tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 8px;
  }
  .tag-pay { background: #EFF6FF; color: #1677F9; }
  .tag-fee { background: #FEF3C7; color: #B45309; }
  .tag-rent { background: #EFF6FF; color: #1677F9; }

  .col-desc {
    flex: 1.4;
    padding: 0 6px;
  }
  .desc-title {
    font-size: 12.5px;
    font-weight: 700;
    color: #102A5C;
    margin-bottom: 2px;
  }
  .desc-detail {
    font-size: 10.5px;
    color: #64748B;
    line-height: 1.3;
  }

  .col-amounts {
    flex: 1.2;
    text-align: right;
  }
  .amt-header {
    display: flex;
    justify-content: flex-end;
    gap: 14px;
    font-size: 10px;
    font-weight: 600;
    color: #64748B;
    text-transform: uppercase;
    margin-bottom: 2px;
  }
  .amt-values {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    font-size: 12.5px;
    font-weight: 800;
    margin-bottom: 6px;
  }
  .val-debit { color: #EF4444; }
  .val-credit { color: #16A34A; }
  .val-dash { color: #94A3B8; }
  
  .balance-pill {
    display: inline-block;
    padding: 3px 8px;
    border-radius: 8px;
    font-size: 10.5px;
    font-weight: 700;
  }
  .bal-zero { background: #DCFCE7; color: #16A34A; }
  .bal-due { background: #FEE2E2; color: #EF4444; }

  .tx-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 10px;
    padding-top: 8px;
    border-top: 1px solid #F1F5F9;
  }
  .btn-outline {
    background: #FFFFFF;
    border: 1px solid #BFDBFE;
    color: #1677F9;
    font-size: 11.5px;
    font-weight: 700;
    padding: 6px 12px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .btn-solid {
    background: #1677F9;
    color: #FFFFFF;
    font-size: 11.5px;
    font-weight: 700;
    padding: 6px 12px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 5px;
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
  .tab-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    color: #64748B;
    font-size: 10px;
    font-weight: 600;
    gap: 3px;
  }
  .tab-btn i {
    font-size: 18px;
  }
  .tab-active {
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
    font-size: 15px;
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
    <!-- Title & Action -->
    <div class="title-section">
      <div class="title-left">
        <h1>Rent Ledger</h1>
        <p>Track tenant charges, payments and running balances</p>
      </div>
      <div class="export-pdf-btn">
        <i class="fa-solid fa-download"></i> Export PDF
      </div>
    </div>

    <!-- 4 KPI Summary Cards -->
    <div class="kpi-row">
      <!-- Card 1 -->
      <div class="kpi-card">
        <div class="kpi-icon" style="background: #E0F2FE; color: #0284C7;">
          <i class="fa-regular fa-file-lines"></i>
        </div>
        <div class="kpi-lbl">Total Invoiced</div>
        <div class="kpi-val">$8,250</div>
      </div>

      <!-- Card 2 -->
      <div class="kpi-card">
        <div class="kpi-icon" style="background: #DCFCE7; color: #16A34A;">
          <i class="fa-solid fa-check"></i>
        </div>
        <div class="kpi-lbl">Total Paid</div>
        <div class="kpi-val" style="color: #16A34A;">$6,750</div>
      </div>

      <!-- Card 3 -->
      <div class="kpi-card">
        <div class="kpi-icon" style="background: #FEF3C7; color: #D97706;">
          <i class="fa-regular fa-clock"></i>
        </div>
        <div class="kpi-lbl">Outstanding</div>
        <div class="kpi-val" style="color: #EF4444;">$1,500</div>
      </div>

      <!-- Card 4 -->
      <div class="kpi-card">
        <div class="kpi-icon" style="background: #EDE9FE; color: #7C3AED;">
          <i class="fa-solid fa-percent"></i>
        </div>
        <div class="kpi-lbl">Late Fees</div>
        <div class="kpi-val">$250</div>
      </div>
    </div>

    <!-- Search -->
    <div class="search-box">
      <i class="fa-solid fa-magnifying-glass" style="color: #64748B;"></i>
      <input type="text" placeholder="Search ledger by tenant name..." value="">
    </div>

    <!-- Filter Row -->
    <div class="filter-row">
      <div class="filter-pill">
        <i class="fa-solid fa-house" style="color: #102A5C; font-size: 13px;"></i>
        <span>All Properties</span>
        <i class="fa-solid fa-chevron-down" style="color: #64748B; font-size: 11px;"></i>
      </div>
      <div class="filter-pill">
        <i class="fa-solid fa-filter" style="color: #102A5C; font-size: 13px;"></i>
        <span>All Types</span>
        <i class="fa-solid fa-chevron-down" style="color: #64748B; font-size: 11px;"></i>
      </div>
      <div class="reset-btn">
        <i class="fa-solid fa-rotate-right"></i>
      </div>
    </div>

    <!-- Columns Row -->
    <div class="columns-row">
      <div class="columns-pill">
        <i class="fa-solid fa-table-columns" style="font-size: 12px;"></i>
        <span>Columns</span>
        <i class="fa-solid fa-chevron-down" style="font-size: 10px; color: #64748B;"></i>
      </div>
    </div>

    <!-- TRANSACTION CARDS -->

    <!-- Card 1: dsd dsd -->
    <div class="tx-card">
      <div class="tx-top">
        <div class="tx-date">
          <i class="fa-regular fa-calendar" style="color: #1677F9;"></i>
          <span>2026-10-31</span>
        </div>
        <div class="tx-badge">
          <i class="fa-solid fa-check"></i>
          <span>98% On-time</span>
        </div>
      </div>
      <div class="tx-body">
        <div class="col-tenant">
          <div class="tenant-name"><i class="fa-regular fa-user" style="color: #1677F9; font-size: 11px;"></i> dsd dsd</div>
          <div class="tenant-unit"><i class="fa-solid fa-house" style="color: #64748B; font-size: 10px;"></i> Stark 007 (Unit Room2)</div>
          <div class="type-tag tag-pay"><i class="fa-regular fa-credit-card"></i> Payment</div>
        </div>
        <div class="col-desc">
          <div class="desc-title">Payment</div>
          <div class="desc-detail">Received via ACH - Ref# RCP-640838-ZTR</div>
        </div>
        <div class="col-amounts">
          <div class="amt-header">
            <span>Debit</span>
            <span>Credit</span>
          </div>
          <div class="amt-values">
            <span class="val-dash">-</span>
            <span class="val-credit">$1,500</span>
          </div>
          <div class="balance-pill bal-zero">Balance: $0</div>
        </div>
      </div>
    </div>

    <!-- Card 2: Divyansh Pal (With Action Buttons) -->
    <div class="tx-card">
      <div class="tx-top">
        <div class="tx-date">
          <i class="fa-regular fa-calendar" style="color: #1677F9;"></i>
          <span>2026-10-31</span>
        </div>
        <div class="tx-badge">
          <i class="fa-solid fa-check"></i>
          <span>98% On-time</span>
        </div>
      </div>
      <div class="tx-body">
        <div class="col-tenant">
          <div class="tenant-name"><i class="fa-regular fa-user" style="color: #1677F9; font-size: 11px;"></i> Divyansh Pal</div>
          <div class="tenant-unit"><i class="fa-solid fa-house" style="color: #64748B; font-size: 10px;"></i> Stark 007 (Unit Room2)</div>
          <div class="type-tag tag-pay"><i class="fa-regular fa-credit-card"></i> Payment</div>
        </div>
        <div class="col-desc">
          <div class="desc-title">Payment</div>
          <div class="desc-detail">Received via ACH - Ref# RCP-640837-ZTR</div>
        </div>
        <div class="col-amounts">
          <div class="amt-header">
            <span>Debit</span>
            <span>Credit</span>
          </div>
          <div class="amt-values">
            <span class="val-dash">-</span>
            <span class="val-credit">$1,000</span>
          </div>
          <div class="balance-pill bal-due">Balance: $250</div>
        </div>
      </div>
      <div class="tx-actions">
        <div class="btn-outline">
          <i class="fa-regular fa-eye"></i> View Statement
        </div>
        <div class="btn-solid">
          <i class="fa-solid fa-pen"></i> Edit Payment
        </div>
      </div>
    </div>

    <!-- Card 3: Michael Chang -->
    <div class="tx-card">
      <div class="tx-top">
        <div class="tx-date">
          <i class="fa-regular fa-calendar" style="color: #1677F9;"></i>
          <span>2026-10-29</span>
        </div>
        <div class="tx-badge">
          <i class="fa-solid fa-check"></i>
          <span>98% On-time</span>
        </div>
      </div>
      <div class="tx-body">
        <div class="col-tenant">
          <div class="tenant-name"><i class="fa-regular fa-user" style="color: #1677F9; font-size: 11px;"></i> Michael Chang</div>
          <div class="tenant-unit"><i class="fa-solid fa-house" style="color: #64748B; font-size: 10px;"></i> Stark 007 (Unit 310)</div>
          <div class="type-tag tag-rent"><i class="fa-solid fa-house"></i> Rent Charge</div>
        </div>
        <div class="col-desc">
          <div class="desc-title">Rent Charge</div>
          <div class="desc-detail">Monthly Rent - October</div>
        </div>
        <div class="col-amounts">
          <div class="amt-header">
            <span>Debit</span>
            <span>Credit</span>
          </div>
          <div class="amt-values">
            <span class="val-debit">$1,800</span>
            <span class="val-dash">-</span>
          </div>
          <div class="balance-pill bal-due">Balance: $1,800</div>
        </div>
      </div>
    </div>

    <!-- Card 4: Jessica Taylor -->
    <div class="tx-card">
      <div class="tx-top">
        <div class="tx-date">
          <i class="fa-regular fa-calendar" style="color: #1677F9;"></i>
          <span>2026-10-28</span>
        </div>
        <div class="tx-badge">
          <i class="fa-solid fa-check"></i>
          <span>98% On-time</span>
        </div>
      </div>
      <div class="tx-body">
        <div class="col-tenant">
          <div class="tenant-name"><i class="fa-regular fa-user" style="color: #1677F9; font-size: 11px;"></i> Jessica Taylor</div>
          <div class="tenant-unit"><i class="fa-solid fa-house" style="color: #64748B; font-size: 10px;"></i> Stark 007 (Unit 112)</div>
          <div class="type-tag tag-fee"><i class="fa-solid fa-percent"></i> Late Fee</div>
        </div>
        <div class="col-desc">
          <div class="desc-title">Late Fee</div>
          <div class="desc-detail">Late Payment Fee</div>
        </div>
        <div class="col-amounts">
          <div class="amt-header">
            <span>Debit</span>
            <span>Credit</span>
          </div>
          <div class="amt-values">
            <span class="val-debit">$250</span>
            <span class="val-dash">-</span>
          </div>
          <div class="balance-pill bal-due">Balance: $250</div>
        </div>
      </div>
    </div>

  </div>

  <!-- Fixed Bottom Navigation (Matching media_1793616362768_28fd1942.jpg) -->
  <div class="bottom-nav">
    <div class="tab-btn">
      <i class="fa-solid fa-house"></i>
      <span>Dashboard</span>
    </div>
    <div class="tab-btn">
      <i class="fa-regular fa-file-lines"></i>
      <span>Invoices</span>
    </div>
    <div class="tab-btn">
      <i class="fa-regular fa-credit-card"></i>
      <span>Payments</span>
    </div>
    <div class="tab-btn tab-active">
      <div class="active-pill">
        <i class="fa-solid fa-book-open"></i>
      </div>
      <span>Ledger</span>
    </div>
    <div class="tab-btn">
      <i class="fa-regular fa-user"></i>
      <span>Profile</span>
    </div>
  </div>

</body>
</html>
"""

with open("ledger_main_capture.html", "w", encoding="utf-8") as f:
    f.write(html_main)

# Execute chrome headless
out_png_workspace = os.path.abspath("screenshot_rent_ledger_mobile.png")
out_png_artifact = os.path.join(OUT_DIR, "screenshot_rent_ledger_mobile.png")

cmd = [
    CHROME,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--window-size=414,896",
    f"--screenshot={out_png_workspace}",
    "file:///" + os.path.abspath("ledger_main_capture.html").replace("\\", "/"),
]
print("Running chrome capture for Rent Ledger main screen...")
subprocess.run(cmd, check=True)
shutil.copy2(out_png_workspace, out_png_artifact)
print(f"Captured: {out_png_artifact}")

# 2. Statement Modal Screen HTML
html_statement = html_main.replace(
    '</body>',
    """
  <div style="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(16,42,92,0.5);display:flex;align-items:center;justify-content:center;z-index:200;padding:16px;">
    <div style="background:#fff;border-radius:18px;width:100%;max-width:380px;padding:18px;box-shadow:0 10px 30px rgba(0,0,0,0.2);">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;">
        <div>
          <h2 style="font-size:17px;font-weight:800;color:#102A5C;">Tenant Statement</h2>
          <p style="font-size:11px;color:#64748B;">Official Account Balance & Payment History</p>
        </div>
        <i class="fa-solid fa-xmark" style="font-size:18px;color:#64748B;"></i>
      </div>

      <div style="background:#F8FBFF;border:1px solid #D9EAFE;border-radius:12px;padding:12px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:14.5px;font-weight:800;color:#102A5C;">Divyansh Pal</div>
          <div style="font-size:11px;color:#64748B;margin-top:2px;">Stark 007 • Unit Room2</div>
          <div style="font-size:10.5px;color:#1677F9;margin-top:2px;">divyansh.pal@example.com</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:9.5px;color:#64748B;text-transform:uppercase;font-weight:700;">AI Reliability</div>
          <div style="background:#DCFCE7;color:#16A34A;font-size:11.5px;font-weight:800;padding:2px 8px;border-radius:10px;margin-top:3px;">✓ 98% Prime</div>
        </div>
      </div>

      <div style="display:flex;gap:6px;margin-bottom:12px;">
        <div style="flex:1;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:8px;text-align:center;">
          <div style="font-size:9.5px;color:#64748B;font-weight:600;text-transform:uppercase;">Charged</div>
          <div style="font-size:13.5px;font-weight:800;color:#102A5C;margin-top:2px;">$1,200</div>
        </div>
        <div style="flex:1;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:8px;text-align:center;">
          <div style="font-size:9.5px;color:#64748B;font-weight:600;text-transform:uppercase;">Paid</div>
          <div style="font-size:13.5px;font-weight:800;color:#16A34A;margin-top:2px;">$1,000</div>
        </div>
        <div style="flex:1;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:8px;text-align:center;">
          <div style="font-size:9.5px;color:#64748B;font-weight:600;text-transform:uppercase;">Balance</div>
          <div style="font-size:13.5px;font-weight:800;color:#EF4444;margin-top:2px;">$250</div>
        </div>
      </div>

      <div style="font-size:12px;font-weight:800;color:#102A5C;margin-bottom:8px;">Itemized Ledger Entries</div>
      
      <div style="border-bottom:1px solid #F1F5F9;padding:6px 0;display:flex;justify-content:space-between;">
        <div>
          <div style="font-size:10px;color:#64748B;">2026-10-31</div>
          <div style="font-size:11.5px;font-weight:700;color:#102A5C;">Payment Received</div>
          <div style="font-size:10px;color:#64748B;">ACH Ref# RCP-640837-ZTR</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:12px;font-weight:800;color:#16A34A;">+$1,000</div>
          <div style="font-size:10px;color:#64748B;">Bal: $250</div>
        </div>
      </div>

      <div style="border-bottom:1px solid #F1F5F9;padding:6px 0;display:flex;justify-content:space-between;">
        <div>
          <div style="font-size:10px;color:#64748B;">2026-10-01</div>
          <div style="font-size:11.5px;font-weight:700;color:#102A5C;">Monthly Rent - October</div>
          <div style="font-size:10px;color:#64748B;">Standard Lease Charge</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:12px;font-weight:800;color:#EF4444;">-$1,200</div>
          <div style="font-size:10px;color:#64748B;">Bal: $1,200</div>
        </div>
      </div>

      <div style="display:flex;gap:8px;margin-top:14px;">
        <div style="flex:1;background:#EFF6FF;border:1px solid #BFDBFE;color:#1677F9;font-weight:700;font-size:12px;padding:9px;border-radius:10px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px;">
          <i class="fa-solid fa-download"></i> Download PDF
        </div>
        <div style="flex:1;background:#1677F9;color:#FFFFFF;font-weight:700;font-size:12px;padding:9px;border-radius:10px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px;">
          <i class="fa-regular fa-file-lines"></i> Review Invoices
        </div>
      </div>
    </div>
  </div>
</body>
"""
)

with open("ledger_statement_capture.html", "w", encoding="utf-8") as f:
    f.write(html_statement)

out_png_workspace_stmt = os.path.abspath("screenshot_rent_ledger_statement.png")
out_png_artifact_stmt = os.path.join(OUT_DIR, "screenshot_rent_ledger_statement.png")

cmd = [
    CHROME,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--window-size=414,896",
    f"--screenshot={out_png_workspace_stmt}",
    "file:///" + os.path.abspath("ledger_statement_capture.html").replace("\\", "/"),
]
subprocess.run(cmd, check=True)
shutil.copy2(out_png_workspace_stmt, out_png_artifact_stmt)
print(f"Captured: {out_png_artifact_stmt}")

# 3. Edit Payment Modal Screen HTML
html_edit = html_main.replace(
    '</body>',
    """
  <div style="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(16,42,92,0.5);display:flex;align-items:center;justify-content:center;z-index:200;padding:16px;">
    <div style="background:#fff;border-radius:18px;width:100%;max-width:380px;padding:20px;box-shadow:0 10px 30px rgba(0,0,0,0.2);">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px;">
        <div>
          <h2 style="font-size:17px;font-weight:800;color:#102A5C;">Edit Payment Transaction</h2>
          <p style="font-size:11px;color:#64748B;">Adjust manual payment & recalculate balances</p>
        </div>
        <i class="fa-solid fa-xmark" style="font-size:18px;color:#64748B;"></i>
      </div>

      <div style="margin-bottom:10px;">
        <label style="font-size:11px;font-weight:700;color:#102A5C;display:block;margin-bottom:4px;">Tenant Name</label>
        <input type="text" value="Divyansh Pal" readonly style="width:100%;background:#F1F5F9;border:1px solid #DCE6F2;border-radius:8px;padding:8px 10px;font-size:12px;color:#64748B;">
      </div>

      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <div style="flex:1;">
          <label style="font-size:11px;font-weight:700;color:#102A5C;display:block;margin-bottom:4px;">Amount ($)</label>
          <input type="text" value="1000" style="width:100%;background:#fff;border:1px solid #1677F9;border-radius:8px;padding:8px 10px;font-size:12.5px;color:#102A5C;font-weight:700;">
        </div>
        <div style="flex:1;">
          <label style="font-size:11px;font-weight:700;color:#102A5C;display:block;margin-bottom:4px;">Date</label>
          <input type="text" value="2026-10-31" style="width:100%;background:#fff;border:1px solid #DCE6F2;border-radius:8px;padding:8px 10px;font-size:12px;color:#102A5C;">
        </div>
      </div>

      <div style="margin-bottom:10px;">
        <label style="font-size:11px;font-weight:700;color:#102A5C;display:block;margin-bottom:4px;">Payment Method</label>
        <div style="display:flex;gap:6px;">
          <div style="flex:1;background:#EFF6FF;border:1px solid #1677F9;color:#1677F9;font-weight:700;font-size:11px;padding:6px;border-radius:6px;text-align:center;">ACH</div>
          <div style="flex:1;background:#fff;border:1px solid #DCE6F2;color:#64748B;font-size:11px;padding:6px;border-radius:6px;text-align:center;">Cash</div>
          <div style="flex:1;background:#fff;border:1px solid #DCE6F2;color:#64748B;font-size:11px;padding:6px;border-radius:6px;text-align:center;">Check</div>
          <div style="flex:1;background:#fff;border:1px solid #DCE6F2;color:#64748B;font-size:11px;padding:6px;border-radius:6px;text-align:center;">Wire</div>
        </div>
      </div>

      <div style="margin-bottom:10px;">
        <label style="font-size:11px;font-weight:700;color:#102A5C;display:block;margin-bottom:4px;">Reference / Receipt #</label>
        <input type="text" value="RCP-640837-ZTR" style="width:100%;background:#fff;border:1px solid #DCE6F2;border-radius:8px;padding:8px 10px;font-size:12px;color:#102A5C;">
      </div>

      <div style="background:#F0F9FF;border:1px solid #BAE6FD;border-radius:8px;padding:8px 10px;margin-bottom:12px;display:flex;gap:6px;align-items:center;">
        <i class="fa-solid fa-circle-info" style="color:#0284C7;font-size:13px;"></i>
        <span style="font-size:10.5px;color:#0369A1;line-height:1.3;">Saving will recalculate tenant running balances and update financial KPI cards.</span>
      </div>

      <div style="display:flex;gap:8px;">
        <div style="flex:1;background:#EFF6FF;border:1px solid #BFDBFE;color:#1677F9;font-weight:700;font-size:12px;padding:9px;border-radius:10px;text-align:center;">Cancel</div>
        <div style="flex:1.2;background:#1677F9;color:#FFFFFF;font-weight:700;font-size:12px;padding:9px;border-radius:10px;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px;">
          <i class="fa-solid fa-check"></i> Save & Recalculate
        </div>
      </div>
    </div>
  </div>
</body>
"""
)

with open("ledger_edit_capture.html", "w", encoding="utf-8") as f:
    f.write(html_edit)

out_png_workspace_edit = os.path.abspath("screenshot_rent_ledger_edit_payment.png")
out_png_artifact_edit = os.path.join(OUT_DIR, "screenshot_rent_ledger_edit_payment.png")

cmd = [
    CHROME,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--window-size=414,896",
    f"--screenshot={out_png_workspace_edit}",
    "file:///" + os.path.abspath("ledger_edit_capture.html").replace("\\", "/"),
]
subprocess.run(cmd, check=True)
shutil.copy2(out_png_workspace_edit, out_png_artifact_edit)
print(f"Captured: {out_png_artifact_edit}")

print("All Rent Ledger captures completed successfully!")

