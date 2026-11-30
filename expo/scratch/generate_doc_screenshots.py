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
  color: #142B55;
}
.header-bar {
  position: relative;
  z-index: 10;
  padding: 8px 18px 12px 18px;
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
  border: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  justify-content: center;
}
.brand-name {
  font-size: 17px;
  font-weight: 800;
  color: #142544;
}
.brand-sub {
  font-size: 10px;
  font-weight: 700;
  color: #1765F5;
  letter-spacing: 0.6px;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.bell-btn {
  width: 38px;
  height: 38px;
  border-radius: 19px;
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.bell-badge {
  position: absolute;
  top: 1px;
  right: 1px;
  width: 16px;
  height: 16px;
  border-radius: 8px;
  background: #EF4444;
  color: #FFFFFF;
  font-size: 9.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid #FFFFFF;
}
.lang-pill {
  height: 36px;
  padding: 0 10px;
  border-radius: 18px;
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 700;
  color: #142544;
}
.avatar-ds {
  width: 38px;
  height: 38px;
  border-radius: 19px;
  background: #1765F5;
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Scrollable Container */
.scroll-area {
  position: relative;
  z-index: 10;
  flex: 1;
  overflow-y: auto;
  padding: 4px 18px 24px 18px;
  display: flex;
  flex-direction: column;
  gap: 13px;
}

/* Welcome Back */
.welcome-card {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid #D5E3FF;
  border-radius: 20px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 4px 14px rgba(23,101,245,0.05);
}
.home-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: #EFF6FF;
  display: flex;
  align-items: center;
  justify-content: center;
}
.welcome-sub {
  font-size: 11.5px;
  color: #64748B;
  font-weight: 500;
}
.welcome-title {
  font-size: 18.5px;
  font-weight: 800;
  color: #142544;
}
.welcome-desc {
  font-size: 11px;
  color: #64748B;
  margin-top: 1px;
}

/* Page Header */
.doc-header-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.doc-title {
  font-size: 20px;
  font-weight: 800;
  color: #142544;
}
.doc-sub {
  font-size: 11.5px;
  color: #64748B;
  margin-top: 2px;
}
.upload-btn {
  background: #1765F5;
  color: #FFFFFF;
  border-radius: 12px;
  padding: 9px 13px;
  font-size: 12px;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 3px 8px rgba(23,101,245,0.25);
  cursor: pointer;
  white-space: nowrap;
}

/* Filter Card */
.filter-card {
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  border-radius: 16px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-shadow: 0 2px 8px rgba(20,37,68,0.03);
  position: relative;
}
.search-row {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  padding: 8px 12px;
}
.search-input {
  border: none;
  background: transparent;
  outline: none;
  font-size: 13px;
  color: #142544;
  flex: 1;
}
.search-input::placeholder {
  color: #94A3B8;
}
.filter-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.cat-picker-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #F1F5F9;
  border: 1px solid #CBD5E1;
  border-radius: 10px;
  padding: 7px 11px;
  font-size: 12px;
  font-weight: 700;
  color: #142544;
  cursor: pointer;
}
.cat-picker-btn.active {
  background: #EFF6FF;
  border-color: #1765F5;
  color: #1765F5;
}
.reset-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 10px;
  padding: 7px 11px;
  font-size: 12px;
  font-weight: 700;
  color: #142544;
  cursor: pointer;
}

/* Category Popover Menu */
.cat-popover {
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  border-radius: 12px;
  padding: 8px 0;
  box-shadow: 0 8px 24px rgba(20,37,68,0.12);
  margin-top: 4px;
}
.cat-popover-title {
  font-size: 11px;
  font-weight: 800;
  color: #142544;
  padding: 6px 14px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.cat-popover-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  cursor: pointer;
}
.cat-popover-item:hover, .cat-popover-item.selected {
  background: #EFF6FF;
  color: #1765F5;
  font-weight: 700;
}

