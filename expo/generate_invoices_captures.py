import os
import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

# ==============================================================================
# 1. SCREEN 1: TENANT INVOICES DIRECTORY
# ==============================================================================
html_screen1 = """<!DOCTYPE html>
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
  background: #EAF5FF;
  position: relative;
  display: flex;
  flex-direction: column;
}
.bg-ambient {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 240px;
  background: radial-gradient(circle at 50% -20%, #D9EAFE 0%, #EAF5FF 85%);
  pointer-events: none;
}
/* Status Bar */
.status-bar {
  height: 38px;
  padding: 10px 20px 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13.5px;
  font-weight: 700;
  color: #0F172A;
  position: relative;
  z-index: 10;
}
.status-icons {
  display: flex;
  align-items: center;
  gap: 5px;
}
/* Header */
.top-header {
  padding: 6px 16px 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  z-index: 10;
}
.hamburger-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #EFF6FF;
  border: 1px solid #D9EAFE;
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
  color: #1677F9;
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
  background: #EF4444;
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
  background: #1677F9;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
}

/* Scroll Area */
.scroll-area {
  flex: 1;
  overflow-y: hidden;
  padding: 0 16px 10px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
  z-index: 5;
}

/* Section Header Row */
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.section-left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.doc-icon-square {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #EAF5FF;
  border: 1px solid #D9EAFE;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1677F9;
}
.page-title {
  font-size: 18px;
  font-weight: 800;
  color: #102A5C;
  letter-spacing: -0.3px;
}
.page-subtitle {
  font-size: 11.5px;
  color: #64748B;
  margin-top: 1px;
}
.create-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: #1677F9;
  border-radius: 20px;
  padding: 7px 14px;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
}

/* Search Bar */
.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #FFFFFF;
  border: 1px solid #D9EAFE;
  border-radius: 12px;
  padding: 10px 14px;
  box-shadow: 0 2px 6px rgba(16,42,92,0.02);
}
.search-input {
  border: none;
  outline: none;
  font-size: 13px;
  color: #102A5C;
  flex: 1;
  background: transparent;
}
.search-input::placeholder {
  color: #94A3B8;
}

/* Filters Row */
.filters-row {
  display: flex;
  gap: 8px;
}
.filter-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #FFFFFF;
  border: 1px solid #D9EAFE;
  border-radius: 20px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  color: #102A5C;
}

/* Invoice Cards */
.cards-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.inv-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 14px 16px;
  border: 1px solid #D9EAFE;
  box-shadow: 0 2px 6px rgba(16,42,92,0.04);
  display: flex;
  flex-direction: column;
}
.inv-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.inv-number {
  font-size: 15px;
  font-weight: 800;
  color: #1677F9;
}
.inv-due {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: #64748B;
}
.inv-mid-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.inv-resident-col {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.meta-line {
  display: flex;
  align-items: center;
  gap: 6px;
}
.tenant-name {
  font-size: 14px;
  font-weight: 800;
  color: #102A5C;
}
.property-unit {
  font-size: 12px;
  color: #64748B;
}
.inv-amount-col {
  text-align: right;
}
.amount-main {
  font-size: 20px;
  font-weight: 900;
  color: #102A5C;
  line-height: 1.1;
}
.amount-sub {
  font-size: 11px;
  font-weight: 700;
  margin-top: 2px;
}
.red-txt {
  color: #EF4444;
}
.green-txt {
  color: #16A34A;
}
.inv-bottom-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  border-top: 1px solid #F1F5F9;
}
.status-pill {
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 800;
}
.status-overdue {
  background: #FEE2E2;
  color: #EF4444;
}
.status-paid {
  background: #DCFCE7;
  color: #16A34A;
}
.actions-group {
  display: flex;
  align-items: center;
  gap: 8px;
}
.action-item {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #1677F9;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.action-div {
  width: 1px;
  height: 12px;
  background: #D9EAFE;
}

/* Bottom Tab Bar (5 Tabs) */
.bottom-tab-bar {
  height: 70px;
  background: #FFFFFF;
  border-top: 1px solid #D9EAFE;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 0 10px;
  position: relative;
  z-index: 10;
}
.tab-item {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  border-radius: 20px;
  color: #64748B;
  font-size: 11px;
  font-weight: 600;
}
.tab-item.active {
  background: #EAF5FF;
  border: 1px solid #BFDBFE;
  color: #1677F9;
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
<div class="bg-ambient"></div>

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
  <!-- Section Title & Create Button -->
  <div class="section-head">
    <div class="section-left">
      <div class="doc-icon-square">
        <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/>
        </svg>
      </div>
      <div>
        <div class="page-title">Tenant Invoices</div>
        <div class="page-subtitle">Manage and track tenant invoices</div>
      </div>
    </div>
    <div class="create-btn">
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
      </svg>
      <span>Create Invoice</span>
    </div>
  </div>

  <!-- Search Bar -->
  <div class="search-box">
    <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#64748B" stroke-width="2.5">
      <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
    </svg>
    <input class="search-input" placeholder="Search invoices by tenant name...">
  </div>

  <!-- Filters Row -->
  <div class="filters-row">
    <div class="filter-pill">
      <span>All Statuses</span>
      <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/>
      </svg>
    </div>
    <div class="filter-pill">
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/>
      </svg>
      <span>Filter</span>
    </div>
    <div class="filter-pill">
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
      </svg>
      <span>Columns</span>
    </div>
  </div>

  <!-- Cards List -->
  <div class="cards-list">
    <!-- Card 1: INV-0001 (Robert Johnson) -->
    <div class="inv-card">
      <div class="inv-top-row">
        <div class="inv-number">INV-0001</div>
        <div class="inv-due">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#64748B" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
          <span>Due: Oct 31, 2026</span>
        </div>
      </div>
      <div class="inv-mid-row">
        <div class="inv-resident-col">
          <div class="meta-line">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20" style="color:#102A5C;">
              <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/>
            </svg>
            <span class="tenant-name">Robert Johnson</span>
          </div>
          <div class="meta-line">
            <svg width="13" height="13" fill="currentColor" viewBox="0 0 20 20" style="color:#64748B;">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/>
            </svg>
            <span class="property-unit">Stark 007</span>
          </div>
        </div>
        <div class="inv-amount-col">
          <div class="amount-main">$5,000</div>
          <div class="amount-sub red-txt">Outstanding: $5,000</div>
        </div>
      </div>
      <div class="inv-bottom-row">
        <div class="status-pill status-overdue">! Overdue</div>
        <div class="actions-group">
          <div class="action-item">
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/>
            </svg>
            <span>AI Notice</span>
          </div>
          <div class="action-div"></div>
          <div class="action-item">
            <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
            </svg>
            <span>View</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Card 2: INV-0002 (Divyansh Pal) -->
    <div class="inv-card">
      <div class="inv-top-row">
        <div class="inv-number">INV-0002</div>
        <div class="inv-due">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#64748B" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
          <span>Due: Oct 31, 2026</span>
        </div>
      </div>
      <div class="inv-mid-row">
        <div class="inv-resident-col">
          <div class="meta-line">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20" style="color:#102A5C;">
              <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/>
            </svg>
            <span class="tenant-name">Divyansh Pal</span>
          </div>
          <div class="meta-line">
            <svg width="13" height="13" fill="currentColor" viewBox="0 0 20 20" style="color:#64748B;">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/>
            </svg>
            <span class="property-unit">Stark 007</span>
          </div>
        </div>
        <div class="inv-amount-col">
          <div class="amount-main">$1,000</div>
          <div class="amount-sub red-txt">Outstanding: $1,000</div>
        </div>
      </div>
      <div class="inv-bottom-row">
        <div class="status-pill status-overdue">! Overdue</div>
        <div class="actions-group">
          <div class="action-item">
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/>
            </svg>
            <span>AI Notice</span>
          </div>
          <div class="action-div"></div>
          <div class="action-item">
            <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
            </svg>
            <span>View</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Card 3: INV-0003 (dsd dsfsd) -->
    <div class="inv-card">
      <div class="inv-top-row">
        <div class="inv-number">INV-0003</div>
        <div class="inv-due">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#64748B" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
          <span>Due: Oct 31, 2026</span>
        </div>
      </div>
      <div class="inv-mid-row">
        <div class="inv-resident-col">
          <div class="meta-line">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20" style="color:#102A5C;">
              <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/>
            </svg>
            <span class="tenant-name">dsd dsfsd</span>
          </div>
          <div class="meta-line">
            <svg width="13" height="13" fill="currentColor" viewBox="0 0 20 20" style="color:#64748B;">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/>
            </svg>
            <span class="property-unit">Stark 007</span>
          </div>
        </div>
        <div class="inv-amount-col">
          <div class="amount-main">$1,500</div>
          <div class="amount-sub green-txt">Outstanding: $0</div>
        </div>
      </div>
      <div class="inv-bottom-row">
        <div class="status-pill status-paid">&#10003; Paid</div>
        <div class="actions-group">
          <div class="action-item">
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/>
            </svg>
            <span>AI Notice</span>
          </div>
          <div class="action-div"></div>
          <div class="action-item">
            <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
            </svg>
            <span>View</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Bottom Tab Bar (5 Tabs) -->
<div class="bottom-tab-bar">
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
    <span>Dashboard</span>
  </div>
  <div class="tab-item active">
    <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/></svg>
    <span>Invoices</span>
  </div>
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
    <span>Payments</span>
  </div>
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
    <span>Ledger</span>
  </div>
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
    <span>Profile</span>
  </div>
  <div class="home-indicator"></div>
</div>
</body>
</html>
"""

