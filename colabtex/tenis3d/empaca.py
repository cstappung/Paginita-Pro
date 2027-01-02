"""Convierte lo que sacaron estadio.py y publico.py en lo que baja el navegador:
  python empaca.py salida_estadio/ ../../juegos/club/tenis/estadio/ [salida_publico/]"""
import sys, os, numpy as np
from PIL import Image
import bpy
E, S = sys.argv[1], sys.argv[2]; os.makedirs(S, exist_ok=True); MUNDO = 2.0
def exr(n):
    im = bpy.data.images.load(os.path.abspath(f"{E}/{n}.exr")); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1]
def guarda(a, n, **k): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f"{S}/{n}.webp", method=6, **k); print(n, os.path.getsize(f"{S}/{n}.webp") // 1024, "KB")
hay = lambda n: os.path.exists(f"{E}/{n}.exr")
if hay("pano0"):
    a = exr("pano0"); al = a[..., 3:]; c = np.where(al > .01, a[..., :3] / np.maximum(al, .01), 0); guarda(np.concatenate([(np.maximum(c, 0) / MUNDO) ** (1 / 2.2), al], -1), "estadio", quality=84, alpha_quality=90, exact=True)
# el público: las 3 posturas (32 × 5 celdas de 128 × 256) apiladas, y en la última fila la butaca vacía desde 5 ángulos
if len(sys.argv) > 3:
    P = sys.argv[3]; atlas = np.zeros((4096, 4096, 4), np.float32); im = lambda n: np.asarray(Image.open(f"{P}/{n}.png").convert("RGBA"), np.float32) / 255
    for p in range(3): atlas[p * 1280:(p + 1) * 1280] = im(f"pub{p}")
    v = im("vacia"); w = v.shape[1]; x0 = (w - 128) // 2; h0 = (v.shape[0] - 1280) // 2
    for y in range(5): atlas[3840:4096, y * 128:(y + 1) * 128] = v[h0 + y * 256:h0 + (y + 1) * 256, x0:x0 + 128]
    # se «sangra» el color hacia lo transparente: sin esto las versiones chicas de la textura salen con borde negro
    lleno = atlas[..., 3] > .02; rgb = np.where(lleno[..., None], atlas[..., :3], 0); m = lleno.astype(np.float32)
    for _ in range(6):
        s = sum(np.roll(rgb * m[..., None], d, a) for d in (-1, 1) for a in (0, 1)); k = sum(np.roll(m, d, a) for d in (-1, 1) for a in (0, 1))
        nuevo = (m == 0) & (k > 0); rgb[nuevo] = s[nuevo] / k[nuevo][:, None]; m[nuevo] = 1
    guarda(np.concatenate([rgb, atlas[..., 3:]], -1), "gente", quality=86, alpha_quality=90, exact=True)
if hay("piso_sol"):   # R: cuánto sol llega (0 = sombra del techo); G: cuánto cielo y tribuna se ve desde ahí
    s, c = exr("piso_sol")[..., 0], exr("piso_cielo")[..., :3].mean(-1); print("sol", s.min(), s.max(), "cielo", c.min(), c.mean(), c.max()); guarda(np.stack([s / s.max(), c / np.percentile(c, 99), 0 * s], -1), "luz", quality=92)
