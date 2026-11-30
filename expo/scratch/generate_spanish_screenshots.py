import os
import subprocess
import shutil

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
.header-bar {
  position: relative;
  z-index: 10;
  padding: 12px 18px 8px 18px;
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
  border: 1px solid #DCE7F5;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(23,43,77,0.04);
}
.brand-text-title {
  font-size: 15px;
  font-weight: 800;
  color: #172B4D;
  line-height: 1.1;
}
.brand-text-sub {
  font-size: 10.5px;
  font-weight: 700;
  color: #1765F5;
  letter-spacing: 0.5px;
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
  border: 1px solid #DCE7F5;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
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
  border: 1px solid #DCE7F5;
  display: flex;
  align-items: center;
  gap: 4px;
}
.avatar-circle {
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
.content-scroll {
  position: relative;
  z-index: 10;
  flex: 1;
  overflow-y: auto;
  padding: 10px 16px 80px 16px;
}
.bottom-nav {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 66px;
  background: #FFFFFF;
  border-top: 1px solid #DCE6F5;
  display: flex;
  justify-content: space-around;
  align-items: center;
  z-index: 100;
}
.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  font-size: 10.5px;
  font-weight: 600;
  color: #94A3B8;
}
.nav-item.active {
  color: #1765F5;
}
"""

# Spanish Dashboard Screen
html_spanish_dash = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
{COMMON_CSS}
.welcome-card {{
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 18px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(23,43,77,0.04);
  display: flex;
  gap: 12px;
  align-items: center;
}}
.welcome-icon {{
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #EFF6FF;
  display: flex;
  align-items: center;
  justify-content: center;
}}
.kpi-grid {{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 12px;
}}
.kpi-card {{
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 14px;
  padding: 12px;
}}
.kpi-label {{
  font-size: 10px;
  font-weight: 800;
  color: #64748B;
  text-transform: uppercase;
  margin-bottom: 4px;
}}
.kpi-val {{
  font-size: 18px;
  font-weight: 800;
  color: #172B4D;
  margin-bottom: 4px;
}}
.kpi-sub {{
  font-size: 10px;
  color: #64748B;
  display: flex;
  align-items: center;
  gap: 4px;
}}
.lease-renewal-card {{
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 12px;
}}
.renewal-btn {{
  background: #1765F5;
  color: #FFFFFF;
  border: none;
  padding: 9px 14px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  letter-spacing: 0.5px;
}}
</style>
</head>
<body>
<div class="bg-sky"></div>

<div class="header-bar">
  <div class="brand-group">
    <div class="building-box">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="#1765F5"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"></path><path d="M6 12H4a2 2 0 0 0-2 2v8h4Z"></path><path d="M18 9h2a2 2 0 0 1 2 2v11h-4Z"></path></svg>
    </div>
    <div>
      <div class="brand-text-title">WhatsLandlord</div>
      <div class="brand-text-sub">PORTAL DEL INQUILINO</div>
    </div>
  </div>
  <div class="header-right">
    <div class="bell-btn">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#172B4D" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg>
      <div class="bell-badge">3</div>
    </div>
    <div class="lang-btn">
      <span style="font-size:12px;">🇪🇸</span>
      <span style="font-size:11px; font-weight:700; color:#172B4D;">ES</span>
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
    </div>
    <div class="avatar-circle">DS</div>
  </div>
</div>

<div class="content-scroll">
  <div class="welcome-card">
    <div class="welcome-icon">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="#1765F5"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
    </div>
    <div>
      <div style="font-size: 11px; font-weight: 700; color: #64748B;">Bienvenido de nuevo,</div>
      <div style="font-size: 18px; font-weight: 800; color: #172B4D;">Sarah Connor</div>
      <div style="font-size: 11px; color: #64748B; margin-top: 2px;">Aquí está su información y actualizaciones de alquiler más recientes.</div>
    </div>
  </div>

  <div class="kpi-grid">
    <div class="kpi-card">
      <div class="kpi-label">RENTA ACTUAL DEBIDA</div>
      <div class="kpi-val">$1,850.00</div>
      <div class="kpi-sub">Vence el 1 de noviembre de 2026</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">SALDO PENDIENTE</div>
      <div class="kpi-val" style="color: #059669;">$0.00</div>
      <div class="kpi-sub" style="color: #059669; font-weight: 700;">Estado: Pagado en su totalidad</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">PASES DE VISITANTES ACTIVOS</div>
      <div class="kpi-val">1 Activo</div>
      <div class="kpi-sub">David Miller • PIN: 4912</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">PAQUETES EN ESPERA</div>
      <div class="kpi-val">1 Paquete</div>
      <div class="kpi-sub">Casillero #14 • PIN: 8821</div>
    </div>
  </div>

  <div class="lease-renewal-card">
    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom: 12px;">
      <div style="flex:1; padding-right:10px;">
        <div style="font-size: 12px; font-weight: 800; color: #1765F5; margin-bottom: 4px;">OPCIÓN DE RENOVACIÓN DE CONTRATO ACTIVA</div>
        <div style="font-size: 11.5px; color: #64748B; line-height: 1.4;">Su contrato vence el 31 de oct de 2027. Asegure su tarifa para el próximo año.</div>
      </div>
      <button class="renewal-btn">REVISAR RENOVACIÓN</button>
    </div>
    <div style="height: 6px; background: #E2E8F0; border-radius: 3px; overflow: hidden; margin-top: 10px;">
      <div style="width: 68%; height: 100%; background: #1765F5; border-radius: 3px;"></div>
    </div>
    <div style="display: flex; justify-content: space-between; font-size: 10px; color: #64748B; margin-top: 6px;">
      <span>Inicio: Nov 2025</span>
      <span style="font-weight: 700; color: #1765F5;">12 Meses Restantes (68% Transcurrido)</span>
      <span>Fin: Oct 2027</span>
    </div>
  </div>
</div>

<div class="bottom-nav">
  <div class="nav-item active">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#1765F5"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
    <span>Inicio</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
    <span>Contrato</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>
    <span>Pagos</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>
    <span>Reparaciones</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><circle cx="19" cy="12" r="2"></circle><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="19" r="2"></circle><circle cx="12" cy="5" r="2"></circle></svg>
    <span>Más</span>
  </div>
</div>
</body>
</html>"""

