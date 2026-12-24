"""El puerto de Nimbo: bodegas, contenedores, grúas y un barco. Viste los niveles
de `TEMA = 'puerto'` (viste.py). `Veda` guarda lo que tiene que quedar libre en
los niveles con cosas que se mueven a tiros (`partes`) y blancos (`blancos`)."""
import math
import numpy as np
from malla import Panel, uni, entera

# ---------- lo que tiene que quedar libre ----------
# lugar de las grúas, rieles y cables que dibuja tiros.js: [x0,y0,z0,x1,y1,z1]
LIBRE = {'techos4': [[-8.7, -4, -103.5, -3.3, 34, -81], [33.5, 3, -267.1, 55.5, 44, -261.7], [-1, 22.5, -219.2, 2.6, 50, -209.8], [-9.6, 12.4, -226, -6, 50, -208], [-9.6, 22.5, -220, 12, 50, -208]]}
class Veda:
    """Volúmenes que barren las `partes` y líneas de tiro hacia cada blanco. Nada
    de lo que se agrega puede entrar: Malla deshace la pieza que choca."""
    def __init__(s, T, C, ruta):
        s.B = T.get('blancos') or []; s.barre = []
        for p in T.get('partes') or []:
            c, v = p['caja'][:6], p['va']; s.barre.append([min(c[i], c[i]+v[i])+.03 for i in range(3)]+[max(c[i+3], c[i+3]+v[i])-.03 for i in range(3)])
        s.barre += LIBRE.get(T['id'], []); s.barre = np.array(s.barre or np.zeros((0, 6))); K = [c['b'] for c in C]+[p['caja'][:6] for p in T.get('partes') or []]; K = np.array(K, float)
        O, F = [], []
        for a, b in zip(ruta, ruta[1:]):
            l = math.dist(a, b); d = uni((b[0]-a[0], 0, b[2]-a[2])); n = max(1, round(l))
            for i in range(n):
                p = [a[k]+(b[k]-a[k])*i/n for k in range(3)]
                for q in s.B:
                    g = [q[k]-p[j] for j, k in enumerate('xyz')]; L = math.hypot(*g)
                    if not 3 < L < 30 or g[0]*d[0]+g[2]*d[2] < 1: continue   # solo lo que queda por delante
                    for h in (.7, 1.62, 3.2):
                        for lado in (-1.6, 0, 1.6): O.append((p[0]-d[2]*lado, p[1]+h, p[2]+d[0]*lado)); F.append((q['x'], q['y'], q['z']))
        s.O = np.array(O or np.zeros((0, 3))); D = np.array(F or np.zeros((0, 3)))-s.O; L = np.linalg.norm(D, axis=1, keepdims=True); L[L == 0] = 1; D = D*(1-.45/L)   # el blanco mismo no cuenta
        ok = np.ones(len(s.O), bool)
        for k in K: ok &= ~s.cruza(s.O, D, k[:3], k[3:])
        s.O, s.D = s.O[ok], D[ok]; s.lo = np.minimum(s.O, s.O+s.D)-.15; s.hi = np.maximum(s.O, s.O+s.D)+.15
    @staticmethod
    def cruza(O, D, lo, hi):
        with np.errstate(divide='ignore', invalid='ignore'): a, b = (lo-O)/D, (hi-O)/D
        t0 = np.nanmax(np.minimum(a, b), 1); t1 = np.nanmin(np.maximum(a, b), 1); return (np.maximum(t0, 0) <= np.minimum(t1, 1))
    def choca(s, P):
        P = np.asarray(P, float); lo, hi = P.min(0), P.max(0)
        if len(s.barre) and ((s.barre[:, :3] < hi) & (s.barre[:, 3:] > lo)).all(1).any(): return True
        for q in s.B:   # nada pegado al blanco
            g = np.maximum(np.maximum(lo-(q['x'], q['y'], q['z']), (q['x'], q['y'], q['z'])-hi), 0)
            if (g*g).sum() < (q['r']+.25)**2: return True
        i = np.nonzero(((s.lo < hi) & (s.hi > lo)).all(1))[0]
        return bool(len(i) and s.cruza(s.O[i], s.D[i], lo-.12, hi+.12).any()) and s.fino(i, P)
    def fino(s, i, P):
        """¿pasa alguna línea a menos de 12 cm del cuadro?"""
        O, D = s.O[i], s.D[i]; n = np.cross(P[1]-P[0], P[3]-P[0]); l = np.linalg.norm(n)
        if l < 1e-9: return False
        n /= l; c = P.mean(0); den = D@n
        with np.errstate(divide='ignore', invalid='ignore'): t = np.where(np.abs(den) > 1e-6, ((c-O)@n)/den, .5)
        t = np.clip(t, 0, 1); X = O+D*t[:, None]
        if len(X) == 0: return False
        fuera = np.zeros(len(X))
        for a, b in zip(P, np.roll(P, -1, 0)):
            e = b-a; k = np.linalg.norm(e)
            if k > 1e-6: m = np.cross(e/k, n); fuera = np.maximum(fuera, (X-a)@m)
        return bool(((fuera < .12) & (np.abs((X-c)@n) < .12)).any())

