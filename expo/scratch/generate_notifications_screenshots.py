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

/* Scrollable area */
.scroll-area {
  position: relative;
  z-index: 10;
  flex: 1;
  overflow-y: auto;
  padding: 4px 18px 20px 18px;
  display: flex;
  flex-direction: column;
  gap: 13px;
}

/* Welcome Card */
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
.notif-hero-icon-box {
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

/* Main Header */
.notif-header-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.notif-title {
  font-size: 20px;
  font-weight: 800;
  color: #142544;
}
.notif-sub {
  font-size: 11.5px;
  color: #64748B;
  margin-top: 2px;
  line-height: 16px;
}
.mark-all-btn {
  background: #1765F5;
  color: #FFFFFF;
  border-radius: 12px;
  padding: 8px 12px;
  font-size: 11.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 5px;
  box-shadow: 0 3px 8px rgba(23,101,245,0.25);
  cursor: pointer;
  white-space: nowrap;
}

/* Activity Bar */
.activity-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 0;
}
.activity-left {
  display: flex;
  align-items: center;
  gap: 6px;
}
.activity-title {
  font-size: 13.5px;
  font-weight: 800;
  color: #142544;
}
.count-pill {
  background: #E2E8F0;
  border-radius: 10px;
  padding: 2px 7px;
  font-size: 11px;
  font-weight: 700;
  color: #475569;
}
.unread-pill {
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  border-radius: 10px;
  padding: 2px 7px;
  font-size: 11px;
  font-weight: 700;
  color: #1765F5;
}
.clear-all-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #FEF2F2;
  border: 1px solid #FECACA;
  border-radius: 10px;
  padding: 6px 10px;
  font-size: 11.5px;
  font-weight: 700;
  color: #EF4444;
  cursor: pointer;
}

/* Notification Mobile Card */
.notif-card {
  display: flex;
  background: #FFFFFF;
  border-radius: 16px;
  border: 1px solid #DCE6F5;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(20,37,68,0.04);
}
.notif-card.unread {
  background: #FCFDFF;
  border-color: #CBDCF8;
}
.unread-accent-bar {
  width: 4px;
  background: #1765F5;
  flex-shrink: 0;
}
.notif-card-content {
  flex: 1;
  padding: 13px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.notif-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.badge-group {
  display: flex;
  align-items: center;
  gap: 7px;
}
.type-icon {
  width: 30px;
  height: 30px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.status-badge {
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 800;
  border: 1px solid transparent;
}
.time-text {
  font-size: 11px;
  color: #94A3B8;
  font-weight: 500;
}
.card-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}
.single-mark-btn {
  padding: 3px 7px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 700;
  color: #1765F5;
  cursor: pointer;
}
.unread-blue-dot {
  width: 8px;
  height: 8px;
  border-radius: 4px;
  background: #1765F5;
}
.dismiss-card-btn {
  color: #94A3B8;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
}
.card-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #142544;
}
.card-title.unread {
  font-weight: 800;
  color: #0F172A;
}
.card-body {
  font-size: 12px;
  color: #64748B;
  line-height: 17px;
}
.card-action-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  padding-top: 8px;
  border-top: 1px solid #F1F5F9;
  font-size: 11.5px;
  font-weight: 700;
  color: #1765F5;
  cursor: pointer;
}

