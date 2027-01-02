"""Convierte lo que sacó estadio.py en lo que baja el navegador:  python empaca.py salida/ ../../juegos/club/tenis/estadio/"""
import sys, os, numpy as np
from PIL import Image
import bpy
E, S = sys.argv[1], sys.argv[2]; os.makedirs(S, exist_ok=True); MUNDO = 2.0
def exr(n):
    im = bpy.data.images.load(os.path.abspath(f"{E}/{n}.exr")); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1]
def guarda(a, n, **k): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f"{S}/{n}.webp", method=6, **k); print(n, os.path.getsize(f"{S}/{n}.webp") // 1024, "KB")
hay = lambda n: os.path.exists(f"{E}/{n}.exr")
for p in range(3):
    if not hay(f"pano{p}"): continue
    a = exr(f"pano{p}"); al = a[..., 3:]; c = np.where(al > .01, a[..., :3] / np.maximum(al, .01), 0); guarda(np.concatenate([(np.maximum(c, 0) / MUNDO) ** (1 / 2.2), al], -1), f"publico{p}", quality=82, alpha_quality=90, exact=True)
if os.path.exists(f"{E}/ids.png"):
    im = np.asarray(Image.open(f"{E}/ids.png").convert("RGB")); Image.fromarray(im).save(f"{S}/personas.webp", lossless=True, method=6); print("personas", os.path.getsize(f"{S}/personas.webp") // 1024, "KB", im.shape)
if hay("piso_sol"):   # R: cuánto sol llega (0 = sombra del techo); G: cuánto cielo y tribuna se ve desde ahí
    s, c = exr("piso_sol")[..., 0], exr("piso_cielo")[..., :3].mean(-1); print("sol", s.min(), s.max(), "cielo", c.min(), c.mean(), c.max()); guarda(np.stack([s / s.max(), c / np.percentile(c, 99), 0 * s], -1), "luz", quality=92)
