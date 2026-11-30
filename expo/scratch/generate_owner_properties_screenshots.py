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
.building-box {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(23,43,77,0.04);
}
.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.bell-btn {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: 0 2px 5px rgba(23,43,77,0.04);
}
.bell-badge {
  position: absolute;
  top: 4px;
  right: 5px;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #EF4444;
  color: #FFFFFF;
  font-size: 9px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}
.lang-btn {
  height: 34px;
  padding: 0 10px;
  border-radius: 17px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  color: #172B4D;
}
.avatar-btn {
  width: 36px;
  height: 36px;
  border-radius: 18px;
  background: #1765F5;
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 5px rgba(23,101,245,0.25);
}
.main-scroll {
  position: relative;
  z-index: 10;
  flex: 1;
  overflow-y: auto;
  padding: 10px 18px 24px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.main-scroll::-webkit-scrollbar { display: none; }

/* Page Header Row */
.page-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2px;
}
.page-title {
  font-size: 19px;
  font-weight: 800;
  color: #172B4D;
  letter-spacing: -0.3px;
}
.page-subtitle {
  font-size: 11.5px;
  color: #64748B;
  margin-top: 2px;
}
.add-prop-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: #1765F5;
  color: #FFFFFF;
  border: none;
  padding: 8px 14px;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 3px 8px rgba(23,101,245,0.25);
}

/* Portfolio Summary Strip */
.portfolio-kpi-card {
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 14px;
  padding: 12px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 6px rgba(20,37,68,0.03);
}
.portfolio-kpi-col {
  flex: 1;
  text-align: center;
}
.portfolio-kpi-divider {
  width: 1px;
  height: 32px;
  background: #E2E8F0;
}
.kpi-label {
  font-size: 9px;
  font-weight: 700;
  color: #64748B;
  letter-spacing: 0.5px;
}
.kpi-val {
  font-size: 14.5px;
  font-weight: 800;
  color: #172B4D;
  margin-top: 2px;
}
.kpi-sub {
  font-size: 10px;
  color: #64748B;
  margin-top: 1px;
}

/* Property Mobile Card */
.asset-card {
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 3px 8px rgba(20,37,68,0.04);
  display: flex;
  flex-direction: column;
}
.asset-header-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.asset-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #EFF6FF;
  border: 1px solid #DBEAFE;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.asset-info {
  flex: 1;
  min-width: 0;
}
.asset-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.asset-title {
  font-size: 15.5px;
  font-weight: 800;
  color: #172B4D;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.active-badge {
  background: #ECFDF5;
  border: 1px solid #A7F3D0;
  color: #059669;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}
.active-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #10B981;
}
.asset-address-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 3px;
  font-size: 11.5px;
  color: #64748B;
}