/* Document Cards */
.doc-card {
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  border-radius: 16px;
  padding: 13px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 2px 6px rgba(20,37,68,0.03);
}
.doc-icon-pdf {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #FEE2E2;
  color: #EF4444;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-weight: 900;
  flex-shrink: 0;
}
.doc-icon-img {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #DBEAFE;
  color: #1765F5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.doc-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.doc-name {
  font-size: 13.5px;
  font-weight: 800;
  color: #1765F5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}
.doc-cat-pill {
  align-self: flex-start;
  background: #EFF6FF;
  color: #1765F5;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
}
.doc-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #64748B;
  font-weight: 500;
}
.download-btn {
  width: 36px;
  height: 36px;
  border-radius: 18px;
  background: #EFF6FF;
  color: #1765F5;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #DCE6F5;
  cursor: pointer;
  flex-shrink: 0;
}

/* Toasts */
.toast-success {
  background: #F0FDF4;
  border: 1px solid #BBF7D0;
  border-radius: 12px;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 700;
  color: #166534;
  box-shadow: 0 4px 12px rgba(22, 101, 52, 0.08);
}
.toast-download {
  background: #1E3A8A;
  border-radius: 14px;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #FFFFFF;
  box-shadow: 0 6px 16px rgba(30, 58, 138, 0.25);
}

/* Modal Overlay & Card */
.modal-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(2px);
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.modal-card {
  width: 100%;
  max-width: 380px;
  background: #FFFFFF;
  border-radius: 20px;
  padding: 20px 18px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.modal-title {
  font-size: 18px;
  font-weight: 800;
  color: #142544;
}
.close-btn {
  background: transparent;
  border: none;
  font-size: 18px;
  color: #142544;
  cursor: pointer;
}
.dropzone {
  border: 2px dashed #93C5FD;
  border-radius: 16px;
  padding: 20px 14px;
  background: #F8FAFC;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-align: center;
  cursor: pointer;
}
.dropzone-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #142544;
}
.dropzone-sub {
  font-size: 11px;
  color: #64748B;
}
.selected-file-card {
  width: 100%;
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}
.form-label {
  font-size: 12.5px;
  font-weight: 700;
  color: #142544;
}
.form-input {
  width: 100%;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 13.5px;
  color: #142544;
  outline: none;
}
.form-input::placeholder {
  color: #94A3B8;
}
.form-dropdown {
  width: 100%;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 13.5px;
  color: #142544;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  font-weight: 600;
}
.modal-actions {
  display: flex;
  gap: 10px;
  margin-top: 6px;
}
.btn-cancel {
  flex: 1;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 12px;
  padding: 12px;
  font-size: 14px;
  font-weight: 700;
  color: #142544;
  text-align: center;
  cursor: pointer;
}
.btn-upload {
  flex: 1.5;
  background: #1765F5;
  border: none;
  border-radius: 12px;
  padding: 12px;
  font-size: 14px;
  font-weight: 800;
  color: #FFFFFF;
  text-align: center;
  box-shadow: 0 4px 12px rgba(23,101,245,0.25);
  cursor: pointer;
}

/* Bottom Navigation Bar */
.bottom-tabs {
  position: relative;
  z-index: 20;
  height: 65px;
  background: #FFFFFF;
  border-top: 1px solid #DCE6F5;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding-bottom: 4px;
}
.tab-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  color: #64748B;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
}
.tab-col.active {
  color: #1765F5;
  font-weight: 800;
}
"""

def make_header_html():
    return """
<div class='status-bar'>
  <span>11:12</span>
  <div style='display:flex; align-items:center; gap:5px;'>
    <svg width='14' height='14' fill='currentColor' viewBox='0 0 24 24'><path d='M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 19.4c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0l1.9-1.9C9.28 19.64 10.59 20 12 20c4.97 0 9-4.03 9-9s-4.03-9-9-9z'/></svg>
    <svg width='14' height='14' fill='currentColor' viewBox='0 0 24 24'><path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z'/></svg>
    <span>24%</span>
  </div>
</div>