# Spanish Documents Screen (with actual download button)
html_spanish_docs = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
{COMMON_CSS}
.docs-header {{
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 18px;
  padding: 16px;
  margin-bottom: 12px;
}}
.upload-btn {{
  background: #1765F5;
  color: #FFFFFF;
  border: none;
  padding: 10px 16px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  cursor: pointer;
}}
.search-filter-box {{
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}}
.search-input {{
  flex: 1;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 10px;
  padding: 9px 12px;
  font-size: 12px;
}}
.filter-pill {{
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 10px;
  padding: 9px 12px;
  font-size: 11px;
  font-weight: 700;
  color: #1765F5;
}}
.doc-card {{
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 14px;
  padding: 14px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}}
.doc-icon-wrap {{
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #EFF6FF;
  display: flex;
  align-items: center;
  justify-content: center;
}}
.download-icon-btn {{
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}}
</style>
</head>
<body>
<div class="bg-sky"></div>

<div class="header-bar">
  <div class="brand-group">
    <div class="building-box">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="#1765F5"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"></path><path d="M6 12H4a2 2 0 0 0-2 2v8h4Z"></path><path d="M18 9h2a2 2 0 0 1 2 2v11h-4Z"></path></svg>
    </div>
    <div>
      <div class="brand-text-title">WhatsLandlord</div>
      <div class="brand-text-sub">PORTAL DEL INQUILINO</div>
    </div>
  </div>
  <div class="header-right">
    <div class="bell-btn">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#172B4D" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg>
      <div class="bell-badge">3</div>
    </div>
    <div class="lang-btn">
      <span style="font-size:12px;">🇪🇸</span>
      <span style="font-size:11px; font-weight:700; color:#172B4D;">ES</span>
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
    </div>
    <div class="avatar-circle">DS</div>
  </div>
</div>