# ---------- letras de molde: trazos en una celda de 3×5 ----------
_ = {'A': '0004 0424 2420 0222', 'B': '0004 0424 2420 0020 0222', 'C': '2404 0400 0020', 'D': '0004 0414 1423 2321 2110 1000', 'E': '2404 0400 0020 0212', 'F': '2404 0400 0212', 'G': '2404 0400 0020 2022 2212', 'I': '1014', 'L': '0400 0020', 'M': '0004 0412 1224 2420', 'N': '0004 0420 2024', 'O': '0004 0424 2420 2000', 'P': '0004 0424 2422 2202', 'R': '0004 0424 2422 2202 1220', 'S': '2404 0402 0222 2220 2000', 'T': '0424 1410', 'U': '0400 0020 2024', 'Z': '0424 2400 0020', '-': '0222', '0': '0004 0424 2420 2000', '1': '1014', '2': '0424 2422 2202 0200 0020', '3': '0424 2420 2000 0222', '4': '0402 0222 2420', '5': '2404 0402 0222 2220 2000', '6': '2404 0400 0020 2022 2202', '7': '0424 2420', '8': '0004 0424 2420 2000 0222', '9': '2202 0204 0424 2420'}
def texto(M, P, a, b, h, t, tinte=(1.5, 1.45, 1.3), sale=.012, centro=True):
    """texto pintado sobre un panel; h: alto. Devuelve el ancho"""
    e = h/4; g = e*.72; av = 2*e+g*1.9; W = len(t)*av-g*.9
    if centro: a -= W/2
    if a < .2 or a+W > P.w-.2 or b < .1 or b+h > P.h-.1: return 0
    r = M.rect(W, h, .5)
    for i, ch in enumerate(t):
        for q in _.get(ch, '').split():
            x0, y0, x1, y1 = [int(v)*e for v in q]; dx, dy = uni((x1-x0, y1-y0, 0))[:2]; x0 -= dx*g/2; x1 += dx*g/2; y0 -= dy*g/2; y1 += dy*g/2; nx, ny = -dy*g/2, dx*g/2; o = a+i*av+g/2
            L = [(o+x0-nx, b+y0-ny+g*0), (o+x1-nx, b+y1-ny), (o+x1+nx, b+y1+ny), (o+x0+nx, b+y0+ny)]
            M.quad('pbr', [P.p(u, v, sale) for u, v in L], P.n, P.u, [(u/2, v/2) for u, v in L], [(r, min(1, max(0, (u-a)/W)), min(1, max(0, (v-b)/h))) for u, v in L], tinte, 6)
    return W

