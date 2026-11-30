import os
import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

COMMON_CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
body {
  width: 412px;
  height: 890px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background: #EFF6FF;
  position: relative;
  display: flex;
  flex-direction: column;
}
.bg-sky {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 12%, #DBEAFE 0%, #EFF6FF 60%, #E2EEFE 100%);
  z-index: 1;
}
.status-bar {
  position: relative;
  z-index: 10;
  height: 38px;
  padding: 10px 18px 0 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  font-weight: 700;
  color: #172B4D;
}
.header-bar {
  position: relative;
  z-index: 10;
  padding: 8px 18px 10px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.brand-group {
  display: flex;
  align-items: center;
  gap: 10px;
}
.back-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #EFF6FF;
  border: 1.2px solid #DBEAFE;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1765F5;
  font-size: 16px;
  font-weight: 800;
}
.brand-title {
  font-size: 14.5px;
  font-weight: 800;
  color: #172B4D;
  line-height: 1.15;
}
.brand-sub {
  font-size: 9.5px;
  font-weight: 800;
  color: #1765F5;
  letter-spacing: 0.8px;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
}
.badge-dot {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #EF4444;
}
.lang-pill {
  height: 32px;
  padding: 0 9px;
  border-radius: 10px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 700;
  color: #172B4D;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
}
.avatar-badge {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: #1765F5;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 800;
  box-shadow: 0 2px 5px rgba(23,101,245,0.3);
}

.scroll-area {
  position: relative;
  z-index: 10;
  flex: 1;
  overflow-y: auto;
  padding: 0 16px 85px 16px;
}
.scroll-area::-webkit-scrollbar { display: none; }

.page-title {
  font-size: 18px;
  font-weight: 800;
  color: #172B4D;
  margin-top: 4px;
}
.page-sub {
  font-size: 12px;
  color: #64748B;
  margin-top: 3px;
  line-height: 1.4;
}

.sub-meta-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  margin-bottom: 12px;
}
.ledger-count {
  font-size: 11px;
  font-weight: 800;
  color: #64748B;
  letter-spacing: 0.6px;
}
.pdf-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #1765F5;
  color: #FFFFFF;
  padding: 7px 12px;
  border-radius: 9px;
  font-size: 11.5px;
  font-weight: 700;
  box-shadow: 0 2px 6px rgba(23,101,245,0.25);
}

.controls-card {
  background: #FFFFFF;
  border-radius: 16px;
  border: 1px solid #DCE7F5;
  padding: 13px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  margin-bottom: 14px;
}
.search-input-box {
  display: flex;
  align-items: center;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 10px;
  padding: 8px 12px;
  gap: 8px;
}
.search-input {
  border: none;
  background: transparent;
  outline: none;
  font-size: 13px;
  color: #172B4D;
  flex: 1;
}
.search-input::placeholder { color: #94A3B8; }

.action-pills-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}
.action-pill {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 7px 0;
  border-radius: 8px;
  background: #F8FAFC;
  border: 1px solid #DCE7F5;
  font-size: 12px;
  font-weight: 700;
  color: #172B4D;
}
.action-pill.primary {
  background: #1765F5;
  border-color: #1765F5;
  color: #FFFFFF;
}

.sort-chips-section {
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px solid #F1F5F9;
}
.sort-chips-label {
  font-size: 10.5px;
  font-weight: 800;
  color: #64748B;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 6px;
}
.sort-chips-row {
  display: flex;
  gap: 7px;
  overflow-x: auto;
}
.sort-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border-radius: 16px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  font-size: 11px;
  font-weight: 600;
  color: #172B4D;
  white-space: nowrap;
}
.sort-chip.active {
  background: #1765F5;
  border-color: #1765F5;
  color: #FFFFFF;
  font-weight: 700;
}

