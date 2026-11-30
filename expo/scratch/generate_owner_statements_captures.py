import os
import subprocess

html_main = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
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
.logo-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: linear-gradient(135deg, #1765F5 0%, #2563EB 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(23, 101, 245, 0.25);
  color: #FFFFFF;
}
.brand-title {
  font-size: 16px;
  font-weight: 800;
  color: #172B4D;
  letter-spacing: -0.3px;
}
.brand-sub {
  font-size: 10px;
  font-weight: 800;
  color: #1765F5;
  letter-spacing: 0.8px;
  text-transform: uppercase;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.icon-pill {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: 0 2px 5px rgba(20, 43, 85, 0.04);
}
.badge-dot {
  position: absolute;
  top: 7px;
  right: 7px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #EF4444;
  border: 1.5px solid #FFFFFF;
}
.lang-pill {
  padding: 6px 10px;
  border-radius: 10px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  font-size: 11.5px;
  font-weight: 800;
  color: #1765F5;
  display: flex;
  align-items: center;
  gap: 4px;
}
.avatar-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #1765F5;
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(23, 101, 245, 0.3);
}

/* Scroll Content */
.main-scroll {
  position: relative;
  z-index: 10;
  flex: 1;
  overflow-y: auto;
  padding: 6px 16px 20px 16px;
}
.main-scroll::-webkit-scrollbar { display: none; }

.page-title {
  font-size: 20px;
  font-weight: 800;
  color: #172B4D;
  letter-spacing: -0.4px;
}
.page-subtitle {
  font-size: 12.5px;
  color: #64748B;
  margin-top: 2px;
  line-height: 17px;
}

/* Meta Bar */
.meta-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  margin-bottom: 8px;
}
.counter-text {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.8px;
  color: #1765F5;
  text-transform: uppercase;
}
.active-sort-tag {
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 800;
  color: #1765F5;
}

/* Search and Controls */
.controls-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.search-box {
  flex: 1;
  display: flex;
  align-items: center;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 12px;
  padding: 9px 12px;
  gap: 8px;
  box-shadow: 0 2px 6px rgba(23, 101, 245, 0.03);
}
.search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 12.5px;
  color: #172B4D;
  background: transparent;
}
.search-input::placeholder { color: #94A3B8; }
.unfilter-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 12px;
  padding: 9px 12px;
  font-size: 12px;
  font-weight: 700;
  color: #1765F5;
  box-shadow: 0 2px 6px rgba(23, 101, 245, 0.03);
  cursor: pointer;
}

.secondary-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.view-switcher {
  display: flex;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 10px;
  padding: 3px;
  gap: 2px;
}
.view-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 7px;
  font-size: 11.5px;
  font-weight: 600;
  color: #64748B;
  cursor: pointer;
}
.view-btn.active {
  background: #1765F5;
  color: #FFFFFF;
  font-weight: 700;
}
.columns-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 10px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 700;
  color: #172B4D;
  box-shadow: 0 2px 5px rgba(20, 43, 85, 0.03);
  cursor: pointer;
}

/* 3-State Sorting Chips Bar */
.chips-section {
  margin-bottom: 12px;
}
.chips-label {
  font-size: 10.5px;
  font-weight: 800;
  color: #64748B;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  margin-bottom: 6px;
}
.chips-scroll {
  display: flex;
  gap: 7px;
  overflow-x: auto;
  padding-bottom: 4px;
}
.chips-scroll::-webkit-scrollbar { display: none; }
.chip {
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border-radius: 20px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  font-size: 11.5px;
  font-weight: 600;
  color: #172B4D;
  cursor: pointer;
}
.chip.active {
  background: #1765F5;
  border-color: #1765F5;
  color: #FFFFFF;
  font-weight: 700;
}

/* Statement Card */
.stmt-card {
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 16px;
  padding: 14px 15px;
  margin-bottom: 12px;
  box-shadow: 0 4px 14px rgba(20, 43, 85, 0.05);
}
.stmt-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 11px;
}
.period-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 800;
  color: #172B4D;
}
.prop-row {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  font-weight: 500;
  color: #64748B;
  margin-top: 3px;
}
.badge-published {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #ECFDF5;
  border: 1px solid #A7F3D0;
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 10.5px;
  font-weight: 800;
  color: #059669;
}

