"""Malla con mapa de luz para los niveles de FILO.

Cada panel plano pide un rectángulo propio en el mapa de luz (`rects`); al final
`atlas()` los acomoda. Grupos: pbr (paredes y piso), fino (detalle chico, no sale
en «baja» ni en el reflejo), calco (pintura y mugre encima, usa la luz del panel
que tiene debajo), luz (letreros y tubos), cuarto (ventanas con pieza adentro)."""
import math, functools
from contextlib import contextmanager
from texturas import CAPAS, METROS
GRUPOS = ['pbr', 'fino', 'calco', 'luz', 'cuarto']
resta = lambda a, b: (a[0]-b[0], a[1]-b[1], a[2]-b[2])
def cruz(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def uni(a): l = math.sqrt(sum(c*c for c in a)) or 1; return tuple(c/l for c in a)

class Panel:
    """Un plano ya puesto: sirve para colgarle calcos y hoyos."""
    __slots__ = 'o u v n w h r'.split()
    def __init__(s, o, u, v, w, h, r): s.o, s.u, s.v, s.w, s.h, s.r = o, u, v, w, h, r; s.n = cruz(u, v)
    def p(s, a, b, d=0.): return tuple(s.o[i]+s.u[i]*a+s.v[i]*b+s.n[i]*d for i in range(3))

def entera(f):
    """la función f(M, …) agrega una sola pieza: si estorba a la veda de M, se deshace completa"""
    @functools.wraps(f)
    def g(M, *a, **k):
        with M.una(): return f(M, *a, **k)
    return g

class Malla:
    def __init__(s, azar):
        s.R = azar; s.rects = []; s.luces = []; s.fino = False; s.tinte = (1, 1, 1); s.dens = 1.; s.via = 0.; s.veda = None; s.listas = []; s.dentro = False; s.quitadas = []
        s.g = {k: dict(p=[], n=[], t=[], uv=[], lu=[], c=[], k=[], i=[]) for k in GRUPOS}
    @contextmanager
    def una(s):
        """lo que se agrega aquí adentro es una pieza: entra entera o no entra (ver Veda en puerto.py)"""
        if s.veda is None or s.dentro: yield; return
        s.dentro = True; a = {k: (len(G['p']), len(G['i'])) for k, G in s.g.items()}; nr = len(s.rects); L = [(l, len(l)) for l in [s.luces, *s.listas]]
        try: yield
        finally: s.dentro = False
        for k, G in s.g.items():
            m = next((i for i in range(a[k][0], len(G['p']), 4) if s.veda.choca(G['p'][i:i+4])), None)
            if m is None: continue
            s.quitadas.append(G['p'][m]); s.rects[nr:] = [(.01, .01)]*(len(s.rects)-nr)   # los números de rectángulo ya entregados siguen valiendo
            for q, F in s.g.items():
                for t, l in F.items(): del l[a[q][1 if t == 'i' else 0]:]
            for l, n in L: del l[n:]
            return
    def rect(s, w, h, dens=1.): s.rects.append((w*dens*s.dens, h*dens*s.dens)); return len(s.rects)-1
    def quad(s, grupo, P, n, t, uv, lu, tinte, capa):
        """n y t: uno para todo el cuadro o una lista de cuatro"""
        G = s.g[grupo]; i = len(G['p']); G['p'] += P; G['n'] += n if isinstance(n, list) else [n]*4; G['t'] += t if isinstance(t, list) else [t]*4
        G['uv'] += uv; G['lu'] += lu; G['c'] += [tinte]*4; G['k'] += [capa]*4; G['i'] += [i, i+1, i+2, i, i+2, i+3]
    def panel(s, o, u, v, w, h, mat, hoyos=(), dens=1., tinte=None, r=None, fino=None):
        """o esquina, u y v unitarios; la cara mira hacia u×v. hoyos: [(x0,y0,x1,y1)] que se dejan abiertos."""
        gr = 'fino' if (s.fino if fino is None else fino) else 'pbr'; P = Panel(o, u, v, w, h, s.rect(w, h, dens*(.5 if gr == 'fino' else 1)) if r is None else r); k = METROS[mat]; ou, ov = s.R.random(), s.R.random(); c = CAPAS.index(mat); tn = tinte or s.tinte
        xs = sorted({0, w, *(min(w, max(0, q[j])) for q in hoyos for j in (0, 2))}); ys = sorted({0, h, *(min(h, max(0, q[j])) for q in hoyos for j in (1, 3))})
        for b0, b1 in zip(ys, ys[1:]):
            a = 0
            libre = lambda i: not any(q[0] < (xs[i]+xs[i+1])/2 < q[2] and q[1] < (b0+b1)/2 < q[3] for q in hoyos)
            while a < len(xs)-1:
                if not libre(a): a += 1; continue
                e = a
                while e < len(xs)-1 and libre(e): e += 1
                x0, x1 = xs[a], xs[e]; a = e
                L = [(x0, b0), (x1, b0), (x1, b1), (x0, b1)]
                s.quad(gr, [P.p(*q) for q in L], P.n, u, [(q[0]/k+ou, q[1]/k+ov) for q in L], [(P.r, q[0]/w, q[1]/h) for q in L], tn, c)
        return P
    @entera
    def caja(s, x, y, z, w, h, d, mat, caras='xXyYzZ', dens=1., tinte=None, giro=0., fino=None):
        """centro en x,z; base en y"""
        c, q = math.cos(giro), math.sin(giro); T = lambda a, b, e: (x+a*c+e*q, y+b, z-a*q+e*c); U = lambda a, e: (a*c+e*q, 0., -a*q+e*c); a, e = w/2, d/2; K = dict(dens=dens, tinte=tinte, fino=fino); S = {}
        if 'X' in caras: S['X'] = s.panel(T(a, 0, e), U(0, -1), (0, 1, 0), d, h, mat, **K)
        if 'x' in caras: S['x'] = s.panel(T(-a, 0, -e), U(0, 1), (0, 1, 0), d, h, mat, **K)
        if 'Z' in caras: S['Z'] = s.panel(T(-a, 0, e), U(1, 0), (0, 1, 0), w, h, mat, **K)
        if 'z' in caras: S['z'] = s.panel(T(a, 0, -e), U(-1, 0), (0, 1, 0), w, h, mat, **K)
        if 'Y' in caras: S['Y'] = s.panel(T(-a, h, e), U(1, 0), U(0, -1), w, d, mat, **K)
        if 'y' in caras: K['dens'] = dens*.5; S['y'] = s.panel(T(-a, 0, -e), U(1, 0), U(0, 1), w, d, mat, **K)
        return S
    @entera
    def liston(s, P, a, b, w, h, d0, d1, mat, lados='udlr', dens=.5, tinte=None, fino=None):
        """pieza pegada a un panel: centro en a, base en b, de la hondura d0 a d1. Sin la cara de atrás: no se ve y pesa."""
        m = tuple(-c for c in P.n); mv = tuple(-c for c in P.v); mu = tuple(-c for c in P.u); K = dict(dens=dens, tinte=tinte, fino=fino); l = d1-d0
        s.panel(P.p(a-w/2, b, d1), P.u, P.v, w, h, mat, **K)
        if 'l' in lados: s.panel(P.p(a-w/2, b, d0), P.n, P.v, l, h, mat, **K)
        if 'r' in lados: s.panel(P.p(a+w/2, b, d1), m, P.v, l, h, mat, **K)
        if 'u' in lados: s.panel(P.p(a-w/2, b+h, d1), P.u, m, w, l, mat, **K)
        if 'd' in lados: s.panel(P.p(a-w/2, b, d0), P.u, P.n, w, l, mat, **K)
    @entera
    def tubo(s, p, q, r, mat, lados=8, dens=.7, tinte=None, r2=None, grupo=None, fino=None, tapas=False, arco=(0, 1)):
        """caño liso de p a q; `grupo='luz'` lo hace tubo de neón"""
        r2 = r if r2 is None else r2; d = resta(q, p); L = math.sqrt(sum(a*a for a in d)); d = uni(d); u = uni(cruz((0, 1, 0) if abs(d[1]) < .9 else (1, 0, 0), d)); w = cruz(d, u)
        tn = tinte or s.tinte; gr = grupo or ('fino' if (s.fino if fino is None else fino) else 'pbr'); R = 0 if gr == 'luz' else s.rect(2*math.pi*max(r, r2), L, dens*(.5 if gr == 'fino' else 1)); k = METROS.get(mat, 1); c = CAPAS.index(mat) if mat in CAPAS else 0; per = 2*math.pi*max(r, r2)
        for j in range(lados):
            A, B = [arco[0]+(arco[1]-arco[0])*e/lados for e in (j, j+1)]; f = lambda t: tuple(math.cos(6.2831853*t)*u[i]+math.sin(6.2831853*t)*w[i] for i in range(3)); nA, nB = f(A), f(B)
            m = lambda o, n, rr: tuple(o[i]+n[i]*rr for i in range(3))
            uv = [(A*per/k, 0), (B*per/k, 0), (B*per/k, L/k), (A*per/k, L/k)] if gr != 'luz' else [mat]*4
            tA, tB = cruz(d, nA), cruz(d, nB)
            s.quad(gr, [m(p, nA, r), m(p, nB, r), m(q, nB, r2), m(q, nA, r2)], [nA, nB, nB, nA], [tA, tB, tB, tA], uv, [(R, A, 0), (R, B, 0), (R, B, 1), (R, A, 1)], tn, c)
        if tapas: s.disco(q, d, r2, mat, lados, tinte=tn, fino=fino)
    @entera
    def disco(s, c, n, r, mat, lados=14, tinte=None, fino=None):
        n = uni(n); u = uni(cruz((0, 1, 0) if abs(n[1]) < .9 else (1, 0, 0), n)); w = cruz(n, u); R = s.rect(2*r, 2*r, .8); k = METROS[mat]; gr = 'fino' if (s.fino if fino is None else fino) else 'pbr'
        P = lambda a: (r*math.cos(a), r*math.sin(a)); lados += lados % 2
        for j in range(0, lados, 2):
            L = [(0, 0)]+[P(6.2831853*e/lados) for e in (j, j+1, j+2)]
            s.quad(gr, [tuple(c[i]+u[i]*a+w[i]*b for i in range(3)) for a, b in L], n, u, [(a/k, b/k) for a, b in L], [(R, .5+a/2/r, .5+b/2/r) for a, b in L], tinte or s.tinte, CAPAS.index(mat))
    @entera
    def torno(s, c, perfil, mat, lados=14, tinte=None, dens=.7, tapa=True):
        """perfil [(radio, alto)] girado sobre un eje vertical"""
        for (r0, y0), (r1, y1) in zip(perfil, perfil[1:]):
            if abs(y1-y0) > 1e-4: s.tubo((c[0], c[1]+y0, c[2]), (c[0], c[1]+y1, c[2]), r0, mat, lados, dens, tinte, r1)
        if tapa: s.disco((c[0], c[1]+perfil[-1][1], c[2]), (0, 1, 0), perfil[-1][0], mat, lados, tinte)
    @entera
    def cable(s, p, q, cae=.6, r=.018, n=7, tinte=(.10, .10, .11)):
        a = None
        for i in range(n+1):
            t = i/n; c = [p[k]+(q[k]-p[k])*t for k in range(3)]; c[1] -= cae*4*t*(1-t)
            if a: s.tubo(a, c, r, 'lona', 3, .25, tinte, fino=True)
            a = tuple(c)
    # --- cosas que brillan o que van pegadas
    @entera
    def letra(s, P, x, y, w, h, cel, sale=.012, tinte=(1, 1, 1), capa=0):
        """dibujo encendido del atlas de letreros sobre un panel. capa 1 y 2: flechas que corren hacia +u o −u (cel no importa); 3: lo negro no se dibuja"""
        L = [(x, y), (x+w, y), (x+w, y+h), (x, y+h)]; s.quad('luz', [P.p(a, b, sale) for a, b in L], P.n, P.u, [(cel[0], cel[1]), (cel[2], cel[1]), (cel[2], cel[3]), (cel[0], cel[3])], [(0, 0, 0)]*4, tinte, capa)
    @entera
    def calco(s, P, x, y, w, h, cel, tinte=(1, 1, 1), sale=.004, giro=0, capa=0):
        c, q = math.cos(giro), math.sin(giro); L = [(-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2)]; L = [(x+w/2+a*c-b*q, y+h/2+a*q+b*c) for a, b in L]
        if min(a for a, b in L) < 0 or min(b for a, b in L) < 0 or max(a for a, b in L) > P.w or max(b for a, b in L) > P.h: return
        t = tuple(P.u[i]*c+P.v[i]*q for i in range(3))
        s.quad('calco', [P.p(a, b, sale) for a, b in L], P.n, t, [(cel[0], cel[1]), (cel[2], cel[1]), (cel[2], cel[3]), (cel[0], cel[3])], [(P.r, a/P.w, b/P.h) for a, b in L], tinte, capa)
    def pieza(s, P, x, y, w, h, i=None, tinte=(1, 1, 1), hondo=.16):
        """ventana con cuarto falso: i = 0..15 en el atlas de cuartos. tinte[0]: cuánto alumbra"""
        i = s.R.randrange(16) if i is None else i; u0, v0 = (i % 4)/4, 1-(i//4+1)/4; L = [(x, y), (x+w, y), (x+w, y+h), (x, y+h)]
        s.quad('cuarto', [P.p(a, b, -hondo) for a, b in L], P.n, P.u, [(u0+.25*a, v0+.25*b) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1))], [(0, 0, 0)]*4, tinte, 0)
    def luz(s, p, w, h, n, pot, c, eje=None): s.luces.append(dict(p=[round(q, 3) for q in p], w=round(w, 3), d=round(h, 3), n=[round(q, 3) for q in n], pot=round(pot, 2), c=list(c), **({} if eje is None else dict(eje=eje))))