<div class='header-bar'>
  <div class='brand-group'>
    <div class='building-box'>
      <svg width='22' height='22' fill='#1765F5' viewBox='0 0 24 24'><path d='M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v14h18V4c0-1.1-.9-2-2-2zM9 4h10v16H9V4zM5 8h2v12H5V8zm6 2h2v2h-2v-2zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2zm4-8h2v2h-2v-2zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2z'/></svg>
    </div>
    <div>
      <div class='brand-name'>WhatsLandlord</div>
      <div class='brand-sub'>TENANT PORTAL</div>
    </div>
  </div>
  <div class='header-actions'>
    <div class='bell-btn'>
      <svg width='18' height='18' fill='none' viewBox='0 0 24 24' stroke='#142544'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9'/></svg>
      <div class='bell-badge'>3</div>
    </div>
    <div class='lang-pill'>
      <span>🇺🇸</span>
      <span>EN</span>
      <svg width='12' height='12' fill='currentColor' viewBox='0 0 20 20'><path d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z'/></svg>
    </div>
    <div class='avatar-ds'>DS</div>
  </div>
</div>
"""

def make_bottom_tabs():
    return """
<div class='bottom-tabs'>
  <div class='tab-col'>
    <svg width='20' height='20' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'/></svg>
    <span>Home</span>
  </div>
  <div class='tab-col'>
    <svg width='20' height='20' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253'/></svg>
    <span>Lease</span>
  </div>
  <div class='tab-col'>
    <svg width='20' height='20' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z'/></svg>
    <span>Payments</span>
  </div>
  <div class='tab-col'>
    <svg width='20' height='20' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'/><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'/></svg>
    <span>Repairs</span>
  </div>
  <div class='tab-col active'>
    <svg width='20' height='20' fill='currentColor' viewBox='0 0 24 24'><path d='M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z'/></svg>
    <span>More</span>
  </div>
</div>
"""

# 1. Screen 2: Category Filter Dropdown Open
html_category_filter = f"""<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<style>{COMMON_CSS}</style>
</head>
<body>
<div class='bg-sky'></div>
{make_header_html()}

<div class='scroll-area'>
  <div class='welcome-card'>
    <div class='home-icon-box'>
      <svg width='22' height='22' fill='#1765F5' viewBox='0 0 24 24'><path d='M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'/></svg>
    </div>
    <div>
      <div class='welcome-sub'>Welcome Back,</div>
      <div class='welcome-title'>Tenant</div>
      <div class='welcome-desc'>Manage your important rental documents.</div>
    </div>
  </div>

  <div class='doc-header-card'>
    <div>
      <div class='doc-title'>My Documents</div>
      <div class='doc-sub'>Manage your important rental documents.</div>
    </div>
    <div class='upload-btn'>
      <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2.5' d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12'/></svg>
      <span>Upload Document</span>
    </div>
  </div>

  <div class='filter-card'>
    <div class='search-row'>
      <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='#94A3B8'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'/></svg>
      <input type='text' class='search-input' placeholder='Search files by name...'>
    </div>
    <div class='filter-controls'>
      <div class='cat-picker-btn active'>
        <svg width='14' height='14' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z'/></svg>
        <span>Category: All</span>
        <svg width='12' height='12' fill='currentColor' viewBox='0 0 20 20'><path d='M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z'/></svg>
      </div>
      <div class='reset-btn'>
        <svg width='13' height='13' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'/></svg>
        <span>Reset</span>
      </div>
    </div>

    <!-- Category Popover Menu -->
    <div class='cat-popover'>
      <div class='cat-popover-title'>Select Category</div>
      <div class='cat-popover-item selected'>
        <span>📄</span>
        <span>Lease</span>
      </div>
      <div class='cat-popover-item'>
        <span>🧾</span>
        <span>Receipts</span>
      </div>
      <div class='cat-popover-item'>
        <span>📢</span>
        <span>Notices</span>
      </div>
      <div class='cat-popover-item'>
        <span>👥</span>
        <span>Community Documents</span>
      </div>
      <div class='cat-popover-item'>
        <span>🛡️</span>
        <span>Insurance</span>
      </div>
      <div class='cat-popover-item'>
        <span>📋</span>
        <span>Inspection Reports</span>
      </div>
    </div>
  </div>

  <div class='doc-card'>
    <div class='doc-icon-pdf'>
      <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'/></svg>
      <span>PDF</span>
    </div>
    <div class='doc-info'>
      <div class='doc-name'>Signed_Lease_Agreement.pdf</div>
      <div class='doc-cat-pill'>Rental Agreement</div>
      <div class='doc-meta'>
        <span>📅 Oct 31, 2026</span>
        <span>|</span>
        <span>💾 1.5 MB</span>
      </div>
    </div>
    <div class='download-btn'>
      <svg width='18' height='18' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4'/></svg>
    </div>
  </div>