/* 3-Box Financial Strip */
.financial-strip {
  display: flex;
  justify-content: space-between;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  padding: 11px 12px;
  margin-bottom: 12px;
}
.fin-box {
  flex: 1;
}
.fin-box.mid { text-align: center; }
.fin-box.end { text-align: right; }
.fin-label {
  font-size: 9.5px;
  font-weight: 800;
  color: #64748B;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}
.fin-val-gross {
  font-size: 15px;
  font-weight: 800;
  color: #059669;
  margin-top: 2px;
}
.fin-val-exp {
  font-size: 15px;
  font-weight: 800;
  color: #DC2626;
  margin-top: 2px;
}
.fin-val-net {
  font-size: 15px;
  font-weight: 900;
  color: #059669;
  margin-top: 2px;
}

/* Dual Actions */
.action-row {
  display: flex;
  gap: 10px;
}
.btn-view {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 10px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  font-size: 12px;
  font-weight: 700;
  color: #1765F5;
  cursor: pointer;
}
.btn-dl {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 10px;
  background: #1765F5;
  border: 1px solid #1765F5;
  font-size: 12px;
  font-weight: 700;
  color: #FFFFFF;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(23, 101, 245, 0.25);
}

/* Pagination Bar */
.pagination-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 14px;
  padding: 10px 14px;
  margin-top: 4px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(20, 43, 85, 0.04);
}
.entries-group {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #64748B;
}
.page-size-pill {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 6px;
  background: #F8FAFC;
  border: 1px solid #DCE7F5;
  font-size: 12px;
  font-weight: 800;
  color: #172B4D;
}
.page-nav-group {
  display: flex;
  align-items: center;
  gap: 8px;
}
.page-indicator {
  font-size: 12px;
  color: #64748B;
}
.page-nav-btn {
  padding: 5px 10px;
  border-radius: 7px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  font-size: 11.5px;
  font-weight: 700;
  color: #1765F5;
  cursor: pointer;
}
.page-nav-btn.disabled {
  opacity: 0.5;
  background: #F8FAFC;
  border-color: #E2E8F0;
  color: #94A3B8;
  cursor: default;
}

/* Bottom Tab Bar */
.bottom-nav {
  position: relative;
  z-index: 10;
  height: 64px;
  background: #FFFFFF;
  border-top: 1px solid #DCE7F5;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 0 10px;
  box-shadow: 0 -4px 16px rgba(20, 43, 85, 0.04);
}
.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  font-weight: 700;
  color: #64748B;
  cursor: pointer;
}
.nav-item.active {
  color: #1765F5;
}
</style>
</head>
<body>
<div class="bg-sky"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>9:41</span>
  <div style="display:flex; align-items:center; gap:5px;">
    <span>5G</span>
    <svg width="18" height="12" viewBox="0 0 24 14" fill="#172B4D"><rect x="0" y="0" width="20" height="14" rx="3" fill="none" stroke="#172B4D" stroke-width="2"/><rect x="2" y="2" width="14" height="10" rx="1.5" fill="#172B4D"/><circle cx="22" cy="7" r="1.5" fill="#172B4D"/></svg>
  </div>
</div>

<!-- Mobile Header Bar -->
<div class="header-bar">
  <div class="brand-group">
    <div class="logo-icon">
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
    </div>
    <div>
      <div class="brand-title">WhatsLandlord</div>
      <div class="brand-sub">OWNER PORTAL</div>
    </div>
  </div>
  <div class="header-actions">
    <div class="lang-pill">
      <span>EN</span>
      <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
    </div>
    <div class="icon-pill">
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#172B4D"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
      <div class="badge-dot"></div>
    </div>
    <div class="avatar-circle">OW</div>
  </div>
</div>