# ---------- piezas del puerto ----------
CONT = [(1.05, .26, .13), (.16, .42, .58), (.18, .46, .34), (1.0, .60, .14), (.62, .64, .66), (.72, .16, .15), (.14, .22, .42)]
@entera
def contenedor(M, R, x, y, z, eje, largo=6.06, dens=.7, rico=True):
    """contenedor de 2,44 × 2,6; `eje`: hacia dónde va el largo"""
    a, h = 2.44, 2.59; w, d = (largo, a) if eje == 'x' else (a, largo); t = R.choice(CONT); S = M.caja(x, y+.1, z, w-.08, h-.16, d-.08, 'chapa', 'xXzZY', dens, t)
    for sx in (-1, 1):
        for sz in (-1, 1): M.caja(x+sx*(w/2-.07), y, z+sz*(d/2-.07), .14, h, .14, 'pintado', 'xXzZ', .4, t)
    for yy in (y, y+h-.13): M.caja(x, yy, z, w, .13, d, 'pintado', 'xXzZY' if yy > y else 'xXzZ', .4, t)
    if rico:
        for k in (('z', 'Z') if eje == 'x' else ('x', 'X')):
            P = S[k]; texto(M, P, P.w*R.uniform(.35, .65), 1.15, R.uniform(.5, .75), R.choice(('NIMBO', 'CORONA', 'PORTUM', 'MAREA', 'CENTRAL')))
        P = S['X' if eje == 'x' else 'Z']
        for f in (.22, .42, .58, .78): M.liston(P, P.w*f, .05, .04, P.h-.1, 0, .05, 'acero', 'lr', .4)
    return S
def sts(M, H, x, y0, z, dx, k=1.):
    """grúa de muelle, lejos: solo el perfil. dx: hacia qué lado sale la pluma"""
    c = dict(mat='pintado', dens=.06, tinte=(.8, .34, .2)); B = lambda a, y, b, w, h, d: M.caja(x+a*k*dx, y0+y*k, z+b*k, w*k, h*k, d*k, **c)
    for a in (-9, 9):
        for b in (-9, 9): B(a, 0, b, 1.3, 42, 1.3)
        B(a, 14, 0, 1.2, 1.6, 18); B(a, 40, 0, 1.3, 2, 19)
    for b in (-4, 4): B(12, 38, b, 74, 2.2, 1.2); B(-9, 42, b, 1.2, 20, 1.2)
    B(-9, 61, 0, 1.4, 1.4, 9.4); B(-16, 41, 0, 9, 5, 7)
    for b in (-4, 4):
        for t in (30, 47, -22): M.tubo((x-9*k*dx, y0+61*k, z+b*k), (x+t*k*dx, y0+40*k, z+b*k), .16*k, 'acero', 4, .05)
    for a, y in ((-9, 63), (48, 41), (-24, 41)): H.halos.append([x+a*k*dx, y0+y*k, z, 1, .06, .03, -1.6])
    M.luz((x+44*k*dx, y0+34*k, z+22*k), 20, 20, uni((-dx, .1, -.6)), 2200, H.COL['S']); M.luz((x+44*k*dx, y0+34*k, z-22*k), 20, 20, uni((-dx, .1, .6)), 2200, H.COL['S'])
    for a in (0, 18, 36): H.halos.append([x+a*k*dx, y0+37.4*k, z, *H.COL['S'], 2.2])
def barco(M, H, x, y0, z, largo, R):
    """carguero atracado, a lo largo de z"""
    a, h = 22., 13.; K = dict(dens=.07); M.caja(x, y0-3, z, a, 6, largo, 'pintado', 'xXzZ', tinte=(.55, .12, .10), **K); M.caja(x, y0+3, z, a, h-3, largo, 'pintado', 'xXzZ', tinte=(.10, .13, .18), **K); M.caja(x, y0+h, z, a, .4, largo, 'techo', 'xXzZY', tinte=(.5, .5, .55), **K); y = y0+h+.4
    n = int((largo-34)/12.6)
    for i in range(n):
        zz = z-largo/2+14+i*12.6; alto = R.randint(2, 5)
        for j in range(8):
            for q in range(max(1, alto-R.randint(0, 1))): M.caja(x-a/2+1.6+j*2.7, y+q*2.6, zz, 2.5, 2.55, 12.1, 'chapa', 'xXzZY', .06, R.choice(CONT))
    zc = z+largo/2-11; M.caja(x, y, zc, a-3, 17, 9, 'pintado', 'xXzZY', .1, (1., 1., .98)); M.caja(x, y+17, zc, a+3, 3., 6, 'pintado', 'xXzZY', .1, (1., 1., .98)); M.caja(x+4, y+17, zc+3, 4, 9, 4, 'pintado', 'xXzZY', .1, (.75, .16, .12))
    for k in range(5):
        for s in (-1, 1):
            P = Panel((x+s*(a-3)/2, y+2+k*3, zc-s*-4.2), (0, 0, -s), (0, 1, 0), 8.4, 1.1, 0)
            for j in range(4):
                if R.random() < .75: M.letra(P, .5+j*2, 0, 1.2, .8, H.LET['blanco'], .03, tuple(v*1.3 for v in H.COL[R.choice('SSB')]))
    for k in range(6): zz = z-largo/2+8+k*(largo-20)/5; H.halos.append([x+a/2, y+1.5, zz, *H.COL['S'], 1.6]); H.halos.append([x-a/2, y+1.5, zz, *H.COL['S'], 1.6])
    for k in range(5): zz = z-largo/2+14+k*(largo-34)/4; M.luz((x, y+24, zz), 12, 12, (0, -1, 0), 650, H.COL['S']); M.luz((x+a/2+16, y+12, zz), 10, 10, (-.94, -.34, 0), 650, H.COL['S' if k % 2 else 'B'])
    H.halos.append([x, y+26, zc, 1, .06, .03, -1.4])