</div>

{make_bottom_tabs()}
</body>
</html>
"""

# 2. Screen 3: Upload New Document Modal (File Selected: Renter_Insurance.pdf)
html_upload_modal = f"""<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<style>{COMMON_CSS}</style>
</head>
<body>
<div class='bg-sky'></div>
{make_header_html()}

<!-- Modal Overlay -->
<div class='modal-overlay'>
  <div class='modal-card'>
    <div class='modal-header'>
      <div class='modal-title'>Upload New Document</div>
      <button class='close-btn'>✕</button>
    </div>

    <!-- Dashed Dropzone -->
    <div class='dropzone'>
      <svg width='40' height='40' fill='none' viewBox='0 0 24 24' stroke='#1765F5'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12'/></svg>
      <div class='dropzone-title'>Drag and drop file here or click to browse</div>
      <div class='dropzone-sub'>PDF, PNG, JPG, JPEG up to 5MB</div>

      <!-- Selected File Card -->
      <div class='selected-file-card'>
        <div style='display:flex; align-items:center; gap:8px;'>
          <div class='doc-icon-pdf' style='width:32px; height:32px; border-radius:8px;'>
            <svg width='14' height='14' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'/></svg>
          </div>
          <div style='text-align:left;'>
            <div style='font-size:12.5px; font-weight:700; color:#142544;'>Renter_Insurance.pdf</div>
            <div style='font-size:10.5px; color:#64748B;'>1.4 MB</div>
          </div>
        </div>
        <div style='display:flex; align-items:center; gap:6px;'>
          <span style='color:#16A34A; font-size:14px;'>✓</span>
          <span style='font-size:12px; font-weight:700; color:#1765F5;'>Change File</span>
        </div>
      </div>
    </div>

    <div>
      <div class='form-label' style='margin-bottom:6px;'>Document Title *</div>
      <input type='text' class='form-input' placeholder='E.g., Renter Insurance Policy' value=''>
    </div>

    <div>
      <div class='form-label' style='margin-bottom:6px;'>Category *</div>
      <div class='form-dropdown'>
        <span>Renter's Insurance</span>
        <svg width='14' height='14' fill='currentColor' viewBox='0 0 20 20'><path d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z'/></svg>
      </div>
    </div>

    <div class='modal-actions'>
      <button class='btn-cancel'>Cancel</button>
      <button class='btn-upload'>Upload File</button>
    </div>
  </div>
</div>

{make_bottom_tabs()}
</body>
</html>
"""

# 3. Screen 4: Upload Modal with Other Category & Custom Name (Vehicle Documents)
html_upload_custom = f"""<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<style>{COMMON_CSS}</style>
</head>
<body>
<div class='bg-sky'></div>
{make_header_html()}

<!-- Modal Overlay -->
<div class='modal-overlay'>
  <div class='modal-card'>
    <div class='modal-header'>
      <div class='modal-title'>Upload New Document</div>
      <button class='close-btn'>✕</button>
    </div>

    <!-- Dashed Dropzone -->
    <div class='dropzone'>
      <svg width='40' height='40' fill='none' viewBox='0 0 24 24' stroke='#1765F5'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12'/></svg>
      <div class='dropzone-title'>Drag and drop file here or click to browse</div>
      <div class='dropzone-sub'>PDF, PNG, JPG, JPEG up to 5MB</div>
    </div>

    <div>
      <div class='form-label' style='margin-bottom:6px;'>Document Title *</div>
      <input type='text' class='form-input' value='Vehicle RC Certificate'>
    </div>

    <div>
      <div class='form-label' style='margin-bottom:6px;'>Category *</div>
      <div class='form-dropdown'>
        <span>Other</span>
        <svg width='14' height='14' fill='currentColor' viewBox='0 0 20 20'><path d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z'/></svg>
      </div>
    </div>

    <div>
      <div class='form-label' style='margin-bottom:6px;'>Custom Category Name *</div>
      <input type='text' class='form-input' value='Vehicle Documents'>
    </div>

    <div class='modal-actions'>
      <button class='btn-cancel'>Cancel</button>
      <button class='btn-upload'>Upload File</button>
    </div>
  </div>
