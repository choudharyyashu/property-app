import os
import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

html_mobile = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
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
  top: 0;
  left: 0;
  right: 0;
  height: 280px;
  background: radial-gradient(circle at 50% -20%, #DBEAFE 0%, #EFF6FF 80%);
  pointer-events: none;
}
/* Status Bar */
.status-bar {
  position: relative;
  z-index: 10;
  height: 38px;
  padding: 10px 20px 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13.5px;
  font-weight: 700;
  color: #0F172A;
}
.status-icons {
  display: flex;
  align-items: center;
  gap: 5px;
}
/* Top App Header */
.top-header {
  position: relative;
  z-index: 10;
  padding: 6px 16px 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.hamburger-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #EFF6FF;
  border: 1px solid #DBEAFE;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 4px;
}
.hamburger-bar {
  width: 18px;
  height: 2.2px;
  background: #2163EB;
  border-radius: 2px;
}
.header-brand {
  font-size: 19px;
  font-weight: 800;
  color: #2163EB;
  letter-spacing: -0.3px;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.bell-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.bell-badge {
  position: absolute;
  top: -3px;
  right: -5px;
  background: #DC2626;
  border-radius: 9px;
  min-width: 17px;
  height: 17px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  font-size: 9.5px;
  font-weight: 900;
  padding: 0 3px;
}
.avatar-circle {
  width: 34px;
  height: 34px;
  border-radius: 17px;
  background: #2163EB;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
}

/* Scroll Area */
.scroll-area {
  flex: 1;
  overflow-y: hidden;
  padding: 0 16px 8px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
  z-index: 5;
}

/* Page Title Row */
.title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}
.title-col {
  flex: 1;
}
.page-title {
  font-size: 22px;
  font-weight: 800;
  color: #0F172A;
  letter-spacing: -0.4px;
}
.page-subtitle {
  font-size: 12.5px;
  color: #64748B;
  margin-top: 2px;
  line-height: 1.35;
}
.refresh-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  border-radius: 8px;
  padding: 6px 12px;
  color: #2163EB;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

/* 4 Financial KPI Cards (2x2 Grid) */
.kpi-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.kpi-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 12px;
  border: 1px solid #E2E8F0;
  box-shadow: 0 2px 6px rgba(20,43,85,0.04);
  display: flex;
  flex-direction: column;
}
.kpi-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.kpi-icon-box {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #DBEAFE;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #2163EB;
}
.kpi-chevron {
  width: 20px;
  height: 20px;
  border-radius: 10px;
  background: #F1F5F9;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94A3B8;
  font-size: 11px;
}
.kpi-label {
  font-size: 10px;
  font-weight: 800;
  color: #1E293B;
  letter-spacing: 0.3px;
  margin-bottom: 3px;
}
.kpi-value {
  font-size: 21px;
  font-weight: 900;
  color: #0F172A;
  letter-spacing: -0.3px;
}
.kpi-footer-row {
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.trend-pill-green {
  background: #DCFCE7;
  color: #16A34A;
  font-size: 10px;
  font-weight: 800;
  padding: 2px 5px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 2px;
}
.trend-pill-red {
  background: #FEE2E2;
  color: #DC2626;
  font-size: 10px;
  font-weight: 800;
  padding: 2px 5px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 2px;
}
.kpi-subtext {
  font-size: 10px;
  color: #64748B;
  line-height: 1.2;
}

/* Cashflow Inflow vs Outflow Glowing Chart */
.chart-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 14px 14px 10px 14px;
  border: 1px solid #E2E8F0;
  box-shadow: 0 2px 6px rgba(20,43,85,0.04);
}
.chart-header {
  margin-bottom: 8px;
}
.chart-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #0F172A;
  font-size: 14.5px;
  font-weight: 800;
}
.chart-subtitle {
  font-size: 11px;
  color: #64748B;
  margin-top: 1px;
}
.chart-legend {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10.5px;
  font-weight: 700;
  color: #475569;
}
.legend-dash-dot {
  display: flex;
  align-items: center;
  gap: 2px;
}
.legend-line {
  width: 10px;
  height: 2px;
  border-radius: 1px;
}
.legend-circle {
  width: 6px;
  height: 6px;
  border-radius: 3px;
}