# ---------- bodegas ----------
MUROS = [('chapa', (.30, .42, .48)), ('chapa', (.62, .30, .20)), ('chapa', (.55, .56, .55)), ('hormigon', (.95, .95, 1.)), ('ladrillo', (.9, .85, .85)), ('chapa', (.28, .38, .32)), ('hormigon', (.8, .82, .86)), ('chapa', (.72, .56, .30))]
def bodega(M, c, k, H, s):
    """un lado de bodega: zócalo, pilares, ventanal alto, portones corredizos, cañerías y focos"""
    R = H.R; b = c['b']; W = c['t'][2 if k in 'xX' else 0]; A = b[4]-b[1]; Y0 = b[1]; tap, pis = H.cubre(c, k); mat, ti = c.setdefault('muro', R.choice(MUROS)); ej = k in 'xX'
    n = H.CARAS[k]; cx, cz = c['c'][0]+n[0]*(c['t'][0]/2+1), c['c'][2]+n[2]*(c['t'][2]/2+1); lejos = not pis and H.cerca(cx, cz)[0] > 9
    if W < 2 or lejos: P = H.cara(M, c, k, mat, ti, dens=.4); return P
    pl = (b[3] if k == 'X' else b[0] if k == 'x' else b[5] if k == 'Z' else b[2]); eje = 0 if ej else 2; ref = Panel({'X': (b[3], Y0, b[5]), 'x': (b[0], Y0, b[2]), 'Z': (b[0], Y0, b[5]), 'z': (b[3], Y0, b[2])}[k], {'X': (0, 0, -1), 'x': (0, 0, 1), 'Z': (1, 0, 0), 'z': (-1, 0, 0)}[k], (0, 1, 0), W, A, 0)
    pega = []   # blancos puestos en este muro: ni ventanas ni pintura encima
    for q in H.blancos:
        p = (q['x'], q['y'], q['z'])
        if abs(p[eje]-pl) < 1: g = [p[i]-ref.o[i] for i in range(3)]; pega.append((sum(g[i]*ref.u[i] for i in range(3)), g[1], q['r']+.5))
    libre = lambda a0, b0, a1, b1, m=.12: a0 > .2 and a1 < W-.2 and b1 < A-.15 and not any(a0-m < t[2] and a1+m > t[0] and b0-m+Y0 < t[3] and b1+m+Y0 > t[1] for t in tap) and not any(a0 < u+r and a1 > u-r and b0 < v+r and b1 > v-r for u, v, r in pega)
    piso = lambda a: max([p[2]-Y0 for p in pis if p[0]-.2 <= a <= p[1]+.2], default=None); pb = [p[2]-Y0 for p in pis]; base = pb[0] if pb else max(.5, A-9)
    hoyos, V, D = [], [], []; paso = R.choice((5.2, 6., 6.6)); nc = max(1, int((W-.8)/paso)); m0 = (W-nc*paso)/2
    for i in range(nc):
        a = m0+paso*(i+.5); f = piso(a); f = base if f is None else f
        vw, vh = min(3.4, paso-1.6), 1.5
        for fila in range(3):
            y = f+(4.5 if fila == 0 else 4.5+fila*2.9)
            if R.random() < (.8 if fila == 0 else .5) and libre(a-vw/2, y, a+vw/2, y+vh): V.append((a, y, vw, vh))
        if piso(a) is not None and R.random() < .42 and libre(a-1.5, f+.02, a+1.5, f+2.9): D.append((a, f))
        y = f-3.6
        while y > .4 and piso(a) is not None:   # por debajo de la azotea, hacia el agua
            if R.random() < .35 and libre(a-vw/2, y, a+vw/2, y+vh): V.append((a, y, vw, vh))
            y -= 3.4
    for a, y, w, h in V: hoyos.append((a-w/2, y, a+w/2, y+h))
    P = H.cara(M, c, k, mat, ti, hoyos=hoyos, dens=.9); G = .2; F = dict(fino=True)
    for a, y, w, h in V:
        for o, u, v, l, t in ((P.p(a-w/2, y, -G), P.n, P.v, G, h), (P.p(a+w/2, y, 0), tuple(-q for q in P.n), P.v, G, h), (P.p(a-w/2, y, 0), P.u, tuple(-q for q in P.n), w, G), (P.p(a-w/2, y+h, -G), P.u, P.n, w, G)): M.panel(o, u, v, l, t, mat, dens=.5, tinte=ti, fino=False)
        on = R.random() < .62; col = R.choice([(.5, .2), (.62, .35), (.3, .1)]); M.pieza(P, a-w/2, y, w, h, R.choice((2, 5, 6, 9, 12, 14)), tinte=(R.uniform(.35, .8) if on else 0., col[0], col[1]), hondo=G-.01)
        for q in range(5): M.liston(P, a-w/2+w*q/4*.985+.03, y, .05, h, -G, -.08, 'acero', 'lr', .4, fino=q not in (0, 4))
        for q in range(4): M.liston(P, a, y+(h-.05)*q/3, w, .05, -G, -.08, 'acero', 'ud', .4, fino=q not in (0, 3))
        M.liston(P, a, y-.09, w+.3, .09, 0, .12, 'hormigon', dens=.5)
        if y > 2: M.calco(P, a-w/2+R.uniform(0, w-1.1), y-1.5, 1., 1.4, H.CAL[R.choice(('hollin', 'oxido'))])
    for a, f in D:   # portón corredizo de plancha, con su riel: no se abre, por eso no lleva cortina
        q = R.choice([(.8, .30, .16), (.2, .42, .5), (.75, .56, .18), (.42, .44, .46)])
        M.liston(P, a, f+.02, 2.9, 2.75, 0, .07, 'plancha', dens=.9, tinte=q)
        for x in (-1.38, 0, 1.38): M.liston(P, a+x, f+.02, .1, 2.75, .07, .10, 'acero', 'lr', .5, fino=x == 0)
        for y in (.02, 1.35, 2.67): M.liston(P, a, f+y, 2.9, .1, .07, .10, 'acero', 'ud', .5, fino=y == 1.35)
        M.liston(P, a+.6, f+2.86, 4.2 if libre(a-1.5, f+2.8, a+2.75, f+3.) else 2.9, .1, 0, .13, 'acero', dens=.5); texto(M, P, a, f+1.62, .8, f'{R.randint(1, 48)}', sale=.075)
    nom = (-9, -9)
    if not pis:   # muro que cae al agua: los focos van a la altura de quien pasa saltando
        x = R.uniform(2, 4)
        while x < W-1:
            y = H.cerca(cx, cz)[2]-Y0+4.6
            if y+.6 < A and libre(x-.3, y-.1, x+.3, y+.5, 0): foco(M, H, P, x, y, 'S', 45)
            x += R.uniform(6, 8)
    if W > 12 and pis and A-base > 5:   # nombre pintado en grande
        t = R.choice(('MUELLE', 'BODEGA', 'DARSENA', 'CARGA', 'TERMINAL'))+' '+str(R.randint(1, 48)); h = R.uniform(1.1, 1.5)
        for a in R.sample([W*.3, W*.5, W*.7], 3):
            w = len(t)*h*.84
            y = next((y for y in (base+6.2, base+5.4, base+7., base+4.6) if libre(a-w/2, y, a+w/2, y+h, .1) and not any(q[0] < a+w/2 and q[2] > a-w/2 and q[1] < y+h and q[3] > y for q in hoyos)), None)
            if y is not None: texto(M, P, a, y, h, t, tinte=(1.25, 1.2, 1.1)); nom = (a-w/2, a+w/2); break
    if W > 5:
        for i in range(nc+1):   # pilares
            a = min(W-.3, max(.3, m0+paso*i)); lo = 0
            if not nom[0]-.2 < a < nom[1]+.2 and libre(max(.21, a-.18), base+.1, min(W-.21, a+.18), A-.2, 0): M.liston(P, a, .0, .3, A-.2, 0, .11, 'hormigon' if mat != 'chapa' else 'acero', 'lr', .6)
        M.liston(P, W/2, A-.34, W, .3, 0, .14, 'acero' if mat == 'chapa' else 'hormigon', 'd', .6)
    for p in pis:   # zócalo, franjas y cañerías sobre la cabeza
        f = p[2]-Y0; l = p[1]-p[0]; m = (p[0]+p[1])/2
        if l < 3 or f < 0 or f > A-1.4: continue
        x = p[0]
        while x < p[1]-.4:   # zócalo por pedazos, sin tapar portones ni otras cajas; sin canto arriba: tan delgado parpadea en el celular
            x1 = min(p[1], x+1.6)
            if libre(max(.21, x+.01), f+.01, min(W-.21, x1-.01), f+.9, 0) and not any(q[0]-1.5 < x1 and q[0]+1.5 > x for q in D): M.liston(P, (x+x1)/2, f, x1-x, .85, 0, .05, 'hormigon', '', .6, tinte=(.7, .7, .72))
            x = x1
        if f+4.2 < A and l > 6:
            y = f+R.uniform(3.3, 3.7); hay = 0
            for r, dy, t in ((.11, 0, (.55, .56, .58)), (.07, .3, (.75, .34, .18)), (.05, .5, (.5, .5, .5)))[:R.randint(1, 3)]:
                if libre(p[0]+.25, y+dy-r, p[1]-.25, y+dy+r, 0): M.tubo(P.p(p[0]+.25, y+dy, r+.05), P.p(p[1]-.25, y+dy, r+.05), r, 'chapa', 7, .7, t); hay = 1
            x = p[0]+1
            while hay and x < p[1]-.5: M.liston(P, x, y-.16, .07, .85, 0, .24, 'acero', 'udlr', .4, fino=True); x += 2.4
        x = p[0]+R.uniform(1.5, 3.5)
        while x < p[1]-1:   # focos con brazo
            y = f+R.uniform(4., 4.3)
            if y+.6 < A and libre(x-.3, y-.1, x+.3, y+.5, 0): foco(M, H, P, x, y, 'S' if R.random() < .72 else 'B')
            elif A-f > 2.9 and libre(x-.3, A-.7, x+.3, A-.3, 0): foco(M, H, P, x, A-.75, 'S')
            x += R.uniform(7, 10)
        for _i in range(int(l/3.2)):
            a = R.uniform(p[0], p[1])-.3
            if R.random() < .5 and libre(a-.1, f+.95, a+.6, f+1.8, .02) and not any(abs(q[0]-a) < 2 for q in D): M.calco(P, a, f+R.uniform(1., 1.25), .46, .64, H.CAL[f'a{R.randrange(7)}'], sale=.006)
    for _i in range(max(1, int(W/9))):   # bajadas de agua
        a = R.uniform(.5, W-.5); lo = max(.1, (piso(a) or max(0, A-9))+.05)
        if libre(a-.1, lo+.05, a+.1, A-.2, 0) and not any(q[0]-.15 < a < q[2]+.15 for q in hoyos) and not any(abs(q[0]-a) < 1.7 for q in D): M.tubo(P.p(a, lo, .09), P.p(a, A-.1, .09), .06, 'chapa', 7, .7, (.5, .44, .4))
    return P
