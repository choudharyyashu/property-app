import os
import shutil
import subprocess

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

html_login = """<!DOCTYPE html>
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
  position: relative;
  display: flex;
  flex-direction: column;
  background: #0F172A;
}
.bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.9;
}
.glow-top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 380px;
  background: radial-gradient(circle at 50% 20%, rgba(56, 189, 248, 0.25) 0%, transparent 70%);
}
.content-wrap {
  position: relative;
  z-index: 10;
  flex: 1;
  padding: 24px 20px 20px 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.brand-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 16px;
}
.brand-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 16px rgba(23, 101, 245, 0.3);
  color: #1765F5;
}
.brand-text h1 {
  font-size: 21px;
  font-weight: 900;
  color: #FFFFFF;
  letter-spacing: -0.4px;
}
.brand-text p {
  font-size: 10px;
  font-weight: 800;
  color: #93C5FD;
  letter-spacing: 1.2px;
  text-transform: uppercase;
}

/* Luxury White Login Card */
.login-card {
  background: #FFFFFF;
  border-radius: 22px;
  padding: 20px;
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.28);
  border: 1px solid rgba(255, 255, 255, 0.85);
}
.card-title {
  font-size: 19px;
  font-weight: 800;
  color: #172B4D;
  letter-spacing: -0.3px;
}
.card-sub {
  font-size: 12px;
  color: #64748B;
  margin-top: 2px;
  margin-bottom: 12px;
}

/* 6 Roles Header */
.roles-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.roles-label {
  font-size: 10px;
  font-weight: 800;
  color: #172B4D;
  letter-spacing: 0.6px;
}
.roles-badge {
  font-size: 10px;
  font-weight: 700;
  color: #1765F5;
}

/* 6 Horizontal Role Chips */
.roles-scroll {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 10px;
}
.roles-scroll::-webkit-scrollbar { display: none; }
.role-chip {
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 9px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  font-size: 11.5px;
  font-weight: 700;
  color: #64748B;
}
.role-chip.active {
  background: #FFFFFF;
  border: 1.5px solid #DC2626;
  color: #DC2626;
  font-weight: 800;
  box-shadow: 0 2px 6px rgba(220, 38, 38, 0.15);
}

/* Selected Portal Info Card */
.portal-card {
  background: #FEF2F2;
  border: 1.2px solid #F87171;
  border-radius: 12px;
  padding: 10px 12px;
  margin-bottom: 12px;
}
.portal-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}
.portal-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 800;
  color: #172B4D;
}
.main-user-pill {
  padding: 2px 7px;
  border-radius: 5px;
  background: #FEE2E2;
  border: 1px solid #FCA5A5;
  font-size: 9.5px;
  font-weight: 800;
  color: #DC2626;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}
.portal-kaam {
  font-size: 11px;
  color: #172B4D;
  line-height: 15px;
  margin-bottom: 5px;
}
.portal-url-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 9.5px;
  font-weight: 800;
  color: #64748B;
}
.url-tag {
  background: #FFFFFF;
  border: 1px solid #FCA5A5;
  padding: 2px 7px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 10px;
  font-weight: 800;
  color: #DC2626;
}

/* Inputs */
.input-label {
  font-size: 10.5px;
  font-weight: 800;
  color: #172B4D;
  letter-spacing: 0.5px;
  margin-bottom: 5px;
}
.input-box {
  display: flex;
  align-items: center;
  background: #F8FAFC;
  border: 1px solid #DCE7F5;
  border-radius: 11px;
  padding: 9px 12px;
  gap: 8px;
  margin-bottom: 10px;
}
.input-box input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 13px;
  color: #172B4D;
}

/* Remember me */
.remember-row {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 14px;
  font-size: 11.5px;
  color: #64748B;
  font-weight: 500;
}
.checkbox {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  background: #1765F5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
}

/* Sign In Button */
.btn-signin {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: #1765F5;
  color: #FFFFFF;
  border-radius: 11px;
  padding: 12px 0;
  font-size: 13.5px;
  font-weight: 800;
  box-shadow: 0 4px 12px rgba(23, 101, 245, 0.3);
  margin-bottom: 8px;
  cursor: pointer;
}
.btn-signup {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  color: #1765F5;
  border-radius: 11px;
  padding: 10px 0;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.footer-text {
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  font-size: 10.5px;
  font-weight: 600;
  margin-top: 14px;
}
</style>
</head>
<body>
<img class="bg-img" src="assets/images/skyscraper-bg-full.jpg" />
<div class="glow-top"></div>

<div class="content-wrap">
  <!-- Brand Header -->
  <div class="brand-header">
    <div class="brand-icon">
      <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
    </div>
    <div class="brand-text">
      <h1>WhatsLandlord</h1>
      <p>ENTERPRISE PROPERTY SUITE</p>
    </div>
  </div>

  <!-- Luxury White Login Card -->
  <div class="login-card">
    <div class="card-title">Access Gate</div>
    <div class="card-sub">Sign in to access your dedicated role portal & dashboard</div>

    <!-- 6 Portals Selection Row -->
    <div class="roles-header">
      <span class="roles-label">SELECT PORTAL FOR DEMO LOGIN (6)</span>
      <span class="roles-badge">Instant Access</span>
    </div>

    <div class="roles-scroll">
      <div class="role-chip">
        <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
        <span>Super Admin</span>
      </div>
      <div class="role-chip">
        <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
        <span>Property Manager</span>
      </div>
      <div class="role-chip">
        <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
        <span>Owner Portal</span>
      </div>
      <div class="role-chip">
        <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>
        <span>Tenant Portal</span>
      </div>
      <div class="role-chip">
        <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/></svg>
        <span>Staff Portal</span>
      </div>
      <div class="role-chip active">
        <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="#DC2626"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
        <span>Collection Portal</span>
      </div>
    </div>

    <!-- Selected Portal Card (Table Matching) -->
    <div class="portal-card">
      <div class="portal-top">
        <div class="portal-name">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#DC2626"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
          <span>Collection Portal</span>
        </div>
        <div class="main-user-pill">Finance / Recovery</div>
      </div>
      <div class="portal-kaam">
        <b>MAIN KAAM:</b> Overdue rent track karna, collection analytics
      </div>
      <div class="portal-url-row">
        <span>PRIMARY URL:</span>
        <span class="url-tag">/collection-dashboard</span>
      </div>
    </div>

    <!-- Inputs -->
    <div class="input-label">EMAIL ADDRESS</div>
    <div class="input-box">
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#64748B"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
      <input value="recovery@whatslandlord.com" />
    </div>

    <div class="input-label">PASSWORD</div>
    <div class="input-box">
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#64748B"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
      <input type="password" value="123456" />
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#64748B"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
    </div>

    <div class="remember-row">
      <div class="checkbox">✓</div>
      <span>Remember this device for 30 days</span>
    </div>

    <!-- Sign In Button -->
    <div class="btn-signin">
      <span>Sign In to Collection Portal</span>
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
    </div>

    <div class="btn-signup">Create New Account for Collection Portal</div>
  </div>

  <div class="footer-text">WhatsLandlord Enterprise App v2.4.0 (Build 58.2) • AES-256 Encrypted</div>
</div>
</body>
</html>"""