# ==============================================================================
# 2. SCREEN 2: CREATE INVOICE SCREEN
# ==============================================================================
html_screen2 = """<!DOCTYPE html>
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
  background: #EAF5FF;
  position: relative;
  display: flex;
  flex-direction: column;
}
.bg-ambient {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 240px;
  background: radial-gradient(circle at 50% -20%, #D9EAFE 0%, #EAF5FF 85%);
  pointer-events: none;
}
/* Status Bar */
.status-bar {
  height: 38px;
  padding: 10px 20px 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13.5px;
  font-weight: 700;
  color: #0F172A;
  position: relative;
  z-index: 10;
}
.status-icons {
  display: flex;
  align-items: center;
  gap: 5px;
}
/* Header */
.top-header {
  padding: 6px 16px 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 10;
}
.back-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #102A5C;
}
.header-title {
  font-size: 18px;
  font-weight: 800;
  color: #102A5C;
  letter-spacing: -0.3px;
}

/* Scroll Area */
.scroll-area {
  flex: 1;
  overflow-y: hidden;
  padding: 0 16px 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  position: relative;
  z-index: 5;
}
.screen-subtitle {
  font-size: 12px;
  color: #64748B;
  line-height: 1.35;
}

/* Form Row (Two Col) */
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.field-label {
  font-size: 11px;
  font-weight: 700;
  color: #102A5C;
}
.select-box {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #FFFFFF;
  border: 1px solid #D9EAFE;
  border-radius: 10px;
  padding: 9px 10px;
  font-size: 12.5px;
  font-weight: 700;
  color: #102A5C;
}
.select-txt {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.date-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #FFFFFF;
  border: 1px solid #D9EAFE;
  border-radius: 10px;
  padding: 9px 10px;
  font-size: 12.5px;
  font-weight: 700;
  color: #102A5C;
}

/* Line Items Section */
.line-items-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.line-items-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 800;
  color: #102A5C;
}
.add-item-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #1677F9;
  border-radius: 8px;
  padding: 5px 10px;
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 700;
}

.line-item-row {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 10px;
  align-items: flex-end;
}
.item-col {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.sub-label {
  font-size: 10px;
  font-weight: 700;
  color: #64748B;
}
.item-input {
  background: #FFFFFF;
  border: 1px solid #D9EAFE;
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 12.5px;
  color: #102A5C;
  font-weight: 600;
  outline: none;
}
.amount-input-box {
  display: flex;
  align-items: center;
  background: #FFFFFF;
  border: 1px solid #D9EAFE;
  border-radius: 8px;
  padding: 8px 10px;
  gap: 4px;
}
.trash-btn {
  padding: 9px;
  color: #EF4444;
  cursor: pointer;
}

/* Totals Box */
.totals-card {
  background: #FFFFFF;
  border-radius: 14px;
  padding: 14px;
  border: 1px solid #D9EAFE;
  box-shadow: 0 2px 6px rgba(16,42,92,0.03);
}
.subtotal-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
  font-size: 13px;
  color: #64748B;
  font-weight: 600;
}
.subtotal-val {
  font-size: 14px;
  font-weight: 800;
  color: #102A5C;
}
.total-main-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  border-top: 1px solid #E2E8F0;
  font-size: 15px;
  font-weight: 800;
  color: #102A5C;
}
.total-main-val {
  font-size: 20px;
  font-weight: 900;
  color: #1677F9;
}

/* Notes */
.notes-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.notes-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #102A5C;
}
.notes-input {
  background: #FFFFFF;
  border: 1px solid #D9EAFE;
  border-radius: 10px;
  padding: 10px;
  font-size: 12px;
  color: #102A5C;
  height: 60px;
  resize: none;
  outline: none;
}
.notes-input::placeholder {
  color: #94A3B8;
}

/* Save & Send Button */
.save-send-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #1677F9;
  border-radius: 12px;
  padding: 12px;
  color: #FFFFFF;
  font-size: 13.5px;
  font-weight: 800;
  box-shadow: 0 3px 8px rgba(22,119,249,0.25);
  cursor: pointer;
}

/* Bottom Tab Bar */
.bottom-tab-bar {
  height: 70px;
  background: #FFFFFF;
  border-top: 1px solid #D9EAFE;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 0 10px;
  position: relative;
  z-index: 10;
}
.tab-item {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  border-radius: 20px;
  color: #64748B;
  font-size: 11px;
  font-weight: 600;
}
.tab-item.active {
  background: #EAF5FF;
  border: 1px solid #BFDBFE;
  color: #1677F9;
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
<div class="bg-ambient"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>9:41</span>
  <div class="status-icons">
    <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor"><rect x="0" y="8" width="2.5" height="3" rx="0.5"/><rect x="4" y="6" width="2.5" height="5" rx="0.5"/><rect x="8" y="3" width="2.5" height="8" rx="0.5"/><rect x="12" y="0" width="2.5" height="11" rx="0.5"/></svg>
    <svg width="15" height="11" viewBox="0 0 16 12" fill="currentColor" style="margin-left:2px;"><path d="M8 2.5C11 2.5 13.6 3.7 15.5 5.6L8 12.5 0.5 5.6C2.4 3.7 5 2.5 8 2.5Z"/></svg>
    <svg width="22" height="11" viewBox="0 0 24 12" fill="none" stroke="currentColor" stroke-width="2" style="margin-left:2px;"><rect x="1" y="1" width="18" height="10" rx="3"/><rect x="3" y="3" width="12" height="6" rx="1.5" fill="currentColor"/><path d="M21 4v4" stroke-linecap="round"/></svg>
  </div>
</div>

<!-- Header -->
<div class="top-header">
  <div class="back-btn">
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
      <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
    </svg>
  </div>
  <div class="header-title">Create Invoice</div>
  <div style="width:36px;"></div>
</div>

<!-- Scroll Area -->
<div class="scroll-area">
  <div class="screen-subtitle">Compile new resident billing statement, itemize utilities, storage, and miscellaneous fees.</div>

  <!-- Form Row: Tenant Dropdown & Due Date -->
  <div class="form-row">
    <div class="field-group">
      <div class="field-label">Tenant</div>
      <div class="select-box">
        <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20" style="color:#1677F9;"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/></svg>
        <span class="select-txt">Select Resident...</span>
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#64748B" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
      </div>
    </div>
    <div class="field-group">
      <div class="field-label">Due Date</div>
      <div class="date-box">
        <svg width="15" height="15" fill="currentColor" viewBox="0 0 20 20" style="color:#1677F9;"><path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/></svg>
        <span>02-11-2026</span>
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="#64748B" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
      </div>
    </div>
  </div>

  <!-- Itemized Line Items -->
  <div class="line-items-head">
    <div class="line-items-title">
      <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20" style="color:#1677F9;"><path fill-rule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"/></svg>
      <span>Itemized Line Items</span>
    </div>
    <div class="add-item-btn">
      <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
      <span>Add Line Item</span>
    </div>
  </div>

  <!-- Item 1: Rent Charge -->
  <div class="line-item-row">
    <div class="item-col">
      <div class="sub-label">Item Description</div>
      <input class="item-input" value="Rent Charge">
    </div>
    <div class="item-col">
      <div class="sub-label">Charge Amount ($)</div>
      <div class="amount-input-box">
        <span style="font-weight:700; color:#64748B;">$</span>
        <input class="item-input" value="100" style="border:none; padding:0; width:100%;">
      </div>
    </div>
    <div class="trash-btn">
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
    </div>
  </div>

  <!-- Item 2: Utility Charge -->
  <div class="line-item-row">
    <div class="item-col">
      <div class="sub-label">Item Description</div>
      <input class="item-input" value="Utility Charge">
    </div>
    <div class="item-col">
      <div class="sub-label">Charge Amount ($)</div>
      <div class="amount-input-box">
        <span style="font-weight:700; color:#64748B;">$</span>
        <input class="item-input" value="100" style="border:none; padding:0; width:100%;">
      </div>
    </div>
    <div class="trash-btn">
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
    </div>
  </div>

  <!-- Totals Box -->
  <div class="totals-card">
    <div class="subtotal-row">
      <span>Subtotal</span>
      <span class="subtotal-val">$200</span>
    </div>
    <div class="total-main-row">
      <span>Total Amount</span>
      <span class="total-main-val">$200</span>
    </div>
  </div>

  <!-- Invoice Notes -->
  <div class="notes-group">
    <div class="notes-title">
      <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20" style="color:#1677F9;"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/></svg>
      <span>Invoice Notes</span>
    </div>
    <textarea class="notes-input" placeholder="Add notes shown on PDF..."></textarea>
  </div>

  <!-- Save & Send Invoice -->
  <div class="save-send-btn">
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
    <span>Save & Send Invoice</span>
  </div>
</div>

<!-- Bottom Tab Bar -->
<div class="bottom-tab-bar">
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
    <span>Dashboard</span>
  </div>
  <div class="tab-item active">
    <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/></svg>
    <span>Invoices</span>
  </div>
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
    <span>Payments</span>
  </div>
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
    <span>Ledger</span>
  </div>
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
    <span>Profile</span>
  </div>
  <div class="home-indicator"></div>
</div>
</body>
</html>
"""