@entera
def foco(M, H, P, a, b, col='S', pot=17):
    """campana de lata en un brazo: alumbra hacia abajo"""
    A, B = P.p(a, b, .02), P.p(a, b+.32, .62); H.climas.append(A); M.tubo(A, P.p(a, b+.36, .2), .022, 'acero', 5, .3); M.tubo(P.p(a, b+.36, .2), B, .022, 'acero', 5, .3); M.torno((B[0], B[1]-.26, B[2]), [(.27, 0), (.20, .12), (.06, .24)], 'plancha', 12, (.22, .36, .34)); M.disco((B[0], B[1]-.24, B[2]), (0, -1, 0), .2, 'plancha', 10, (1.5, 1.4, 1.2))
    Q = Panel((B[0]-.13, B[1]-.245, B[2]-.13), (1, 0, 0), (0, 0, 1), .26, .26, 0); M.letra(Q, 0, 0, .26, .26, H.LET['blanco'], .01, tuple(v*5 for v in H.COL[col])); M.luz((B[0], B[1]-.3, B[2]), .5, .5, (0, -1, 0), pot, H.COL[col]); H.halos.append([B[0], B[1]-.34, B[2], *H.COL[col], 1.1])
def mampara(M, c, H, s):
    """muro delgado con vano: plancha pintada, cantos de acero y franja de peligro hacia el hueco"""
    R = H.R; b = c['b']; w, h, d = c['t']; ti = (.40, .46, .50); dint = h < 7.2 and max(w, d) < 5 and b[1] > min(q['b'][1] for q in H.C if q['p'] == 'fachada' and min(q['t'][0], q['t'][2]) < 1 and abs(q['c'][0]-c['c'][0]) < 14 and abs(q['c'][2]-c['c'][2]) < 14)+1
    for k in 'xXzZ':
        P = H.cara(M, c, k, 'plancha', ti)
        if P.w < 1:
            M.calco(P, .05, .02, .8, .3, H.CAL['franja']) if P.h > 1 else 0; continue
        for a, y, ww, hh in ((P.w/2, 0, P.w, .16), (P.w/2, P.h-.16, P.w, .16), (.08, .16, .16, P.h-.32), (P.w-.08, .16, .16, P.h-.32)): M.liston(P, a, y, ww, hh, 0, .05, 'acero', dens=.6)
        a = 1.6
        while a < P.w-.8: M.liston(P, a, .16, .1, P.h-.32, 0, .035, 'acero', 'lr', .5); a += 1.6
        if dint:
            a = .1
            while a < P.w-.6: M.calco(P, a, .17, min(2.3, P.w-.1-a), .3, H.CAL['franja'], sale=.054); a += 2.35
        elif P.h > 3 and P.w > 2.4:
            M.calco(P, .3, .3, .9, 1.6, H.CAL['oxido'], sale=.006)
            n = P.n; suya = any(abs(sum((q[e]-P.o[i])*n[i] for i, e in enumerate('xyz'))) < 1 and 0 < sum((q[e]-P.o[i])*P.u[i] for i, e in enumerate('xyz')) < P.w for q in H.blancos)   # el blanco y su tubo van aquí: sin letras
            if R.random() < .7 and not suya: texto(M, P, P.w/2, min(P.h-2, 3.4), 1., R.choice(('CARGA', 'NIMBO', 'ALTO')) if P.w > 5 else str(R.randint(2, 9)), sale=.04)
        for i in range(max(1, int(P.w/5))):
            if P.h > 1.5: foco(M, H, P, P.w*(i+.5)/max(1, int(P.w/5)), P.h-.7, 'S' if k in 'zX' else 'B', 15)
    M.panel((b[0], b[4], b[5]), (1, 0, 0), (0, 0, -1), w, d, 'acero', dens=.4)
    if dint: M.panel((b[0], b[1], b[2]), (1, 0, 0), (0, 0, 1), w, d, 'acero', dens=.4)
