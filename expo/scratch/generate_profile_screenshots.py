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
  border: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(20,37,68,0.04);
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
  border: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: 0 2px 5px rgba(20,37,68,0.04);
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
  border: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 700;
  color: #142B55;
  box-shadow: 0 2px 5px rgba(20,37,68,0.04);
}
.avatar-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #1765F5;
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(23,101,245,0.3);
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
  border-top: 1px solid #DCE6F5;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding-bottom: 8px;
  box-shadow: 0 -3px 12px rgba(20,37,68,0.04);
}
.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  font-size: 10.5px;
  font-weight: 600;
  color: #94A3B8;
  cursor: pointer;
}
.nav-item.active {
  color: #1765F5;
  font-weight: 700;
}

/* Profile Specific Components */
.profile-subhead-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.back-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(20,37,68,0.04);
}
.profile-title {
  font-size: 19px;
  font-weight: 800;
  color: #142B55;
  letter-spacing: -0.3px;
}
.profile-sub {
  font-size: 11.5px;
  color: #64748B;
  margin-top: 1px;
}

/* Hero Identity Card */
.hero-card {
  background: #FFFFFF;
  border-radius: 16px;
  border: 1px solid #DCE6F5;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  box-shadow: 0 4px 14px rgba(20,37,68,0.04);
  position: relative;
}
.hero-avatar-box {
  position: relative;
}
.hero-avatar {
  width: 56px;
  height: 56px;
  border-radius: 28px;
  background: #1765F5;
  color: #FFFFFF;
  font-size: 21px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(23,101,245,0.25);
}
.hero-online-dot {
  position: absolute;
  bottom: 1px;
  right: 1px;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #10B981;
  border: 2px solid #FFFFFF;
}
.hero-info {
  flex: 1;
  margin-left: 14px;
}
.hero-name-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.hero-name {
  font-size: 16.5px;
  font-weight: 800;
  color: #142B55;
}
.active-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #ECFDF5;
  border: 1px solid #A7F3D0;
  padding: 2px 7px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 700;
  color: #059669;
}
.active-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #059669;
}
.hero-unit {
  font-size: 12px;
  color: #64748B;
  margin-top: 2px;
}
.hero-tags {
  display: flex;
  gap: 6px;
  margin-top: 6px;
}
.tag-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  padding: 2px 8px;
  border-radius: 8px;
  font-size: 10.5px;
  font-weight: 700;
  color: #1765F5;
}

/* White Section Card */
.section-card {
  background: #FFFFFF;
  border-radius: 16px;
  border: 1px solid #DCE6F5;
  padding: 16px;
  box-shadow: 0 4px 14px rgba(20,37,68,0.04);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.section-head-left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.section-icon-box {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: #EFF6FF;
  display: flex;
  align-items: center;
  justify-content: center;
}
.section-title {
  font-size: 13px;
  font-weight: 800;
  color: #142B55;
  letter-spacing: 0.4px;
}
.section-sub {
  font-size: 11px;
  color: #64748B;
  margin-top: 1px;
}
.divider {
  height: 1px;
  background: #F1F5F9;
  margin: 2px 0;
}

/* Fields */
.two-col {
  display: flex;
  gap: 10px;
}
.col-half {
  flex: 1;
}
.field-label {
  font-size: 10.5px;
  font-weight: 800;
  color: #64748B;
  letter-spacing: 0.4px;
  margin-bottom: 5px;
}
.field-val-box {
  background: #F8FAFC;
  border: 1px solid #DCE6F5;
  border-radius: 12px;
  padding: 9px 12px;
  font-size: 13px;
  font-weight: 700;
  color: #142B55;
  display: flex;
  align-items: center;
  min-height: 42px;
}
.field-val-icon-box {
  background: #F8FAFC;
  border: 1px solid #DCE6F5;
  border-radius: 12px;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 42px;
}
.field-icon-circle {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: #EFF6FF;
  display: flex;
  align-items: center;
  justify-content: center;
}
.field-val-text {
  font-size: 13px;
  font-weight: 700;
  color: #142B55;
  flex: 1;
}
.locked-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: #FEF3C7;
  border: 1px solid #FDE68A;
  padding: 3px 7px;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 700;
  color: #D97706;
}
.field-note {
  font-size: 11px;
  color: #94A3B8;
  margin-top: 4px;
  line-height: 14px;
}