# ==============================================================================
# 3. SCREEN 3: INVOICE DETAILS SCREEN
# ==============================================================================
html_screen3 = """<!DOCTYPE html>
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
  background: #EAF5FF;
  position: relative;
  display: flex;
  flex-direction: column;
}
.bg-ambient {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 240px;
  background: radial-gradient(circle at 50% -20%, #D9EAFE 0%, #EAF5FF 85%);
  pointer-events: none;
}
/* Status Bar */
.status-bar {
  height: 38px;
  padding: 10px 20px 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13.5px;
  font-weight: 700;
  color: #0F172A;
  position: relative;
  z-index: 10;
}
.status-icons {
  display: flex;
  align-items: center;
  gap: 5px;
}
/* Header */
.top-header {
  padding: 6px 16px 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 10;
}
.back-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #102A5C;
}
.header-title {
  font-size: 18px;
  font-weight: 800;
  color: #102A5C;
  letter-spacing: -0.3px;
}
.more-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #102A5C;
}

/* Scroll Area */
.scroll-area {
  flex: 1;
  overflow-y: hidden;
  padding: 0 16px 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
  z-index: 5;
}

/* Top Invoice Header Card */
.inv-top-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 16px;
  border: 1px solid #D9EAFE;
  box-shadow: 0 2px 6px rgba(16,42,92,0.03);
}
.top-card-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.doc-box {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #EAF5FF;
  border: 1px solid #D9EAFE;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1677F9;
}
.inv-big-num {
  font-size: 19px;
  font-weight: 900;
  color: #102A5C;
  flex: 1;
}
.pill-overdue {
  background: #FEE2E2;
  color: #EF4444;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 800;
}
.res-line {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  font-size: 14.5px;
  font-weight: 800;
  color: #102A5C;
}
.prop-line {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: #64748B;
}

/* Itemized Charges Card */
.charges-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 16px;
  border: 1px solid #D9EAFE;
  box-shadow: 0 2px 6px rgba(16,42,92,0.03);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.charges-head {
  font-size: 14px;
  font-weight: 800;
  color: #102A5C;
  margin-bottom: 4px;
}
.charge-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: #475569;
  font-weight: 600;
}
.charge-val {
  font-size: 13.5px;
  font-weight: 800;
  color: #102A5C;
}
.divider {
  height: 1px;
  background: #E2E8F0;
  margin: 4px 0;
}
.total-highlight-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  margin-top: 2px;
}
.total-txt {
  font-size: 15px;
  font-weight: 800;
  color: #102A5C;
}
.total-blue {
  font-size: 20px;
  font-weight: 900;
  color: #1677F9;
}
.meta-row-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 6px;
}
.meta-left {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: #64748B;
}
.meta-right {
  font-size: 13px;
  font-weight: 700;
  color: #102A5C;
}
.out-left {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 700;
  color: #EF4444;
}
.out-right {
  font-size: 15px;
  font-weight: 900;
  color: #EF4444;
}

/* Action Buttons Stack */
.actions-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.btn-solid-blue {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #1677F9;
  border-radius: 12px;
  padding: 11px;
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
}
.btn-outlined {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #FFFFFF;
  border: 1.5px solid #D9EAFE;
  border-radius: 12px;
  padding: 10px;
  color: #102A5C;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
}

/* Bottom Tab Bar */
.bottom-tab-bar {
  height: 70px;
  background: #FFFFFF;
  border-top: 1px solid #D9EAFE;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 0 10px;
  position: relative;
  z-index: 10;
}
.tab-item {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  border-radius: 20px;
  color: #64748B;
  font-size: 11px;
  font-weight: 600;
}
.tab-item.active {
  background: #EAF5FF;
  border: 1px solid #BFDBFE;
  color: #1677F9;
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
<div class="bg-ambient"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>9:41</span>
  <div class="status-icons">
    <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor"><rect x="0" y="8" width="2.5" height="3" rx="0.5"/><rect x="4" y="6" width="2.5" height="5" rx="0.5"/><rect x="8" y="3" width="2.5" height="8" rx="0.5"/><rect x="12" y="0" width="2.5" height="11" rx="0.5"/></svg>
    <svg width="15" height="11" viewBox="0 0 16 12" fill="currentColor" style="margin-left:2px;"><path d="M8 2.5C11 2.5 13.6 3.7 15.5 5.6L8 12.5 0.5 5.6C2.4 3.7 5 2.5 8 2.5Z"/></svg>
    <svg width="22" height="11" viewBox="0 0 24 12" fill="none" stroke="currentColor" stroke-width="2" style="margin-left:2px;"><rect x="1" y="1" width="18" height="10" rx="3"/><rect x="3" y="3" width="12" height="6" rx="1.5" fill="currentColor"/><path d="M21 4v4" stroke-linecap="round"/></svg>
  </div>
</div>

<!-- Header -->
<div class="top-header">
  <div class="back-btn">
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
      <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
    </svg>
  </div>
  <div class="header-title">Invoice Details</div>
  <div class="more-btn">
    <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
      <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z"/>
    </svg>
  </div>
</div>

<!-- Scroll Area -->
<div class="scroll-area">
  <!-- Top Card -->
  <div class="inv-top-card">
    <div class="top-card-row">
      <div class="doc-box">
        <svg width="22" height="22" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/>
        </svg>
      </div>
      <div class="inv-big-num">INV-0001</div>
      <div class="pill-overdue">! Overdue</div>
    </div>
    <div class="res-line">
      <svg width="15" height="15" fill="currentColor" viewBox="0 0 20 20" style="color:#102A5C;"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/></svg>
      <span>Robert Johnson</span>
    </div>
    <div class="prop-line">
      <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20" style="color:#64748B;"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/></svg>
      <span>Unit 205 – Stark 007</span>
    </div>
  </div>

  <!-- Charges Card -->
  <div class="charges-card">
    <div class="charges-head">Itemized Charges</div>
    <div class="charge-row">
      <span>Rent Charge</span>
      <span class="charge-val">$5,000</span>
    </div>
    <div class="divider"></div>
    <div class="charge-row">
      <span style="font-weight:700; color:#64748B;">Subtotal</span>
      <span class="charge-val">$5,000</span>
    </div>

    <div class="total-highlight-row">
      <span class="total-txt">Total Amount</span>
      <span class="total-blue">$5,000</span>
    </div>

    <div class="meta-row-info">
      <div class="meta-left">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="#1677F9" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
        <span>Due Date</span>
      </div>
      <span class="meta-right">Oct 31, 2026</span>
    </div>

    <div class="meta-row-info">
      <div class="out-left">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
        <span>Outstanding Balance</span>
      </div>
      <span class="out-right">$5,000</span>
    </div>
  </div>

  <!-- 4 Action Buttons -->
  <div class="actions-stack">
    <div class="btn-solid-blue">
      <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>
      <span>Email Invoice</span>
    </div>
    <div class="btn-outlined">
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
      <span>Send SMS</span>
    </div>
    <div class="btn-outlined">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="#22C55E"><path d="M17.472 14.382c-.301-.15-1.78-.877-2.056-.977-.276-.101-.477-.15-.678.15-.2.301-.778.977-.954 1.178-.175.2-.351.226-.652.075-.301-.15-1.27-.468-2.42-1.493-.894-.799-1.498-1.786-1.674-2.087-.175-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.176.201-.301.301-.502.101-.2.05-.376-.025-.526-.075-.151-.678-1.633-.929-2.235-.245-.586-.494-.506-.678-.515-.175-.01-.376-.01-.577-.01-.201 0-.527.075-.803.376-.276.301-1.054 1.03-1.054 2.511s1.079 2.912 1.23 3.113c.15.201 2.123 3.242 5.143 4.548.718.311 1.279.497 1.716.636.722.23 1.379.197 1.9.119.58-.088 1.78-.727 2.031-1.43.251-.703.251-1.305.176-1.43-.075-.126-.276-.201-.577-.351zM12.04 2C6.536 2 2.072 6.464 2.072 11.968c0 1.979.576 3.824 1.572 5.385L2 22l4.821-1.578A9.878 9.878 0 0012.04 21.936c5.504 0 9.968-4.464 9.968-9.968C22.008 6.464 17.544 2 12.04 2z"/></svg>
      <span>Send WhatsApp</span>
    </div>
    <div class="btn-solid-blue">
      <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z"/><path fill-rule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clip-rule="evenodd"/></svg>
      <span>Record Payment</span>
    </div>
  </div>
</div>

<!-- Bottom Tab Bar -->
<div class="bottom-tab-bar">
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
    <span>Dashboard</span>
  </div>
  <div class="tab-item active">
    <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/></svg>
    <span>Invoices</span>
  </div>
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
    <span>Payments</span>
  </div>
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
    <span>Ledger</span>
  </div>
  <div class="tab-item">
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
    <span>Profile</span>
  </div>
  <div class="home-indicator"></div>
</div>
</body>
</html>
"""