def techo_puerto(M, c, H, s):
    """sobre la bodega: contenedores apilados, estanques y extractores"""
    R = H.R; b = c['b']; y = b[4]; w, d = c['t'][0], c['t'][2]; M.panel((b[0], y, b[5]), (1, 0, 0), (0, 0, -1), w, d, 'techo', dens=.5); l = max(w, d); ejx = w > d; an = min(w, d); k = .4
    for x, z, a, e in ((c['c'][0], b[2]+.09, w, .18), (c['c'][0], b[5]-.09, w, .18), (b[0]+.09, c['c'][2], .18, d-.36), (b[3]-.09, c['c'][2], .18, d-.36)): M.caja(x, y, z, a, .3, e, 'acero', dens=.5)
    nx, nz = H.hacia(c['c'][0], c['c'][2]); g = (nz-c['c'][2] > 0) if ejx else (nx-c['c'][0] > 0); g = 1 if g else -1
    for i in range(max(1, round(l/9))):   # focos de patio hacia los contenedores, apenas hacia arriba: si dan al suelo lo dejan pálido en el celular
        u = l*(i+.5)/max(1, round(l/9)); f = (b[0]+u, y+4, c['c'][2]+g*(an/2+4.5)) if ejx else (c['c'][0]+g*(an/2+4.5), y+4, b[2]+u); M.luz(f, 1.6, 1.6, uni((0, .2, -g) if ejx else (-g, .2, 0)), 50, H.COL['S' if (i+c['i']) % 3 else 'B'])
    while k < l-1.4:
        q = R.random(); m = c['c'][2] if ejx else c['c'][0]; P = lambda u: (b[0]+u, m) if ejx else (m, b[2]+u)
        if q < .5 and an > 2.8 and k+6.4 < l:
            x, z = P(k+3.2)
            for j in range(R.choice((1, 1, 2, 3))): contenedor(M, R, x+R.uniform(-.1, .1), y+.3+j*2.6, z+R.uniform(-.1, .1), 'x' if ejx else 'z', rico=j < 2)
            k += 6.5
        elif q < .66 and an > 2.6 and k+2.6 < l: x, z = P(k+1.3); H.estanque(M, x, y, z, 2.3, R.uniform(3., 4.4)); k += 2.9
        elif q < .8: x, z = P(k+.9); H.equipo(M, x, y, z, 1.6, 1.2, 1.2, 0 if ejx else math.pi/2); k += 2.1
        elif q < .9: x, z = P(k+.5); h = R.uniform(3, 6); M.torno((x, y, z), [(.34, 0), (.30, h), (.36, h+.05), (.36, h+.2)], 'chapa', 12, (.6, .42, .34)); H.vapor.append([x, y+h+.3, z, 1.1]); k += 1.4
        else: k += R.uniform(1, 2.4)
