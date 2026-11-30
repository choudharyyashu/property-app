import base64
import subprocess
import os

tenant_hero_path = r'assets\images\tenant-hero-bg.jpg'
tenant_hero_b64 = ""
if os.path.exists(tenant_hero_path):
    with open(tenant_hero_path, 'rb') as f:
        tenant_hero_b64 = base64.b64encode(f.read()).decode('utf-8')

# 1. SCREENSHOT 1: MAINTENANCE REQUEST LOGS SCREEN
html_maint = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* {{ box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }}
body {{
  width: 412px;
  height: 890px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background: #EFF6FF;
  position: relative;
  display: flex;
  flex-direction: column;
}}
.bg-gradient {{
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 10%, #DCEBFE 0%, #EFF6FF 65%, #E2EEFE 100%);
  z-index: 1;
}}
.status-bar {{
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
}}
.top-header {{
  position: relative;
  z-index: 10;
  padding: 8px 18px 12px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}}
.brand-group {{
  display: flex;
  align-items: center;
  gap: 10px;
}}
.building-box {{
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(20,43,85,0.05);
}}
.brand-titles {{
  display: flex;
  flex-direction: column;
}}
.brand-name {{
  font-size: 17.5px;
  font-weight: 800;
  color: #142544;
  letter-spacing: -0.3px;
}}
.brand-sub {{
  font-size: 11px;
  font-weight: 600;
  color: #64748B;
  margin-top: 1px;
}}
.header-actions {{
  display: flex;
  align-items: center;
  gap: 10px;
}}
.notif-bell-btn {{
  width: 40px;
  height: 40px;
  border-radius: 20px;
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: 0 2px 6px rgba(20,43,85,0.05);
}}
.notif-badge {{
  position: absolute;
  top: 1px;
  right: 1px;
  width: 17px;
  height: 17px;
  border-radius: 9px;
  background: #EF4444;
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #FFFFFF;
}}
.avatar-ds {{
  width: 40px;
  height: 40px;
  border-radius: 20px;
  background: #1765F5;
  color: #FFFFFF;
  font-size: 13.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(23,101,245,0.3);
}}

/* Main Scrollable Content */
.main-content {{
  position: relative;
  z-index: 10;
  flex: 1;
  overflow-y: auto;
  padding: 4px 18px 80px 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}}