# ==============================================================================
# 4. COMPOSITE 3-SCREEN DISPLAY (EXACT MATCH OF USER IMAGE)
# ==============================================================================
html_composite = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{
  width: 1260px;
  height: 910px;
  background: #D9EAFE;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 10px;
}}
.screen-frame {{
  width: 400px;
  height: 870px;
  border-radius: 36px;
  overflow: hidden;
  box-shadow: 0 16px 40px rgba(16,42,92,0.18);
  border: 4px solid #FFFFFF;
  background: #EAF5FF;
}}
iframe {{
  width: 412px;
  height: 890px;
  transform: scale(0.97);
  transform-origin: top left;
  border: none;
}}
</style>
</head>
<body>
  <div class="screen-frame">
    <iframe src="invoices_screen1_list.html"></iframe>
  </div>
  <div class="screen-frame">
    <iframe src="invoices_screen2_create.html"></iframe>
  </div>
  <div class="screen-frame">
    <iframe src="invoices_screen3_details.html"></iframe>
  </div>
</body>
</html>
"""

# Write all html files
with open('invoices_screen1_list.html', 'w', encoding='utf-8') as f:
    f.write(html_screen1)

with open('invoices_screen2_create.html', 'w', encoding='utf-8') as f:
    f.write(html_screen2)

with open('invoices_screen3_details.html', 'w', encoding='utf-8') as f:
    f.write(html_screen3)

with open('invoices_composite.html', 'w', encoding='utf-8') as f:
    f.write(html_composite)

print("Wrote all HTML files!")

# Capture individual and composite screens
captures = [
    ('invoices_screen1_list.html', 'screenshot_tenant_invoices_list.png', '412,890'),
    ('invoices_screen2_create.html', 'screenshot_tenant_invoices_create.png', '412,890'),
    ('invoices_screen3_details.html', 'screenshot_tenant_invoices_details.png', '412,890'),
    ('invoices_composite.html', 'screenshot_tenant_invoices_composite.png', '1260,910'),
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
    print(f"Captured and copied: {out_png}")

print("All screenshots successfully captured!")

