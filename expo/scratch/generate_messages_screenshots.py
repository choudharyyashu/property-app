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

/* Scroll Area */
.scroll-area {
  position: relative;
  z-index: 10;
  flex: 1;
  overflow-y: auto;
  padding: 4px 18px 16px 18px;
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
.chat-icon-box {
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

/* Header with + Compose */
.msg-header-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.msg-title {
  font-size: 20px;
  font-weight: 800;
  color: #142544;
}
.msg-sub {
  font-size: 11.5px;
  color: #64748B;
  margin-top: 2px;
}
.compose-btn {
  background: #1765F5;
  color: #FFFFFF;
  border-radius: 12px;
  padding: 9px 14px;
  font-size: 12.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 5px;
  box-shadow: 0 3px 8px rgba(23,101,245,0.25);
  cursor: pointer;
  white-space: nowrap;
}

/* Section Title */
.section-title {
  font-size: 11.5px;
  font-weight: 800;
  color: #142544;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  margin-top: 4px;
}

/* Contact Cards */
.contact-card {
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  border-radius: 14px;
  padding: 13px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(20,37,68,0.03);
}
.contact-card.active {
  background: #EFF6FF;
  border-color: #BFDBFE;
}
.contact-card-title {
  font-size: 14px;
  font-weight: 700;
  color: #142544;
}
.contact-card.active .contact-card-title {
  color: #1765F5;
  font-weight: 800;
}

/* Direct Channels Card */
.direct-channels-card {
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  border-radius: 16px;
  padding: 6px 16px;
  box-shadow: 0 2px 6px rgba(20,37,68,0.03);
}
.channel-row {
  display: flex;
  align-items: center;
  padding: 12px 0;
  cursor: pointer;
}
.channel-divider {
  height: 1px;
  background: #F1F5F9;
}
.channel-icon {
  width: 28px;
  height: 28px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
}
.channel-name {
  flex: 1;
  font-size: 13.5px;
  font-weight: 700;
  color: #142544;
}
.channel-value {
  font-size: 12.5px;
  font-weight: 600;
  color: #142544;
}
.channel-whatsapp {
  font-size: 12.5px;
  font-weight: 800;
  color: #16A34A;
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
.field-label {
  font-size: 11px;
  font-weight: 800;
  color: #142544;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 6px;
}
.selector-box {
  width: 100%;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.input-text {
  width: 100%;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 13.5px;
  color: #142544;
  outline: none;
}
.textarea-box {
  width: 100%;
  min-height: 115px;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 13.5px;
  color: #142544;
  outline: none;
  resize: none;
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
.btn-send {
  flex: 1.5;
  background: #1765F5;
  border: none;
  border-radius: 12px;
  padding: 12px;
  font-size: 14px;
  font-weight: 800;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-shadow: 0 4px 12px rgba(23,101,245,0.25);
  cursor: pointer;
}

/* Chat Screen Styles */
.chat-header-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 2px;
}
.back-btn {
  width: 36px;
  height: 36px;
  border-radius: 18px;
  background: #FFFFFF;
  border: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.chat-dept-icon {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: #EFF6FF;
  display: flex;
  align-items: center;
  justify-content: center;
}
.chat-dept-title {
  flex: 1;
  font-size: 16px;
  font-weight: 800;
  color: #142544;
}
.dots-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.date-pill {
  align-self: center;
  background: #F1F5F9;
  border-radius: 12px;
  padding: 4px 12px;
  font-size: 11px;
  font-weight: 600;
  color: #64748B;
  margin: 6px auto;
}
.bubble-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 10px;
}
.bubble-row.right {
  justify-content: flex-end;
}
.staff-avatar {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: #EFF6FF;
  border: 1px solid #DCE6F5;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 2px;
}
.bubble-staff {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 16px;
  border-top-left-radius: 4px;
  padding: 11px 14px;
  max-width: 82%;
  box-shadow: 0 1px 4px rgba(20,37,68,0.03);
}
.bubble-tenant {
  background: #1765F5;
  border-radius: 16px;
  border-top-right-radius: 4px;
  padding: 11px 14px;
  max-width: 82%;
  color: #FFFFFF;
  box-shadow: 0 2px 8px rgba(23,101,245,0.2);
}
.bubble-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 4px;
}
.staff-name {
  font-size: 12px;
  font-weight: 700;
  color: #142544;
}
.tenant-name {
  font-size: 12px;
  font-weight: 700;
  color: #FFFFFF;
}
.msg-time {
  font-size: 10.5px;
  font-weight: 500;
  color: #94A3B8;
}
.msg-time-tenant {
  font-size: 10.5px;
  font-weight: 500;
  color: rgba(255,255,255,0.75);
}
.msg-body-staff {
  font-size: 13px;
  line-height: 18px;
  color: #334155;
}
.msg-body-tenant {
  font-size: 13px;
  line-height: 18px;
  color: #FFFFFF;
}
.check-icon {
  text-align: right;
  font-size: 13px;
  color: rgba(255,255,255,0.85);
  margin-top: 2px;
}

/* Quick Reply Bar */
.quick-reply-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  padding-top: 10px;
}
.reply-input {
  flex: 1;
  height: 44px;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 24px;
  padding: 0 16px;
  font-size: 13px;
  color: #142544;
  outline: none;
}
.reply-send-btn {
  width: 44px;
  height: 44px;
  border-radius: 22px;
  background: #1765F5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  box-shadow: 0 3px 8px rgba(23,101,245,0.25);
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

def make_bottom_tabs(active_tab='More'):
    return f"""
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

# 1. Screen 1: Messages Hub (Panel 1)
html_screen1 = f"""<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<style>{COMMON_CSS}</style>
</head>
<body>
<div class='bg-sky'></div>
{make_header_html()}

<div class='scroll-area'>
  <!-- Welcome Card -->
  <div class='welcome-card'>
    <div class='chat-icon-box'>
      <svg width='22' height='22' fill='#1765F5' viewBox='0 0 24 24'><path d='M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z'/></svg>
    </div>
    <div>
      <div class='welcome-sub'>Welcome Back,</div>
      <div class='welcome-title'>Tenant</div>
      <div class='welcome-desc'>Stay connected with your property team.</div>
    </div>
  </div>

  <!-- Messages & Inbox Header -->
  <div class='msg-header-card'>
    <div>
      <div class='msg-title'>Messages & Inbox</div>
      <div class='msg-sub'>Directly communicate with your property management team.</div>
    </div>
    <div class='compose-btn'>
      <svg width='14' height='14' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2.5' d='M12 4v16m8-8H4'/></svg>
      <span>+ Compose</span>
    </div>
  </div>

  <!-- Section: CONTACTS -->
  <div style='display:flex; flex-direction:column; gap:8px;'>
    <div class='section-title'>CONTACTS</div>

    <!-- Contact 1: Property Manager Office (Active) -->
    <div class='contact-card active'>
      <svg width='20' height='20' fill='none' viewBox='0 0 24 24' stroke='#1765F5'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z'/></svg>
      <div class='contact-card-title'>Property Manager Office</div>
    </div>

    <!-- Contact 2: Leasing Office -->
    <div class='contact-card'>
      <svg width='20' height='20' fill='none' viewBox='0 0 24 24' stroke='#142544'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z'/></svg>
      <div class='contact-card-title'>Leasing Office</div>
    </div>

    <!-- Contact 3: Maintenance Team -->
    <div class='contact-card'>
      <svg width='20' height='20' fill='none' viewBox='0 0 24 24' stroke='#142544'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z'/></svg>
      <div class='contact-card-title'>Maintenance Team</div>
    </div>

    <!-- Contact 4: Accounting Office -->
    <div class='contact-card'>
      <svg width='20' height='20' fill='none' viewBox='0 0 24 24' stroke='#142544'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z'/></svg>
      <div class='contact-card-title'>Accounting Office</div>
    </div>
  </div>

  <!-- Section: DIRECT CHANNELS -->
  <div style='display:flex; flex-direction:column; gap:8px;'>
    <div class='section-title'>DIRECT CHANNELS</div>
    <div class='direct-channels-card'>
      <!-- Channel 1: SMS Manager -->
      <div class='channel-row'>
        <div class='channel-icon' style='background:#EFF6FF;'>
          <svg width='15' height='15' fill='#1765F5' viewBox='0 0 20 20'><path fill-rule='evenodd' d='M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z' clip-rule='evenodd'/></svg>
        </div>
        <div class='channel-name'>SMS Manager</div>
        <div class='channel-value'>555-0199</div>
      </div>

      <div class='channel-divider'></div>

      <!-- Channel 2: Email Manager -->
      <div class='channel-row'>
        <div class='channel-icon' style='background:#EFF6FF;'>
          <svg width='15' height='15' fill='none' viewBox='0 0 24 24' stroke='#1765F5'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'/></svg>
        </div>
        <div class='channel-name'>Email Manager</div>
        <div class='channel-value'>manager@apexpm.com</div>
      </div>

      <div class='channel-divider'></div>

      <!-- Channel 3: WhatsApp -->
      <div class='channel-row'>
        <div class='channel-icon' style='background:#DCFCE7;'>
          <svg width='16' height='16' fill='#16A34A' viewBox='0 0 24 24'><path d='M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.668-.699c.969.539 1.77.828 2.792.828 3.182 0 5.768-2.587 5.768-5.766 0-3.18-2.586-5.766-5.768-5.766zm9.969 5.766c0 5.518-4.482 10-10 10-1.748 0-3.385-.45-4.819-1.238l-4.181 1.095 1.119-4.089c-.875-1.492-1.381-3.23-1.381-5.084 0-5.518 4.482-10 10-10 5.518 0 10 4.482 10 10z'/></svg>
        </div>
        <div class='channel-name'>WhatsApp</div>
        <div class='channel-whatsapp'>Chat Now</div>
      </div>
    </div>
  </div>
</div>

{make_bottom_tabs()}
</body>
</html>
"""

# 2. Screen 2: Compose Message Modal (Panel 2)
html_screen2 = f"""<!DOCTYPE html>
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
      <div class='modal-title'>Compose Message</div>
      <button class='close-btn'>✕</button>
    </div>

    <!-- Field 1: Recipient Group -->
    <div>
      <div class='field-label'>RECIPIENT GROUP *</div>
      <div class='selector-box'>
        <div style='display:flex; align-items:center; gap:8px;'>
          <div style='width:24px; height:24px; border-radius:6px; background:#EFF6FF; display:flex; align-items:center; justify-content:center;'>
            <svg width='14' height='14' fill='#1765F5' viewBox='0 0 24 24'><path d='M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v14h18V4c0-1.1-.9-2-2-2zM9 4h10v16H9V4zM5 8h2v12H5V8zm6 2h2v2h-2v-2zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2zm4-8h2v2h-2v-2zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2z'/></svg>
          </div>
          <span style='font-size:13.5px; font-weight:700; color:#142544;'>Property Manager Office</span>
        </div>
        <svg width='16' height='16' fill='#142544' viewBox='0 0 20 20'><path d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z'/></svg>
      </div>
    </div>

    <!-- Field 2: Subject Title -->
    <div>
      <div class='field-label'>SUBJECT TITLE *</div>
      <input type='text' class='input-text' placeholder='E.g., Query regarding parking spot renewal'>
    </div>

    <!-- Field 3: Message Content -->
    <div>
      <div class='field-label'>MESSAGE CONTENT *</div>
      <textarea class='textarea-box' placeholder='Type your detailed message or inquiry here...'></textarea>
    </div>

    <!-- Action Buttons -->
    <div class='modal-actions'>
      <button class='btn-cancel'>Cancel</button>
      <button class='btn-send'>
        <svg width='15' height='15' fill='currentColor' viewBox='0 0 24 24'><path d='M2.01 21L23 12 2.01 3 2 10l15 2-15 2z'/></svg>
        <span>Send</span>
      </button>
    </div>
  </div>
</div>

{make_bottom_tabs()}
</body>
</html>
"""

# 3. Screen 3: Department Chat Thread (Panel 3)
html_screen3 = f"""<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<style>{COMMON_CSS}</style>
</head>
<body>
<div class='bg-sky'></div>
{make_header_html()}

<div class='scroll-area' style='padding-bottom:12px;'>
  <!-- Chat Top Bar -->
  <div class='chat-header-row'>
    <div class='back-btn'>
      <svg width='18' height='18' fill='none' viewBox='0 0 24 24' stroke='#142544'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M10 19l-7-7m0 0l7-7m-7 7h18'/></svg>
    </div>
    <div class='chat-dept-icon'>
      <svg width='20' height='20' fill='#1765F5' viewBox='0 0 24 24'><path d='M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v14h18V4c0-1.1-.9-2-2-2zM9 4h10v16H9V4zM5 8h2v12H5V8zm6 2h2v2h-2v-2zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2zm4-8h2v2h-2v-2zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2z'/></svg>
    </div>
    <div class='chat-dept-title'>Property Manager Office</div>
    <div class='dots-btn'>
      <svg width='18' height='18' fill='#142544' viewBox='0 0 24 24'><path d='M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z'/></svg>
    </div>
  </div>

  <!-- Date Pill -->
  <div class='date-pill'>Oct 31, 2026</div>

  <!-- Message 1: Staff -->
  <div class='bubble-row'>
    <div class='staff-avatar'>
      <svg width='18' height='18' fill='#1765F5' viewBox='0 0 24 24'><path d='M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v14h18V4c0-1.1-.9-2-2-2zM9 4h10v16H9V4zM5 8h2v12H5V8zm6 2h2v2h-2v-2zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2zm4-8h2v2h-2v-2zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2z'/></svg>
    </div>
    <div class='bubble-staff'>
      <div class='bubble-header'>
        <span class='staff-name'>Property Manager</span>
        <span class='msg-time'>11:15 AM</span>
      </div>
      <div class='msg-body-staff'>Hello! How can we help you today?</div>
    </div>
  </div>

  <!-- Message 2: Tenant (You) -->
  <div class='bubble-row right'>
    <div class='bubble-tenant'>
      <div class='bubble-header'>
        <span class='tenant-name'>You</span>
        <span class='msg-time-tenant'>11:18 AM</span>
      </div>
      <div class='msg-body-tenant'>I would like to inquire about extending my parking slot.</div>
      <div class='check-icon'>✓</div>
    </div>
  </div>

  <!-- Message 3: Staff -->
  <div class='bubble-row'>
    <div class='staff-avatar'>
      <svg width='18' height='18' fill='#1765F5' viewBox='0 0 24 24'><path d='M19 2H9c-1.1 0-2 .9-2 2v2H5c-1.1 0-2 .9-2 2v14h18V4c0-1.1-.9-2-2-2zM9 4h10v16H9V4zM5 8h2v12H5V8zm6 2h2v2h-2v-2zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2zm4-8h2v2h-2v-2zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2z'/></svg>
    </div>
    <div class='bubble-staff'>
      <div class='bubble-header'>
        <span class='staff-name'>Property Manager</span>
        <span class='msg-time'>11:20 AM</span>
      </div>
      <div class='msg-body-staff'>Sure, we will check and get back to you shortly.</div>
    </div>
  </div>

  <!-- Bottom Quick Reply Bar -->
  <div class='quick-reply-bar'>
    <input type='text' class='reply-input' placeholder='Type your message here...'>
    <div class='reply-send-btn'>
      <svg width='18' height='18' fill='currentColor' viewBox='0 0 24 24'><path d='M2.01 21L23 12 2.01 3 2 10l15 2-15 2z'/></svg>
    </div>
  </div>
</div>

{make_bottom_tabs()}
</body>
</html>
"""

renders = [
    ("messages_screen1_hub.html", "screenshot_tenant_messages_hub.png", html_screen1),
    ("messages_screen2_compose.html", "screenshot_tenant_messages_compose.png", html_screen2),
    ("messages_screen3_chat.html", "screenshot_tenant_messages_chat.png", html_screen3),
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