<!-- Main Scroll Content -->
<div class="main-scroll">
  <div class="page-title">Owner Financial Statements</div>
  <div class="page-subtitle">Verify monthly generated property distributions, net profits, and period statements.</div>

  <!-- Meta Counter Bar -->
  <div class="meta-bar">
    <span class="counter-text">SHOWING 8 FINANCIAL STATEMENTS</span>
    <span class="active-sort-tag">GROSS REVENUE (ASC ▲)</span>
  </div>

  <!-- Search and Unfilter Bar -->
  <div class="controls-row">
    <div class="search-box">
      <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
      <input class="search-input" value="Property 1" placeholder="Search statements by property location..." />
      <svg width="16" height="16" fill="#94A3B8" viewBox="0 0 24 24"><path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z"/></svg>
    </div>
    <div class="unfilter-btn">
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
      <span>Unfilter</span>
    </div>
  </div>

  <!-- Secondary Controls -->
  <div class="secondary-controls">
    <div class="view-switcher">
      <div class="view-btn active">
        <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
        <span>Cards</span>
      </div>
      <div class="view-btn">
        <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
        <span>Table</span>
      </div>
    </div>
    <div class="columns-btn">
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/></svg>
      <span>Columns</span>
    </div>
  </div>

  <!-- 3-State Sorting Chips Bar -->
  <div class="chips-section">
    <div class="chips-label">SORT BY (TAP 3-STATE: ASC / DESC / DEFAULT):</div>
    <div class="chips-scroll">
      <div class="chip"><span>Period</span><span>⇅</span></div>
      <div class="chip"><span>Property</span><span>⇅</span></div>
      <div class="chip active">
        <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 15l7-7 7 7"/></svg>
        <span>Gross Income</span>
        <span>▲</span>
      </div>
      <div class="chip"><span>Expenses</span><span>⇅</span></div>
      <div class="chip"><span>Net Payout</span><span>⇅</span></div>
      <div class="chip"><span>Status</span><span>⇅</span></div>
    </div>
  </div>

  <!-- Statement Card 1 -->
  <div class="stmt-card">
    <div class="stmt-card-header">
      <div>
        <div class="period-row">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
          <span>October 2026</span>
        </div>
        <div class="prop-row">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#64748B"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
          <span>Property 1</span>
        </div>
      </div>
      <div class="badge-published">
        <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="#059669"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
        <span>Published</span>
      </div>
    </div>

    <!-- 3-Box Financial Breakdown -->
    <div class="financial-strip">
      <div class="fin-box">
        <div class="fin-label">Gross Income</div>
        <div class="fin-val-gross">+$7,000</div>
      </div>
      <div class="fin-box mid">
        <div class="fin-label">Total Expenses</div>
        <div class="fin-val-exp">-$1,450</div>
      </div>
      <div class="fin-box end">
        <div class="fin-label">Net Distribution</div>
        <div class="fin-val-net">+$4,990</div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="action-row">
      <div class="btn-view">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
        <span>View Detail</span>
      </div>
      <div class="btn-dl">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="#FFFFFF"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
        <span>Download PDF</span>
      </div>
    </div>
  </div>

  <!-- Statement Card 2 -->
  <div class="stmt-card">
    <div class="stmt-card-header">
      <div>
        <div class="period-row">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
          <span>October 2026</span>
        </div>
        <div class="prop-row">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#64748B"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
          <span>Sunset Gardens</span>
        </div>
      </div>
      <div class="badge-published">
        <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="#059669"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
        <span>Published</span>
      </div>
    </div>

    <!-- 3-Box Financial Breakdown -->
    <div class="financial-strip">
      <div class="fin-box">
        <div class="fin-label">Gross Income</div>
        <div class="fin-val-gross">+$8,500</div>
      </div>
      <div class="fin-box mid">
        <div class="fin-label">Total Expenses</div>
        <div class="fin-val-exp">-$1,800</div>
      </div>
      <div class="fin-box end">
        <div class="fin-label">Net Distribution</div>
        <div class="fin-val-net">+$6,020</div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="action-row">
      <div class="btn-view">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
        <span>View Detail</span>
      </div>
      <div class="btn-dl">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="#FFFFFF"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
        <span>Download PDF</span>
      </div>
    </div>
  </div>

  <!-- Pagination Bar -->
  <div class="pagination-bar">
    <div class="entries-group">
      <span>Show</span>
      <div class="page-size-pill">
        <span>5</span>
        <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
      </div>
      <span>entries</span>
    </div>
    <div class="page-nav-group">
      <span class="page-indicator">Page <b style="color:#172B4D">1</b> of 2</span>
      <div class="page-nav-btn disabled">Previous</div>
      <div class="page-nav-btn">Next</div>
    </div>
  </div>
</div>

<!-- Bottom Navigation Bar -->
<div class="bottom-nav">
  <div class="nav-item">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
    <span>Home</span>
  </div>
  <div class="nav-item">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
    <span>Properties</span>
  </div>
  <div class="nav-item">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
    <span>Financials</span>
  </div>
  <div class="nav-item active">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
    <span style="font-weight:800; color:#1765F5;">Statements</span>
  </div>
  <div class="nav-item">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
    <span>More</span>
  </div>