/* FINANCIAL CARDS */
.fin-cards-list {
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.fin-card {
  background: #FFFFFF;
  border-radius: 16px;
  border: 1px solid #DCE7F5;
  padding: 14px 15px;
  box-shadow: 0 2px 7px rgba(0,0,0,0.035);
}
.fin-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.cat-badge {
  padding: 3px 9px;
  border-radius: 7px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.5px;
}
.cat-rent { background: #EFF6FF; color: #1765F5; border: 1px solid #BFDBFE; }
.cat-late { background: #FEF3C7; color: #D97706; border: 1px solid #FDE68A; }
.cat-park { background: #F5F3FF; color: #7C3AED; border: 1px solid #DDD6FE; }

.date-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: #64748B;
}

.fin-mid-row {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 11px;
}
.tenant-avatar {
  width: 38px;
  height: 38px;
  border-radius: 19px;
  background: #1765F5;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12.5px;
  font-weight: 800;
  flex-shrink: 0;
}
.tenant-info {
  flex: 1;
}
.tenant-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.tenant-name {
  font-size: 14.5px;
  font-weight: 800;
  color: #172B4D;
}
.verified-tag {
  background: #ECFDF5;
  color: #059669;
  font-size: 9.5px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 5px;
}
.property-line {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #64748B;
  margin-top: 2px;
}

.fin-bottom-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  border-top: 1px solid #F1F5F9;
}
.gross-label {
  font-size: 9.5px;
  font-weight: 800;
  color: #64748B;
  letter-spacing: 0.5px;
}
.gross-amount {
  font-size: 17.5px;
  font-weight: 800;
  color: #059669;
  margin-top: 1px;
}
.status-pill {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #ECFDF5;
  border: 1px solid #A7F3D0;
  padding: 4px 9px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 700;
  color: #059669;
}

/* PAGINATION */
.pagination-card {
  background: #FFFFFF;
  border-radius: 16px;
  border: 1px solid #DCE7F5;
  padding: 13px;
  margin-top: 12px;
  box-shadow: 0 2px 7px rgba(0,0,0,0.035);
}
.page-size-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding-bottom: 9px;
  border-bottom: 1px solid #F1F5F9;
}
.page-size-label {
  font-size: 11.5px;
  font-weight: 600;
  color: #64748B;
}
.page-size-btns {
  display: flex;
  gap: 5px;
}
.size-btn {
  padding: 3px 8px;
  border-radius: 5px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  font-size: 11px;
  font-weight: 600;
  color: #64748B;
}
.size-btn.active {
  background: #1765F5;
  border-color: #1765F5;
  color: #FFFFFF;
  font-weight: 700;
}
.page-nav-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.page-indicator {
  font-size: 12px;
  font-weight: 700;
  color: #172B4D;
}
.nav-btn-group {
  display: flex;
  gap: 7px;
}
.page-nav-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border-radius: 7px;
  background: #EFF6FF;
  border: 1px solid #DBEAFE;
  font-size: 11.5px;
  font-weight: 700;
  color: #1765F5;
}
.page-nav-btn.disabled {
  background: #F8FAFC;
  border-color: #E2E8F0;
  color: #94A3B8;
}

/* BOTTOM NAVIGATION */
.bottom-nav {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 65px;
  background: #FFFFFF;
  border-top: 1.2px solid #DCE7F5;
  display: flex;
  justify-content: space-around;
  align-items: center;
  z-index: 50;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.04);
}
.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  flex: 1;
}
.nav-icon {
  font-size: 19px;
  color: #64748B;
}
.nav-label {
  font-size: 10px;
  font-weight: 600;
  color: #64748B;
}
.nav-item.active .nav-icon {
  color: #1765F5;
}
.nav-item.active .nav-label {
  color: #1765F5;
  font-weight: 800;
}