</div>

{make_bottom_tabs()}
</body>
</html>
"""

# 4. Screen 5: Upload Success Banner + New File on Top
html_upload_success = f"""<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<style>{COMMON_CSS}</style>
</head>
<body>
<div class='bg-sky'></div>
{make_header_html()}

<div class='scroll-area'>
  <!-- Toast 1: Document uploaded successfully! -->
  <div class='toast-success'>
    <div style='display:flex; align-items:center; gap:8px;'>
      <svg width='18' height='18' fill='#16A34A' viewBox='0 0 20 20'><path fill-rule='evenodd' d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z' clip-rule='evenodd'/></svg>
      <span>Document uploaded successfully!</span>
    </div>
    <span style='cursor:pointer; color:#166534;'>✕</span>
  </div>

  <div class='welcome-card'>
    <div class='home-icon-box'>
      <svg width='22' height='22' fill='#1765F5' viewBox='0 0 24 24'><path d='M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'/></svg>
    </div>
    <div>
      <div class='welcome-sub'>Welcome Back,</div>
      <div class='welcome-title'>Tenant</div>
      <div class='welcome-desc'>Manage your important rental documents.</div>
    </div>
  </div>

  <div class='doc-header-card'>
    <div>
      <div class='doc-title'>My Documents</div>
      <div class='doc-sub'>Manage your important rental documents.</div>
    </div>
    <div class='upload-btn'>
      <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2.5' d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12'/></svg>
      <span>Upload Document</span>
    </div>
  </div>

  <div class='filter-card'>
    <div class='search-row'>
      <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='#94A3B8'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'/></svg>
      <input type='text' class='search-input' placeholder='Search files by name...'>
    </div>
    <div class='filter-controls'>
      <div class='cat-picker-btn'>
        <svg width='14' height='14' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z'/></svg>
        <span>Category: All</span>
        <svg width='12' height='12' fill='currentColor' viewBox='0 0 20 20'><path d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z'/></svg>
      </div>
      <div class='reset-btn'>
        <svg width='13' height='13' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'/></svg>
        <span>Reset</span>
      </div>
    </div>
  </div>

  <!-- Document Card 1: Newly uploaded Vehicle_RC_Certificate.pdf -->
  <div class='doc-card'>
    <div class='doc-icon-img'>
      <svg width='20' height='20' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'/></svg>
    </div>
    <div class='doc-info'>
      <div class='doc-name'>Vehicle_RC_Certificate.pdf</div>
      <div class='doc-cat-pill'>Vehicle Documents</div>
      <div class='doc-meta'>
        <span>📅 Nov 02, 2026</span>
        <span>|</span>
        <span>💾 1.2 MB</span>
      </div>
    </div>
    <div class='download-btn'>
      <svg width='18' height='18' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4'/></svg>
    </div>
  </div>

  <!-- Document Card 2: Signed Lease -->
  <div class='doc-card'>
    <div class='doc-icon-pdf'>
      <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'/></svg>
      <span>PDF</span>
    </div>
    <div class='doc-info'>
      <div class='doc-name'>Signed_Lease_Agreement.pdf</div>
      <div class='doc-cat-pill'>Rental Agreement</div>
      <div class='doc-meta'>
        <span>📅 Oct 31, 2026</span>
        <span>|</span>
        <span>💾 1.5 MB</span>
      </div>
    </div>
    <div class='download-btn'>
      <svg width='18' height='18' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4'/></svg>
    </div>
  </div>
</div>

{make_bottom_tabs()}
</body>
</html>
"""

# 5. Screen 6: Download Started Banner
html_download_toast = f"""<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<style>{COMMON_CSS}</style>
</head>
<body>
<div class='bg-sky'></div>
{make_header_html()}