</div>
</body>
</html>"""

# 2. SCREENSHOT 2: INVESTOR STATEMENT REPORT MODAL
html_modal = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
body {
  width: 412px;
  height: 890px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-card {
  width: 372px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 20px;
  padding: 22px;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.22);
  display: flex;
  flex-direction: column;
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
  letter-spacing: -0.3px;
}
.modal-sub {
  font-size: 13px;
  color: #64748B;
  margin-top: 3px;
}
.close-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748B;
  cursor: pointer;
}

/* Status & Asset Banner */
.asset-banner {
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  padding: 12px 14px;
  margin-bottom: 14px;
}
.asset-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.asset-name {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 14.5px;
  font-weight: 800;
  color: #172B4D;
}
.badge-pub {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #ECFDF5;
  border: 1px solid #A7F3D0;
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 11px;
  font-weight: 800;
  color: #059669;
}
.asset-sub-row {
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: #64748B;
}

/* 3 Financial Rows Card */
.fin-breakdown-card {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  padding: 6px 14px;
  margin-bottom: 14px;
}
.fin-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 9px 0;
  border-bottom: 1px solid #F1F5F9;
}
.fin-row:last-child { border-bottom: none; }
.fin-label-text {
  font-size: 13px;
  font-weight: 600;
  color: #172B4D;
}
.fin-val-green {
  font-size: 15px;
  font-weight: 800;
  color: #059669;
}
.fin-val-red {
  font-size: 15px;
  font-weight: 800;
  color: #DC2626;
}

/* Highlighted Payout Box */
.payout-card {
  background: #ECFDF5;
  border: 1.5px solid #A7F3D0;
  border-radius: 14px;
  padding: 13px 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}
.payout-label {
  font-size: 11.5px;
  font-weight: 800;
  color: #059669;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}
.payout-note {
  font-size: 11px;
  color: #64748B;
  margin-top: 2px;
}
.payout-val {
  font-size: 20px;
  font-weight: 900;
  color: #059669;
}

/* 3 Modal Action Buttons */
.modal-actions {
  display: flex;
  gap: 8px;
}
.btn-m-close {
  flex: 1;
  padding: 10px 0;
  border-radius: 10px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  font-size: 13px;
  font-weight: 700;
  color: #64748B;
  text-align: center;
  cursor: pointer;
}
.btn-m-print {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 14px;
  border-radius: 10px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  font-size: 13px;
  font-weight: 700;
  color: #1765F5;
  cursor: pointer;
}
.btn-m-dl {
  flex: 1.3;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 0;
  border-radius: 10px;
  background: #1765F5;
  border: 1px solid #1765F5;
  font-size: 13px;
  font-weight: 700;
  color: #FFFFFF;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(23, 101, 245, 0.25);
}
</style>
</head>
<body>
<div class="modal-card">
  <!-- Header -->
  <div class="modal-header">
    <div>
      <div class="modal-title">Investor Statement Report</div>
      <div class="modal-sub">Statement Sheet • October 2026</div>
    </div>
    <div class="close-btn">
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
    </div>
  </div>

  <!-- Status and Managed Asset Banner -->
  <div class="asset-banner">
    <div class="asset-top-row">
      <div class="asset-name">
        <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
        <span>Property 1</span>
      </div>
      <div class="badge-pub">
        <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="#059669"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
        <span>Published</span>
      </div>
    </div>
    <div class="asset-sub-row">
      <span>STATEMENT PERIOD: <b style="color:#172B4D">October 2026</b></span>
      <span>Audit Date: 2026-11-01</span>
    </div>
  </div>

  <!-- 3 Clearly Separated Financial Rows -->
  <div class="fin-breakdown-card">
    <div class="fin-row">
      <span class="fin-label-text">Operating Revenues</span>
      <span class="fin-val-green">+$7,000</span>
    </div>
    <div class="fin-row">
      <span class="fin-label-text">Operating Expenses</span>
      <span class="fin-val-red">-$1,450</span>
    </div>
    <div class="fin-row">
      <span style="font-size:12.5px; color:#64748B;">Management Fee (8%)</span>
      <span style="font-size:13.5px; font-weight:700; color:#DC2626;">-$560</span>
    </div>
  </div>

  <!-- Net Distribution Payout Highlighted -->
  <div class="payout-card">
    <div>
      <div class="payout-label">Net Distribution Payout</div>
      <div class="payout-note">Direct deposit scheduled to portfolio bank account</div>
    </div>
    <div class="payout-val">+$4,990</div>
  </div>

  <!-- 3 Action Buttons -->
  <div class="modal-actions">
    <div class="btn-m-close">Close</div>
    <div class="btn-m-print">
      <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
      <span>Print</span>
    </div>
    <div class="btn-m-dl">
      <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="#FFFFFF"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
      <span>Download PDF</span>
    </div>
  </div>
</div>
</body>
</html>"""

