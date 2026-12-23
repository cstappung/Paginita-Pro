"""Copia a mitad de tamaño de todo lo que se baja, para la calidad «baja» (celular).
    python chico.py ../../juegos/club/filo        # deja tex/m/, niveles/m/ y combate/m/
Se corre al final, después de cualquier cambio en tex/ o en la luz de un nivel."""
import sys, os, glob, cv2, gzip, json
B = sys.argv[1]; t = 0
for d in ('tex', 'niveles', 'combate'):
    os.makedirs(f'{B}/{d}/m', exist_ok=True)
    for f in glob.glob(f'{B}/{d}/*.webp'):
        n = os.path.basename(f); a = cv2.imread(f, cv2.IMREAD_UNCHANGED); h, w = a.shape[:2]
        # la dirección de la luz y el ruido ya son chicos: van tal cual
        if n == 'ruido.webp' or (d == 'niveles' and n[:-5].endswith('d')): open(f'{B}/{d}/m/{n}', 'wb').write(open(f, 'rb').read())
        else: cv2.imwrite(f'{B}/{d}/m/{n}', cv2.resize(a, (w//2, h//2), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80])
        t += os.path.getsize(f'{B}/{d}/m/{n}')
# de los modelos del combate, solo la malla liviana (va segunda en cada archivo: ver comun.py)
for f in glob.glob(f'{B}/combate/*.bin'):
    d = json.load(open(f[:-4] + '.json')); q = gzip.open(f).read(); n = f'{B}/combate/m/{os.path.basename(f)}'
    open(n, 'wb').write(gzip.compress(q[d['nv'] * 20 + (d['ni'] + d['ni'] % 2) * 2:], 9, mtime=0)); t += os.path.getsize(n)
print(round(t/1e6, 2), 'MB en total')