/* MODAL OVERLAY */
.modal-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.modal-card {
  width: 100%;
  max-width: 350px;
  background: #FFFFFF;
  border-radius: 20px;
  border: 1px solid #DCE7F5;
  padding: 20px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.12);
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}
.modal-title {
  font-size: 17px;
  font-weight: 800;
  color: #172B4D;
}
.modal-sub {
  font-size: 12.5px;
  color: #64748B;
  margin-top: 2px;
}
.modal-close {
  font-size: 19px;
  color: #64748B;
  cursor: pointer;
}
.col-item-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-radius: 10px;
  background: #EFF6FF;
  border: 1.2px solid #BFDBFE;
  margin-bottom: 8px;
}
.col-left {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
  font-weight: 700;
  color: #172B4D;
}
.checkbox-box {
  width: 20px;
  height: 20px;
  border-radius: 5px;
  background: #1765F5;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
}
.modal-save-btn {
  background: #1765F5;
  color: #FFFFFF;
  border-radius: 10px;
  padding: 12px;
  text-align: center;
  font-size: 13.5px;
  font-weight: 800;
  margin-top: 14px;
}
"""

def generate_screens():
    # SCREEN 1: MAIN FINANCIALS SCREEN
    html_main = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>{COMMON_CSS}</style>
</head>
<body>
<div class="bg-sky"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>11:12</span>
  <span>📶 5G &nbsp; 🔋 98%</span>
</div>

<!-- Header -->
<div class="header-bar">
  <div class="brand-group">
    <div class="back-btn">‹</div>
    <div>
      <div class="brand-title">WhatsLandlord</div>
      <div class="brand-sub">OWNER PORTAL</div>
    </div>
  </div>
  <div class="header-right">
    <div class="icon-btn">
      <span style="font-size:16px;">🔔</span>
      <div class="badge-dot"></div>
    </div>
    <div class="lang-pill">
      <span>🇺🇸</span>
      <span>EN</span>
      <span style="font-size:9px; color:#64748B;">▼</span>
    </div>
    <div class="avatar-badge">OW</div>
  </div>
</div>

<!-- Scroll Area -->
<div class="scroll-area">
  <div class="page-title">Portfolio Ledger & Transactions</div>
  <div class="page-sub">Review clearing deposits, operating disbursements, maintenance write-offs and distributions.</div>

  <!-- Meta Bar -->
  <div class="sub-meta-bar">
    <div class="ledger-count">SHOWING 8 LEDGER POSTINGS</div>
    <div class="pdf-btn">
      <span>⬇️</span>
      <span>Download / Print Ledger</span>
    </div>
  </div>

  <!-- Search & Controls -->
  <div class="controls-card">
    <div class="search-input-box">
      <span style="font-size:14px; color:#64748B;">🔍</span>
      <input class="search-input" placeholder="Search ledger by tenant or property..." />
    </div>

    <div class="action-pills-row">
      <div class="action-pill">
        <span>🔄</span>
        <span>Unfilter</span>
      </div>
      <div class="action-pill">
        <span>⚙️</span>
        <span>Columns</span>
      </div>
      <div class="action-pill primary">
        <span>+</span>
        <span>Record Payment</span>
      </div>
    </div>

    <!-- Sorting Chips -->
    <div class="sort-chips-section">
      <div class="sort-chips-label">Sort by:</div>
      <div class="sort-chips-row">
        <div class="sort-chip active">
          <span>📅 Date ↑</span>
        </div>
        <div class="sort-chip">
          <span>🏢 Property ⇅</span>
        </div>
        <div class="sort-chip">
          <span>👤 Tenant ⇅</span>
        </div>
        <div class="sort-chip">
          <span>🏷️ Category ⇅</span>
        </div>
        <div class="sort-chip">
          <span>💵 Gross ⇅</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Financial Cards -->
  <div class="fin-cards-list">
    <!-- Card 1 -->
    <div class="fin-card">
      <div class="fin-top-row">
        <div class="cat-badge cat-rent">RENTAL INCOME</div>
        <div class="date-badge">
          <span>📅</span>
          <span>2026-11-01</span>
        </div>
      </div>
      <div class="fin-mid-row">
        <div class="tenant-avatar">DP</div>
        <div class="tenant-info">
          <div class="tenant-name-row">
            <span class="tenant-name">Divyansh Pal</span>
            <span class="verified-tag">Verified Tenant</span>
          </div>
          <div class="property-line">
            <span>🏢</span>
            <span>Property 1 • Unit 101</span>
          </div>
        </div>
      </div>
      <div class="fin-bottom-row">
        <div>
          <div class="gross-label">GROSS REVENUE</div>
          <div class="gross-amount">+$1,850.00</div>
        </div>
        <div class="status-pill">
          <span>✓</span>
          <span>Cleared Deposit</span>
        </div>
      </div>
    </div>

    <!-- Card 2 -->
    <div class="fin-card">
      <div class="fin-top-row">
        <div class="cat-badge cat-late">LATE FEE</div>
        <div class="date-badge">
          <span>📅</span>
          <span>2026-11-02</span>
        </div>
      </div>
      <div class="fin-mid-row">
        <div class="tenant-avatar" style="background:#D97706;">SJ</div>
        <div class="tenant-info">
          <div class="tenant-name-row">
            <span class="tenant-name">Sarah Jenkins</span>
            <span class="verified-tag">Verified Tenant</span>
          </div>
          <div class="property-line">
            <span>🏢</span>
            <span>Sunset Gardens • Unit 204</span>
          </div>
        </div>
      </div>
      <div class="fin-bottom-row">
        <div>
          <div class="gross-label">GROSS REVENUE</div>
          <div class="gross-amount">+$75.00</div>
        </div>
        <div class="status-pill">
          <span>✓</span>
          <span>Cleared Deposit</span>
        </div>
      </div>
    </div>

    <!-- Card 3 -->
    <div class="fin-card">
      <div class="fin-top-row">
        <div class="cat-badge cat-park">PARKING FEE</div>
        <div class="date-badge">
          <span>📅</span>
          <span>2026-10-28</span>
        </div>
      </div>
      <div class="fin-mid-row">
        <div class="tenant-avatar" style="background:#7C3AED;">MV</div>
        <div class="tenant-info">
          <div class="tenant-name-row">
            <span class="tenant-name">Marcus Vance</span>
            <span class="verified-tag">Verified Tenant</span>
          </div>
          <div class="property-line">
            <span>🏢</span>
            <span>Bayview Luxury Lofts • P-12</span>
          </div>
        </div>
      </div>
      <div class="fin-bottom-row">
        <div>
          <div class="gross-label">GROSS REVENUE</div>
          <div class="gross-amount">+$150.00</div>
        </div>
        <div class="status-pill">
          <span>✓</span>
          <span>Cleared Deposit</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Pagination -->
  <div class="pagination-card">
    <div class="page-size-row">
      <div class="page-size-label">Per page:</div>
      <div class="page-size-btns">
        <div class="size-btn active">5</div>
        <div class="size-btn">10</div>
        <div class="size-btn">20</div>
        <div class="size-btn">30</div>
        <div class="size-btn">45</div>
      </div>
    </div>
    <div class="page-nav-row">
      <div class="page-indicator">Page 1 of 2</div>
      <div class="nav-btn-group">
        <div class="page-nav-btn disabled">‹ Previous</div>
        <div class="page-nav-btn">Next ›</div>
      </div>
    </div>
  </div>
</div>

<!-- Bottom Navigation -->
<div class="bottom-nav">
  <div class="nav-item">
    <div class="nav-icon">🏠</div>
    <div class="nav-label">Home</div>
  </div>
  <div class="nav-item">
    <div class="nav-icon">🏢</div>
    <div class="nav-label">Properties</div>
  </div>
  <div class="nav-item active">
    <div class="nav-icon">💳</div>
    <div class="nav-label">Financials</div>
  </div>
  <div class="nav-item">
    <div class="nav-icon">⠇</div>
    <div class="nav-label">More</div>
  </div>
</div>

</body>
</html>"""

    # SCREEN 2: TOGGLE COLUMNS MODAL
    html_columns = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>{COMMON_CSS}</style>