<div class="content-scroll">
  <div class="docs-header">
    <div style="font-size: 18px; font-weight: 800; color: #172B4D;">Mis Documentos</div>
    <div style="font-size: 11.5px; color: #64748B; margin-top: 2px;">Administre sus documentos importantes de alquiler.</div>
    <button class="upload-btn">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" x2="12" y1="3" y2="15"></line></svg>
      Subir Documento
    </button>
  </div>

  <div class="search-filter-box">
    <input type="text" class="search-input" placeholder="Buscar archivos por nombre..." />
    <div class="filter-pill">Categoría: Todos ▼</div>
  </div>

  <div class="doc-card">
    <div style="display:flex; align-items:center; gap: 10px;">
      <div class="doc-icon-wrap">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#EF4444"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
      </div>
      <div>
        <div style="font-size: 12.5px; font-weight: 700; color: #172B4D;">Signed_Lease_Agreement.pdf</div>
        <div style="font-size: 11px; color: #1765F5; font-weight: 600;">Contrato de Alquiler</div>
        <div style="font-size: 10.5px; color: #94A3B8;">31 oct 2026 • 2.8 MB</div>
      </div>
    </div>
    <div class="download-icon-btn" title="Descargar PDF">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1765F5" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" x2="12" y1="15" y2="3"></line></svg>
    </div>
  </div>

  <div class="doc-card">
    <div style="display:flex; align-items:center; gap: 10px;">
      <div class="doc-icon-wrap" style="background: #E8F7F0;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#059669"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
      </div>
      <div>
        <div style="font-size: 12.5px; font-weight: 700; color: #172B4D;">Payment_Receipt_REC-1001.pdf</div>
        <div style="font-size: 11px; color: #059669; font-weight: 600;">Recibo de Pago</div>
        <div style="font-size: 10.5px; color: #94A3B8;">1 nov 2026 • 450 KB</div>
      </div>
    </div>
    <div class="download-icon-btn" title="Descargar PDF">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1765F5" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" x2="12" y1="15" y2="3"></line></svg>
    </div>
  </div>

  <div class="doc-card">
    <div style="display:flex; align-items:center; gap: 10px;">
      <div class="doc-icon-wrap" style="background: #FFF7ED;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#EA580C"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
      </div>
      <div>
        <div style="font-size: 12.5px; font-weight: 700; color: #172B4D;">Move_In_Inspection_Report.pdf</div>
        <div style="font-size: 11px; color: #EA580C; font-weight: 600;">Informe de Inspección</div>
        <div style="font-size: 10.5px; color: #94A3B8;">15 ago 2026 • 1.1 MB</div>
      </div>
    </div>
    <div class="download-icon-btn" title="Descargar PDF">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1765F5" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" x2="12" y1="15" y2="3"></line></svg>
    </div>
  </div>
</div>

<div class="bottom-nav">
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
    <span>Inicio</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
    <span>Contrato</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>
    <span>Pagos</span>
  </div>
  <div class="nav-item">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>
    <span>Reparaciones</span>
  </div>
  <div class="nav-item active">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#1765F5"><circle cx="12" cy="12" r="3"></circle><circle cx="19" cy="12" r="2"></circle><circle cx="5" cy="12" r="2"></circle><circle cx="12" cy="19" r="2"></circle><circle cx="12" cy="5" r="2"></circle></svg>
    <span>Más</span>
  </div>
</div>
</body>
</html>"""

def capture(html_str, filename):
    temp_html = "temp_capture.html"
    with open(temp_html, "w", encoding="utf-8") as f:
        f.write(html_str)
    
    file_url = "file:///" + os.path.abspath(temp_html).replace("\\", "/")
    out_ws = os.path.abspath(filename)
    out_art = os.path.join(OUT_DIR, filename)

    cmd = [
        CHROME,
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--window-size=412,890",
        f"--screenshot={out_ws}",
        file_url
    ]
    subprocess.run(cmd, check=True)
    shutil.copy2(out_ws, out_art)
    print(f"Captured {filename} successfully!")
    if os.path.exists(temp_html):
        os.remove(temp_html)

capture(html_spanish_dash, "screenshot_tenant_spanish_dashboard.png")
capture(html_spanish_docs, "screenshot_tenant_spanish_documents.png")