.chart-body {
  display: flex;
  height: 120px;
  position: relative;
}
.y-axis {
  width: 32px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: 9px;
  color: #94A3B8;
  font-weight: 600;
  padding-bottom: 2px;
}
.plot-area {
  flex: 1;
  position: relative;
}
.grid-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 1px;
  background: #F1F5F9;
}
.x-axis-row {
  display: flex;
  justify-content: space-between;
  padding-left: 32px;
  padding-right: 4px;
  margin-top: 4px;
  font-size: 10.5px;
  color: #64748B;
  font-weight: 600;
}

/* Follow-Up Required Card */
.followup-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 14px;
  border: 1px solid #E2E8F0;
  box-shadow: 0 2px 6px rgba(20,43,85,0.04);
}
.followup-header {
  margin-bottom: 10px;
}
.followup-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14.5px;
  font-weight: 800;
  color: #0F172A;
}
.followup-subtitle {
  font-size: 11px;
  color: #64748B;
  margin-top: 1px;
}
.followup-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 0;
}
.followup-divider {
  height: 1px;
  background: #F1F5F9;
  margin: 8px 0;
}
.tenant-avatar {
  width: 36px;
  height: 36px;
  border-radius: 18px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #2163EB;
  font-size: 12.5px;
  font-weight: 800;
}
.tenant-info {
  flex: 1;
}
.tenant-name {
  font-size: 13.5px;
  font-weight: 800;
  color: #0F172A;
}
.tenant-meta {
  font-size: 11px;
  color: #64748B;
  margin-top: 1px;
}
.late-tag {
  color: #DC2626;
  font-weight: 700;
}
.tenant-action {
  text-align: right;
}
.tenant-amount {
  font-size: 14.5px;
  font-weight: 900;
  color: #DC2626;
  margin-bottom: 2px;
}
.send-alert-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #2163EB;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

/* Bottom Tab Bar */
.bottom-tab-bar {
  height: 70px;
  background: #FFFFFF;
  border-top: 1px solid #DCE7F5;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 0 12px;
  position: relative;
  z-index: 10;
}
.tab-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  color: #64748B;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.tab-item.active {
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  color: #2163EB;
  font-weight: 800;
}
.home-indicator {
  position: absolute;
  bottom: 6px;
  left: 50%;
  transform: translateX(-50%);
  width: 134px;
  height: 4.5px;
  background: #0F172A;
  border-radius: 3px;
}
</style>
</head>
<body>
<div class="bg-sky"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>9:41</span>
  <div class="status-icons">
    <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
      <rect x="0" y="8" width="2.5" height="3" rx="0.5"/>
      <rect x="4" y="6" width="2.5" height="5" rx="0.5"/>
      <rect x="8" y="3" width="2.5" height="8" rx="0.5"/>
      <rect x="12" y="0" width="2.5" height="11" rx="0.5"/>
    </svg>
    <svg width="15" height="11" viewBox="0 0 16 12" fill="currentColor" style="margin-left:2px;">
      <path d="M8 2.5C11 2.5 13.6 3.7 15.5 5.6L8 12.5 0.5 5.6C2.4 3.7 5 2.5 8 2.5Z"/>
    </svg>
    <svg width="22" height="11" viewBox="0 0 24 12" fill="none" stroke="currentColor" stroke-width="2" style="margin-left:2px;">
      <rect x="1" y="1" width="18" height="10" rx="3"/>
      <rect x="3" y="3" width="12" height="6" rx="1.5" fill="currentColor"/>
      <path d="M21 4v4" stroke-linecap="round"/>
    </svg>
  </div>
