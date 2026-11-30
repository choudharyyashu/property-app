with open('owner_stmt_main.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace texts with Spanish translations
html_es = html.replace("<span>EN</span>", "<span>ES</span>")
html_es = html_es.replace("OWNER PORTAL", "PORTAL DEL PROPIETARIO")
html_es = html_es.replace("Owner Financial Statements", "Estados Financieros del Propietario")
html_es = html_es.replace("Verify monthly generated property distributions, net profits, and period statements.", "Verifique las distribuciones de propiedades generadas mensualmente, ganancias netas y estados de cuenta.")
html_es = html_es.replace("SHOWING 8 FINANCIAL STATEMENTS", "MOSTRANDO 8 ESTADOS FINANCIEROS")
html_es = html_es.replace("Search statements by property location...", "Buscar estados por ubicación de propiedad...")
html_es = html_es.replace("<span>Unfilter</span>", "<span>Restablecer</span>")
html_es = html_es.replace("<span>Cards</span>", "<span>Tarjetas</span>")
html_es = html_es.replace("<span>Table</span>", "<span>Tabla</span>")
html_es = html_es.replace("<span>Columns</span>", "<span>Columnas</span>")
html_es = html_es.replace("SORT BY (TAP 3-STATE: ASC / DESC / DEFAULT):", "ORDENAR (TOCAR 3 ESTADOS: ASC / DESC / ORIGINAL):")
html_es = html_es.replace("<span>Period</span>", "<span>Período</span>")
html_es = html_es.replace("<span>Property</span>", "<span>Propiedad</span>")
html_es = html_es.replace("<span>Gross Income</span>", "<span>Ingresos Brutos</span>")
html_es = html_es.replace("<span>Expenses</span>", "<span>Gastos Totales</span>")
html_es = html_es.replace("<span>Net Payout</span>", "<span>Distribución Neta</span>")
html_es = html_es.replace("<span>Status</span>", "<span>Estado</span>")
html_es = html_es.replace("<span>Published</span>", "<span>Publicado</span>")
html_es = html_es.replace("<div class=\"fin-label\">Gross Income</div>", "<div class=\"fin-label\">Ingresos Brutos</div>")
html_es = html_es.replace("<div class=\"fin-label\">Total Expenses</div>", "<div class=\"fin-label\">Gastos Totales</div>")
html_es = html_es.replace("<div class=\"fin-label\">Net Distribution</div>", "<div class=\"fin-label\">Distribución Neta</div>")
html_es = html_es.replace("<span>View Detail</span>", "<span>Ver Detalle</span>")
html_es = html_es.replace("<span>Download PDF</span>", "<span>Descargar PDF</span>")
html_es = html_es.replace("<span>Show</span>", "<span>Mostrar</span>")
html_es = html_es.replace("<span>entries</span>", "<span>registros</span>")
html_es = html_es.replace("Page <b style=\"color:#172B4D\">1</b> of 2", "Página <b style=\"color:#172B4D\">1</b> de 2")
html_es = html_es.replace("<div class=\"page-nav-btn disabled\">Previous</div>", "<div class=\"page-nav-btn disabled\">Anterior</div>")
html_es = html_es.replace("<div class=\"page-nav-btn\">Next</div>", "<div class=\"page-nav-btn\">Siguiente</div>")
html_es = html_es.replace("<span>Home</span>", "<span>Inicio</span>")
html_es = html_es.replace("<span>Properties</span>", "<span>Propiedades</span>")
html_es = html_es.replace("<span>Financials</span>", "<span>Finanzas</span>")
html_es = html_es.replace("<span>Statements</span>", "<span>Estados</span>")
html_es = html_es.replace("<span>More</span>", "<span>Más</span>")

with open('owner_stmt_spanish.html', 'w', encoding='utf-8') as f:
    f.write(html_es)

import subprocess
import shutil

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
import os
file_url = "file:///" + os.path.abspath('owner_stmt_spanish.html').replace("\\", "/")
out_png_workspace = os.path.abspath('screenshot_owner_statements_spanish.png')
out_png_artifact = os.path.join(OUT_DIR, 'screenshot_owner_statements_spanish.png')

cmd = [
    CHROME,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--window-size=412,890",
    f"--screenshot={out_png_workspace}",
    file_url,
]
subprocess.run(cmd, check=True)
shutil.copy2(out_png_workspace, out_png_artifact)
print("Captured and copied Spanish statements screenshot!")

