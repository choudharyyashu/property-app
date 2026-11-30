import os
import subprocess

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
  background: radial-gradient(circle at 50% 15%, #DBEAFE 0%, #EFF6FF 65%, #E2EEFE 100%);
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
  box-shadow: 0 2px 5px rgba(23,43,77,0.04);
}
.avatar-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #2166E8;
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(33,102,232,0.3);
}

.scroll-container {
  position: relative;
  z-index: 10;
  flex: 1;
  overflow-y: auto;
  padding: 4px 16px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Bottom Navigation */
.bottom-nav {
  position: relative;
  z-index: 20;
  height: 68px;
  background: #FFFFFF;
  border-top: 1px solid #DCE7F5;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding-bottom: 8px;
  box-shadow: 0 -3px 12px rgba(23,43,77,0.04);
}
.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  font-size: 10.5px;
  font-weight: 600;
  color: #718096;
  cursor: pointer;
}
.nav-item.active {
  color: #2166E8;
  font-weight: 700;
}

/* White Cards */
.white-card {
  background: #FFFFFF;
  border-radius: 16px;
  border: 1px solid #DCE7F5;
  padding: 14px 16px;
  box-shadow: 0 4px 14px rgba(23,43,77,0.04);
}

/* KPI Grid */
.kpi-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.kpi-box {
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 14px;
  padding: 12px 14px;
  box-shadow: 0 2px 8px rgba(23,43,77,0.03);
}
.kpi-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.kpi-label {
  font-size: 10px;
  font-weight: 800;
  color: #718096;
  letter-spacing: 0.4px;
}
.kpi-icon-circle {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.kpi-val {
  font-size: 17px;
  font-weight: 800;
  margin-top: 4px;
}
.kpi-sub {
  font-size: 10px;
  color: #718096;
  margin-top: 2px;
}

/* Quick Actions */
.shortcuts-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.shortcut-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  cursor: pointer;
}
.shortcut-circle {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(23,43,77,0.04);
}
.shortcut-label {
  font-size: 10.5px;
  font-weight: 700;
  color: #172B4D;
  text-align: center;
}

/* Chart Canvas */
.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.timeframe-tabs {
  display: flex;
  background: #F8FAFC;
  border: 1px solid #DCE7F5;
  border-radius: 8px;
  padding: 2px;
}
.tf-tab {
  padding: 3px 8px;
  font-size: 10px;
  font-weight: 700;
  color: #718096;
  border-radius: 6px;
}
.tf-tab.active {
  background: #2166E8;
  color: #FFFFFF;
}
.chart-bars {
  height: 100px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 10px 10px 0 10px;
  margin-top: 8px;
  background: #F8FAFC;
  border-radius: 12px;
  border: 1px solid #F1F5F9;
}
.bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex: 1;
}
.bar-pair {
  display: flex;
  gap: 3px;
  align-items: flex-end;
}
.bar-green {
  width: 10px;
  background: #10B981;
  border-radius: 3px 3px 0 0;
}
.bar-red {
  width: 10px;
  background: #EF4444;
  border-radius: 3px 3px 0 0;
}
.bar-lbl {
  font-size: 10px;
  font-weight: 700;
  color: #718096;
}