/* Hero Header Card */
.hero-card {{
  background: #FFFFFF;
  border: 1px solid #D5E3FF;
  border-radius: 24px;
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 8px 24px rgba(23,101,245,0.06);
}}
.hero-icon-box {{
  width: 62px;
  height: 62px;
  border-radius: 18px;
  background: #DBEAFE;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}}
.hero-text-wrap {{
  flex: 1;
}}
.hero-title {{
  font-size: 20px;
  font-weight: 800;
  color: #142544;
  line-height: 1.2;
}}
.hero-sub {{
  font-size: 12.5px;
  color: #64748B;
  margin-top: 4px;
  line-height: 1.35;
}}

/* Search & Filter Bar */
.search-filter-row {{
  display: flex;
  align-items: center;
  gap: 10px;
}}
.search-bar {{
  flex: 1;
  height: 46px;
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  border-radius: 23px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 10px;
  box-shadow: 0 2px 6px rgba(20,43,85,0.03);
}}
.search-bar input {{
  border: none;
  outline: none;
  background: transparent;
  font-size: 13.5px;
  color: #142544;
  width: 100%;
}}
.filter-btn {{
  height: 46px;
  padding: 0 18px;
  border-radius: 23px;
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 700;
  color: #142544;
  box-shadow: 0 2px 6px rgba(20,43,85,0.03);
}}

/* Ticket Cards */
.ticket-card {{
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 20px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: 0 4px 12px rgba(20,43,85,0.04);
}}
.ticket-top {{
  display: flex;
  justify-content: space-between;
  align-items: center;
}}
.date-wrap {{
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 600;
  color: #64748B;
}}
.priority-pill {{
  background: #DBEAFE;
  color: #1765F5;
  font-size: 11.5px;
  font-weight: 800;
  padding: 4px 14px;
  border-radius: 16px;
  letter-spacing: 0.5px;
}}
.ticket-bottom {{
  display: flex;
  justify-content: space-between;
  align-items: center;
}}
.ticket-title {{
  font-size: 17px;
  font-weight: 800;
  color: #142544;
}}
.ticket-actions {{
  display: flex;
  align-items: center;
  gap: 10px;
}}
.status-pill {{
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12.5px;
  font-weight: 700;
}}
.status-progress {{
  background: #FFEDD5;
  color: #D97706;
}}
.status-completed {{
  background: #DCFCE7;
  color: #16A34A;
}}
.eye-btn {{
  width: 36px;
  height: 36px;
  border-radius: 18px;
  background: #EFF6FF;
  border: 1px solid #DBEAFE;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1765F5;
}}

/* Pagination */
.pagination-wrap {{
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 6px;
  padding: 0 4px;
}}
.pagination-top {{
  display: flex;
  justify-content: space-between;
  align-items: center;
}}
.entries-ctrl {{
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #64748B;
  font-weight: 500;
}}
.entries-pill {{
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  border-radius: 12px;
  padding: 3px 10px;
  font-size: 12.5px;
  font-weight: 700;
  color: #142544;
  display: flex;
  align-items: center;
  gap: 4px;
}}
.page-counter {{
  font-size: 13px;
  font-weight: 600;
  color: #64748B;
}}
.pagination-btns {{
  display: flex;
  justify-content: center;
  gap: 12px;
}}
.page-btn {{
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 12px;
  padding: 8px 22px;
  font-size: 13px;
  font-weight: 600;
  color: #94A3B8;
}}

/* Floating AI Concierge Button */
.floating-concierge {{
  position: absolute;
  bottom: 84px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #1765F5 0%, #2563EB 100%);
  color: #FFFFFF;
  padding: 12px 22px;
  border-radius: 26px;
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 0.6px;
  box-shadow: 0 8px 20px rgba(23,101,245,0.45);
  z-index: 50;
}}

/* Bottom Navigation Bar */
.bottom-nav {{
  position: relative;
  z-index: 40;
  height: 68px;
  background: #FFFFFF;
  border-top: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding-bottom: 6px;
}}
.nav-item {{
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  color: #64748B;
  font-size: 10.5px;
  font-weight: 600;
  position: relative;
  height: 100%;
  flex: 1;
}}
.nav-item.active {{
  color: #1765F5;
  font-weight: 800;
}}
.nav-indicator {{
  position: absolute;
  bottom: 0;
  width: 30px;
  height: 3px;
  background: #1765F5;
  border-radius: 2px;
}}
</style>
</head>
<body>
<div class="bg-gradient"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>3:12</span>
  <span>5.00 KB/s • VoLTE • 10%</span>
</div>

<!-- Top Header Bar -->
<div class="top-header">
  <div class="brand-group">
    <div class="building-box">
      <svg width="22" height="22" fill="#1765F5" viewBox="0 0 24 24"><path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
    </div>
    <div class="brand-titles">
      <div class="brand-name">WhatsLandlord</div>
      <div class="brand-sub">Tenant Portal</div>
    </div>
  </div>
  <div class="header-actions">
    <div class="notif-bell-btn">
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#142544"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
      <div class="notif-badge">2</div>
    </div>
    <div class="avatar-ds">DS</div>
  </div>
</div>

<!-- Main Scroll Area -->
<div class="main-content">
  <!-- Hero Card -->
  <div class="hero-card">
    <div class="hero-icon-box">
      <svg width="32" height="32" fill="#1765F5" viewBox="0 0 24 24"><path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/></svg>
    </div>
    <div class="hero-text-wrap">
      <div class="hero-title">Maintenance<br>Request Logs</div>
      <div class="hero-sub">Track your maintenance requests and their status.</div>
    </div>
  </div>

  <!-- Search & Filter Row -->
  <div class="search-filter-row">
    <div class="search-bar">
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#64748B"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
      <input type="text" placeholder="Search service requests..." readonly value="">
    </div>
    <div class="filter-btn">
      <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#142544"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/></svg>
      <span>Filter</span>
    </div>
  </div>

  <!-- Ticket 1: test new fan -->
  <div class="ticket-card">
    <div class="ticket-top">
      <div class="date-wrap">
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
        <span>2026-10-31</span>
      </div>
      <div class="priority-pill">MEDIUM</div>
    </div>
    <div class="ticket-bottom">
      <div class="ticket-title">test new fan</div>
      <div class="ticket-actions">
        <div class="status-pill status-progress">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#D97706"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <span>In Progress</span>
        </div>
        <div class="eye-btn">
          <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
        </div>
      </div>
    </div>
  </div>

  <!-- Ticket 2: Fan fitt -->
  <div class="ticket-card">
    <div class="ticket-top">
      <div class="date-wrap">
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
        <span>2026-10-31</span>
      </div>
      <div class="priority-pill">MEDIUM</div>
    </div>
    <div class="ticket-bottom">
      <div class="ticket-title">Fan fitt</div>
      <div class="ticket-actions">
        <div class="status-pill status-completed">
          <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
          <span>Completed</span>
        </div>
        <div class="eye-btn">
          <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
        </div>
      </div>
    </div>
  </div>

  <!-- Pagination -->
  <div class="pagination-wrap">
    <div class="pagination-top">
      <div class="entries-ctrl">
        <span>Show</span>
        <div class="entries-pill">
          <span>10</span>
          <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="#142544"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
        </div>
        <span>entries</span>
      </div>
      <div class="page-counter">Page 1 of 1</div>
    </div>
    <div class="pagination-btns">
      <div class="page-btn">Previous</div>
      <div class="page-btn">Next</div>
    </div>
  </div>
</div>

<!-- Floating AI Concierge Pill -->
<div class="floating-concierge">
  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"/></svg>
  <span>24/7 AI CONCIERGE</span>
  <span>✨</span>
</div>

<!-- Bottom Navigation Bar -->
<div class="bottom-nav">
  <div class="nav-item">
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
    <span>Dashboard</span>
  </div>
  <div class="nav-item active">
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
    <span>Maintenance</span>
    <div class="nav-indicator"></div>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
    <span>Documents</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
    <span>Profile</span>
  </div>
</div>
</body>
</html>"""

# 2. SCREENSHOT 2: SUBMIT REPAIR REQUEST MODAL
html_modal = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* {{ box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }}
body {{
  width: 412px;
  height: 890px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background: radial-gradient(circle at 50% 20%, #C7DDFD 0%, #D8E7FD 50%, #B9D5FB 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}}
.modal-overlay {{
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.18);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}}
.modal-card {{
  width: 100%;
  max-width: 380px;
  background: #FFFFFF;
  border-radius: 24px;
  padding: 22px 20px;
  box-shadow: 0 16px 40px rgba(20,43,85,0.18);
  border: 1px solid #DCE6F5;
  display: flex;
  flex-direction: column;
  gap: 16px;
}}
.modal-header {{
  display: flex;
  align-items: center;
  gap: 12px;
  position: relative;
}}
.wrench-box {{
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: #DBEAFE;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}}
.header-text {{
  flex: 1;
}}
.title {{
  font-size: 18px;
  font-weight: 800;
  color: #142544;
}}
.subtitle {{
  font-size: 12px;
  color: #64748B;
  margin-top: 2px;
}}
.close-btn {{
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #142544;
  cursor: pointer;
}}

/* Form fields */
.field {{
  display: flex;
  flex-direction: column;
  gap: 6px;
}}
.field-label {{
  font-size: 13.5px;
  font-weight: 800;
  color: #142544;
}}
.input-text {{
  height: 44px;
  border-radius: 12px;
  border: 1px solid #CBD5E1;
  background: #FFFFFF;
  padding: 0 14px;
  font-size: 13.5px;
  color: #142544;
  outline: none;
}}
.two-cols {{
  display: flex;
  gap: 12px;
}}
.col {{
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}}
.dropdown-trigger {{
  height: 44px;
  border-radius: 12px;
  border: 1px solid #CBD5E1;
  background: #FFFFFF;
  padding: 0 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13.5px;
  font-weight: 700;
  color: #142544;
}}
.dropdown-left {{
  display: flex;
  align-items: center;
  gap: 6px;
}}
.exclamation-circle {{
  width: 18px;
  height: 18px;
  border-radius: 9px;
  background: #1765F5;
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}}
.textarea-wrapper {{
  position: relative;
}}
.textarea {{
  width: 100%;
  height: 90px;
  border-radius: 12px;
  border: 1px solid #CBD5E1;
  background: #FFFFFF;
  padding: 10px 12px;
  font-size: 13px;
  color: #142544;
  resize: none;
  outline: none;
}}
.resize-grip {{
  position: absolute;
  bottom: 8px;
  right: 8px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  opacity: 0.35;
}}
.grip-line {{
  height: 1.5px;
  background: #64748B;
  border-radius: 1px;
}}

/* Modal Footer Buttons */
.footer-row {{
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
}}
.btn-cancel {{
  height: 42px;
  padding: 0 20px;
  border-radius: 12px;
  background: #F1F5F9;
  border: 1px solid #E2E8F0;
  color: #142544;
  font-size: 13.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}}
.btn-submit {{
  height: 42px;
  padding: 0 22px;
  border-radius: 12px;
  background: #1765F5;
  border: none;
  color: #FFFFFF;
  font-size: 13.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(23,101,245,0.35);
}}
</style>
</head>
<body>
<div class="modal-overlay">
  <div class="modal-card">
    <!-- Header -->
    <div class="modal-header">
      <div class="wrench-box">
        <svg width="24" height="24" fill="#1765F5" viewBox="0 0 24 24"><path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/></svg>
      </div>
      <div class="header-text">
        <div class="title">Submit Repair Request</div>
        <div class="subtitle">Let us know about the issue and we'll take care of it.</div>
      </div>
      <div class="close-btn">
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
      </div>
    </div>

    <!-- Field 1: Problem Summary -->
    <div class="field">
      <div class="field-label">Problem Summary</div>
      <input type="text" class="input-text" placeholder="E.g., Dishwasher kitchen leakage">
    </div>

    <!-- Row 2: Priority Level & Preferred Visit Window -->
    <div class="two-cols">
      <div class="col">
        <div class="field-label">Priority Level</div>
        <div class="dropdown-trigger">
          <div class="dropdown-left">
            <div class="exclamation-circle">!</div>
            <span>Medium</span>
          </div>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
        </div>
      </div>
      <div class="col">
        <div class="field-label">Preferred Visit Window</div>
        <div class="dropdown-trigger">
          <div class="dropdown-left">
            <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            <span style="font-weight:600; font-size:12.5px;">E.g., Mon/Wed Morning</span>
          </div>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
        </div>
      </div>
    </div>

    <!-- Field 3: In-Depth Description -->
    <div class="field">
      <div class="field-label">In-Depth Description</div>
      <div class="textarea-wrapper">
        <textarea class="textarea" placeholder="Describe what occurred, exact locations, and appliance models..."></textarea>
        <div class="resize-grip">
          <div class="grip-line" style="width:12px;"></div>
          <div class="grip-line" style="width:8px;"></div>
          <div class="grip-line" style="width:4px;"></div>
        </div>
      </div>
    </div>

    <!-- Footer Buttons -->
    <div class="footer-row">
      <div class="btn-cancel">Cancel</div>
      <div class="btn-submit">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
        <span>Submit Request</span>
      </div>
    </div>
  </div>
</div>
</body>
</html>"""

with open('maint_capture.html', 'w', encoding='utf-8') as f:
    f.write(html_maint)

with open('modal_capture.html', 'w', encoding='utf-8') as f:
    f.write(html_modal)

print('Wrote maint_capture.html and modal_capture.html')

edge_path = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
if os.path.exists(edge_path):
    cur_dir = os.path.abspath(os.getcwd())
    f1 = f'file:///{cur_dir}/maint_capture.html'
    f2 = f'file:///{cur_dir}/modal_capture.html'

    out1 = os.path.abspath('screenshot_tenant_maintenance.png')
    out2 = os.path.abspath('screenshot_tenant_submit_repair.png')

    cmd1 = [edge_path, '--headless', f'--screenshot={out1}', '--window-size=412,890', '--hide-scrollbars', f1]
    cmd2 = [edge_path, '--headless', f'--screenshot={out2}', '--window-size=412,890', '--hide-scrollbars', f2]

    print('Capturing maint screen...')
    subprocess.run(cmd1, check=True)
    print('Capturing modal screen...')
    subprocess.run(cmd2, check=True)
    print('Done capturing screenshots!')

