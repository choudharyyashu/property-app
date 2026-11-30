import os
import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

# 1. Dashboard with 5 tabs: Dashboard, Invoices, Payments, Ledger, More
html_dashboard = """<!DOCTYPE html>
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
  background: #1677F9;
  border-radius: 2px;
}
.header-brand {
  font-size: 19px;
  font-weight: 800;
  color: #102A5C;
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
  font-size: 10px;
  font-weight: 800;
  border: 2px solid #EFF6FF;
}
.avatar-circle {
  width: 36px;
  height: 36px;
  border-radius: 18px;
  background: #1677F9;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  box-shadow: 0 2px 6px rgba(22, 119, 249, 0.35);
}
.scroll-body {
  flex: 1;
  overflow-y: auto;
  padding: 4px 16px 85px 16px;
  position: relative;
  z-index: 5;
}
.title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 14px;
}
.page-title {
  font-size: 24px;
  font-weight: 800;
  color: #102A5C;
  letter-spacing: -0.4px;
  margin-bottom: 4px;
}
.page-subtitle {
  font-size: 12.5px;
  color: #64748B;
  line-height: 1.35;
  max-width: 260px;
}
.refresh-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  padding: 6px 12px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 700;
  color: #1677F9;
}
.kpi-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}
.kpi-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 14px;
  box-shadow: 0 4px 14px rgba(16, 42, 92, 0.05);
  border: 1px solid #E2E8F0;
  display: flex;
  flex-direction: column;
}
.kpi-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.kpi-icon-box {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.kpi-label {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.6px;
  color: #102A5C;
  text-transform: uppercase;
  margin-bottom: 4px;
}
.kpi-value {
  font-size: 22px;
  font-weight: 800;
  color: #102A5C;
  letter-spacing: -0.5px;
  margin-bottom: 8px;
}
.kpi-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 3px 6px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  width: fit-content;
}
.badge-green { background: #DCFCE7; color: #16A34A; }
.badge-red { background: #FEE2E2; color: #DC2626; }
.kpi-subtext {
  font-size: 10px;
  color: #64748B;
  margin-top: 4px;
}
.chart-card {
  background: #FFFFFF;
  border-radius: 18px;
  padding: 16px;
  box-shadow: 0 4px 14px rgba(16, 42, 92, 0.05);
  border: 1px solid #E2E8F0;
  margin-bottom: 16px;
}
.chart-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 2px;
}
.chart-title {
  font-size: 15px;
  font-weight: 800;
  color: #102A5C;
}
.chart-subtitle {
  font-size: 11px;
  color: #64748B;
  margin-bottom: 14px;
}
.chart-legend {
  display: flex;
  gap: 14px;
  margin-bottom: 12px;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 700;
}
.legend-dot-blue { width: 8px; height: 8px; border-radius: 4px; background: #1677F9; }
.legend-dot-navy { width: 8px; height: 8px; border-radius: 4px; background: #102A5C; }
.chart-svg-wrap {
  width: 100%;
  height: 120px;
}
.followup-card {
  background: #FFFFFF;
  border-radius: 18px;
  padding: 14px;
  box-shadow: 0 4px 14px rgba(16, 42, 92, 0.05);
  border: 1px solid #E2E8F0;
}
.followup-header {
  margin-bottom: 10px;
}
.followup-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 800;
  color: #102A5C;
  margin-bottom: 2px;
}
.followup-subtitle {
  font-size: 11px;
  color: #64748B;
}
.followup-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
}
.tenant-avatar {
  width: 36px;
  height: 36px;
  border-radius: 18px;
  background: #EFF6FF;
  color: #1677F9;
  font-weight: 800;
  font-size: 12.5px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
  border: 1px solid #DBEAFE;
}
.tenant-info {
  flex: 1;
}
.tenant-name {
  font-size: 13.5px;
  font-weight: 700;
  color: #102A5C;
}
.tenant-meta {
  font-size: 11px;
  color: #64748B;
}
.late-tag {
  color: #DC2626;
  font-weight: 700;
}
.tenant-action {
  text-align: right;
}
.tenant-amount {
  font-size: 15px;
  font-weight: 800;
  color: #DC2626;
  margin-bottom: 2px;
}
.send-alert-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #1677F9;
  font-size: 11px;
  font-weight: 700;
}
.followup-divider {
  height: 1px;
  background: #F1F5F9;
  margin: 4px 0;
}

/* BOTTOM NAVIGATION BAR: 5 TABS MATCHING USER REQUIREMENT */
.bottom-tab-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: #FFFFFF;
  border-top: 1px solid #DCE7F5;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 0 4px 8px 4px;
  z-index: 50;
  box-shadow: 0 -3px 14px rgba(16, 42, 92, 0.05);
}
.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex: 1;
  color: #64748B;
  font-size: 11px;
  font-weight: 600;
  padding: 6px 0;
}
.tab-item.active {
  color: #1677F9;
  font-weight: 800;
}
.tab-item.active svg {
  color: #1677F9;
}
.home-indicator {
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
  width: 120px;
  height: 4px;
  background: #000000;
  border-radius: 2px;
}
</style>
</head>
<body>
<div class="bg-sky"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>9:41</span>
  <div class="status-icons">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L12 22l7.03-4.39C20.26 16.07 21 14.12 21 12c0-4.97-4.03-9-9-9z"/></svg>
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3c-1.65-1.66-4.34-1.66-6 0zm-4-4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13z"/></svg>
    <svg width="18" height="12" viewBox="0 0 24 14" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="1" y="1" width="19" height="12" rx="3"/><path d="M22 5v4"/></svg>
  </div>
</div>

<!-- Header -->
<div class="top-header">
  <div class="hamburger-btn">
    <div class="hamburger-bar"></div>
    <div class="hamburger-bar"></div>
    <div class="hamburger-bar"></div>
  </div>
  <div class="header-brand">WhatsLandlord</div>
  <div class="header-right">
    <div class="bell-wrap">
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="#102A5C" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
      <div class="bell-badge">11</div>
    </div>
    <div class="avatar-circle">
      <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/></svg>
    </div>
  </div>
</div>

<!-- Scroll Body -->
<div class="scroll-body">
  <div class="title-row">
    <div>
      <div class="page-title">Cashflow & Collections</div>
      <div class="page-subtitle">Monitor tenant rent receipts, owner distribution payouts, and vendor repair payments.</div>
    </div>
    <div class="refresh-btn">
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
      <span>Refresh</span>
    </div>
  </div>

  <!-- KPI Grid -->
  <div class="kpi-grid">
    <!-- Card 1 -->
    <div class="kpi-card">
      <div class="kpi-card-top">
        <div class="kpi-icon-box" style="background:#EFF6FF; color:#1677F9;">
          <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/></svg>
        </div>
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#94A3B8" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
      </div>
      <div class="kpi-label">Tenant Collections</div>
      <div class="kpi-value">$7,500</div>
      <div class="kpi-badge badge-green">↗ +12.4%</div>
      <div class="kpi-subtext">Gross rent inflow this month</div>
    </div>

    <!-- Card 2 -->
    <div class="kpi-card">
      <div class="kpi-card-top">
        <div class="kpi-icon-box" style="background:#EFF6FF; color:#1677F9;">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
        </div>
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#94A3B8" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
      </div>
      <div class="kpi-label">Tenant Overdue Balance</div>
      <div class="kpi-value">$0</div>
      <div class="kpi-badge badge-red">↘ -8.5%</div>
      <div class="kpi-subtext">Pending follow-up accounts</div>
    </div>

    <!-- Card 3 -->
    <div class="kpi-card">
      <div class="kpi-card-top">
        <div class="kpi-icon-box" style="background:#EFF6FF; color:#1677F9;">
          <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/></svg>
        </div>
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#94A3B8" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
      </div>
      <div class="kpi-label">Owner Payouts</div>
      <div class="kpi-value">$5,400</div>
      <div class="kpi-subtext">Distributions processed</div>
    </div>

    <!-- Card 4 -->
    <div class="kpi-card">
      <div class="kpi-card-top">
        <div class="kpi-icon-box" style="background:#EFF6FF; color:#1677F9;">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z"/></svg>
        </div>
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#94A3B8" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
      </div>
      <div class="kpi-label">Maintenance Expenses</div>
      <div class="kpi-value">$750</div>
      <div class="kpi-subtext">Invoices paid to vendors</div>
    </div>
  </div>

  <!-- Chart Card -->
  <div class="chart-card">
    <div class="chart-header">
      <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#1677F9" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
      <div class="chart-title">Cashflow Inflow vs Outflow</div>
    </div>
    <div class="chart-subtitle">Comparison of monthly rent collected vs payouts and expenses</div>
    <div class="chart-legend">
      <div class="legend-item"><div class="legend-dot-blue"></div><span>Inflow (Rent)</span></div>
      <div class="legend-item"><div class="legend-dot-navy"></div><span>Outflow (Payouts)</span></div>
    </div>
    <div class="chart-svg-wrap">
      <svg width="100%" height="100%" viewBox="0 0 350 120" fill="none">
        <path d="M 10 35 Q 80 32 150 25 T 250 28 Q 290 85 340 95" fill="none" stroke="#1677F9" stroke-width="3"/>
        <path d="M 10 45 Q 80 40 150 35 T 250 38 Q 290 92 340 98" fill="none" stroke="#102A5C" stroke-width="2.5"/>
        <circle cx="10" cy="35" r="4" fill="#1677F9"/>
        <circle cx="75" cy="32" r="4" fill="#1677F9"/>
        <circle cx="150" cy="25" r="4" fill="#1677F9"/>
        <circle cx="225" cy="27" r="4" fill="#1677F9"/>
        <circle cx="280" cy="85" r="4" fill="#1677F9"/>
        <circle cx="340" cy="95" r="4" fill="#1677F9"/>
        <text x="5" y="115" font-size="9" fill="#94A3B8">Jun</text>
        <text x="70" y="115" font-size="9" fill="#94A3B8">Jul</text>
        <text x="145" y="115" font-size="9" fill="#94A3B8">Aug</text>
        <text x="220" y="115" font-size="9" fill="#94A3B8">Sep</text>
        <text x="275" y="115" font-size="9" fill="#94A3B8">Oct</text>
        <text x="330" y="115" font-size="9" fill="#94A3B8">Nov</text>
      </svg>
    </div>
  </div>

  <!-- Follow-Up Required Card -->
  <div class="followup-card">
    <div class="followup-header">
      <div class="followup-title-row">
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#1677F9" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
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
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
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
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
          <span>Send Alert</span>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Bottom Navigation Bar: 5 TABS -->
<div class="bottom-tab-bar">
  <!-- Tab 1: Dashboard -->
  <div class="tab-item active">
    <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/></svg>
    <span>Dashboard</span>
  </div>

  <!-- Tab 2: Invoices -->
  <div class="tab-item">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
    <span>Invoices</span>
  </div>

  <!-- Tab 3: Payments -->
  <div class="tab-item">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
    <span>Payments</span>
  </div>

  <!-- Tab 4: Ledger -->
  <div class="tab-item">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
    <span>Ledger</span>
  </div>

  <!-- Tab 5: More -->
  <div class="tab-item">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/></svg>
    <span>More</span>
  </div>

  <div class="home-indicator"></div>
</div>
</body>
</html>
"""

