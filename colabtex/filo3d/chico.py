"""Copia a mitad de tamaño de todo lo que se baja, para la calidad «baja» (celular).
    python chico.py ../../juegos/club/filo        # deja tex/m/, niveles/m/ y combate/m/
Se corre al final, después de cualquier cambio en tex/ o en la luz de un nivel."""
import sys, os, glob, gzip, json, zlib, numpy as np, cv2
B = sys.argv[1]; t = 0
for d in ('tex', 'niveles', 'combate'):
    os.makedirs(f'{B}/{d}/m', exist_ok=True)
    for f in glob.glob(f'{B}/{d}/*.webp'):
        n = os.path.basename(f); a = cv2.imread(f, cv2.IMREAD_UNCHANGED); h, w = a.shape[:2]
        # la dirección de la luz y el ruido ya son chicos: van tal cual
        if n == 'ruido.webp' or (d == 'niveles' and n[:-5].endswith('d')): open(f'{B}/{d}/m/{n}', 'wb').write(open(f, 'rb').read())
        else: cv2.imwrite(f'{B}/{d}/m/{n}', cv2.resize(a, (w//2, h//2), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80 if d == 'combate' else 72])
        t += os.path.getsize(f'{B}/{d}/m/{n}')
def malla(f):
    """la misma malla sin las piezas de menos de 50 cm del grupo «fino» y con las coordenadas de textura más redondas: pesa la mitad"""
    J = json.load(open(f[:-4]+'.json')); D = np.frombuffer(zlib.decompress(open(f, 'rb').read()), np.uint8); sal = b''
    def lee(p, n, c):    # columnas de hornea.py: 4 grupos de c, byte bajo y alto; el primero va en diferencias
        a = (D[p:p+4*c*n].astype(np.uint16) | D[p+4*c*n:p+8*c*n].astype(np.uint16) << 8).reshape(4*c, n).astype(np.int64).T.copy(); a[:, c:] = (a[:, c:]+32768) % 65536-32768
        a[:, :c] = np.cumsum(a[:, :c], 0) & 0xffff; return a, p+8*c*n
    def pone(a, c):
        a = a.copy(); a[1:, :c] -= a[:-1, :c].copy(); r = (a & 0xffff).astype(np.uint16).T; return (r & 255).astype(np.uint8).tobytes()+(r >> 8).astype(np.uint8).tobytes()
    for s in J['sectores']:
        p = s['b'][0]; b = b''
        for g, n in s['n'].items():
            if not n: continue
            P, p = lee(p, n, 3); U, p = lee(p, n, 2); N = D[p:p+6*n].reshape(6, n); p += 6*n; L = None
            if g in ('pbr', 'fino', 'calco'): L, p = lee(p, n, 2)
            T = D[p:p+4*n].reshape(4, n); p += 4*n; ok = np.ones(n, bool)
            if g == 'fino': e = s['e']; ok = np.maximum(np.linalg.norm(P[:, 3:6]*e, axis=1), np.linalg.norm(P[:, 6:9]*e, axis=1)) > .5
            if g in ('pbr', 'fino'):   # esquinas y texturas redondeadas a ~1 cm: las esquinas compartidas siguen juntas
                for a, c, q in ((P, 3, 8), (U, 2, 16)):
                    o = a[:, :c].copy(); v = [o, o+a[:, c:2*c], o+a[:, 2*c:3*c], o+a[:, c:2*c]+a[:, 2*c:3*c]+a[:, 3*c:]]; v = [w & 0xffff for w in v] if c == 3 else v   # una pieza de más de medio tramo da la vuelta: sin esto se perdía el piso de la vía
                    v = [(w+q//2)//q*q for w in v]
                    if c == 3: v = [np.clip(w, 0, 65528) for w in v]
                    a[:] = np.concatenate([v[0], v[1]-v[0], v[2]-v[0], v[3]-v[1]-v[2]+v[0]], 1)
            if L is not None and g != 'calco': L = (L+8)//16*16; L[:, :2] = np.minimum(L[:, :2], 65520)
            b += pone(P[ok], 3)+pone(U[ok], 2)+N[:, ok].tobytes()+(pone(L[ok], 2) if L is not None else b'')+T[:, ok].tobytes(); s['n'][g] = int(ok.sum())
        assert p == sum(s['b']); s['b'] = [len(sal), len(b)]; sal += b
    d, n = os.path.split(f); z = zlib.compress(sal, 9); open(f'{d}/m/{n}', 'wb').write(z); json.dump(J, open(f'{d}/m/{n[:-4]}.json', 'w'), separators=(',', ':')); print(n, os.path.getsize(f)//1000, '→', len(z)//1000, 'KB'); return len(z)
for f in sorted(glob.glob(f'{B}/niveles/*.bin')): t += malla(f)
# de los modelos del combate, solo la malla liviana (va segunda en cada archivo: ver comun.py)
for f in glob.glob(f'{B}/combate/*.bin'):
    d = json.load(open(f[:-4] + '.json')); q = gzip.open(f).read(); n = f'{B}/combate/m/{os.path.basename(f)}'
    open(n, 'wb').write(gzip.compress(q[d['nv'] * 20 + (d['ni'] + d['ni'] % 2) * 2:], 9, mtime=0)); t += os.path.getsize(n)
print(round(t/1e6, 2), 'MB en total')