# 3. SCREENSHOT 3: TOGGLE STATEMENT COLUMNS MODAL
html_cols = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
body {
  width: 412px;
  height: 890px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-card {
  width: 350px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.22);
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 14px;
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
.close-btn {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748B;
  cursor: pointer;
}
.col-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-radius: 10px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  margin-bottom: 8px;
  cursor: pointer;
}
.col-left {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  font-weight: 700;
  color: #172B4D;
}
.btn-save-cols {
  background: #1765F5;
  color: #FFFFFF;
  border-radius: 10px;
  padding: 12px 0;
  text-align: center;
  font-size: 13.5px;
  font-weight: 700;
  margin-top: 14px;
  box-shadow: 0 4px 10px rgba(23, 101, 245, 0.25);
  cursor: pointer;
}
</style>
</head>
<body>
<div class="modal-card">
  <div class="modal-header">
    <div>
      <div class="modal-title">Toggle Statement Columns</div>
      <div class="modal-sub">Select columns to display in financial statements</div>
    </div>
    <div class="close-btn">
      <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
    </div>
  </div>

  <div class="col-item">
    <div class="col-left">
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
      <span>STATEMENT PERIOD</span>
    </div>
    <svg width="20" height="20" fill="#1765F5" viewBox="0 0 24 24"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
  </div>

  <div class="col-item">
    <div class="col-left">
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
      <span>PROPERTY LOCATION</span>
    </div>
    <svg width="20" height="20" fill="#1765F5" viewBox="0 0 24 24"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
  </div>

  <div class="col-item">
    <div class="col-left">
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
      <span>GROSS INCOME</span>
    </div>
    <svg width="20" height="20" fill="#1765F5" viewBox="0 0 24 24"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
  </div>

  <div class="col-item">
    <div class="col-left">
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"/></svg>
      <span>TOTAL EXPENSES</span>
    </div>
    <svg width="20" height="20" fill="#1765F5" viewBox="0 0 24 24"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
  </div>

  <div class="col-item">
    <div class="col-left">
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
      <span>NET DISTRIBUTION</span>
    </div>
    <svg width="20" height="20" fill="#1765F5" viewBox="0 0 24 24"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
  </div>

  <div class="btn-save-cols">Apply Column Settings</div>
</div>
</body>
</html>"""

with open('owner_stmt_main.html', 'w', encoding='utf-8') as f:
    f.write(html_main)
with open('owner_stmt_modal.html', 'w', encoding='utf-8') as f:
    f.write(html_modal)
with open('owner_stmt_cols.html', 'w', encoding='utf-8') as f:
    f.write(html_cols)

print("Saved HTML mockups successfully!")

# Run Edge headless to render screenshots
edge_path = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
cur_dir = os.path.abspath(os.getcwd())

cmd1 = [edge_path, '--headless', f'--screenshot={os.path.abspath("screenshot_owner_statements_main.png")}', '--window-size=412,890', '--hide-scrollbars', f'file:///{cur_dir}/owner_stmt_main.html']
cmd2 = [edge_path, '--headless', f'--screenshot={os.path.abspath("screenshot_owner_statements_details.png")}', '--window-size=412,890', '--hide-scrollbars', f'file:///{cur_dir}/owner_stmt_modal.html']
cmd3 = [edge_path, '--headless', f'--screenshot={os.path.abspath("screenshot_owner_statements_columns.png")}', '--window-size=412,890', '--hide-scrollbars', f'file:///{cur_dir}/owner_stmt_cols.html']

print("Capturing statements main...")
subprocess.run(cmd1, check=True)
print("Capturing statements details modal...")
subprocess.run(cmd2, check=True)
print("Capturing statements columns modal...")
subprocess.run(cmd3, check=True)
print("All 3 screenshots captured successfully!")