# 2. More Menu Drawer Open (Exact replica of media_1793621441410_d939a705.jpg)
html_drawer = """<!DOCTYPE html>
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
  position: relative;
  background: #000000;
}
/* Backdrop background: dim the dashboard underneath */
.underlay-screen {
  position: absolute;
  top: 0;
  left: 0;
  width: 412px;
  height: 890px;
  background: #EFF6FF;
  opacity: 0.55;
  filter: blur(1px);
  pointer-events: none;
}
.underlay-header {
  padding: 44px 16px 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.underlay-hamburger {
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
.underlay-title {
  padding: 10px 16px;
  font-size: 24px;
  font-weight: 800;
  color: #102A5C;
}

/* Modal Overlay Layer */
.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  justify-content: flex-end;
  z-index: 100;
}

/* White Drawer Panel (aligned right, taking ~76% width) */
.drawer-panel {
  width: 78%;
  max-width: 340px;
  height: 100%;
  background: #FFFFFF;
  box-shadow: -6px 0 24px rgba(0, 0, 0, 0.18);
  padding: 48px 22px 36px 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

/* Top Header */
.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
}
.drawer-brand-group {
  display: flex;
  align-items: center;
  gap: 12px;
}
.drawer-shield-box {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #1677F9;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(22, 119, 249, 0.35);
}
.drawer-brand-text {
  display: flex;
  flex-direction: column;
}
.drawer-app-title {
  font-size: 18px;
  font-weight: 800;
  color: #102A5C;
  letter-spacing: -0.3px;
}
.drawer-app-role {
  font-size: 12.5px;
  font-weight: 700;
  color: #1677F9;
  margin-top: 1px;
}
.drawer-close-btn {
  width: 36px;
  height: 36px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748B;
}

/* Nav Menu List */
.drawer-menu-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}
.menu-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 16px;
  border-radius: 12px;
  text-decoration: none;
  font-size: 14.5px;
  font-weight: 600;
  color: #1E293B;
  border: 1.5px solid transparent;
}
/* Active state matching screenshot: Light blue pill with border */
.menu-item.active {
  background: #EFF6FF;
  border-color: #BFDBFE;
  color: #1677F9;
  font-weight: 700;
}
.menu-item.active svg {
  color: #1677F9;
}
.menu-item svg {
  color: #334155;
  flex-shrink: 0;
}

/* Bottom Options */
.drawer-bottom-group {
  margin-top: auto;
}
.drawer-divider {
  height: 1px;
  background: #E2E8F0;
  margin-bottom: 18px;
}
.bottom-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 8px;
  font-size: 14px;
  font-weight: 700;
}
.bottom-lang {
  color: #1677F9;
}
.bottom-lang svg {
  color: #1677F9;
}
.bottom-signout {
  color: #DC2626;
  margin-top: 4px;
}
.bottom-signout svg {
  color: #DC2626;
}
</style>
</head>
<body>
<!-- Dimmed underlay screen representing Cashflow & Collections behind the drawer -->
<div class="underlay-screen">
  <div class="underlay-header">
    <div class="underlay-hamburger">
      <div style="width:16px;height:2px;background:#1677F9;margin:2px auto;"></div>
      <div style="width:16px;height:2px;background:#1677F9;margin:2px auto;"></div>
      <div style="width:16px;height:2px;background:#1677F9;margin:2px auto;"></div>
    </div>
  </div>
  <div class="underlay-title">Cashflow & Collections</div>
  <div style="padding:16px;">
    <div style="background:#FFF;border-radius:14px;height:90px;margin-bottom:12px;"></div>
    <div style="background:#FFF;border-radius:14px;height:120px;"></div>
  </div>
</div>

<!-- Modal Overlay with Drawer on the Right -->
<div class="modal-overlay">
  <div class="drawer-panel">
    <!-- Header -->
    <div>
      <div class="drawer-header">
        <div class="drawer-brand-group">
          <div class="drawer-shield-box">
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="#FFFFFF" stroke-width="2.3">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
            </svg>
          </div>
          <div class="drawer-brand-text">
            <span class="drawer-app-title">WhatsLandlord</span>
            <span class="drawer-app-role">Collection Manager</span>
          </div>
        </div>
        <div class="drawer-close-btn">
          <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </div>
      </div>

      <!-- Navigation Menu Items -->
      <div class="drawer-menu-list">
        <!-- 1. Dashboard (ACTIVE) -->
        <div class="menu-item active">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
            <rect x="3" y="3" width="7" height="7" rx="1.5"/>
            <rect x="14" y="3" width="7" height="7" rx="1.5"/>
            <rect x="14" y="14" width="7" height="7" rx="1.5"/>
            <rect x="3" y="14" width="7" height="7" rx="1.5"/>
          </svg>
          <span>Dashboard</span>
        </div>

        <!-- 2. Tenant Invoices -->
        <div class="menu-item">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
          <span>Tenant Invoices</span>
        </div>

        <!-- 3. Payment History -->
        <div class="menu-item">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <rect x="2" y="5" width="20" height="14" rx="2"/>
            <line x1="2" y1="10" x2="22" y2="10"/>
          </svg>
          <span>Payment History</span>
        </div>

        <!-- 4. Tenant Ledger -->
        <div class="menu-item">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
          </svg>
          <span>Tenant Ledger</span>
        </div>

        <!-- 5. Profile & Security -->
        <div class="menu-item">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
          </svg>
          <span>Profile & Security</span>
        </div>
      </div>
    </div>

    <!-- Bottom Actions -->
    <div class="drawer-bottom-group">
      <div class="drawer-divider"></div>

      <div class="bottom-item bottom-lang">
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="2" y1="12" x2="22" y2="12"/>
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
        </svg>
        <span>Language: English (EN)</span>
      </div>

      <div class="bottom-item bottom-signout">
        <svg width="21" height="21" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
        </svg>
        <span>Sign Out</span>
      </div>
    </div>
  </div>
</div>
</body>
</html>
"""

