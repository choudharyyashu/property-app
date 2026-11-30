from PIL import Image
import os

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"

p_dash = os.path.join(OUT_DIR, "screenshot_collection_dashboard_mobile.png")
p_inv = os.path.join(OUT_DIR, "screenshot_tenant_invoices_list.png")
p_pay = os.path.join(OUT_DIR, "screenshot_collection_payments_mobile.png")
p_led = os.path.join(OUT_DIR, "screenshot_rent_ledger_mobile.png")
p_prof = os.path.join(OUT_DIR, "screenshot_collection_profile_overview.png")

imgs = [Image.open(p) for p in [p_dash, p_inv, p_pay, p_led, p_prof]]

# Resize all to same height if different
target_h = 896
resized = []
for im in imgs:
    w, h = im.size
    new_w = int(w * (target_h / h))
    resized.append(im.resize((new_w, target_h), Image.Resampling.LANCZOS))

gap = 20
total_w = sum(im.size[0] for im in resized) + gap * (len(resized) - 1)
composite = Image.new("RGBA", (total_w, target_h), (234, 245, 255, 255))

x = 0
for im in resized:
    composite.paste(im, (x, 0))
    x += im.size[0] + gap

out_path = os.path.join(OUT_DIR, "screenshot_collection_5modules_composite.png")
composite.save(out_path, "PNG")
print(f"Saved master composite to: {out_path}")

