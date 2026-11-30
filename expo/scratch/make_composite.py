from PIL import Image
import os

OUT_DIR = r"C:\Users\admin\.gemini\antigravity\brain\54c655f4-724e-4270-a689-467b0142fd3c"

img1 = Image.open(os.path.join(OUT_DIR, "screenshot_rent_ledger_mobile.png"))
img2 = Image.open(os.path.join(OUT_DIR, "screenshot_rent_ledger_statement.png"))
img3 = Image.open(os.path.join(OUT_DIR, "screenshot_rent_ledger_edit_payment.png"))

w, h = img1.size
gap = 24
total_w = w * 3 + gap * 2
total_h = h

composite = Image.new("RGBA", (total_w, total_h), (234, 245, 255, 255))
composite.paste(img1, (0, 0))
composite.paste(img2, (w + gap, 0))
composite.paste(img3, ((w + gap) * 2, 0))

out_path = os.path.join(OUT_DIR, "screenshot_rent_ledger_composite.png")
composite.save(out_path, "PNG")
print(f"Composite saved to: {out_path}")