<div class='scroll-area'>
  <!-- Toast 2: Download Started -->
  <div class='toast-download'>
    <div style='display:flex; align-items:center; gap:10px;'>
      <div style='width:32px; height:32px; border-radius:16px; background:#1E40AF; display:flex; align-items:center; justify-content:center;'>
        <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='#FFFFFF'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4'/></svg>
      </div>
      <div>
        <div style='font-size:13px; font-weight:800; color:#FFFFFF;'>Download Started</div>
        <div style='font-size:11px; color:#DBEAFE;'>Please check your downloads.</div>
      </div>
    </div>
    <span style='cursor:pointer; color:#FFFFFF;'>✕</span>
  </div>

  <div class='welcome-card'>
    <div class='home-icon-box'>
      <svg width='22' height='22' fill='#1765F5' viewBox='0 0 24 24'><path d='M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'/></svg>
    </div>
    <div>
      <div class='welcome-sub'>Welcome Back,</div>
      <div class='welcome-title'>Tenant</div>
      <div class='welcome-desc'>Manage your important rental documents.</div>
    </div>
  </div>

  <div class='doc-header-card'>
    <div>
      <div class='doc-title'>My Documents</div>
      <div class='doc-sub'>Manage your important rental documents.</div>
    </div>
    <div class='upload-btn'>
      <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2.5' d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12'/></svg>
      <span>Upload Document</span>
    </div>
  </div>

  <div class='filter-card'>
    <div class='search-row'>
      <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='#94A3B8'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'/></svg>
      <input type='text' class='search-input' placeholder='Search files by name...'>
    </div>
    <div class='filter-controls'>
      <div class='cat-picker-btn'>
        <svg width='14' height='14' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z'/></svg>
        <span>Category: All</span>
        <svg width='12' height='12' fill='currentColor' viewBox='0 0 20 20'><path d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z'/></svg>
      </div>
      <div class='reset-btn'>
        <svg width='13' height='13' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'/></svg>
        <span>Reset</span>
      </div>
    </div>
  </div>

  <div class='doc-card'>
    <div class='doc-icon-img'>
      <svg width='20' height='20' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'/></svg>
    </div>
    <div class='doc-info'>
      <div class='doc-name'>Vehicle_RC_Certificate.pdf</div>
      <div class='doc-cat-pill'>Vehicle Documents</div>
      <div class='doc-meta'>
        <span>📅 Nov 02, 2026</span>
        <span>|</span>
        <span>💾 1.2 MB</span>
      </div>
    </div>
    <div class='download-btn'>
      <svg width='18' height='18' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4'/></svg>
    </div>
  </div>
</div>

{make_bottom_tabs()}
</body>
</html>
"""

renders = [
    ("doc_screen2_filter.html", "screenshot_tenant_doc_category_filter.png", html_category_filter),
    ("doc_screen3_upload.html", "screenshot_tenant_doc_upload_modal.png", html_upload_modal),
    ("doc_screen4_custom.html", "screenshot_tenant_doc_upload_custom.png", html_upload_custom),
    ("doc_screen5_success.html", "screenshot_tenant_doc_upload_success.png", html_upload_success),
    ("doc_screen6_download.html", "screenshot_tenant_doc_download_toast.png", html_download_toast),
]

for html_file, png_file, content in renders:
    with open(html_file, 'w', encoding='utf-8') as f:
        f.write(content)
    
    html_abs = os.path.abspath(html_file)
    png_abs_root = os.path.abspath(png_file)
    png_abs_artifact = os.path.join(OUT_DIR, png_file)

    subprocess.run([CHROME, '--headless', '--no-sandbox', '--disable-gpu', f'--screenshot={png_abs_root}', '--window-size=412,890', f'file:///{html_abs}'], capture_output=True)
    subprocess.run([CHROME, '--headless', '--no-sandbox', '--disable-gpu', f'--screenshot={png_abs_artifact}', '--window-size=412,890', f'file:///{html_abs}'], capture_output=True)
    print(f"Captured {png_file} -> Root exists: {os.path.exists(png_abs_root)}, Artifact exists: {os.path.exists(png_abs_artifact)}")

# Also copy screenshot_tenant_documents_main.png to artifact directory
src_main = os.path.abspath('screenshot_tenant_documents_main.png')
dst_main = os.path.join(OUT_DIR, 'screenshot_tenant_documents_main.png')
if os.path.exists(src_main):
    import shutil
    shutil.copyfile(src_main, dst_main)
    print(f"Copied {src_main} to {dst_main}: {os.path.exists(dst_main)}")