/* Specs pills row */
.asset-specs-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}
.type-badge {
  background: #EFF6FF;
  border: 1px solid #DBEAFE;
  color: #1765F5;
  font-size: 9.5px;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 6px;
  letter-spacing: 0.5px;
}
.spec-pill {
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  color: #64748B;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 2x2 Metric Box */
.asset-metric-box {
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  padding: 10px 6px;
  margin-bottom: 12px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 8px;
}
.metric-col {
  padding: 2px 6px;
}
.metric-col-label {
  font-size: 9px;
  font-weight: 700;
  color: #64748B;
  letter-spacing: 0.5px;
}
.metric-col-val {
  font-size: 15px;
  font-weight: 800;
  margin-top: 2px;
}
.metric-col-sub {
  font-size: 10.5px;
  color: #64748B;
  margin-top: 2px;
}

/* Action Buttons Row */
.asset-actions-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.view-details-btn {
  flex: 1;
  height: 42px;
  background: #1765F5;
  color: #FFFFFF;
  border: none;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(23,101,245,0.2);
}
.trash-btn {
  width: 42px;
  height: 42px;
  background: #FEF2F2;
  border: 1px solid #FECACA;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

/* Bottom Navigation Bar */
.bottom-nav {
  position: relative;
  z-index: 10;
  height: 64px;
  background: #FFFFFF;
  border-top: 1px solid #DCE6F5;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 0 8px;
  box-shadow: 0 -2px 8px rgba(20,37,68,0.04);
}
.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  font-size: 10.5px;
  font-weight: 600;
  color: #94A3B8;
  cursor: pointer;
  padding: 6px 12px;
}
.nav-item.active {
  color: #1765F5;
  font-weight: 800;
}

/* Modal Backdrop & Sheet */
.modal-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(2px);
  z-index: 50;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.modal-card {
  width: 100%;
  max-height: 84%;
  background: #FFFFFF;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  padding: 20px 18px 24px 18px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -4px 20px rgba(15, 23, 42, 0.15);
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 14px;
}
.modal-title {
  font-size: 16.5px;
  font-weight: 800;
  color: #172B4D;
}
.modal-subtitle {
  font-size: 11.5px;
  color: #64748B;
  margin-top: 2px;
}
.modal-close-icon {
  width: 32px;
  height: 32px;
  border-radius: 16px;
  background: #F1F5F9;
  border: 1px solid #E2E8F0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.modal-scroll {
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 12px;
}
.modal-scroll::-webkit-scrollbar { display: none; }
.section-tag {
  font-size: 10.5px;
  font-weight: 800;
  color: #1765F5;
  letter-spacing: 0.5px;
  margin-top: 6px;
}
.modal-grid-2x2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.modal-stat-box {
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 10px;
  padding: 10px 12px;
}
.stat-tag {
  font-size: 9px;
  font-weight: 700;
  color: #64748B;
}
.stat-val {
  font-size: 14.5px;
  font-weight: 800;
  color: #172B4D;
  margin-top: 3px;
}
.unit-card {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 1px 3px rgba(15,23,42,0.03);
}
.unit-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.unit-number {
  font-size: 14.5px;
  font-weight: 800;
  color: #172B4D;
}
.unit-type {
  font-size: 11.5px;
  font-weight: 600;
  color: #1765F5;
  margin-top: 2px;
}
.unit-details-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-top: 8px;
}
.unit-tenant {
  font-size: 12px;
  font-weight: 600;
  color: #172B4D;
}
.unit-rent {
  font-size: 14.5px;
  font-weight: 800;
  color: #059669;
}
.unit-lease-footer {
  display: flex;
  justify-content: space-between;
  border-top: 1px solid #F1F5F9;
  margin-top: 8px;
  padding-top: 8px;
  font-size: 11px;
  color: #64748B;
}
"""

def generate_screens():
    # 1. Main Properties Screen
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
  <span>11:15</span>
  <div style="display:flex;align-items:center;gap:6px;">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="#172B4D"><path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 19.4c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0l1.9-1.9C9.22 19.91 10.57 20.35 12 20.35c4.97 0 9-4.03 9-9 0-4.97-4.03-8.35-9-8.35z"/></svg>
    <svg width="14" height="14" viewBox="0 0 24 24" fill="#172B4D"><path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3c-1.65-1.66-4.34-1.66-6 0zm-4-4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13z"/></svg>
    <span>88%</span>
  </div>
</div>

<!-- Header Bar -->
<div class="header-bar">
  <div class="brand-group">
    <div class="building-box">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="#1765F5"><path d="M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 4h2v2h-2V6zm0 4h2v2h-2v-2zm-4 4H5v-2h2v2zm0-4H5V8h2v2zm0 8H5v-2h2v2zm12 0h-6v-2h2v-2h-2v-2h2v-2h-2V6h6v12zm-2-8h2v2h-2v-2zm0 4h2v2h-2v-2z"/></svg>
    </div>
    <div>
      <div style="font-size:15px;font-weight:900;color:#172B4D;letter-spacing:-0.2px;">WhatsLandlord</div>
      <div style="font-size:9.5px;font-weight:800;color:#1765F5;letter-spacing:0.8px;">OWNER PORTAL</div>
    </div>
  </div>
  <div class="header-right">
    <div class="bell-btn">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#172B4D" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
      <div class="bell-badge">3</div>
    </div>
    <div class="lang-btn">
      <span style="font-size:13px;">🇺🇸</span>
      <span>EN</span>
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
    </div>
    <div class="avatar-btn">OW</div>
  </div>
</div>

<!-- Main Scroll Content -->
<div class="main-scroll">
  <!-- Title and Add Property Button -->
  <div class="page-header-row">
    <div>
      <div class="page-title">My Properties</div>
      <div class="page-subtitle">Manage your properties, units, occupancy and rental income.</div>
    </div>
    <button class="add-prop-btn">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="3"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
      <span>+ Add</span>
    </button>
  </div>

  <!-- Portfolio KPI Strip -->
  <div class="portfolio-kpi-card">
    <div class="portfolio-kpi-col">
      <div class="kpi-label">PORTFOLIO</div>
      <div class="kpi-val">3 Properties</div>
      <div class="kpi-sub">7 Units (6 Occ)</div>
    </div>
    <div class="portfolio-kpi-divider"></div>
    <div class="portfolio-kpi-col">
      <div class="kpi-label">OCCUPANCY</div>
      <div class="kpi-val" style="color:#059669;">86%</div>
      <div class="kpi-sub">1 Vacant Unit</div>
    </div>
    <div class="portfolio-kpi-divider"></div>
    <div class="portfolio-kpi-col">
      <div class="kpi-label">EST. RENT</div>
      <div class="kpi-val" style="color:#1765F5;">$20,850</div>
      <div class="kpi-sub">Per Month</div>
    </div>
  </div>

  <!-- Property Card 1 -->
  <div class="asset-card">
    <div class="asset-header-row">
      <div class="asset-icon-box">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#1765F5"><path d="M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 4h2v2h-2V6zm0 4h2v2h-2v-2zm-4 4H5v-2h2v2zm0-4H5V8h2v2zm0 8H5v-2h2v2zm12 0h-6v-2h2v-2h-2v-2h2v-2h-2V6h6v12zm-2-8h2v2h-2v-2zm0 4h2v2h-2v-2z"/></svg>
      </div>
      <div class="asset-info">
        <div class="asset-title-row">
          <div class="asset-title">Property 1</div>
          <div class="active-badge"><div class="active-dot"></div>Active</div>
        </div>
        <div class="asset-address-row">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="#1765F5"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
          <span>Indore, Indore, MP</span>
        </div>
      </div>
    </div>
    <div class="asset-specs-row">
      <div class="type-badge">COMMERCIAL</div>
      <div class="spec-pill">📐 10,000 sq ft</div>
      <div class="spec-pill">📅 Built 2020</div>
      <div class="spec-pill">💼 100% Share</div>
    </div>
    <div class="asset-metric-box">
      <div class="metric-col">
        <div class="metric-col-label">TOTAL UNITS</div>
        <div class="metric-col-val" style="color:#172B4D;">2 Units</div>
        <div class="metric-col-sub">2 Occ • 0 Vac</div>
      </div>
      <div class="metric-col">
        <div class="metric-col-label">EST. MONTHLY RENT</div>
        <div class="metric-col-val" style="color:#059669;">+$7,000/mo</div>
        <div class="metric-col-sub">Occ. Rate: 100%</div>
      </div>
      <div class="metric-col">
        <div class="metric-col-label">ASSET VALUATION</div>
        <div class="metric-col-val" style="color:#1765F5;">$1,200,000</div>
        <div class="metric-col-sub">Market Value</div>
      </div>
      <div class="metric-col">
        <div class="metric-col-label">MANAGEMENT</div>
        <div class="metric-col-val" style="color:#172B4D;">Apex PM</div>
        <div class="metric-col-sub" style="color:#059669;font-weight:700;">Active Contract</div>
      </div>
    </div>
    <div class="asset-actions-row">
      <button class="view-details-btn">
        <span>View Details</span>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
      </button>
      <div class="trash-btn">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
      </div>
    </div>
  </div>

  <!-- Property Card 2 -->
  <div class="asset-card">
    <div class="asset-header-row">
      <div class="asset-icon-box">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#1765F5"><path d="M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 4h2v2h-2V6zm0 4h2v2h-2v-2zm-4 4H5v-2h2v2zm0-4H5V8h2v2zm0 8H5v-2h2v2zm12 0h-6v-2h2v-2h-2v-2h2v-2h-2V6h6v12zm-2-8h2v2h-2v-2zm0 4h2v2h-2v-2z"/></svg>
      </div>
      <div class="asset-info">
        <div class="asset-title-row">
          <div class="asset-title">Sunset Gardens</div>
          <div class="active-badge"><div class="active-dot"></div>Active</div>
        </div>
        <div class="asset-address-row">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="#1765F5"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
          <span>742 Evergreen Terrace, Springfield</span>
        </div>
      </div>
    </div>
    <div class="asset-specs-row">
      <div class="type-badge">MULTI FAMILY</div>
      <div class="spec-pill">📐 14,200 sq ft</div>
      <div class="spec-pill">📅 Built 2019</div>
      <div class="spec-pill">💼 100% Share</div>
    </div>
    <div class="asset-metric-box">
      <div class="metric-col">
        <div class="metric-col-label">TOTAL UNITS</div>
        <div class="metric-col-val" style="color:#172B4D;">3 Units</div>
        <div class="metric-col-sub">2 Occ • 1 Vac</div>
      </div>
      <div class="metric-col">
        <div class="metric-col-label">EST. MONTHLY RENT</div>
        <div class="metric-col-val" style="color:#059669;">+$6,950/mo</div>
        <div class="metric-col-sub">Occ. Rate: 67%</div>
      </div>
      <div class="metric-col">
        <div class="metric-col-label">ASSET VALUATION</div>
        <div class="metric-col-val" style="color:#1765F5;">$2,450,000</div>
        <div class="metric-col-sub">Market Value</div>
      </div>
      <div class="metric-col">
        <div class="metric-col-label">MANAGEMENT</div>
        <div class="metric-col-val" style="color:#172B4D;">Apex PM</div>
        <div class="metric-col-sub" style="color:#059669;font-weight:700;">Active Contract</div>
      </div>
    </div>
    <div class="asset-actions-row">
      <button class="view-details-btn">
        <span>View Details</span>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
      </button>
      <div class="trash-btn">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
      </div>
    </div>
  </div>
</div>

<!-- Bottom Navigation Bar -->
<div class="bottom-nav">
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
    <span>Home</span>
  </div>
  <div class="nav-item active">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#1765F5"><path d="M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 4h2v2h-2V6zm0 4h2v2h-2v-2zm-4 4H5v-2h2v2zm0-4H5V8h2v2zm0 8H5v-2h2v2zm12 0h-6v-2h2v-2h-2v-2h2v-2h-2V6h6v12zm-2-8h2v2h-2v-2zm0 4h2v2h-2v-2z"/></svg>
    <span>Properties</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>
    <span>Financials</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><circle cx="12" cy="12" r="2"></circle><circle cx="19" cy="12" r="2"></circle><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="19" r="2"></circle><circle cx="12" cy="5" r="2"></circle></svg>
    <span>More</span>
  </div>
</div>

</body>
</html>"""

    # 2. View Details Modal Screen
    html_details = html_main.replace("</body>", """
<div class="modal-overlay">
  <div class="modal-card">
    <div class="modal-header">
      <div>
        <div class="modal-title">Property Profile & Units Breakdown</div>
        <div class="modal-subtitle">Property 1 • Indore, Indore, MP</div>
      </div>
      <div class="modal-close-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </div>
    </div>
    <div class="modal-scroll">
      <div class="section-tag">PORTFOLIO OVERVIEW</div>
      <div class="modal-grid-2x2">
        <div class="modal-stat-box">
          <div class="stat-tag">PROPERTY TYPE</div>
          <div class="stat-val">COMMERCIAL</div>
        </div>
        <div class="modal-stat-box">
          <div class="stat-tag">TOTAL VALUATION</div>
          <div class="stat-val" style="color:#1765F5;">$1,200,000</div>
        </div>
        <div class="modal-stat-box">
          <div class="stat-tag">MONTHLY REVENUE</div>
          <div class="stat-val" style="color:#059669;">+$7,000/mo</div>
        </div>
        <div class="modal-stat-box">
          <div class="stat-tag">OWNERSHIP SHARE</div>
          <div class="stat-val">100% Share</div>
        </div>
      </div>

      <div class="section-tag">TECHNICAL SPECIFICATIONS</div>
      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:8px 12px;display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;color:#64748B;border-bottom:1px solid #E2E8F0;padding-bottom:6px;">
          <span>Total Square Footage</span>
          <span style="color:#172B4D;font-weight:700;">10,000 sq ft</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:12px;color:#64748B;border-bottom:1px solid #E2E8F0;padding-bottom:6px;">
          <span>Year of Construction</span>
          <span style="color:#172B4D;font-weight:700;">Built 2020</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:12px;color:#64748B;">
          <span>Management Company</span>
          <span style="color:#1765F5;font-weight:700;">Apex Property Management</span>
        </div>
      </div>

      <div class="section-tag">UNITS BREAKDOWN & RENT COSTS</div>
      <!-- Unit 1 -->
      <div class="unit-card">
        <div class="unit-card-header">
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="unit-number">Unit 101</span>
            <span style="font-size:11px;color:#64748B;">(5,000 sq ft)</span>
          </div>
          <div class="active-badge"><div class="active-dot"></div>Occupied</div>
        </div>
        <div class="unit-type">Commercial Retail</div>
        <div class="unit-details-row">
          <div>
            <div style="font-size:9.5px;font-weight:700;color:#64748B;">RESIDENT (TENANT)</div>
            <div class="unit-tenant">Divyansh Pal 2</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:9.5px;font-weight:700;color:#64748B;">MONTHLY RENT</div>
            <div class="unit-rent">$3,500/mo</div>
          </div>
        </div>
        <div class="unit-lease-footer">
          <span>Lease: 2026-09-01 to 2027-08-31</span>
          <span style="color:#1765F5;font-weight:700;">Deposit: $7,000</span>
        </div>
      </div>

      <!-- Unit 2 -->
      <div class="unit-card">
        <div class="unit-card-header">
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="unit-number">Unit 102</span>
            <span style="font-size:11px;color:#64748B;">(5,000 sq ft)</span>
          </div>
          <div class="active-badge"><div class="active-dot"></div>Occupied</div>
        </div>
        <div class="unit-type">Corporate Office Suite</div>
        <div class="unit-details-row">
          <div>
            <div style="font-size:9.5px;font-weight:700;color:#64748B;">RESIDENT (TENANT)</div>
            <div class="unit-tenant">Marcus Vance</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:9.5px;font-weight:700;color:#64748B;">MONTHLY RENT</div>
            <div class="unit-rent">$3,500/mo</div>
          </div>
        </div>
        <div class="unit-lease-footer">
          <span>Lease: 2026-10-01 to 2027-09-30</span>
          <span style="color:#1765F5;font-weight:700;">Deposit: $7,000</span>
        </div>
      </div>

      <button style="width:100%;height:44px;background:#1765F5;color:#FFFFFF;border:none;border-radius:10px;font-size:13.5px;font-weight:700;cursor:pointer;margin-top:8px;">
        Close Overview
      </button>
    </div>
  </div>
</div>
</body>
""")

    # 3. Add Property Modal Screen
    html_add = html_main.replace("</body>", """
<div class="modal-overlay">
  <div class="modal-card">
    <div class="modal-header">
      <div>
        <div class="modal-title">Add New Managed Property</div>
        <div class="modal-subtitle">Register a new building or unit to your portfolio</div>
      </div>
      <div class="modal-close-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </div>
    </div>
    <div class="modal-scroll">
      <div>
        <div style="font-size:10.5px;font-weight:700;color:#475569;margin-bottom:4px;">PROPERTY NAME *</div>
        <input type="text" value="Oakwood Executive Suites" style="width:100%;height:40px;background:#F8FAFC;border:1px solid #DCE7F5;border-radius:8px;padding:0 12px;font-size:13px;color:#172B4D;">
      </div>
      <div>
        <div style="font-size:10.5px;font-weight:700;color:#475569;margin-bottom:4px;">STREET ADDRESS *</div>
        <input type="text" value="450 Innovation Parkway, Austin, TX" style="width:100%;height:40px;background:#F8FAFC;border:1px solid #DCE7F5;border-radius:8px;padding:0 12px;font-size:13px;color:#172B4D;">
      </div>
      <div>
        <div style="font-size:10.5px;font-weight:700;color:#475569;margin-bottom:6px;">PROPERTY TYPE</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <div style="background:#1765F5;color:#FFFFFF;padding:6px 12px;border-radius:6px;font-size:11px;font-weight:700;">COMMERCIAL</div>
          <div style="background:#F1F5F9;border:1px solid #E2E8F0;color:#475569;padding:6px 12px;border-radius:6px;font-size:11px;font-weight:700;">APARTMENT</div>
          <div style="background:#F1F5F9;border:1px solid #E2E8F0;color:#475569;padding:6px 12px;border-radius:6px;font-size:11px;font-weight:700;">MULTI FAMILY</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div>
          <div style="font-size:10.5px;font-weight:700;color:#475569;margin-bottom:4px;">SQUARE FEET</div>
          <input type="text" value="8,200 sq ft" style="width:100%;height:40px;background:#F8FAFC;border:1px solid #DCE7F5;border-radius:8px;padding:0 12px;font-size:13px;color:#172B4D;">
        </div>
        <div>
          <div style="font-size:10.5px;font-weight:700;color:#475569;margin-bottom:4px;">YEAR BUILT</div>
          <input type="text" value="Built 2023" style="width:100%;height:40px;background:#F8FAFC;border:1px solid #DCE7F5;border-radius:8px;padding:0 12px;font-size:13px;color:#172B4D;">
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div>
          <div style="font-size:10.5px;font-weight:700;color:#475569;margin-bottom:4px;">TARGET RENT ($)</div>
          <input type="text" value="6,500" style="width:100%;height:40px;background:#F8FAFC;border:1px solid #DCE7F5;border-radius:8px;padding:0 12px;font-size:13px;color:#172B4D;">
        </div>
        <div>
          <div style="font-size:10.5px;font-weight:700;color:#475569;margin-bottom:4px;">VALUATION ($)</div>
          <input type="text" value="$1,850,000" style="width:100%;height:40px;background:#F8FAFC;border:1px solid #DCE7F5;border-radius:8px;padding:0 12px;font-size:13px;color:#172B4D;">
        </div>
      </div>
      <button style="width:100%;height:44px;background:#1765F5;color:#FFFFFF;border:none;border-radius:10px;font-size:13.5px;font-weight:700;cursor:pointer;margin-top:12px;display:flex;align-items:center;justify-content:center;gap:6px;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
        <span>Save & Add Property</span>
      </button>
    </div>
  </div>
</div>
</body>
""")

    screens = [
        ("owner_properties_main.html", html_main, "screenshot_owner_properties_main.png"),
        ("owner_properties_details.html", html_details, "screenshot_owner_properties_details.png"),
        ("owner_properties_add.html", html_add, "screenshot_owner_properties_add.png"),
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
        subprocess.run(cmd, check=True)
        shutil.copy2(out_png_workspace, out_png_artifact)
        print(f"Captured {out_png} successfully!")

if __name__ == "__main__":
    generate_screens()