def atlas(rects, T, texel):
    """acomoda los rectángulos en estanterías; None si no caben"""
    pad = 2; it = sorted(range(len(rects)), key=lambda i: -min(rects[i])); pos = [None]*len(rects); x = y = fila = pad
    for i in it:
        w, h = rects[i]; g = h > w
        if g: w, h = h, w
        W = max(2, min(T-2*pad, math.ceil(w/texel))); H = max(2, min(T-2*pad, math.ceil(h/texel)))
        if x+W+pad > T: x = pad; y += fila+pad; fila = 0
        if y+H+pad > T: return None
        pos[i] = (x, y, W, H, g); x += W+pad; fila = max(fila, H)
    return pos
def empaca(M, T):
    a, b = .01, 1.5
    for _ in range(26):
        m = (a+b)/2
        if atlas(M.rects, T, m): b = m
        else: a = m
    pos = atlas(M.rects, T, b); out = {}
    for k, G in M.g.items():
        L = []
        if k in ('pbr', 'fino', 'calco'):
            for r, u, v in G['lu']:
                x, y, W, H, g = pos[r]
                if g: u, v = v, 1-u
                L.append(((x+.5+u*(W-1))/T, (y+.5+v*(H-1))/T))
        else: L = [(0, 0)]*len(G['lu'])
        out[k] = L
    return out, b, pos
