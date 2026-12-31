"""Prepara las fotos de materiales de los mapas de Yemas 2.

  python -I fotos.py <carpeta Textures del paquete com.mavrodiev.asset-library> <salida> [id,id…]

Con la lista de ids hace solo esas.

Por material salen dos láminas que se repiten sin costura:
  <id>.webp    color con la sombra de los huecos ya puesta
  <id>_n.webp  R y G: relieve; B: aspereza
Las que llevan `tinte` quedan en gris claro: el color lo pone cada muro.
"""
import sys, glob, os
import numpy as np
from PIL import Image

A, P = 'ambientCG/', 'PolyHaven/'
LISTA = {  # id: (carpeta, tinte, luz media pedida o None, suavidad extra, lado del relieve)
    'f_adoquin': (A + 'PavingStones038', 0, .30, 0, 1024), 'f_vereda': (P + 'concrete_pavement_02', 0, .34, 0, 768),
    'f_asfalto': (P + 'clean_asphalt', 0, .20, 0, 512), 'f_arena': (P + 'coast_sand_01', 0, .42, 0, 768),
    'f_roca': (A + 'Rock020', .35, .27, 0, 1024), 'f_alfombra': (A + 'Carpet011', 1, .55, 0, 512),
    'f_marmol': (A + 'Marble012', 0, .62, .1, 512), 'f_loseta': (P + 'floor_tiles_08', 0, .42, 0, 768),
    'f_losa': (P + 'large_floor_tiles_02', 0, .40, 0, 768), 'f_parquet': (P + 'rectangular_parquet', 0, .30, .1, 768),
    'f_tablon': (A + 'Wood048', .25, .33, 0, 768), 'f_madera': (A + 'PaintedWood009C', 1, .58, 0, 1024),
    'f_yeso': (A + 'PaintedPlaster004', 1, .62, 0, 768), 'f_hormigon': (A + 'Concrete034', 0, .36, 0, 512),
    'f_ladrillo': (A + 'Bricks060', 0, .27, 0, 1024), 'f_azulejo': (A + 'Tiles132A', 1, .66, .15, 768),
    'f_metal': (A + 'Metal041A', 1, .5, 0, 512), 'f_rombo': (A + 'DiamondPlate001', 1, .45, 0, 512),
    'f_tela': (A + 'Fabric031', 1, .6, 0, 512), 'f_cielo': (A + 'OfficeCeiling001', 0, .55, 0, 512),
    # Las de El Nidal.
    'f_barro': (P + 'brown_mud_leaves_01', .35, .30, 0, 1024), 'f_pasto': (P + 'forrest_ground_01', .3, .30, 0, 512),
    'f_nieve': (P + 'snow_02', .5, .66, 0, 512), 'f_revoque': (P + 'plaster_grey_04', .6, .56, 0, 768),
    'f_placa': (A + 'Concrete008', 0, .40, 0, 768), 'f_encofrado': (A + 'Concrete028', 0, .38, 0, 768), 'f_acero': (A + 'Metal009', 1, .55, 0, 512),
}
lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
srgb = lambda v: np.where(v <= .0031308, v * 12.92, 1.055 * np.maximum(v, 1e-6) ** (1 / 2.4) - .055)

def abre(carpeta, *busca):
    for b in busca:
        l = [f for f in glob.glob(os.path.join(carpeta, b)) if not f.endswith('.meta') and '_wet_' not in f]
        if l: return Image.open(l[0])
    return None

def main(origen, salida, solo=''):
    for id, (car, tinte, media, suave, lado) in LISTA.items():
        if solo and id not in solo.split(','): continue
        d = os.path.join(origen, car)
        c = lin(np.asarray(abre(d, '*_Color.jpg', '*_diff_1k.jpg').convert('RGB').resize((1024, 1024)), np.float32) / 255)
        ao = abre(d, '*AmbientOcclusion.jpg', '*_ao_1k.jpg')
        if ao is not None: c *= (.25 + .75 * np.asarray(ao.convert('L').resize((1024, 1024)), np.float32) / 255)[..., None]
        g = (c @ np.array([.2126, .7152, .0722], np.float32))[..., None]
        c = c * (1 - tinte) + g * tinte
        if media:  # la media se pide en sRGB
            c *= lin(np.float32(media)) / g.mean(); c = np.minimum(c, 1)
        Image.fromarray((np.clip(srgb(c), 0, 1) * 255 + .5).astype(np.uint8)).save(f'{salida}/{id}.webp', quality=80, method=6)
        n = np.asarray(abre(d, '*_NormalGL.jpg', '*_nor_gl_1k.jpg').convert('RGB').resize((lado, lado), Image.LANCZOS), np.uint8).copy()
        s = abre(d, '*_MetallicSmoothness.png')
        r = 1 - np.asarray(s.getchannel('A').resize((lado, lado)), np.float32) / 255 if s is not None and 'A' in s.getbands() else np.full((lado, lado), .9, np.float32)
        n[..., 2] = np.clip((r - suave) * 255, 10, 255).astype(np.uint8)
        Image.fromarray(n).save(f'{salida}/{id}_n.webp', quality=82, method=6)
        print(id, round(os.path.getsize(f'{salida}/{id}.webp') / 1024), round(os.path.getsize(f'{salida}/{id}_n.webp') / 1024), 'aspereza', round(float(r.mean()), 2))

main(*sys.argv[1:4])