def alrededor(MS, H, T, sector):
    """el agua, el barco y las grúas del muelle"""
    en = lambda x, z: MS[sector(x, z)]
    if T['id'] == 'techos4':
        AG = -26.; sombra = {}   # el agua no lleva luz propia: toma la de un panel a oscuras, si no cada cuadro brilla distinto
        for i in range(-6, 5):
            for j in range(-9, 5): M = en(i*60+30, j*60+30); rr = sombra.get(id(M)) or sombra.setdefault(id(M), M.panel((i*60+30, AG-3, j*60+30), (1, 0, 0), (0, 0, 1), 1, 1, 'techo').r); L = [(0, 0), (1, 0), (1, 1), (0, 1)]; M.quad('pbr', [((i+a)*60, AG, (j+1-b)*60) for a, b in L], (0, 1, 0), (1, 0, 0), [((i+a)*4.7, (j-b)*4.7) for a, b in L], [(rr, .5, .5)]*4, (0, 0, 0), 0)
        barco(en(-46, -120), H, -46, AG, -120, 150, H.R)
        for x, z, dx, k in ((-92, -60, 1, .95), (-92, -150, 1, 1.), (-90, -250, 1, .9), (70, -60, -1, .9), (96, -150, -1, 1.), (190, -330, -1, 1.), (-40, -350, 1, .95)): sts(en(x, z), H, x, AG, z, dx, k)
