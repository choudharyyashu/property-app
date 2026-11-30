import os
import shutil
import subprocess

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

cur_dir = os.path.abspath(os.getcwd())

screens = [
    ("owner_stmt_main.html", "screenshot_owner_statements_main.png"),
    ("owner_stmt_modal.html", "screenshot_owner_statements_details.png"),
    ("owner_stmt_cols.html", "screenshot_owner_statements_columns.png"),
]

for html_file, out_png in screens:
    file_url = "file:///" + os.path.abspath(html_file).replace("\\", "/")
    out_png_workspace = os.path.abspath(out_png)
    out_png_artifact = os.path.join(OUT_DIR, out_png)

    cmd = [
        CHROME,
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--window-size=412,890",
        f"--screenshot={out_png_workspace}",
        file_url,
    ]
    print(f"Capturing {out_png}...")
    subprocess.run(cmd, check=True)
    shutil.copy2(out_png_workspace, out_png_artifact)
    print(f"Captured and copied: {out_png}")

print("All screenshots generated and saved to artifact directory successfully!")