</div>

<!-- Top Navigation -->
<div class="top-header">
  <div class="hamburger-btn">
    <div class="hamburger-bar"></div>
    <div class="hamburger-bar"></div>
    <div class="hamburger-bar"></div>
  </div>
  <div class="header-brand">WhatsLandlord</div>
  <div class="header-right">
    <div class="bell-wrap">
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="#1E293B" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
      </svg>
      <div class="bell-badge">11</div>
    </div>
    <div class="avatar-circle">
      <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/>
      </svg>
    </div>
  </div>
</div>

<!-- Scroll Area -->
<div class="scroll-area">
  <!-- Title and Refresh -->
  <div class="title-row">
    <div class="title-col">
      <div class="page-title">Cashflow & Collections</div>
      <div class="page-subtitle">Monitor tenant rent receipts, owner distribution payouts, and vendor repair payments.</div>
    </div>
    <div class="refresh-btn">
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#2163EB" stroke-width="2.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
      </svg>
      <span>Refresh</span>
    </div>
  </div>

  <!-- 4 KPI Cards (2x2 Grid) -->
  <div class="kpi-grid">
    <!-- Card 1 -->
    <div class="kpi-card">
      <div class="kpi-header-row">
        <div class="kpi-icon-box">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div class="kpi-chevron">&gt;</div>
      </div>
      <div class="kpi-label">TENANT COLLECTIONS</div>
      <div class="kpi-value">$7,500</div>
      <div class="kpi-footer-row">
        <div class="trend-pill-green">&#8599; +12.4%</div>
        <div class="kpi-subtext">Gross rent inflow this month</div>
      </div>
    </div>

    <!-- Card 2 -->
    <div class="kpi-card">
      <div class="kpi-header-row">
        <div class="kpi-icon-box">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
            <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z"/>
            <path fill-rule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div class="kpi-chevron">&gt;</div>
      </div>
      <div class="kpi-label">TENANT OVERDUE BALANCE</div>
      <div class="kpi-value">$0</div>
      <div class="kpi-footer-row">
        <div class="trend-pill-red">&#8600; -8.5%</div>
        <div class="kpi-subtext">Pending follow-up accounts</div>
      </div>
    </div>

    <!-- Card 3 -->
    <div class="kpi-card">
      <div class="kpi-header-row">
        <div class="kpi-icon-box">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div class="kpi-chevron">&gt;</div>
      </div>
      <div class="kpi-label">OWNER PAYOUTS</div>
      <div class="kpi-value">$5,400</div>
      <div style="font-size:10.5px; color:#64748B; margin-top:6px;">Distributions processed</div>
    </div>

    <!-- Card 4 -->
    <div class="kpi-card">
      <div class="kpi-header-row">
        <div class="kpi-icon-box">
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd"/>
          </svg>
        </div>
        <div class="kpi-chevron">&gt;</div>
      </div>
      <div class="kpi-label">MAINTENANCE EXPENSES</div>
      <div class="kpi-value">$750</div>
      <div style="font-size:10.5px; color:#64748B; margin-top:6px;">Invoices paid to vendors</div>
    </div>
  </div>

  <!-- Cashflow Inflow vs Outflow Glowing Chart -->
  <div class="chart-card">
    <div class="chart-header">
      <div class="chart-title-row">
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#2163EB" stroke-width="2.2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
        </svg>
        <span>Cashflow Inflow vs Outflow</span>
      </div>
      <div class="chart-subtitle">Comparison of monthly rent collected vs payouts and expenses</div>
    </div>

    <div class="chart-legend">
      <div class="legend-item">
        <div class="legend-dash-dot">
          <div class="legend-line" style="background:#0284C7;"></div>
          <div class="legend-circle" style="background:#0284C7;"></div>
          <div class="legend-line" style="background:#0284C7;"></div>
        </div>
        <span>Inflow (Rent)</span>
      </div>
      <div class="legend-item">
        <div class="legend-dash-dot">
          <div class="legend-line" style="background:#1E3A8A;"></div>
          <div class="legend-circle" style="background:#1E3A8A;"></div>
          <div class="legend-line" style="background:#1E3A8A;"></div>
        </div>
        <span>Outflow (Payouts)</span>
      </div>
    </div>

    <div class="chart-body">
      <div class="y-axis">
        <div>200k</div>
        <div>150k</div>
        <div>100k</div>
        <div>50k</div>
        <div>0</div>
      </div>
      <div class="plot-area">
        <div class="grid-line" style="top:0%;"></div>
        <div class="grid-line" style="top:25%;"></div>
        <div class="grid-line" style="top:50%;"></div>
        <div class="grid-line" style="top:75%;"></div>
        <div class="grid-line" style="top:100%;"></div>

        <svg viewBox="0 0 340 120" style="width:100%; height:120px; position:absolute; left:0; top:0; overflow:visible;">
          <defs>
            <linearGradient id="chartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#0284C7" stop-opacity="0.32"/>
              <stop offset="70%" stop-color="#38BDF8" stop-opacity="0.10"/>
              <stop offset="100%" stop-color="#EFF6FF" stop-opacity="0.0"/>
            </linearGradient>
          </defs>

          <!-- Gradient Area Under Inflow -->
          <path d="M 15 36 C 60 32, 120 27, 170 25 C 220 23, 250 27, 275 52 C 295 90, 310 115, 330 118 L 330 120 L 15 120 Z" fill="url(#chartGrad)"/>

          <!-- Outflow Curve (Dark Navy) -->
          <path d="M 15 46 C 60 42, 120 37, 170 35 C 220 33, 250 40, 275 65 C 295 98, 310 118, 330 120" fill="none" stroke="#1E3A8A" stroke-width="2.2" stroke-linecap="round"/>

          <!-- Inflow Curve (Bright Blue) -->
          <path d="M 15 36 C 60 32, 120 27, 170 25 C 220 23, 250 27, 275 52 C 295 90, 310 115, 330 118" fill="none" stroke="#0284C7" stroke-width="2.4" stroke-linecap="round"/>

          <!-- Inflow Data Dots -->
          <circle cx="15" cy="36" r="3.5" fill="#0284C7" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="78" cy="32" r="3.5" fill="#0284C7" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="142" cy="27" r="3.5" fill="#0284C7" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="205" cy="25" r="3.5" fill="#0284C7" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="268" cy="112" r="3.5" fill="#0284C7" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="330" cy="118" r="3.5" fill="#0284C7" stroke="#FFFFFF" stroke-width="1.5"/>

          <!-- Outflow Data Dots -->
          <circle cx="15" cy="46" r="3" fill="#1E3A8A" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="78" cy="41" r="3" fill="#1E3A8A" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="142" cy="36" r="3" fill="#1E3A8A" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="205" cy="35" r="3" fill="#1E3A8A" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="268" cy="115" r="3" fill="#1E3A8A" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="330" cy="120" r="3" fill="#1E3A8A" stroke="#FFFFFF" stroke-width="1.5"/>
        </svg>
      </div>
    </div>

    <div class="x-axis-row">
      <span>Jun</span>
      <span>Jul</span>
      <span>Aug</span>
      <span>Sep</span>
      <span>Oct</span>
      <span>Nov</span>
    </div>
  </div>

  <!-- Follow-Up Required Card -->
  <div class="followup-card">
    <div class="followup-header">
      <div class="followup-title-row">
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#2163EB" stroke-width="2.2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
        </svg>
        <span>Follow-Up Required</span>
      </div>
      <div class="followup-subtitle">Tenants with outstanding balances requiring contact</div>
    </div>

    <!-- Tenant 1: Robert Johnson -->
    <div class="followup-item">
      <div class="tenant-avatar">RJ</div>
      <div class="tenant-info">
        <div class="tenant-name">Robert Johnson</div>
        <div class="tenant-meta">Unit 205 • <span class="late-tag">12 days late</span></div>
      </div>
      <div class="tenant-action">
        <div class="tenant-amount">$1,450</div>
        <div class="send-alert-btn">
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
          </svg>
          <span>Send Alert</span>
        </div>
      </div>
    </div>

    <div class="followup-divider"></div>

    <!-- Tenant 2: Emily Davis -->
    <div class="followup-item">
      <div class="tenant-avatar">ED</div>
      <div class="tenant-info">
        <div class="tenant-name">Emily Davis</div>
        <div class="tenant-meta">Unit 104 • <span class="late-tag">8 days late</span></div>
      </div>
      <div class="tenant-action">
        <div class="tenant-amount">$850</div>
        <div class="send-alert-btn">
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
          </svg>
          <span>Send Alert</span>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Bottom Navigation Bar -->