</head>
<body>
<div class="bg-sky"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>11:12</span>
  <span>📶 5G &nbsp; 🔋 98%</span>
</div>

<!-- Header -->
<div class="header-bar">
  <div class="brand-group">
    <div class="back-btn">‹</div>
    <div>
      <div class="brand-title">WhatsLandlord</div>
      <div class="brand-sub">OWNER PORTAL</div>
    </div>
  </div>
  <div class="header-right">
    <div class="icon-btn"><span>🔔</span></div>
    <div class="lang-pill"><span>🇺🇸</span><span>EN</span></div>
    <div class="avatar-badge">OW</div>
  </div>
</div>

<!-- Background Content (Dimmed) -->
<div class="scroll-area" style="opacity: 0.35;">
  <div class="page-title">Portfolio Ledger & Transactions</div>
  <div class="page-sub">Review clearing deposits, operating disbursements, maintenance write-offs...</div>
</div>

<!-- Modal Overlay -->
<div class="modal-backdrop">
  <div class="modal-card">
    <div class="modal-header">
      <div>
        <div class="modal-title">Toggle Columns</div>
        <div class="modal-sub">Select columns to display in financial ledger</div>
      </div>
      <div class="modal-close">✕</div>
    </div>

    <!-- Column 1 -->
    <div class="col-item-row">
      <div class="col-left">
        <span>📅</span>
        <span>Clearing Date</span>
      </div>
      <div class="checkbox-box">✓</div>
    </div>

    <!-- Column 2 -->
    <div class="col-item-row">
      <div class="col-left">
        <span>🏢</span>
        <span>Property Managed</span>
      </div>
      <div class="checkbox-box">✓</div>
    </div>

    <!-- Column 3 -->
    <div class="col-item-row">
      <div class="col-left">
        <span>👤</span>
        <span>Tenant / Source</span>
      </div>
      <div class="checkbox-box">✓</div>
    </div>

    <!-- Column 4 -->
    <div class="col-item-row">
      <div class="col-left">
        <span>🏷️</span>
        <span>Category</span>
      </div>
      <div class="checkbox-box">✓</div>
    </div>

    <!-- Column 5 -->
    <div class="col-item-row">
      <div class="col-left">
        <span>💵</span>
        <span>Gross Revenue</span>
      </div>
      <div class="checkbox-box">✓</div>
    </div>

    <div class="modal-save-btn">Apply Column Settings</div>
  </div>