with open(r"c:\Users\admin\OneDrive\Desktop\whatslandlordapp\collection_dashboard_footer_more.html", "w", encoding="utf-8") as f:
    f.write(html_dashboard)

with open(r"c:\Users\admin\OneDrive\Desktop\whatslandlordapp\collection_more_drawer_capture.html", "w", encoding="utf-8") as f:
    f.write(html_drawer)

# 3. Composite comparison HTML
html_composite = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
body {
  width: 900px;
  min-height: 940px;
  background: #E2E8F0;
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.header-badge {
  background: #FFFFFF;
  padding: 10px 24px;
  border-radius: 30px;
  box-shadow: 0 4px 12px rgba(16, 42, 92, 0.08);
  font-size: 14px;
  font-weight: 800;
  color: #1677F9;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.columns {
  display: flex;
  gap: 28px;
  justify-content: center;
}
.col-card {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.col-title {
  font-size: 14px;
  font-weight: 800;
  color: #102A5C;
  margin-bottom: 10px;
}
.phone-frame {
  width: 412px;
  height: 870px;
  border-radius: 36px;
  overflow: hidden;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.22);
  border: 4px solid #0F172A;
  background: #FFFFFF;
}
iframe {
  width: 100%;
  height: 100%;
  border: none;
}
</style>
</head>
<body>
<div class="header-badge">
  <span>✓ WHATS LANDLORD — COLLECTION MANAGER "MORE" MENU DRAWER & FOOTER IMPLEMENTED</span>
</div>
<div class="columns">
  <div class="col-card">
    <div class="col-title">1. Dashboard (5 Tabs with "More" in Footer)</div>
    <div class="phone-frame">
      <iframe src="collection_dashboard_footer_more.html"></iframe>
    </div>
  </div>
  <div class="col-card">
    <div class="col-title">2. More Menu Drawer (Tapped "More" / Hamburger)</div>
    <div class="phone-frame">
      <iframe src="collection_more_drawer_capture.html"></iframe>
    </div>
  </div>
</div>
</body>
</html>
"""

with open(r"c:\Users\admin\OneDrive\Desktop\whatslandlordapp\collection_more_composite.html", "w", encoding="utf-8") as f:
    f.write(html_composite)

print("HTML files written. Now taking screenshots...")

captures = [
    ('collection_dashboard_footer_more.html', 'screenshot_collection_dashboard_footer_more.png', '412,890'),
    ('collection_more_drawer_capture.html', 'screenshot_collection_more_drawer.png', '412,890'),
    ('collection_more_composite.html', 'screenshot_collection_more_composite.png', '920,960'),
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

print("All screenshots generated successfully.")
