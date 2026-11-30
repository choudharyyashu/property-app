import base64
import subprocess
import os

login_bg_path = r'assets\images\skyscraper-bg-full.jpg'
tenant_hero_path = r'assets\images\tenant-hero-bg.jpg'

with open(login_bg_path, 'rb') as f:
    login_bg_b64 = base64.b64encode(f.read()).decode('utf-8')

with open(tenant_hero_path, 'rb') as f:
    tenant_hero_b64 = base64.b64encode(f.read()).decode('utf-8')

# 1. Login HTML
html_login = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* {{ box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }}
body {{ width: 412px; height: 890px; margin: 0; padding: 0; overflow: hidden; background: #EFF6FF; position: relative; }}
.bg {{ position: absolute; inset: 0; background: url('data:image/jpeg;base64,{login_bg_b64}') no-repeat center top; background-size: cover; }}
.status-bar {{ position: relative; z-index: 10; height: 38px; padding: 10px 20px 0 20px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 700; color: #142B55; }}
.content {{ position: relative; z-index: 10; padding: 8px 18px 20px 18px; display: flex; flex-direction: column; align-items: center; }}
.brand {{ width: 100%; max-width: 360px; display: flex; align-items: center; gap: 8px; margin: 10px 0 16px 0; }}
.brand-title {{ font-size: 21px; font-weight: 800; color: #142B55; line-height: 1.1; }}
.brand-sub {{ font-size: 9px; font-weight: 700; color: #64748B; letter-spacing: 1.2px; margin-top: 2px; }}
.card {{ width: 100%; max-width: 360px; background: #FFFFFF; border-radius: 24px; padding: 22px 18px; border: 1.5px solid #D5E3FF; box-shadow: 0 14px 34px rgba(20,43,85,0.12); }}
.back {{ display: inline-flex; align-items: center; gap: 5px; color: #1765F5; font-size: 13.5px; font-weight: 700; margin-bottom: 8px; }}
.title {{ font-size: 25px; font-weight: 800; color: #142B55; letter-spacing: -0.5px; }}
.subtitle {{ font-size: 12.5px; color: #64748B; line-height: 1.35; margin: 3px 0 14px 0; }}
.roles-head {{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }}
.roles-label {{ font-size: 10.5px; font-weight: 700; color: #64748B; letter-spacing: 0.5px; }}
.instant {{ font-size: 11.5px; font-weight: 700; color: #1765F5; }}
.roles-row {{ display: flex; gap: 6px; overflow-x: hidden; margin-bottom: 14px; }}
.role-pill {{ display: flex; align-items: center; gap: 4px; padding: 6px 10px; border-radius: 8px; background: #F8FAFF; border: 1px solid #D5E3FF; color: #64748B; font-size: 11px; font-weight: 700; white-space: nowrap; }}
.role-pill.active {{ background: #EFF6FF; border: 1.5px solid #1765F5; color: #1765F5; }}
.field {{ margin-bottom: 12px; }}
.field-label {{ font-size: 10.5px; font-weight: 700; color: #142B55; letter-spacing: 0.4px; margin-bottom: 5px; display: flex; justify-content: space-between; }}
.input-box {{ display: flex; align-items: center; background: #F8FAFF; border: 1px solid #D5E3FF; border-radius: 12px; padding: 0 12px; height: 46px; }}
.input-box svg {{ width: 17px; height: 17px; color: #64748B; margin-right: 8px; flex-shrink: 0; }}
.input-val {{ font-size: 13px; color: #142B55; font-weight: 500; flex: 1; }}
.remember {{ display: flex; align-items: center; gap: 7px; margin-bottom: 15px; font-size: 12px; color: #64748B; }}
.checkbox {{ width: 17px; height: 17px; border-radius: 4px; background: #1765F5; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; }}
.btn-primary {{ width: 100%; height: 46px; background: #1765F5; border: none; border-radius: 12px; color: #fff; font-size: 14.5px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px; box-shadow: 0 4px 12px rgba(23,101,245,0.35); }}
.btn-secondary {{ width: 100%; height: 44px; background: #F8FAFF; border: 1px solid #D5E3FF; border-radius: 12px; color: #142B55; font-size: 13.5px; font-weight: 700; margin-top: 10px; display: flex; align-items: center; justify-content: center; }}
.footer {{ margin-top: 20px; font-size: 11px; color: #64748B; text-align: center; }}
</style>
</head>
<body>
<div class="bg"></div>
<div class="status-bar"><span>9:41</span><span>5G • 100%</span></div>
<div class="content">
  <div class="brand">
    <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
    <div>
      <div class="brand-title">WhatsLandlord</div>
      <div class="brand-sub">ENTERPRISE PROPERTY SUITE</div>
    </div>
  </div>
  <div class="card">
    <div class="back"><span>←</span> Back</div>
    <div class="title">Access Gate</div>
    <div class="subtitle">Sign in to begin lease simulations & portfolio management</div>
    <div class="roles-head"><span class="roles-label">SELECT ROLE FOR DEMO LOGIN</span><span class="instant">Instant Access</span></div>
    <div class="roles-row">
      <div class="role-pill active">🔑 Tenant</div>
      <div class="role-pill">🛡️ Owner</div>
      <div class="role-pill">🏢 Manager</div>
      <div class="role-pill">🛠️ Staff / Tech</div>
      <div class="role-pill">💼 Admin</div>
    </div>
    <div class="field">
      <div class="field-label">EMAIL ADDRESS</div>
      <div class="input-box">
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
        <span class="input-val">tenant@skylineapartments.com</span>
      </div>
    </div>
    <div class="field">
      <div class="field-label"><span>PASSWORD</span><span style="color:#1765F5; font-weight:600;">Forgot Password?</span></div>
      <div class="input-box">
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
        <span class="input-val">••••••••</span>
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" style="margin-right:0;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
      </div>
    </div>
    <div class="remember">
      <div class="checkbox">✓</div>
      <span>Remember this device for 30 days</span>
    </div>
    <div class="btn-primary"><span>Sign In</span><span>→</span></div>
    <div class="btn-secondary">Signup for Tenant</div>
  </div>
  <div class="footer">© 2026 WhatsLandlord Inc. • Privacy Policy • Terms of Service</div>
</div>
</body>
</html>"""

with open('login_capture.html', 'w', encoding='utf-8') as f:
    f.write(html_login)

# 2. Tenant Portal HTML
html_tenant = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
* {{ box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }}
body {{ width: 412px; height: 890px; margin: 0; padding: 0; overflow: hidden; background: #EFF6FF; display: flex; flex-direction: column; }}
.status-bar {{ height: 38px; padding: 10px 20px 0 20px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 700; color: #142544; background: transparent; z-index: 20; }}
.hero-wrapper {{ position: relative; padding: 10px 16px 16px 16px; background: url('data:image/jpeg;base64,{tenant_hero_b64}') no-repeat right top; background-size: cover; }}
.top-nav {{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }}
.menu-btn {{ width: 38px; height: 38px; background: #FFFFFF; border: 1px solid #DCE6F5; border-radius: 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 4px rgba(20,37,68,0.05); }}
.brand-box {{ display: flex; align-items: center; gap: 6px; }}
.brand-title {{ font-size: 15px; font-weight: 800; color: #142544; line-height: 1; }}
.brand-sub {{ font-size: 8.5px; font-weight: 800; color: #1765F5; letter-spacing: 0.8px; }}
.nav-right {{ display: flex; align-items: center; gap: 6px; }}
.circle-btn {{ width: 36px; height: 36px; background: #FFFFFF; border: 1px solid #DCE6F5; border-radius: 18px; display: flex; align-items: center; justify-content: center; position: relative; }}
.badge {{ position: absolute; top: -2px; right: -2px; background: #EF4444; color: #fff; font-size: 9px; font-weight: 800; border-radius: 8px; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; border: 1.5px solid #fff; }}
.lang-pill {{ height: 34px; background: #FFFFFF; border: 1px solid #DCE6F5; border-radius: 17px; padding: 0 9px; display: flex; align-items: center; gap: 4px; font-size: 11.5px; font-weight: 700; color: #142544; }}
.avatar {{ width: 36px; height: 36px; background: #1765F5; border-radius: 18px; color: #fff; font-size: 12.5px; font-weight: 800; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(23,101,245,0.3); }}
.welcome-card {{ background: rgba(255,255,255,0.9); backdrop-filter: blur(12px); border: 1px solid rgba(219,234,254,0.9); border-radius: 18px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; box-shadow: 0 4px 12px rgba(30,58,138,0.06); }}
.home-icon {{ width: 42px; height: 42px; background: #EFF6FF; border: 1px solid #DBEAFE; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: #1765F5; flex-shrink: 0; }}
.body-scroll {{ flex: 1; overflow-y: auto; padding: 12px 16px; display: flex; flex-direction: column; gap: 12px; }}
.body-scroll::-webkit-scrollbar {{ display: none; }}
.sec-head {{ display: flex; align-items: center; gap: 7px; }}
.sec-bar {{ width: 4px; height: 16px; background: #1765F5; border-radius: 2px; }}
.sec-title {{ font-size: 17px; font-weight: 800; color: #142544; }}
.sec-sub {{ font-size: 11px; color: #64748B; margin-left: 11px; margin-top: 1px; }}
.alert-card {{ background: #FFFFFF; border: 1.5px solid #DBEAFE; border-radius: 18px; padding: 14px; box-shadow: 0 4px 14px rgba(23,101,245,0.05); }}
.bell-box {{ width: 36px; height: 36px; background: #EFF6FF; border-radius: 18px; display: flex; align-items: center; justify-content: center; color: #1765F5; }}
.alert-title {{ font-size: 14.5px; font-weight: 800; color: #142544; }}
.alert-body {{ font-size: 12px; color: #475569; line-height: 1.4; margin: 8px 0 6px 0; }}
.alert-meta {{ display: flex; align-items: center; gap: 4px; font-size: 10.5px; color: #64748B; margin-bottom: 12px; }}
.alert-btns {{ display: flex; gap: 8px; }}
.btn-pay {{ flex: 1; height: 38px; background: #1765F5; border: none; border-radius: 10px; color: #fff; font-size: 12.5px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px; }}
.btn-dismiss {{ height: 38px; padding: 0 14px; background: #F8FAFF; border: 1px solid #D5E3FF; border-radius: 10px; color: #142544; font-size: 12.5px; font-weight: 700; display: flex; align-items: center; gap: 4px; }}
.grid-2x2 {{ display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }}
.btn-grid-blue {{ height: 44px; background: #1765F5; border: none; border-radius: 12px; color: #FFFFFF; font-size: 12.5px; font-weight: 700; display: flex; align-items: center; justify-content: space-between; padding: 0 12px; box-shadow: 0 2px 6px rgba(23,101,245,0.25); }}
.btn-grid-white {{ height: 44px; background: #FFFFFF; border: 1px solid #D5E3FF; border-radius: 12px; color: #142544; font-size: 11.5px; font-weight: 700; display: flex; align-items: center; gap: 6px; padding: 0 10px; box-shadow: 0 2px 6px rgba(20,37,68,0.03); }}
.screening {{ background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 14px; padding: 10px 12px; display: flex; align-items: center; justify-content: space-between; }}
.screening-icon {{ width: 28px; height: 28px; background: #059669; border-radius: 14px; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 800; }}
.screening-pill {{ background: #D1FAE5; color: #047857; font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 10px; }}
.kpis-row {{ display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }}
.kpi-card {{ background: #FFFFFF; border: 1px solid #D5E3FF; border-radius: 14px; padding: 12px; display: flex; flex-direction: column; gap: 5px; }}
.kpi-lbl {{ font-size: 9.5px; font-weight: 800; color: #64748B; letter-spacing: 0.5px; }}
.kpi-val {{ font-size: 21px; font-weight: 800; color: #142544; }}
.kpi-sub {{ font-size: 10px; color: #64748B; }}
.concierge-btn {{ height: 32px; background: linear-gradient(135deg, #6366F1 0%, #4F46E5 100%); border: none; border-radius: 16px; color: #fff; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 4px; box-shadow: 0 2px 6px rgba(99,102,241,0.3); margin: 3px 0; }}
.tabs-bar {{ height: 62px; background: #FFFFFF; border-top: 1px solid #DCE6F5; display: flex; align-items: center; justify-content: space-around; padding: 0 6px; flex-shrink: 0; }}
.tab-item {{ display: flex; flex-direction: column; align-items: center; gap: 3px; color: #94A3B8; font-size: 10px; font-weight: 600; }}
.tab-item.active {{ color: #1765F5; }}
</style>
</head>
<body>
<div class="status-bar"><span>3:07</span><span>5G • 100%</span></div>
<div class="hero-wrapper">
  <div class="top-nav">
    <div class="menu-btn">
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#142544"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 6h16M4 12h16M4 18h16"/></svg>
    </div>
    <div class="brand-box">
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="#1765F5"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
      <div>
        <div class="brand-title">WhatsLandlord</div>
        <div class="brand-sub">TENANT PORTAL</div>
      </div>
    </div>
    <div class="nav-right">
      <div class="circle-btn">
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#142544"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
        <div class="badge">3</div>
      </div>
      <div class="lang-pill"><span>🇺🇸</span><span>EN ⌄</span></div>
      <div class="avatar">DI</div>
    </div>
  </div>
  <div class="welcome-card">
    <div class="home-icon">
      <svg width="22" height="22" fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
    </div>
    <div>
      <div style="font-size:11.5px; color:#64748B; font-weight:600;">Welcome Back,</div>
      <div style="font-size:19px; font-weight:800; color:#142544; line-height:1.15;">Tenant</div>
      <div style="font-size:10.5px; color:#64748B; margin-top:1px;">Here's your latest rental information and updates.</div>
    </div>
  </div>
</div>
<div class="body-scroll">
  <div>
    <div class="sec-head">
      <div class="sec-bar"></div>
      <span class="sec-title">Resident Dashboard</span>
    </div>
    <div class="sec-sub">Verify monthly rent balances, lease expiration milestones, packages arrivals, and maintenance dispatches.</div>
  </div>
  <div class="alert-card">
    <div style="display:flex; align-items:center; gap:8px;">
      <div class="bell-box">
        <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>
      </div>
      <span class="alert-title">Upcoming Rent Payment Due</span>
    </div>
    <div class="alert-body">Your <b>monthly rent</b> of <b>$1,850.00</b> for Unit 202 is due on the 1st of next month. Avoid late fees by paying on time.</div>
    <div class="alert-meta"><span>🕒</span><span>Issued by Apex Property Management • 2 days ago</span></div>
    <div class="alert-btns">
      <div class="btn-pay"><span>💳</span><span>Pay Rent Now</span></div>
      <div class="btn-dismiss"><span>✓</span><span>Dismiss</span></div>
    </div>
    <div style="font-size:11.5px; font-weight:700; color:#1765F5; margin-top:10px;">All Alerts ></div>
  </div>
  <div class="grid-2x2">
    <div class="btn-grid-blue"><span>💳 Pay Rent</span><span>></span></div>
    <div class="btn-grid-white"><span>🔧</span><span>Submit Repair</span></div>
    <div class="btn-grid-white"><span>💬</span><span>Contact Mgmt</span></div>
    <div class="btn-grid-white"><span>📖</span><span>View Lease</span></div>
  </div>
  <div class="screening">
    <div style="display:flex; align-items:center; gap:8px;">
      <div class="screening-icon">✓</div>
      <div>
        <div style="font-size:12px; font-weight:800; color:#065F46;">Tenant Screening Status</div>
        <div style="font-size:10.5px; color:#047857;">Screening Approved! Welcome to your new home.</div>
      </div>
    </div>
    <div class="screening-pill">Approved</div>
  </div>
  <div class="kpis-row">
    <div class="kpi-card">
      <div class="kpi-lbl">📅 CURRENT RENT DUE</div>
      <div class="kpi-val">$1,850.00</div>
      <div class="kpi-sub">📅 Due on November 1, 2026</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-lbl">⚖️ OUTSTANDING BALANCE</div>
      <div class="concierge-btn"><span>✨</span><span>24/7 AI Concierge</span></div>
      <div class="kpi-sub" style="color:#16A34A; font-weight:700;">✓ Account Status: Paid in Full</div>
    </div>
  </div>
</div>
<div class="tabs-bar">
  <div class="tab-item active">
    <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
    <span>Dashboard</span>
  </div>
  <div class="tab-item">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
    <span>Properties</span>
  </div>
  <div class="tab-item">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
    <span>Rent</span>
  </div>
  <div class="tab-item">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
    <span>Tenants</span>
  </div>
  <div class="tab-item">
    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
    <span>More</span>
  </div>
</div>
</body>
</html>"""

with open('tenant_capture.html', 'w', encoding='utf-8') as f:
    f.write(html_tenant)

print('Wrote login_capture.html and tenant_capture.html')