<div class="bottom-tab-bar">
  <!-- Tab 1: Dashboard -->
  <div class="tab-item active">
    <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20">
      <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/>
    </svg>
    <span>Dashboard</span>
  </div>

  <!-- Tab 2: Invoices -->
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
    </svg>
    <span>Invoices</span>
  </div>

  <!-- Tab 3: Maintenance -->
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
      <path stroke-linecap="round" stroke-linejoin="round" d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z"/>
    </svg>
    <span>Maintenance</span>
  </div>

  <!-- Tab 4: Reports -->
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
      <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
    </svg>
    <span>Reports</span>
  </div>

  <div class="home-indicator"></div>
</div>
</body>
</html>
"""

with open('collection_dashboard_capture.html', 'w', encoding='utf-8') as f:
    f.write(html_mobile)

print("Wrote collection_dashboard_capture.html")

file_url = 'file:///' + os.path.abspath('collection_dashboard_capture.html').replace('\\', '/')
out_png_workspace = os.path.abspath('screenshot_collection_dashboard_mobile.png')
out_png_artifact = os.path.join(OUT_DIR, 'screenshot_collection_dashboard_mobile.png')

cmd = [
    CHROME,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=412,890',
    f'--screenshot={out_png_workspace}',
    file_url,
]
print("Capturing screenshot_collection_dashboard_mobile.png...")
subprocess.run(cmd, check=True)
shutil.copy2(out_png_workspace, out_png_artifact)
print("Captured and copied:", out_png_workspace)

# 2. Invoices Tab HTML
html_invoices = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
body { width: 412px; height: 890px; margin: 0; padding: 0; overflow: hidden; background: #EFF6FF; position: relative; display: flex; flex-direction: column; }
.bg-sky { position: absolute; top: 0; left: 0; right: 0; height: 260px; background: radial-gradient(circle at 50% -20%, #DBEAFE 0%, #EFF6FF 80%); pointer-events: none; }
.status-bar { height: 38px; padding: 10px 20px 0 20px; display: flex; justify-content: space-between; align-items: center; font-size: 13.5px; font-weight: 700; color: #0F172A; }
.top-header { padding: 6px 16px 10px 16px; display: flex; justify-content: space-between; align-items: center; }
.hamburger-btn { width: 38px; height: 38px; border-radius: 10px; background: #EFF6FF; border: 1px solid #DBEAFE; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 4px; }
.hamburger-bar { width: 18px; height: 2.2px; background: #2163EB; border-radius: 2px; }
.header-brand { font-size: 19px; font-weight: 800; color: #2163EB; letter-spacing: -0.3px; }
.avatar-circle { width: 34px; height: 34px; border-radius: 17px; background: #2163EB; display: flex; align-items: center; justify-content: center; color: #FFFFFF; }
.scroll-area { flex: 1; padding: 0 16px 8px 16px; display: flex; flex-direction: column; gap: 10px; }
.search-box { display: flex; align-items: center; gap: 8px; background: #FFFFFF; border: 1px solid #DCE7F5; border-radius: 12px; padding: 10px 14px; box-shadow: 0 2px 6px rgba(0,0,0,0.02); }
.search-input { border: none; outline: none; font-size: 13px; color: #0F172A; flex: 1; }
.chips-row { display: flex; gap: 8px; overflow-x: hidden; }
.chip { padding: 6px 12px; border-radius: 20px; background: #FFFFFF; border: 1px solid #DCE7F5; font-size: 11.5px; font-weight: 600; color: #172B4D; }
.chip.active { background: #2163EB; border-color: #2163EB; color: #FFFFFF; font-weight: 700; }
.queue-header { font-size: 11px; font-weight: 800; color: #64748B; letter-spacing: 0.5px; margin-top: 4px; }
.inv-card { background: #FFFFFF; border-radius: 14px; padding: 12px 14px; border: 1px solid #DCE7F5; box-shadow: 0 2px 6px rgba(20,43,85,0.03); display: flex; flex-direction: column; gap: 8px; }
.inv-top { display: flex; justify-content: space-between; align-items: flex-start; }
.inv-name { font-size: 14px; font-weight: 800; color: #0F172A; }
.inv-unit { font-size: 11.5px; color: #64748B; margin-top: 1px; }
.inv-badge { padding: 3px 8px; border-radius: 6px; font-size: 10px; font-weight: 800; }
.badge-demand { background: #FFEDD5; color: #EA580C; border: 1px solid #FDBA74; }
.badge-remind { background: #FEF3C7; color: #D97706; border: 1px solid #FDE68A; }
.badge-grace { background: #EFF6FF; color: #2563EB; border: 1px solid #BFDBFE; }
.inv-balance-box { display: flex; justify-content: space-between; align-items: center; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 10px; }
.inv-bal-lbl { font-size: 9px; font-weight: 700; color: #64748B; }
.inv-bal-val { font-size: 15px; font-weight: 900; color: #DC2626; margin-top: 1px; }
.inv-days-pill { display: flex; align-items: center; gap: 4px; background: #FEE2E2; color: #DC2626; padding: 3px 7px; border-radius: 5px; font-size: 10.5px; font-weight: 700; }
.inv-actions { display: flex; gap: 8px; }
.btn-wa { flex: 1; display: flex; align-items: center; justify-content: center; gap: 5px; background: #ECFDF5; border: 1px solid #A7F3D0; color: #059669; border-radius: 8px; padding: 8px 0; font-size: 11.5px; font-weight: 700; }
.btn-pay { flex: 1; display: flex; align-items: center; justify-content: center; gap: 5px; background: #2163EB; color: #FFFFFF; border-radius: 8px; padding: 8px 0; font-size: 11.5px; font-weight: 700; }
.bottom-tab-bar { height: 70px; background: #FFFFFF; border-top: 1px solid #DCE7F5; display: flex; justify-content: space-around; align-items: center; padding: 0 12px; }
.tab-item { display: flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 20px; color: #64748B; font-size: 11.5px; font-weight: 600; }
.tab-item.active { background: #EFF6FF; border: 1px solid #BFDBFE; color: #2163EB; font-weight: 800; }
.home-indicator { position: absolute; bottom: 6px; left: 50%; transform: translateX(-50%); width: 134px; height: 4.5px; background: #0F172A; border-radius: 3px; }
</style>
</head>
<body>
<div class="bg-sky"></div>
<div class="status-bar">
  <span>9:41</span>
  <span>...</span>
</div>
<div class="top-header">
  <div class="hamburger-btn">
    <div class="hamburger-bar"></div>
    <div class="hamburger-bar"></div>
    <div class="hamburger-bar"></div>
  </div>
  <div class="header-brand">WhatsLandlord</div>
  <div class="avatar-circle">
    <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/></svg>
  </div>
</div>

<div class="scroll-area">
  <div class="search-box">
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#2163EB" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
    <input class="search-input" placeholder="Search by tenant, unit, or property...">
  </div>

  <div class="chips-row">
    <div class="chip active">All Accounts</div>
    <div class="chip">1 - 30 Days</div>
    <div class="chip">31 - 60 Days</div>
    <div class="chip">60+ Days</div>
  </div>

  <div class="queue-header">ACTIVE COLLECTIONS QUEUE (3)</div>

  <!-- Card 1 -->
  <div class="inv-card">
    <div class="inv-top">
      <div>
        <div class="inv-name">Robert Johnson</div>
        <div class="inv-unit">Unit 205 • Sunset Villas</div>
      </div>
      <div class="inv-badge badge-remind">Reminder Sent</div>
    </div>
    <div class="inv-balance-box">
      <div>
        <div class="inv-bal-lbl">OVERDUE BALANCE</div>
        <div class="inv-bal-val">$1,450</div>
      </div>
      <div class="inv-days-pill">12 Days Past Due</div>
    </div>
    <div class="inv-actions">
      <div class="btn-wa">WhatsApp Notice</div>
      <div class="btn-pay">Record Payment</div>
    </div>
  </div>

  <!-- Card 2 -->
  <div class="inv-card">
    <div class="inv-top">
      <div>
        <div class="inv-name">Emily Davis</div>
        <div class="inv-unit">Unit 104 • Apex Heights</div>
      </div>
      <div class="inv-badge badge-grace">Grace Period</div>
    </div>
    <div class="inv-balance-box">
      <div>
        <div class="inv-bal-lbl">OVERDUE BALANCE</div>
        <div class="inv-bal-val">$850</div>
      </div>
      <div class="inv-days-pill">8 Days Past Due</div>
    </div>
    <div class="inv-actions">
      <div class="btn-wa">WhatsApp Notice</div>
      <div class="btn-pay">Record Payment</div>
    </div>
  </div>

  <!-- Card 3 -->
  <div class="inv-card">
    <div class="inv-top">
      <div>
        <div class="inv-name">Sarah Jenkins</div>
        <div class="inv-unit">Unit 404 • Skyline Metro Lofts</div>
      </div>
      <div class="inv-badge badge-demand">Demand Notice</div>
    </div>
    <div class="inv-balance-box">
      <div>
        <div class="inv-bal-lbl">OVERDUE BALANCE</div>
        <div class="inv-bal-val">$2,200</div>
      </div>
      <div class="inv-days-pill">38 Days Past Due</div>
    </div>
    <div class="inv-actions">
      <div class="btn-wa">WhatsApp Notice</div>
      <div class="btn-pay">Record Payment</div>
    </div>
  </div>
</div>

<div class="bottom-tab-bar">
  <div class="tab-item">
    <span>Dashboard</span>
  </div>
  <div class="tab-item active">
    <span>Invoices</span>
  </div>
  <div class="tab-item">
    <span>Maintenance</span>
  </div>
  <div class="tab-item">
    <span>Reports</span>
  </div>
  <div class="home-indicator"></div>
</div>
</body>
</html>
"""

with open('collection_invoices_capture.html', 'w', encoding='utf-8') as f:
    f.write(html_invoices)

file_url_inv = 'file:///' + os.path.abspath('collection_invoices_capture.html').replace('\\', '/')
out_png_inv_ws = os.path.abspath('screenshot_collection_invoices.png')
out_png_inv_art = os.path.join(OUT_DIR, 'screenshot_collection_invoices.png')

cmd_inv = [
    CHROME,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=412,890',
    f'--screenshot={out_png_inv_ws}',
    file_url_inv,
]
print("Capturing screenshot_collection_invoices.png...")
subprocess.run(cmd_inv, check=True)
shutil.copy2(out_png_inv_ws, out_png_inv_art)
print("Captured and copied invoices screen!")