/* Action Buttons */
.btn-primary {
  width: 100%;
  height: 44px;
  border-radius: 12px;
  background: #1765F5;
  color: #FFFFFF;
  border: none;
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 3px 8px rgba(23,101,245,0.25);
}
.btn-secondary {
  width: 100%;
  height: 44px;
  border-radius: 12px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  color: #1765F5;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
}
.btn-cancel {
  width: 100%;
  height: 44px;
  border-radius: 12px;
  background: #F1F5F9;
  border: 1px solid #CBD5E1;
  color: #475569;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

/* Permits Item Cards */
.permit-card {
  display: flex;
  align-items: center;
  background: #F8FAFC;
  border: 1px solid #DCE6F5;
  border-radius: 14px;
  padding: 10px 12px;
}
.permit-icon-box {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.permit-info {
  flex: 1;
  padding: 0 10px;
}
.permit-label {
  font-size: 9.5px;
  font-weight: 800;
  color: #64748B;
  letter-spacing: 0.4px;
}
.permit-title {
  font-size: 13px;
  font-weight: 800;
  color: #142B55;
  margin-top: 1px;
}
.permit-sub {
  font-size: 10.5px;
  color: #94A3B8;
  margin-top: 1px;
}
.permit-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 3px 8px;
  border-radius: 8px;
  font-size: 10.5px;
  font-weight: 700;
}

/* Edit Mode Input Boxes */
.input-box {
  width: 100%;
  height: 42px;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 12px;
  padding: 0 14px;
  font-size: 13px;
  color: #142B55;
  font-weight: 600;
}
.input-box:focus {
  outline: none;
  border-color: #1765F5;
}
.disabled-box {
  background: #F8FAFC;
  border-color: #E2E8F0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.lang-chips-row {
  display: flex;
  gap: 8px;
}
.chip {
  padding: 8px 14px;
  border-radius: 10px;
  background: #F8FAFC;
  border: 1px solid #DCE6F5;
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.chip.active {
  background: #1765F5;
  border-color: #1765F5;
  color: #FFFFFF;
  font-weight: 800;
}
.password-box {
  width: 100%;
  height: 42px;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 12px;
  padding: 0 12px;
  display: flex;
  align-items: center;
}
.password-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 13px;
  color: #142B55;
}
.banner-success {
  background: #ECFDF5;
  border: 1px solid #A7F3D0;
  border-radius: 12px;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #059669;
}
"""

def generate_screenshots():
    # 1. Main Profile Screen (View Mode)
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
  <span>11:45</span>
  <div style="display:flex;gap:6px;align-items:center;">
    <span>5G</span>
    <span>VoLTE</span>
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
      <div style="font-size:15px;font-weight:800;color:#142B55;letter-spacing:-0.2px;">WhatsLandlord</div>
      <div style="font-size:11px;font-weight:600;color:#64748B;">Tenant Portal</div>
    </div>
  </div>

  <div class="header-right">
    <div class="bell-btn">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#142B55" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
      <div class="bell-badge">2</div>
    </div>
    <div class="lang-btn">
      <span>🇺🇸</span>
      <span>EN</span>
      <span style="font-size:10px;color:#94A3B8;">▼</span>
    </div>
    <div class="avatar-btn">DS</div>
  </div>
</div>

<!-- Scroll Content -->
<div class="scroll-container">
  <!-- Screen Header Row with Back Button -->
  <div class="profile-subhead-row">
    <div style="display:flex;align-items:center;gap:10px;">
      <div class="back-btn">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1765F5" stroke-width="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </div>
      <div>
        <div class="profile-title">My Profile</div>
        <div class="profile-sub">Manage personal details, credentials & permits</div>
      </div>
    </div>
    <div style="width:36px;height:36px;border-radius:10px;background:#EFF6FF;border:1px solid #BFDBFE;display:flex;align-items:center;justify-content:center;">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="#1765F5"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
    </div>
  </div>

  <!-- Hero Identity Glassmorphic Card -->
  <div class="hero-card">
    <div class="hero-avatar-box">
      <div class="hero-avatar">DP</div>
      <div class="hero-online-dot"></div>
    </div>
    <div class="hero-info">
      <div class="hero-name-row">
        <div class="hero-name">Divyansh Pal</div>
        <div class="active-pill">
          <div class="active-dot"></div>
          Active
        </div>
      </div>
      <div class="hero-unit">Unit 202 • Skyline Metro Apartments</div>
      <div class="hero-tags">
        <div class="tag-pill">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="#1765F5"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>
          ID #WLL-88219
        </div>
        <div class="tag-pill" style="background:#ECFDF5;border-color:#A7F3D0;color:#059669;">
          Lease Active
        </div>
      </div>
    </div>
  </div>

  <!-- Section 1: Personal Information Card -->
  <div class="section-card">
    <div class="section-head">
      <div class="section-head-left">
        <div class="section-icon-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#1765F5"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
        </div>
        <div>
          <div class="section-title">PERSONAL INFORMATION</div>
          <div class="section-sub">Verified resident contact & credentials</div>
        </div>
      </div>
      <div style="background:#EFF6FF;border:1px solid #BFDBFE;padding:3px 8px;border-radius:8px;font-size:10.5px;font-weight:700;color:#1765F5;">Verified</div>
    </div>

    <div class="divider"></div>

    <!-- First & Last Name -->
    <div class="two-col">
      <div class="col-half">
        <div class="field-label">FIRST NAME</div>
        <div class="field-val-box">Divyansh</div>
      </div>
      <div class="col-half">
        <div class="field-label">LAST NAME</div>
        <div class="field-val-box">Pal</div>
      </div>
    </div>

    <!-- Phone -->
    <div>
      <div class="field-label">PHONE NUMBER</div>
      <div class="field-val-icon-box">
        <div class="field-icon-circle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#1765F5"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
        </div>
        <div class="field-val-text">123456789</div>
      </div>
    </div>

    <!-- Email -->
    <div>
      <div class="field-label">EMAIL ADDRESS</div>
      <div class="field-val-icon-box">
        <div class="field-icon-circle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#1765F5"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
        </div>
        <div class="field-val-text">dd1@gmail.com</div>
        <div class="locked-badge">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="#D97706"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>
          Locked
        </div>
      </div>
      <div class="field-note">Authentication email is locked to protect lease agreement records.</div>
    </div>

    <!-- Language -->
    <div>
      <div class="field-label">PREFERRED LANGUAGE</div>
      <div class="field-val-icon-box">
        <div class="field-icon-circle">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#1765F5"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2 0-.68.07-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2zm.78 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z"/></svg>
        </div>
        <div class="field-val-text">English (US)</div>
      </div>
    </div>

    <div class="divider"></div>

    <!-- Buttons -->
    <div style="display:flex;flex-direction:column;gap:8px;">
      <button class="btn-primary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
        Edit Profile
      </button>
      <button class="btn-secondary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1765F5" stroke-width="2.5"><circle cx="7.5" cy="15.5" r="5.5"></circle><path d="m21 2-9.6 9.6"></path><path d="m15.5 7.5 3 3L22 7l-3-3"></path></svg>
        Reset Password
      </button>
    </div>
  </div>

  <!-- Section 2: Building Permits & Passes -->
  <div class="section-card">
    <div class="section-head">
      <div class="section-head-left">
        <div class="section-icon-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#1765F5"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/></svg>
        </div>
        <div>
          <div class="section-title">PERMITS & REGISTRATIONS</div>
          <div class="section-sub">Authorized vehicles, pet registry & credentials</div>
        </div>
      </div>
      <div style="background:#EFF6FF;border:1px solid #BFDBFE;padding:4px 8px;border-radius:8px;font-size:11px;font-weight:700;color:#1765F5;cursor:pointer;">Edit Permits</div>
    </div>

    <div class="divider"></div>

    <!-- Vehicle Permit -->
    <div class="permit-card">
      <div class="permit-icon-box" style="background:#EFF6FF;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#1765F5"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/></svg>
      </div>
      <div class="permit-info">
        <div class="permit-label">REGISTERED VEHICLE</div>
        <div class="permit-title">Toyota Camry (2022)</div>
        <div class="permit-sub">Reserved Bay #B-14 • RFID Active</div>
      </div>
      <div class="permit-status-pill" style="background:#ECFDF5;border:1px solid #BBF7D0;color:#16A34A;">
        ✓ Approved
      </div>
    </div>

    <!-- Pet Permit -->
    <div class="permit-card">
      <div class="permit-icon-box" style="background:#FFFBEB;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#D97706"><path d="M12 11c-1.66 0-3 1.34-3 3 0 1.66 1.34 3 3 3s3-1.34 3-3c0-1.66-1.34-3-3-3zm-6-2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM8.5 4C7.67 4 7 4.67 7 5.5S7.67 7 8.5 7 10 6.33 10 5.5 9.33 4 8.5 4zm7 0c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5z"/></svg>
      </div>
      <div class="permit-info">
        <div class="permit-label">REGISTERED PET</div>
        <div class="permit-title">Golden Retriever (Dog)</div>
        <div class="permit-sub">Vaccination on File • Deposit Verified</div>
      </div>
      <div class="permit-status-pill" style="background:#ECFDF5;border:1px solid #BBF7D0;color:#16A34A;">
        ✓ Compliant
      </div>
    </div>

    <!-- Language Preference -->
    <div class="permit-card">
      <div class="permit-icon-box" style="background:#EEF2FF;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#4F46E5"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
      </div>
      <div class="permit-info">
        <div class="permit-label">OFFICIAL CORRESPONDENCE</div>
        <div class="permit-title">English (US)</div>
        <div class="permit-sub">Emergency alerts & circulars delivery</div>
      </div>
      <div class="permit-status-pill" style="background:#EFF6FF;border:1px solid #BFDBFE;color:#1765F5;">
        Active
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
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
    <span>Lease</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>
    <span>Payments</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>
    <span>Repairs</span>
  </div>
  <div class="nav-item active">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#1765F5"><circle cx="12" cy="12" r="3"></circle><circle cx="19" cy="12" r="2"></circle><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="19" r="2"></circle><circle cx="12" cy="5" r="2"></circle></svg>
    <span>More</span>
  </div>
</div>

</body>
</html>"""

    # 2. Edit Profile Mode Screen
    html_edit = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>{COMMON_CSS}</style>
</head>
<body>
<div class="bg-sky"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>11:46</span>
  <div style="display:flex;gap:6px;align-items:center;">
    <span>5G</span>
    <span>VoLTE</span>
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
      <div style="font-size:15px;font-weight:800;color:#142B55;">WhatsLandlord</div>
      <div style="font-size:11px;font-weight:600;color:#64748B;">Tenant Portal</div>
    </div>
  </div>

  <div class="header-right">
    <div class="bell-btn">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#142B55" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
      <div class="bell-badge">2</div>
    </div>
    <div class="lang-btn">
      <span>🇺🇸</span>
      <span>EN</span>
      <span style="font-size:10px;color:#94A3B8;">▼</span>
    </div>
    <div class="avatar-btn">DS</div>
  </div>
</div>

<!-- Scroll Content -->
<div class="scroll-container">
  <!-- Screen Header Row with Back Button -->
  <div class="profile-subhead-row">
    <div style="display:flex;align-items:center;gap:10px;">
      <div class="back-btn">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1765F5" stroke-width="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </div>
      <div>
        <div class="profile-title">Edit Profile</div>
        <div class="profile-sub">Update name, phone number and language</div>
      </div>
    </div>
    <div style="width:36px;height:36px;border-radius:10px;background:#EFF6FF;border:1px solid #BFDBFE;display:flex;align-items:center;justify-content:center;">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="#1765F5"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
    </div>
  </div>

  <!-- Edit Profile Card -->
  <div class="section-card">
    <div class="section-head">
      <div class="section-head-left">
        <div class="section-icon-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#1765F5"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
        </div>
        <div>
          <div class="section-title">EDIT PERSONAL DETAILS</div>
          <div class="section-sub">Update contact number & profile information</div>
        </div>
      </div>
      <div style="background:#EFF6FF;border:1px solid #BFDBFE;padding:3px 8px;border-radius:8px;font-size:10.5px;font-weight:700;color:#1765F5;">Editing</div>
    </div>

    <div class="divider"></div>

    <!-- First & Last Name Inputs -->
    <div class="two-col">
      <div class="col-half">
        <div class="field-label">FIRST NAME *</div>
        <input class="input-box" value="Divyansh" />
      </div>
      <div class="col-half">
        <div class="field-label">LAST NAME *</div>
        <input class="input-box" value="Pal" />
      </div>
    </div>

    <!-- Phone Number Input -->
    <div>
      <div class="field-label">PHONE NUMBER *</div>
      <input class="input-box" value="123456789" />
      <div class="field-note">Used by building management and technicians for scheduled repair visits.</div>
    </div>

    <!-- Email Address (Locked & Read-only) -->
    <div>
      <div class="field-label">EMAIL ADDRESS (LOCKED 🔒)</div>
      <div class="input-box disabled-box">
        <span style="font-weight:600;color:#64748B;">dd1@gmail.com</span>
        <div class="locked-badge">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="#D97706"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>
          Locked
        </div>
      </div>
      <div class="field-note">Authentication email cannot be modified directly for resident fraud protection.</div>
    </div>

    <!-- Preferred Language Selector -->
    <div>
      <div class="field-label">PREFERRED COMMUNICATION LANGUAGE</div>
      <div class="lang-chips-row">
        <div class="chip active">
          English (US) ✓
        </div>
        <div class="chip">
          Español (ES)
        </div>
      </div>
    </div>

    <div class="divider"></div>

    <!-- Form Action Buttons -->
    <div style="display:flex;flex-direction:column;gap:8px;">
      <button class="btn-primary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
        Save Profile Changes
      </button>
      <button class="btn-cancel">
        Cancel
      </button>
    </div>
  </div>
</div>

<!-- Bottom Navigation Bar -->
<div class="bottom-nav">
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
    <span>Home</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
    <span>Lease</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>
    <span>Payments</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>
    <span>Repairs</span>
  </div>
  <div class="nav-item active">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#1765F5"><circle cx="12" cy="12" r="3"></circle><circle cx="19" cy="12" r="2"></circle><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="19" r="2"></circle><circle cx="12" cy="5" r="2"></circle></svg>
    <span>More</span>
  </div>
</div>

</body>
</html>"""

    # 3. Reset Password Screen
    html_pwd = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>{COMMON_CSS}</style>
</head>
<body>
<div class="bg-sky"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>11:47</span>
  <div style="display:flex;gap:6px;align-items:center;">
    <span>5G</span>
    <span>VoLTE</span>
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
      <div style="font-size:15px;font-weight:800;color:#142B55;">WhatsLandlord</div>
      <div style="font-size:11px;font-weight:600;color:#64748B;">Tenant Portal</div>
    </div>
  </div>

  <div class="header-right">
    <div class="bell-btn">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#142B55" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
      <div class="bell-badge">2</div>
    </div>
    <div class="lang-btn">
      <span>🇺🇸</span>
      <span>EN</span>
      <span style="font-size:10px;color:#94A3B8;">▼</span>
    </div>
    <div class="avatar-btn">DS</div>
  </div>
</div>

<!-- Scroll Content -->
<div class="scroll-container">
  <!-- Screen Header Row with Back Button -->
  <div class="profile-subhead-row">
    <div style="display:flex;align-items:center;gap:10px;">
      <div class="back-btn">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1765F5" stroke-width="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </div>
      <div>
        <div class="profile-title">Security & Password</div>
        <div class="profile-sub">Update your account authentication credentials</div>
      </div>
    </div>
    <div style="width:36px;height:36px;border-radius:10px;background:#FFFBEB;border:1px solid #FDE68A;display:flex;align-items:center;justify-content:center;">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="#D97706"><circle cx="7.5" cy="15.5" r="5.5"></circle><path d="m21 2-9.6 9.6"></path><path d="m15.5 7.5 3 3L22 7l-3-3"></path></svg>
    </div>
  </div>

  <!-- Password Reset Card -->
  <div class="section-card">
    <div class="section-head">
      <div class="section-head-left">
        <div class="section-icon-box" style="background:#FFFBEB;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#D97706"><circle cx="7.5" cy="15.5" r="5.5"></circle><path d="m21 2-9.6 9.6"></path><path d="m15.5 7.5 3 3L22 7l-3-3"></path></svg>
        </div>
        <div>
          <div class="section-title">RESET PASSWORD</div>
          <div class="section-sub">Minimum 6 characters, must match verification</div>
        </div>
      </div>
      <div style="background:#FFFBEB;border:1px solid #FDE68A;padding:3px 8px;border-radius:8px;font-size:10.5px;font-weight:700;color:#D97706;">Password Reset</div>
    </div>

    <div class="divider"></div>

    <!-- Current Password -->
    <div>
      <div class="field-label">CURRENT ACTIVE PASSWORD *</div>
      <div class="password-box">
        <input type="password" class="password-input" value="••••••••" />
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
      </div>
    </div>

    <!-- New Password -->
    <div>
      <div class="field-label">NEW PASSWORD (MIN 6 CHARACTERS) *</div>
      <div class="password-box">
        <input type="password" class="password-input" value="••••••••••" />
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
      </div>
    </div>

    <!-- Confirm Password -->
    <div>
      <div class="field-label">CONFIRM NEW PASSWORD *</div>
      <div class="password-box">
        <input type="password" class="password-input" value="••••••••••" />
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
      </div>
      <div class="field-note">Password must be verified through backend security hash.</div>
    </div>

    <div class="divider"></div>

    <!-- Form Action Buttons -->
    <div style="display:flex;flex-direction:column;gap:8px;">
      <button class="btn-primary" style="background:#1765F5;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
        Update Password
      </button>
      <button class="btn-cancel">
        Cancel
      </button>
    </div>
  </div>
</div>

<!-- Bottom Navigation Bar -->
<div class="bottom-nav">
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
    <span>Home</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
    <span>Lease</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>
    <span>Payments</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>
    <span>Repairs</span>
  </div>
  <div class="nav-item active">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#1765F5"><circle cx="12" cy="12" r="3"></circle><circle cx="19" cy="12" r="2"></circle><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="19" r="2"></circle><circle cx="12" cy="5" r="2"></circle></svg>
    <span>More</span>
  </div>
</div>

</body>
</html>"""

    # 4. Success Banner & Edit Permits Screen
    html_permits = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>{COMMON_CSS}</style>
</head>
<body>
<div class="bg-sky"></div>

<!-- Status Bar -->
<div class="status-bar">
  <span>11:48</span>
  <div style="display:flex;gap:6px;align-items:center;">
    <span>5G</span>
    <span>VoLTE</span>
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
      <div style="font-size:15px;font-weight:800;color:#142B55;">WhatsLandlord</div>
      <div style="font-size:11px;font-weight:600;color:#64748B;">Tenant Portal</div>
    </div>
  </div>

  <div class="header-right">
    <div class="bell-btn">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#142B55" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
      <div class="bell-badge">2</div>
    </div>
    <div class="lang-btn">
      <span>🇺🇸</span>
      <span>EN</span>
      <span style="font-size:10px;color:#94A3B8;">▼</span>
    </div>
    <div class="avatar-btn">DS</div>
  </div>
</div>

<!-- Scroll Content -->
<div class="scroll-container">
  <!-- Screen Header Row with Back Button -->
  <div class="profile-subhead-row">
    <div style="display:flex;align-items:center;gap:10px;">
      <div class="back-btn">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1765F5" stroke-width="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </div>
      <div>
        <div class="profile-title">Building Permits</div>
        <div class="profile-sub">Update registered vehicles, pets & language</div>
      </div>
    </div>
  </div>

  <!-- Success Banner -->
  <div class="banner-success">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#059669"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
    <span>Tenant profile details updated successfully.</span>
  </div>

  <!-- Edit Permits Card -->
  <div class="section-card">
    <div class="section-head">
      <div class="section-head-left">
        <div class="section-icon-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#1765F5"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/></svg>
        </div>
        <div>
          <div class="section-title">PERMITS & REGISTRATIONS</div>
          <div class="section-sub">Authorized vehicles, pet registry & credentials</div>
        </div>
      </div>
      <div style="background:#EFF6FF;border:1px solid #BFDBFE;padding:3px 8px;border-radius:8px;font-size:10.5px;font-weight:700;color:#1765F5;">Editing</div>
    </div>

    <div class="divider"></div>

    <!-- Vehicle Input -->
    <div>
      <div class="field-label">REGISTERED VEHICLES</div>
      <input class="input-box" value="Toyota Camry (2022) • Plate: TX 7829" />
      <div class="field-note">Used for society security gate clearance and reserved parking spot protection.</div>
    </div>

    <!-- Pet Input -->
    <div>
      <div class="field-label">REGISTERED PETS</div>
      <input class="input-box" value="Golden Retriever (Dog)" />
      <div class="field-note">Required by building management for pet deposit compliance and community pet policy verification.</div>
    </div>

    <!-- Language Selector -->
    <div>
      <div class="field-label">OFFICIAL CORRESPONDENCE LANGUAGE</div>
      <div class="lang-chips-row">
        <div class="chip active">English (US) ✓</div>
        <div class="chip">Español (ES)</div>
      </div>
      <div class="field-note">Notices and building circulars will be delivered in this language.</div>
    </div>

    <div class="divider"></div>

    <!-- Form Action Buttons -->
    <div style="display:flex;flex-direction:column;gap:8px;">
      <button class="btn-primary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
        Save Permits Changes
      </button>
      <button class="btn-cancel">
        Cancel
      </button>
    </div>
  </div>
</div>

<!-- Bottom Navigation Bar -->
<div class="bottom-nav">
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
    <span>Home</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
    <span>Lease</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>
    <span>Payments</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>
    <span>Repairs</span>
  </div>
  <div class="nav-item active">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#1765F5"><circle cx="12" cy="12" r="3"></circle><circle cx="19" cy="12" r="2"></circle><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="19" r="2"></circle><circle cx="12" cy="5" r="2"></circle></svg>
    <span>More</span>
  </div>
</div>

</body>
</html>"""

    screens = [
        ("profile_screen_main.html", html_main, "screenshot_tenant_profile_main.png"),
        ("profile_screen_edit.html", html_edit, "screenshot_tenant_profile_edit.png"),
        ("profile_screen_pwd.html", html_pwd, "screenshot_tenant_profile_password.png"),
        ("profile_screen_permits.html", html_permits, "screenshot_tenant_profile_permits.png"),
    ]

    for html_file, html_content, png_name in screens:
        with open(html_file, "w", encoding="utf-8") as f:
            f.write(html_content)

        file_url = "file:///" + os.path.abspath(html_file).replace("\\", "/")
        out_png_workspace = os.path.abspath(png_name)
        out_png_artifact = os.path.join(OUT_DIR, png_name)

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

        # Copy to artifact directory
        import shutil
        shutil.copy2(out_png_workspace, out_png_artifact)
        print(f"Generated {png_name} successfully!")

if __name__ == "__main__":
    generate_screenshots()