/* Property Cards */
.prop-card {
  background: #FFFFFF;
  border-radius: 14px;
  border: 1px solid #DCE7F5;
  padding: 12px;
  box-shadow: 0 2px 8px rgba(23,43,77,0.03);
}
.prop-top {
  display: flex;
  align-items: center;
  gap: 10px;
}
.prop-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  display: flex;
  align-items: center;
  justify-content: center;
}
.prop-title {
  font-size: 14px;
  font-weight: 800;
  color: #172B4D;
}
.prop-addr {
  font-size: 11px;
  color: #718096;
  margin-top: 1px;
}
.prop-badge {
  background: #ECFDF5;
  border: 1px solid #A7F3D0;
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 9.5px;
  font-weight: 700;
  color: #059669;
  margin-left: auto;
}
.prop-metrics {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid #F1F5F9;
}
.prop-m-item {
  flex: 1;
}
.prop-m-label {
  font-size: 9px;
  font-weight: 800;
  color: #718096;
}
.prop-m-val {
  font-size: 12.5px;
  font-weight: 800;
  color: #172B4D;
  margin-top: 1px;
}
.prop-btn {
  background: #2166E8;
  color: #FFFFFF;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
}
"""

html_owner_dash = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>{COMMON_CSS}</style>
</head>
<body>
<div class="bg-sky"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>12:20</span>
  <div style="display:flex;gap:6px;align-items:center;">
    <span>5G</span>
    <span>VoLTE</span>
    <span>92%</span>
  </div>
</div>

<!-- Header Bar -->
<div class="header-bar">
  <div class="brand-group">
    <div class="building-box">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="#2166E8"><path d="M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 4h2v2h-2V6zm0 4h2v2h-2v-2zm-4 4H5v-2h2v2zm0-4H5V8h2v2zm0 8H5v-2h2v2zm12 0h-6v-2h2v-2h-2v-2h2v-2h-2V6h6v12zm-2-8h2v2h-2v-2zm0 4h2v2h-2v-2z"/></svg>
    </div>
    <div>
      <div style="font-size:15px;font-weight:800;color:#172B4D;letter-spacing:-0.2px;">WhatsLandlord</div>
      <div style="font-size:11px;font-weight:600;color:#2166E8;">Owner Portal</div>
    </div>
  </div>

  <div class="header-right">
    <div class="bell-btn">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#172B4D" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
      <div class="bell-badge">2</div>
    </div>
    <div class="lang-btn">
      <span>🇺🇸</span>
      <span>EN</span>
      <span style="font-size:10px;color:#718096;">▼</span>
    </div>
    <div class="avatar-btn">OW</div>
  </div>
</div>

<!-- Scroll Content -->
<div class="scroll-container">
  <!-- Header Card -->
  <div class="white-card" style="display:flex;align-items:center;justify-content:space-between;">
    <div>
      <div style="display:inline-flex;align-items:center;gap:4px;background:#EFF6FF;border:1px solid #BFDBFE;padding:2px 7px;border-radius:6px;font-size:9.5px;font-weight:800;color:#2166E8;margin-bottom:4px;">
        INVESTOR PORTFOLIO
      </div>
      <div style="font-size:17px;font-weight:800;color:#172B4D;">Owner Portfolio Dashboard</div>
      <div style="font-size:11.5px;color:#718096;margin-top:2px;">Track monthly revenue, occupancy trends, net income & assets</div>
    </div>
  </div>

  <!-- Quick Actions -->
  <div class="white-card">
    <div style="font-size:10.5px;font-weight:800;color:#718096;letter-spacing:0.4px;margin-bottom:10px;">QUICK SHORTCUTS</div>
    <div class="shortcuts-row">
      <div class="shortcut-item">
        <div class="shortcut-circle" style="background:#EFF6FF;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#2166E8"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
        </div>
        <div class="shortcut-label">Statement</div>
      </div>
      <div class="shortcut-item">
        <div class="shortcut-circle" style="background:#ECFDF5;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#059669"><path d="M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 4h2v2h-2V6zm0 4h2v2h-2v-2zm-4 4H5v-2h2v2zm0-4H5V8h2v2zm0 8H5v-2h2v2zm12 0h-6v-2h2v-2h-2v-2h2v-2h-2V6h6v12zm-2-8h2v2h-2v-2zm0 4h2v2h-2v-2z"/></svg>
        </div>
        <div class="shortcut-label">My Properties</div>
      </div>
      <div class="shortcut-item">
        <div class="shortcut-circle" style="background:#ECFEFF;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#0891B2"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/></svg>
        </div>
        <div class="shortcut-label">Contact Mgr</div>
      </div>
      <div class="shortcut-item">
        <div class="shortcut-circle" style="background:#F5F3FF;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#7C3AED"><path d="M18 17H6v-2h12v2zm0-4H6v-2h12v2zm0-4H6V7h12v2zM3 22l1.5-1.5L6 22l1.5-1.5L9 22l1.5-1.5L12 22l1.5-1.5L15 22l1.5-1.5L18 22l1.5-1.5L21 22V2l-1.5 1.5L18 2l-1.5 1.5L15 2l-1.5 1.5L12 2l-1.5 1.5L9 2 7.5 3.5 6 2 4.5 3.5 3 2v20z"/></svg>
        </div>
        <div class="shortcut-label">Tax Docs</div>
      </div>
    </div>
  </div>

  <!-- 4 KPI Cards Grid -->
  <div class="kpi-grid">
    <!-- KPI 1 -->
    <div class="kpi-box">
      <div class="kpi-top">
        <span class="kpi-label">MANAGED PROPERTIES</span>
        <div class="kpi-icon-circle" style="background:#EFF6FF;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#2166E8"><path d="M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 4h2v2h-2V6zm0 4h2v2h-2v-2zm-4 4H5v-2h2v2zm0-4H5V8h2v2zm0 8H5v-2h2v2zm12 0h-6v-2h2v-2h-2v-2h2v-2h-2V6h6v12zm-2-8h2v2h-2v-2zm0 4h2v2h-2v-2z"/></svg>
        </div>
      </div>
      <div class="kpi-val" style="color:#2166E8;">2</div>
      <div class="kpi-sub">Active Assets in Portfolio</div>
    </div>

    <!-- KPI 2 -->
    <div class="kpi-box">
      <div class="kpi-top">
        <span class="kpi-label">OCCUPANCY RATE</span>
        <div class="kpi-icon-circle" style="background:#ECFDF5;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#10B981"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 2.07c3.61.45 6.48 3.33 6.93 6.93H13V4.07zM4 12c0-4.07 3.06-7.44 7-7.93v15.86c-3.94-.49-7-3.86-7-7.93zm9 7.93V13h6.93c-.45 3.61-3.32 6.48-6.93 6.93z"/></svg>
        </div>
      </div>
      <div class="kpi-val" style="color:#10B981;">100%</div>
      <div class="kpi-sub">2 Units Active</div>
    </div>

    <!-- KPI 3 -->
    <div class="kpi-box">
      <div class="kpi-top">
        <span class="kpi-label">MONTHLY NET INCOME</span>
        <div class="kpi-icon-circle" style="background:#ECFDF5;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#059669"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
        </div>
      </div>
      <div class="kpi-val" style="color:#059669;">+$21,300.00</div>
      <div class="kpi-sub">Operating Cash Flows</div>
    </div>

    <!-- KPI 4 -->
    <div class="kpi-box">
      <div class="kpi-top">
        <span class="kpi-label">PENDING MAINTENANCE</span>
        <div class="kpi-icon-circle" style="background:#FEF3C7;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#D97706"><path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/></svg>
        </div>
      </div>
      <div class="kpi-val" style="color:#D97706;">0</div>
      <div class="kpi-sub">Zero Active Issues</div>
    </div>
  </div>

  <!-- Income vs Expenses Chart -->
  <div class="white-card">
    <div class="chart-header">
      <div>
        <div style="font-size:13.5px;font-weight:800;color:#172B4D;display:flex;align-items:center;gap:6px;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#2166E8"><path d="M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z"/></svg>
          Income vs Operating Expenses
        </div>
        <div style="font-size:11px;color:#718096;margin-top:1px;">6-Month Financial Trend</div>
      </div>
      <div class="timeframe-tabs">
        <div class="tf-tab active">6M</div>
        <div class="tf-tab">1Y</div>
        <div class="tf-tab">YTD</div>
      </div>
    </div>

    <!-- Legend -->
    <div style="display:flex;gap:12px;margin-top:8px;font-size:11px;font-weight:700;">
      <span style="color:#10B981;display:flex;align-items:center;gap:4px;">
        <span style="width:8px;height:8px;background:#10B981;border-radius:2px;"></span>
        Income
      </span>
      <span style="color:#EF4444;display:flex;align-items:center;gap:4px;">
        <span style="width:8px;height:8px;background:#EF4444;border-radius:2px;"></span>
        Expenses
      </span>
    </div>

    <!-- Bar Chart -->
    <div class="chart-bars">
      <div class="bar-col">
        <div class="bar-pair">
          <div class="bar-green" style="height:62px;"></div>
          <div class="bar-red" style="height:12px;"></div>
        </div>
        <span class="bar-lbl">Feb</span>
      </div>
      <div class="bar-col">
        <div class="bar-pair">
          <div class="bar-green" style="height:68px;"></div>
          <div class="bar-red" style="height:14px;"></div>
        </div>
        <span class="bar-lbl">Mar</span>
      </div>
      <div class="bar-col">
        <div class="bar-pair">
          <div class="bar-green" style="height:76px;"></div>
          <div class="bar-red" style="height:13px;"></div>
        </div>
        <span class="bar-lbl">Apr</span>
      </div>
      <div class="bar-col">
        <div class="bar-pair">
          <div class="bar-green" style="height:84px;"></div>
          <div class="bar-red" style="height:16px;"></div>
        </div>
        <span class="bar-lbl">May</span>
      </div>
      <div class="bar-col">
        <div class="bar-pair">
          <div class="bar-green" style="height:80px;"></div>
          <div class="bar-red" style="height:11px;"></div>
        </div>
        <span class="bar-lbl">Jun</span>
      </div>
      <div class="bar-col">
        <div class="bar-pair">
          <div class="bar-green" style="height:86px;"></div>
          <div class="bar-red" style="height:12px;"></div>
        </div>
        <span class="bar-lbl" style="color:#2166E8;font-weight:800;">Jul</span>
      </div>
    </div>
  </div>

  <!-- Owned Properties Section -->
  <div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <div>
        <div style="font-size:14px;font-weight:800;color:#172B4D;">Owned Properties</div>
        <div style="font-size:11px;color:#718096;">Portfolio assets and occupancy breakdown</div>
      </div>
      <div style="font-size:11.5px;font-weight:700;color:#2166E8;cursor:pointer;">View All (2)</div>
    </div>

    <div style="display:flex;flex-direction:column;gap:10px;">
      <!-- Prop 1 -->
      <div class="prop-card">
        <div class="prop-top">
          <div class="prop-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#2166E8"><path d="M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 4h2v2h-2V6zm0 4h2v2h-2v-2zm-4 4H5v-2h2v2zm0-4H5V8h2v2zm0 8H5v-2h2v2zm12 0h-6v-2h2v-2h-2v-2h2v-2h-2V6h6v12zm-2-8h2v2h-2v-2zm0 4h2v2h-2v-2z"/></svg>
          </div>
          <div>
            <div class="prop-title">Sunset Gardens</div>
            <div class="prop-addr">102 Ocean View Blvd</div>
          </div>
          <div class="prop-badge">Active</div>
        </div>
        <div class="prop-metrics">
          <div class="prop-m-item">
            <div class="prop-m-label">UNITS</div>
            <div class="prop-m-val">2 Units</div>
          </div>
          <div class="prop-m-item">
            <div class="prop-m-label">MONTHLY RENT</div>
            <div class="prop-m-val" style="color:#059669;">+$24,500/mo</div>
          </div>
          <div class="prop-m-item">
            <div class="prop-m-label">VALUATION</div>
            <div class="prop-m-val" style="color:#2166E8;">$4.2M</div>
          </div>
          <button class="prop-btn">View Details →</button>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Bottom Navigation Bar -->
<div class="bottom-nav">
  <div class="nav-item active">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#2166E8"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
    <span>Home</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#718096" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
    <span>Properties</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#718096" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>
    <span>Financials</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#718096" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><circle cx="19" cy="12" r="2"></circle><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="19" r="2"></circle><circle cx="12" cy="5" r="2"></circle></svg>
    <span>More</span>
  </div>
</div>

</body>
</html>"""

with open("owner_screen_dash.html", "w", encoding="utf-8") as f:
    f.write(html_owner_dash)

file_url = "file:///" + os.path.abspath("owner_screen_dash.html").replace("\\", "/")
out_png_workspace = os.path.abspath("screenshot_owner_dashboard_mobile.png")
out_png_artifact = os.path.join(OUT_DIR, "screenshot_owner_dashboard_mobile.png")

cmd = [
    CHROME,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    f"--window-size=412,890",
    f"--screenshot={out_png_workspace}",
    file_url,
]
subprocess.run(cmd, check=True)

import shutil
shutil.copy2(out_png_workspace, out_png_artifact)
print("Generated screenshot_owner_dashboard_mobile.png successfully!")