/* Empty State Card */
.empty-card {
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  border-radius: 18px;
  padding: 34px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.empty-bell-circle {
  width: 72px;
  height: 72px;
  border-radius: 36px;
  background: #EFF6FF;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
}
.empty-title {
  font-size: 16px;
  font-weight: 800;
  color: #142544;
}
.empty-sub {
  font-size: 12px;
  color: #64748B;
  line-height: 18px;
  max-width: 260px;
}
.reload-alerts-btn {
  margin-top: 10px;
  background: #1765F5;
  color: #FFFFFF;
  border-radius: 12px;
  padding: 10px 18px;
  font-size: 12.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

/* Critical Gradient Banner (Dashboard) */
.critical-banner {
  background: #1E3A8A;
  border-radius: 16px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 4px 14px rgba(30, 58, 138, 0.25);
}
.critical-top {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.critical-icon {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: rgba(255,255,255,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.critical-title {
  font-size: 14px;
  font-weight: 800;
  color: #FFFFFF;
}
.critical-sub {
  font-size: 11.5px;
  color: #DBEAFE;
  margin-top: 2px;
  line-height: 16px;
}
.critical-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.btn-pay-now {
  background: #FFFFFF;
  color: #1765F5;
  border-radius: 8px;
  padding: 7px 12px;
  font-size: 12px;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
.btn-all-alerts {
  background: rgba(255,255,255,0.18);
  color: #FFFFFF;
  border-radius: 8px;
  padding: 7px 12px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.btn-dismiss {
  color: rgba(255,255,255,0.7);
  font-size: 12px;
  font-weight: 600;
  margin-left: auto;
  cursor: pointer;
}

/* Modal Overlay */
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
  padding: 18px 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.modal-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.modal-title {
  font-size: 17px;
  font-weight: 800;
  color: #142544;
}
.modal-sub {
  font-size: 11px;
  color: #64748B;
  margin-top: 1px;
}
.new-pill {
  background: #FEE2E2;
  color: #EF4444;
  border-radius: 6px;
  padding: 1px 6px;
  font-size: 10px;
  font-weight: 800;
}
.modal-actions-strip {
  display: flex;
  gap: 8px;
  padding-bottom: 4px;
}
.strip-btn {
  flex: 1;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  padding: 6px;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
}
.modal-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 380px;
  overflow-y: auto;
}
.modal-item {
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  gap: 10px;
  cursor: pointer;
}
.modal-item.unread {
  background: #EFF6FF;
  border-color: #BFDBFE;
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

def make_header_html(unread=4):
    badge_html = f"<div class='bell-badge'>{unread}</div>" if unread > 0 else ""
    return f"""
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
      {badge_html}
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

# 1. Screen 1: Notifications Main Screen
html_main = f"""<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<style>{COMMON_CSS}</style>
</head>
<body>
<div class='bg-sky'></div>
{make_header_html(4)}

<div class='scroll-area'>
  <!-- Welcome Card -->
  <div class='welcome-card'>
    <div class='notif-hero-icon-box'>
      <svg width='22' height='22' fill='#1765F5' viewBox='0 0 24 24'><path d='M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z'/></svg>
    </div>
    <div>
      <div class='welcome-sub'>Welcome Back,</div>
      <div class='welcome-title'>Tenant</div>
      <div class='welcome-desc'>Stay updated with your residency alerts and broadcasts.</div>
    </div>
  </div>

  <!-- Header Card: Title, Description & Mark All Read -->
  <div class='notif-header-card'>
    <div>
      <div class='notif-title'>Tenant Notifications</div>
      <div class='notif-sub'>Stay updated with your lease, payments, maintenance and announcements.</div>
    </div>
    <div class='mark-all-btn'>
      <svg width='15' height='15' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2.5' d='M5 13l4 4L19 7'/></svg>
      <span>Mark All as Read</span>
    </div>
  </div>

  <!-- Activity Bar -->
  <div class='activity-bar'>
    <div class='activity-left'>
      <span class='activity-title'>Recent Activity</span>
      <span class='count-pill'>5</span>
      <span class='unread-pill'>4 unread</span>
    </div>
    <div class='clear-all-btn'>
      <svg width='13' height='13' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'/></svg>
      <span>Clear All</span>
    </div>
  </div>

  <!-- Card 1: Rent Payment Due (Warning - Orange) -->
  <div class='notif-card unread'>
    <div class='unread-accent-bar'></div>
    <div class='notif-card-content'>
      <div class='notif-card-top'>
        <div class='badge-group'>
          <div class='type-icon' style='background:#FEF3C7;'>
            <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='#F59E0B'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z'/></svg>
          </div>
          <div class='status-badge' style='background:#FFFBEB; color:#D97706; border-color:#FDE68A;'>Warning</div>
          <span class='time-text'>2026-10-28 09:00 AM</span>
        </div>
        <div class='card-actions'>
          <div class='single-mark-btn'>Mark Read</div>
          <div class='unread-blue-dot'></div>
          <div class='dismiss-card-btn'>✕</div>
        </div>
      </div>
      <div>
        <div class='card-title unread'>Upcoming Rent Payment Due</div>
        <div class='card-body'>Your monthly rent of $1,850.00 for Unit 202 is due on the 1st of next month. Avoid late fees.</div>
      </div>
      <div class='card-action-row'>
        <span>View Rent / Submit Payment →</span>
      </div>
    </div>
  </div>

  <!-- Card 2: Water Line Maintenance (Urgent - Red) -->
  <div class='notif-card unread'>
    <div class='unread-accent-bar' style='background:#EF4444;'></div>
    <div class='notif-card-content'>
      <div class='notif-card-top'>
        <div class='badge-group'>
          <div class='type-icon' style='background:#FEE2E2;'>
            <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='#EF4444'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'/><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'/></svg>
          </div>
          <div class='status-badge' style='background:#FEF2F2; color:#DC2626; border-color:#FECACA;'>Urgent</div>
          <span class='time-text'>2026-10-27 02:15 PM</span>
        </div>
        <div class='card-actions'>
          <div class='single-mark-btn'>Mark Read</div>
          <div class='unread-blue-dot' style='background:#EF4444;'></div>
          <div class='dismiss-card-btn'>✕</div>
        </div>
      </div>
      <div>
        <div class='card-title unread'>Upcoming Water Line Maintenance</div>
        <div class='card-body'>Scheduled preventive water valve inspection on Thursday between 10 AM - 1 PM. Please ensure taps are closed.</div>
      </div>
      <div class='card-action-row'>
        <span>Track Maintenance Dispatch →</span>
      </div>
    </div>
  </div>

  <!-- Card 3: Lease Renewal Option (Info - Blue) -->
  <div class='notif-card unread'>
    <div class='unread-accent-bar'></div>
    <div class='notif-card-content'>
      <div class='notif-card-top'>
        <div class='badge-group'>
          <div class='type-icon' style='background:#DBEAFE;'>
            <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='#1765F5'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'/></svg>
          </div>
          <div class='status-badge' style='background:#EFF6FF; color:#1765F5; border-color:#BFDBFE;'>Info</div>
          <span class='time-text'>2026-10-25 04:00 PM</span>
        </div>
        <div class='card-actions'>
          <div class='single-mark-btn'>Mark Read</div>
          <div class='unread-blue-dot'></div>
          <div class='dismiss-card-btn'>✕</div>
        </div>
      </div>
      <div>
        <div class='card-title unread'>Lease Renewal Option Available</div>
        <div class='card-body'>Your 12-month lock-in renewal rate for Unit 202 is ready. Review your contract addendum under Lease.</div>
      </div>
      <div class='card-action-row'>
        <span>Review Lease Agreement →</span>
      </div>
    </div>
  </div>

  <!-- Card 4: ACH Rent Payment Settled (Success - Green, Read) -->
  <div class='notif-card'>
    <div class='notif-card-content'>
      <div class='notif-card-top'>
        <div class='badge-group'>
          <div class='type-icon' style='background:#DCFCE7;'>
            <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='#16A34A'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'/></svg>
          </div>
          <div class='status-badge' style='background:#ECFDF5; color:#059669; border-color:#A7F3D0;'>Success</div>
          <span class='time-text'>2026-10-01 09:30 AM</span>
        </div>
        <div class='card-actions'>
          <div class='dismiss-card-btn'>✕</div>
        </div>
      </div>
      <div>
        <div class='card-title'>ACH Rent Payment Cleared & Settled</div>
        <div class='card-body'>Official payment receipt #RCP-847291-ZTR confirmed for October 2026 rent ($1,850.00). Balance is $0.00.</div>
      </div>
      <div class='card-action-row'>
        <span>View Rent / Submit Payment →</span>
      </div>
    </div>
  </div>
</div>

{make_bottom_tabs()}
</body>
</html>
"""

# 2. Screen 2: Empty State ("No Alerts – You're all caught up!")
html_empty = f"""<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<style>{COMMON_CSS}</style>
</head>
<body>
<div class='bg-sky'></div>
{make_header_html(0)}

<div class='scroll-area'>
  <!-- Welcome Card -->
  <div class='welcome-card'>
    <div class='notif-hero-icon-box'>
      <svg width='22' height='22' fill='#1765F5' viewBox='0 0 24 24'><path d='M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z'/></svg>
    </div>
    <div>
      <div class='welcome-sub'>Welcome Back,</div>
      <div class='welcome-title'>Tenant</div>
      <div class='welcome-desc'>Stay updated with your residency alerts and broadcasts.</div>
    </div>
  </div>

  <!-- Header Card -->
  <div class='notif-header-card'>
    <div>
      <div class='notif-title'>Tenant Notifications</div>
      <div class='notif-sub'>Stay updated with your lease, payments, maintenance and announcements.</div>
    </div>
  </div>

  <!-- Activity Bar (0 alerts) -->
  <div class='activity-bar'>
    <div class='activity-left'>
      <span class='activity-title'>Recent Activity</span>
      <span class='count-pill'>0</span>
    </div>
  </div>

  <!-- Empty State Card -->
  <div class='empty-card'>
    <div class='empty-bell-circle'>
      <svg width='40' height='40' fill='none' viewBox='0 0 24 24' stroke='#94A3B8'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='1.8' d='M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9'/></svg>
    </div>
    <div class='empty-title'>No Alerts – You're all caught up!</div>
    <div class='empty-sub'>You have no pending residency alerts, rent notices, or community broadcasts.</div>
    <div class='reload-alerts-btn'>
      <svg width='15' height='15' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'/></svg>
      <span>Reload Alerts</span>
    </div>
  </div>
</div>

{make_bottom_tabs()}
</body>
</html>
"""

# 3. Screen 3: Header Notification Bell Dropdown / Modal
html_dropdown = f"""<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<style>{COMMON_CSS}</style>
</head>
<body>
<div class='bg-sky'></div>
{make_header_html(4)}

<!-- Modal Overlay -->
<div class='modal-overlay'>
  <div class='modal-card'>
    <div class='modal-header'>
      <div>
        <div class='modal-title-row'>
          <div class='modal-title'>Resident Notifications</div>
          <span class='new-pill'>4 new</span>
        </div>
        <div class='modal-sub'>Unit 202 • Instant Residency Alerts</div>
      </div>
      <span style='cursor:pointer; font-size:18px; color:#142544;'>✕</span>
    </div>

    <!-- Quick Actions Strip: Read All & Clear -->
    <div class='modal-actions-strip'>
      <div class='strip-btn' style='color:#1765F5;'>
        <svg width='14' height='14' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2.5' d='M5 13l4 4L19 7'/></svg>
        <span>Read All</span>
      </div>
      <div class='strip-btn' style='color:#EF4444;'>
        <svg width='14' height='14' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'/></svg>
        <span>Clear Read</span>
      </div>
    </div>

    <!-- Notifications List -->
    <div class='modal-list'>
      <!-- Item 1: Rent Payment Due -->
      <div class='modal-item unread'>
        <div style='width:32px; height:32px; border-radius:8px; background:#FEF3C7; display:flex; align-items:center; justify-content:center; flex-shrink:0;'>
          <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='#F59E0B'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z'/></svg>
        </div>
        <div style='flex:1;'>
          <div style='display:flex; justify-content:space-between; align-items:center;'>
            <span style='font-size:12.5px; font-weight:800; color:#142544;'>Upcoming Rent Payment Due</span>
            <span style='font-size:9.5px; font-weight:800; color:#D97706; background:#FFFBEB; padding:1px 5px; border-radius:4px;'>Warning</span>
          </div>
          <div style='font-size:11px; color:#64748B; margin-top:2px;'>Rent of $1,850.00 for Unit 202 is due on Nov 1.</div>
          <div style='display:flex; justify-content:space-between; margin-top:4px;'>
            <span style='font-size:10px; color:#94A3B8;'>2026-10-28 09:00 AM</span>
            <span style='font-size:10.5px; font-weight:700; color:#1765F5;'>Tap to view →</span>
          </div>
        </div>
      </div>

      <!-- Item 2: Water Line Maintenance -->
      <div class='modal-item unread'>
        <div style='width:32px; height:32px; border-radius:8px; background:#FEE2E2; display:flex; align-items:center; justify-content:center; flex-shrink:0;'>
          <svg width='16' height='16' fill='none' viewBox='0 0 24 24' stroke='#EF4444'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'/><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'/></svg>
        </div>
        <div style='flex:1;'>
          <div style='display:flex; justify-content:space-between; align-items:center;'>
            <span style='font-size:12.5px; font-weight:800; color:#142544;'>Water Line Maintenance</span>
            <span style='font-size:9.5px; font-weight:800; color:#DC2626; background:#FEF2F2; padding:1px 5px; border-radius:4px;'>Urgent</span>
          </div>
          <div style='font-size:11px; color:#64748B; margin-top:2px;'>Scheduled water valve inspection on Thursday.</div>
          <div style='display:flex; justify-content:space-between; margin-top:4px;'>
            <span style='font-size:10px; color:#94A3B8;'>2026-10-27 02:15 PM</span>
            <span style='font-size:10.5px; font-weight:700; color:#1765F5;'>Tap to view →</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer View All Action -->
    <div style='text-align:center; padding-top:6px;'>
      <span style='font-size:12.5px; font-weight:800; color:#1765F5; cursor:pointer;'>View All in Notification Center →</span>
    </div>
  </div>
</div>

{make_bottom_tabs()}
</body>
</html>
"""

# 4. Screen 4: Dashboard Critical Rent Notice Gradient Banner
html_banner = f"""<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<style>{COMMON_CSS}</style>
</head>
<body>
<div class='bg-sky'></div>
{make_header_html(4)}

<div class='scroll-area'>
  <!-- Critical Rent Notice Banner (Requirement 7) -->
  <div class='critical-banner'>
    <div class='critical-top'>
      <div class='critical-icon'>
        <svg width='22' height='22' fill='#FFFFFF' viewBox='0 0 24 24'><path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z'/></svg>
      </div>
      <div style='flex:1;'>
        <div class='critical-title'>Monthly Rent Notice • Unit 202</div>
        <div class='critical-sub'>Your rent of $1,850.00 is due on Nov 1, 2026. Complete payment now to avoid late fee charges.</div>
      </div>
    </div>
    <div class='critical-actions'>
      <div class='btn-pay-now'>
        <svg width='14' height='14' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z'/></svg>
        <span>Pay Rent Now</span>
      </div>
      <div class='btn-all-alerts'>All Alerts</div>
      <div class='btn-dismiss'>Dismiss</div>
    </div>
  </div>

  <!-- Welcome Card -->
  <div class='welcome-card'>
    <div class='notif-hero-icon-box'>
      <svg width='22' height='22' fill='#1765F5' viewBox='0 0 24 24'><path d='M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'/></svg>
    </div>
    <div>
      <div class='welcome-sub'>Welcome Back,</div>
      <div class='welcome-title'>Tenant</div>
      <div class='welcome-desc'>Here's your latest rental information and updates.</div>
    </div>
  </div>

  <!-- 2 Metric KPI Cards Row: Current Rent Due & Outstanding Balance -->
  <div style='display:flex; gap:10px;'>
    <div style='flex:1; background:#FFFFFF; border:1px solid #DCE6F5; border-radius:16px; padding:12px; box-shadow:0 2px 6px rgba(20,37,68,0.03);'>
      <div style='font-size:10px; font-weight:800; color:#64748B;'>CURRENT RENT DUE</div>
      <div style='font-size:18px; font-weight:800; color:#142544; margin:4px 0;'>$1,850.00</div>
      <div style='font-size:10.5px; color:#64748B;'>Due Nov 1, 2026</div>
    </div>
    <div style='flex:1; background:#FFFFFF; border:1px solid #DCE6F5; border-radius:16px; padding:12px; box-shadow:0 2px 6px rgba(20,37,68,0.03);'>
      <div style='font-size:10px; font-weight:800; color:#64748B;'>OUTSTANDING BALANCE</div>
      <div style='font-size:18px; font-weight:800; color:#059669; margin:4px 0;'>$0.00</div>
      <div style='font-size:10.5px; color:#059669; font-weight:700;'>Account Status: Paid in Full</div>
    </div>
  </div>
</div>

{make_bottom_tabs()}
</body>
</html>
"""

renders = [
    ("notif_screen1_main.html", "screenshot_tenant_notifications_main.png", html_main),
    ("notif_screen2_empty.html", "screenshot_tenant_notifications_empty.png", html_empty),
    ("notif_screen3_dropdown.html", "screenshot_tenant_notifications_bell_dropdown.png", html_dropdown),
    ("notif_screen4_banner.html", "screenshot_tenant_dashboard_critical_banner.png", html_banner),
]

for html_file, png_file, content in renders:
    with open(html_file, 'w', encoding='utf-8') as f:
        f.write(content)
    
    html_abs = os.path.abspath(html_file)
    png_abs_root = os.path.abspath(png_file)
    png_abs_artifact = os.path.join(OUT_DIR, png_file)

    subprocess.run([CHROME, '--headless', '--no-sandbox', '--disable-gpu', f'--screenshot={png_abs_root}', '--window-size=412,890', f'file:///{html_abs}'], capture_output=True)
    subprocess.run([CHROME, '--headless', '--no-sandbox', '--disable-gpu', f'--screenshot={png_abs_artifact}', '--window-size=412,890', f'file:///{html_abs}'], capture_output=True)
    print(f"Captured {png_file} -> Root: {os.path.exists(png_abs_root)}, Artifact: {os.path.exists(png_abs_artifact)}")