html_collection = """<!DOCTYPE html>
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
  top: 0;
  left: 0;
  right: 0;
  height: 300px;
  background: #DBEAFE;
  opacity: 0.5;
}
.header-bar {
  position: relative;
  z-index: 10;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #FFFFFF;
  border-bottom: 1px solid #DCE7F5;
}
.brand-group {
  display: flex;
  align-items: center;
  gap: 10px;
}
.logo-badge {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #DC2626;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
}
.brand-title {
  font-size: 16px;
  font-weight: 800;
  color: #172B4D;
}
.brand-sub {
  font-size: 10px;
  font-weight: 800;
  color: #DC2626;
  letter-spacing: 0.8px;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.lang-pill {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  border-radius: 8px;
  padding: 5px 9px;
  font-size: 12px;
  font-weight: 800;
  color: #1765F5;
}
.avatar-circle {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #DC2626;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Scroll Content */
.scroll-wrap {
  position: relative;
  z-index: 10;
  flex: 1;
  overflow-y: auto;
  padding: 14px 16px;
}
.scroll-wrap::-webkit-scrollbar { display: none; }

.page-title {
  font-size: 20px;
  font-weight: 800;
  color: #172B4D;
  letter-spacing: -0.3px;
}
.page-sub {
  font-size: 12px;
  color: #64748B;
  margin-top: 2px;
  margin-bottom: 14px;
}

/* 4 Metrics Grid */
.metrics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 14px;
}
.metric-card {
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 14px;
  padding: 12px;
  box-shadow: 0 2px 6px rgba(20, 43, 85, 0.04);
}
.metric-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.metric-label {
  font-size: 9.5px;
  font-weight: 800;
  color: #64748B;
  letter-spacing: 0.5px;
}
.metric-val {
  font-size: 18px;
  font-weight: 900;
}
.metric-sub {
  font-size: 10px;
  color: #64748B;
  margin-top: 2px;
}

/* Aging Analysis Card */
.aging-card {
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 14px;
  padding: 14px;
  margin-bottom: 14px;
  box-shadow: 0 2px 6px rgba(20, 43, 85, 0.04);
}
.aging-title {
  font-size: 11px;
  font-weight: 800;
  color: #172B4D;
  letter-spacing: 0.6px;
  margin-bottom: 10px;
}
.aging-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.aging-box {
  flex: 1;
  text-align: center;
}
.aging-divider {
  width: 1px;
  height: 36px;
  background: #E2E8F0;
}
.aging-bracket {
  font-size: 9.5px;
  font-weight: 700;
  color: #64748B;
}
.aging-amt {
  font-size: 15px;
  font-weight: 800;
  margin-top: 2px;
}
.aging-count {
  font-size: 9.5px;
  color: #94A3B8;
  margin-top: 1px;
}

/* Search Box */
.search-box {
  display: flex;
  align-items: center;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 12px;
  padding: 9px 12px;
  gap: 8px;
  margin-bottom: 14px;
}
.search-box input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 12.5px;
  color: #172B4D;
}

/* Delinquent Cards */
.queue-header {
  font-size: 11px;
  font-weight: 800;
  color: #64748B;
  letter-spacing: 0.6px;
  margin-bottom: 8px;
}
.account-card {
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 14px;
  padding: 14px;
  margin-bottom: 12px;
  box-shadow: 0 2px 6px rgba(20, 43, 85, 0.04);
}
.acc-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}
.acc-name {
  font-size: 15px;
  font-weight: 800;
  color: #172B4D;
}
.acc-unit {
  font-size: 12px;
  color: #64748B;
  margin-top: 2px;
}
.status-pill {
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 800;
}
.overdue-strip {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 10px;
  padding: 10px;
  margin-bottom: 10px;
}
.overdue-val {
  font-size: 17px;
  font-weight: 900;
  color: #DC2626;
  margin-top: 2px;
}
.days-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #FEE2E2;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  color: #DC2626;
}
.action-row {
  display: flex;
  gap: 8px;
}
.btn-wa {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  background: #ECFDF5;
  border: 1px solid #A7F3D0;
  border-radius: 8px;
  padding: 8px 0;
  font-size: 12px;
  font-weight: 700;
  color: #059669;
}
.btn-rec {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  background: #1765F5;
  border-radius: 8px;
  padding: 8px 0;
  font-size: 12px;
  font-weight: 700;
  color: #FFFFFF;
}
</style>
</head>
<body>
<div class="bg-sky"></div>

<!-- Top Header -->
<div class="header-bar">
  <div class="brand-group">
    <div class="logo-badge">
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
    </div>
    <div>
      <div class="brand-title">WhatsLandlord</div>
      <div class="brand-sub">COLLECTION PORTAL</div>
    </div>
  </div>
  <div class="header-right">
    <div class="lang-pill">
      <span>EN</span>
      <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/></svg>
    </div>
    <div class="avatar-circle">RC</div>
  </div>
</div>

<div class="scroll-wrap">
  <div class="page-title">Collection & Recovery Portal</div>
  <div class="page-sub">Track overdue rent receivables, aging delinquency analytics & 1-click recovery.</div>

  <!-- 4 Metrics Grid -->
  <div class="metrics-grid">
    <div class="metric-card">
      <div class="metric-top">
        <span class="metric-label">TOTAL OVERDUE</span>
        <svg width="15" height="15" fill="#DC2626" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
      </div>
      <div class="metric-val" style="color:#DC2626;">$14,250</div>
      <div class="metric-sub">8 delinquent units</div>
    </div>
    <div class="metric-card">
      <div class="metric-top">
        <span class="metric-label">RECOVERED THIS MO.</span>
        <svg width="15" height="15" fill="#059669" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
      </div>
      <div class="metric-val" style="color:#059669;">$18,500</div>
      <div class="metric-sub">12 closed arrears</div>
    </div>
    <div class="metric-card">
      <div class="metric-top">
        <span class="metric-label">RECOVERY RATE</span>
        <svg width="15" height="15" fill="#1765F5" viewBox="0 0 24 24"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/></svg>
      </div>
      <div class="metric-val" style="color:#1765F5;">94.2%</div>
      <div class="metric-sub">Target: 92.0% SLA</div>
    </div>
    <div class="metric-card">
      <div class="metric-top">
        <span class="metric-label">LEGAL NOTICES</span>
        <svg width="15" height="15" fill="#D97706" viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
      </div>
      <div class="metric-val" style="color:#D97706;">3 Units</div>
      <div class="metric-sub">3-Day formal demands</div>
    </div>
  </div>

  <!-- Aging Card -->
  <div class="aging-card">
    <div class="aging-title">DELINQUENCY AGING ANALYSIS</div>
    <div class="aging-row">
      <div class="aging-box">
        <div class="aging-bracket">1 - 30 DAYS</div>
        <div class="aging-amt" style="color:#2563EB;">$7,200</div>
        <div class="aging-count">4 Units (Grace)</div>
      </div>
      <div class="aging-divider"></div>
      <div class="aging-box">
        <div class="aging-bracket">31 - 60 DAYS</div>
        <div class="aging-amt" style="color:#EA580C;">$4,800</div>
        <div class="aging-count">3 Units (Demands)</div>
      </div>
      <div class="aging-divider"></div>
      <div class="aging-box">
        <div class="aging-bracket">60+ DAYS</div>
        <div class="aging-amt" style="color:#DC2626;">$2,250</div>
        <div class="aging-count">1 Unit (Eviction)</div>
      </div>
    </div>
  </div>

  <!-- Search Box -->
  <div class="search-box">
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
    <input placeholder="Search by tenant, unit, or property..." />
  </div>

  <!-- Queue Header -->
  <div class="queue-header">ACTIVE COLLECTIONS QUEUE (8)</div>

  <!-- Account Card 1 -->
  <div class="account-card">
    <div class="acc-top">
      <div>
        <div class="acc-name">Devon Brooks</div>
        <div class="acc-unit">Suite 2B • Oakridge Residential</div>
      </div>
      <div class="status-pill" style="background:#FEF3C7; color:#D97706; border:1px solid #FCD34D;">Reminder Sent</div>
    </div>
    <div class="overdue-strip">
      <div>
        <div style="font-size:9.5px; font-weight:700; color:#64748B;">OVERDUE BALANCE</div>
        <div class="overdue-val">$1,500</div>
      </div>
      <div class="days-badge">
        <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        <span>18 Days Past Due</span>
      </div>
    </div>
    <div class="action-row">
      <div class="btn-wa">
        <span>WhatsApp Notice</span>
      </div>
      <div class="btn-rec">
        <span>Record Payment</span>
      </div>
    </div>
  </div>

  <!-- Account Card 2 -->
  <div class="account-card">
    <div class="acc-top">
      <div>
        <div class="acc-name">Sarah Jenkins</div>
        <div class="acc-unit">Unit 404 • Skyline Metro Lofts</div>
      </div>
      <div class="status-pill" style="background:#FFEDD5; color:#EA580C; border:1px solid #FDBA74;">Demand Notice</div>
    </div>
    <div class="overdue-strip">
      <div>
        <div style="font-size:9.5px; font-weight:700; color:#64748B;">OVERDUE BALANCE</div>
        <div class="overdue-val">$2,200</div>
      </div>
      <div class="days-badge">
        <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        <span>38 Days Past Due</span>
      </div>
    </div>
    <div class="action-row">
      <div class="btn-wa">
        <span>WhatsApp Notice</span>
      </div>
      <div class="btn-rec">
        <span>Record Payment</span>
      </div>
    </div>
  </div>
</div>
</body>
</html>"""

with open('login_6_portals.html', 'w', encoding='utf-8') as f:
    f.write(html_login)
with open('collection_dashboard.html', 'w', encoding='utf-8') as f:
    f.write(html_collection)

screens = [
    ('login_6_portals.html', 'screenshot_login_6_portals.png'),
    ('collection_dashboard.html', 'screenshot_collection_dashboard.png'),
]

for html_file, out_png in screens:
    file_url = 'file:///' + os.path.abspath(html_file).replace('\\', '/')
    out_png_workspace = os.path.abspath(out_png)
    out_png_artifact = os.path.join(OUT_DIR, out_png)

    cmd = [
        CHROME,
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--window-size=412,890',
        f'--screenshot={out_png_workspace}',
        file_url,
    ]
    print(f'Capturing {out_png}...')
    subprocess.run(cmd, check=True)
    shutil.copy2(out_png_workspace, out_png_artifact)
    print(f'Captured and copied: {out_png}')

print('Screenshots generated successfully!')