</div>

<!-- Bottom Navigation -->
<div class="bottom-nav" style="opacity: 0.35;">
  <div class="nav-item"><div class="nav-icon">🏠</div><div class="nav-label">Home</div></div>
  <div class="nav-item"><div class="nav-icon">🏢</div><div class="nav-label">Properties</div></div>
  <div class="nav-item active"><div class="nav-icon">💳</div><div class="nav-label">Financials</div></div>
  <div class="nav-item"><div class="nav-icon">⠇</div><div class="nav-label">More</div></div>
</div>

</body>
</html>"""

    # SCREEN 3: SPANISH LOCALIZED FINANCIALS
    html_spanish = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>{COMMON_CSS}</style>
</head>
<body>
<div class="bg-sky"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>11:12</span>
  <span>📶 5G &nbsp; 🔋 98%</span>
</div>

<!-- Header -->
<div class="header-bar">
  <div class="brand-group">
    <div class="back-btn">‹</div>
    <div>
      <div class="brand-title">WhatsLandlord</div>
      <div class="brand-sub">PORTAL DEL PROPIETARIO</div>
    </div>
  </div>
  <div class="header-right">
    <div class="icon-btn">
      <span style="font-size:16px;">🔔</span>
      <div class="badge-dot"></div>
    </div>
    <div class="lang-pill">
      <span>🇪🇸</span>
      <span>ES</span>
      <span style="font-size:9px; color:#64748B;">▼</span>
    </div>
    <div class="avatar-badge">OW</div>
  </div>
</div>

<!-- Scroll Area -->
<div class="scroll-area">
  <div class="page-title">Libro Mayor y Transacciones de Portafolio</div>
  <div class="page-sub">Verifique depósitos de compensación, desembolsos operativos, bajas de mantenimiento y distribuciones.</div>

  <!-- Meta Bar -->
  <div class="sub-meta-bar">
    <div class="ledger-count">MOSTRANDO 8 ASIENTOS DEL LIBRO</div>
    <div class="pdf-btn">
      <span>⬇️</span>
      <span>Descargar / Imprimir Libro Mayor</span>
    </div>
  </div>

  <!-- Search & Controls -->
  <div class="controls-card">
    <div class="search-input-box">
      <span style="font-size:14px; color:#64748B;">🔍</span>
      <input class="search-input" placeholder="Buscar en libro por inquilino o propiedad..." />
    </div>

    <div class="action-pills-row">
      <div class="action-pill">
        <span>🔄</span>
        <span>Quitar Filtro</span>
      </div>
      <div class="action-pill">
        <span>⚙️</span>
        <span>Columnas</span>
      </div>
      <div class="action-pill primary">
        <span>+</span>
        <span>Registrar Pago</span>
      </div>
    </div>

    <!-- Sorting Chips -->
    <div class="sort-chips-section">
      <div class="sort-chips-label">Ordenar por:</div>
      <div class="sort-chips-row">
        <div class="sort-chip active">
          <span>📅 FECHA ↑</span>
        </div>
        <div class="sort-chip">
          <span>🏢 PROPIEDAD ⇅</span>
        </div>
        <div class="sort-chip">
          <span>👤 INQUILINO ⇅</span>
        </div>
        <div class="sort-chip">
          <span>🏷️ CATEGORÍA ⇅</span>
        </div>
        <div class="sort-chip">
          <span>💵 INGRESOS ⇅</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Financial Cards -->
  <div class="fin-cards-list">
    <!-- Card 1 -->
    <div class="fin-card">
      <div class="fin-top-row">
        <div class="cat-badge cat-rent">INGRESO POR ALQUILER</div>
        <div class="date-badge">
          <span>📅</span>
          <span>2026-11-01</span>
        </div>
      </div>
      <div class="fin-mid-row">
        <div class="tenant-avatar">DP</div>
        <div class="tenant-info">
          <div class="tenant-name-row">
            <span class="tenant-name">Divyansh Pal</span>
            <span class="verified-tag">Inquilino Verificado</span>
          </div>
          <div class="property-line">
            <span>🏢</span>
            <span>Property 1 • Unidad 101</span>
          </div>
        </div>
      </div>
      <div class="fin-bottom-row">
        <div>
          <div class="gross-label">INGRESOS BRUTOS</div>
          <div class="gross-amount">+$1,850.00</div>
        </div>
        <div class="status-pill">
          <span>✓</span>
          <span>Depósito Compensado</span>
        </div>
      </div>
    </div>

    <!-- Card 2 -->
    <div class="fin-card">
      <div class="fin-top-row">
        <div class="cat-badge cat-late">CARGO POR MORA</div>
        <div class="date-badge">
          <span>📅</span>
          <span>2026-11-02</span>
        </div>
      </div>
      <div class="fin-mid-row">
        <div class="tenant-avatar" style="background:#D97706;">SJ</div>
        <div class="tenant-info">
          <div class="tenant-name-row">
            <span class="tenant-name">Sarah Jenkins</span>
            <span class="verified-tag">Inquilino Verificado</span>
          </div>
          <div class="property-line">
            <span>🏢</span>
            <span>Sunset Gardens • Unidad 204</span>
          </div>
        </div>
      </div>
      <div class="fin-bottom-row">
        <div>
          <div class="gross-label">INGRESOS BRUTOS</div>
          <div class="gross-amount">+$75.00</div>
        </div>
        <div class="status-pill">
          <span>✓</span>
          <span>Depósito Compensado</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Pagination -->
  <div class="pagination-card">
    <div class="page-size-row">
      <div class="page-size-label">Por página:</div>
      <div class="page-size-btns">
        <div class="size-btn active">5</div>
        <div class="size-btn">10</div>
        <div class="size-btn">20</div>
      </div>
    </div>
    <div class="page-nav-row">
      <div class="page-indicator">Página 1 de 2</div>
      <div class="nav-btn-group">
        <div class="page-nav-btn disabled">‹ Anterior</div>
        <div class="page-nav-btn">Siguiente ›</div>
      </div>
    </div>
  </div>
</div>

<!-- Bottom Navigation -->
<div class="bottom-nav">
  <div class="nav-item">
    <div class="nav-icon">🏠</div>
    <div class="nav-label">Inicio</div>
  </div>
  <div class="nav-item">
    <div class="nav-icon">🏢</div>
    <div class="nav-label">Propiedades</div>
  </div>
  <div class="nav-item active">
    <div class="nav-icon">💳</div>
    <div class="nav-label">Finanzas</div>
  </div>
  <div class="nav-item">
    <div class="nav-icon">⠇</div>
    <div class="nav-label">Más</div>
  </div>
</div>

</body>
</html>"""

    screens = [
        ("owner_fin_main.html", html_main, "screenshot_owner_financials_main.png"),
        ("owner_fin_cols.html", html_columns, "screenshot_owner_financials_columns.png"),
        ("owner_fin_es.html", html_spanish, "screenshot_owner_financials_spanish.png"),
    ]

    for html_file, html_content, out_png in screens:
        with open(html_file, "w", encoding="utf-8") as f:
            f.write(html_content)

        file_url = "file:///" + os.path.abspath(html_file).replace("\\", "/")
        out_png_workspace = os.path.abspath(out_png)
        out_png_artifact = os.path.join(OUT_DIR, out_png)

        cmd = [
            CHROME,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--window-size=412,890",
            f"--screenshot={out_png_workspace}",
            file_url,
        ]
        print(f"Capturing {out_png}...")
        subprocess.run(cmd, check=True)
        shutil.copy2(out_png_workspace, out_png_artifact)
        print(f"Captured: {out_png}")

if __name__ == "__main__":
    generate_screens()
