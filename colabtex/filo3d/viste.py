"""Viste un trazado de FILO: de cajas grises a azoteas de Nimbo.

    node -e "console.log(JSON.stringify(require('…/techos1.trazado.js')))" > t.json
    from viste import viste;  V = viste(json.load(open('t.json')))

Ninguna caja se mueve ni se agranda: lo que choca es el trazado. Lo que se agrega
aquí o va pegado a un muro (a la altura del cuerpo, menos de 15 cm), o está donde
no se corre. Cada caja se viste según su `papel`; el tramo de la ruta más cercano
decide su sector (un mapa de luz y un color dominante por sector)."""
import json, math, os, random
from malla import Malla, uni, cruz, entera
import puerto, canales
AQUI = os.path.dirname(os.path.abspath(__file__)); CEL = json.load(open(f'{AQUI}/celdas.json')); LET, CAL = CEL['letrero'], CEL['calco']
COL = {'M': (1, .10, .42), 'C': (.08, .72, 1), 'A': (1, .52, .14), 'V': (.12, 1, .42), 'R': (1, .13, .06), 'B': (.80, .88, 1), 'S': (1, .70, .42), 'L': (.45, .20, 1)}
DOMINA = 'MRCALMCA'                    # color de cada sector, en orden
LARGO = 78                             # metros de ruta por sector
TEMA = {'techos4': 'puerto'}           # niveles que no son de departamentos (puerto.py)
PASILLO = 43                           # sobre el tren: metros libres de torres a cada lado (La Corona mide 42)
# letreros de giro: (caja que lo lleva: un punto de su cara, cara, sentido)
FLECHAS = {"techos1": [((4.2, 1.6, -154.1), "Z", 1), ((56.5, 5.4, -296.1), "Z", -1)],
           "techos2": [((5.5, 14.4, -228.1), "Z", -1), ((-60.1, 12.6, -220), "X", 1)],
           "techos4": [((3.4, 9., -280.1), "Z", 1)],
           "sinfin-fachada": [((.2, 1.7, -31.1), "Z", 1)]}
CARAS = {'x': (-1, 0, 0), 'X': (1, 0, 0), 'z': (0, 0, -1), 'Z': (0, 0, 1)}

def viste(T):
    R = random.Random(T['id']); C = [dict(b=q[:6], m=(q[6] if len(q) > 6 and q[6] else {}), i=i) for i, q in enumerate(T['cajas'])]
    for c in C: b = c['b']; c['p'] = c['m'].get('papel', ''); c['c'] = [(b[k]+b[k+3])/2 for k in range(3)]; c['t'] = [b[k+3]-b[k] for k in range(3)]
    # ---- ruta y sectores
    ruta = [tuple(q[:3]) for q in T.get('ruta') or []]
    if not ruta: ruta = [tuple(T['inicio'][k] for k in 'xyz')]+[(p['x'], p['y'], p['z']) for p in T['puntos']]+[((T['meta']['x0']+T['meta']['x1'])/2, T['meta']['y0'], T['meta']['z1'])]
    ruta = [tuple(T['inicio'][k] for k in 'xyz')]+[q for q in ruta if q != tuple(T['inicio'][k] for k in 'xyz')]
    seg = []; L = 0
    for a, b in zip(ruta, ruta[1:]): l = math.dist(a, b); seg.append((a, b, L, l)); L += l
    def cerca(x, z, y=None):
        """(distancia, metros recorridos, altura) del punto de la ruta más cercano"""
        o = (1e9, 0, 0)
        for a, b, s0, l in seg:
            dx, dz = b[0]-a[0], b[2]-a[2]; q = dx*dx+dz*dz or 1; t = min(1, max(0, ((x-a[0])*dx+(z-a[2])*dz)/q)); d = math.hypot(x-a[0]-dx*t, z-a[2]-dz*t)
            if y is not None: d += .25*abs(y-a[1]-(b[1]-a[1])*t)
            if d < o[0]: o = (d, s0+l*t, a[1]+(b[1]-a[1])*t)
        return o
    TREN = T.get('tren'); PUERTO = TEMA.get(T['id']) == 'puerto'; CANAL = T.get('tema') == 'canales'; NS = T.get('sectores') or max(1, round(L/(54 if PUERTO else LARGO))); TONO = T.get('tono', 0); sector = lambda x, z: min(NS-1, int(cerca(x, z)[1]/L*NS)); MS = [Malla(random.Random(f"{T['id']}{k}")) for k in range(NS)]
    torres, halos, vapor, fans, climas, ropa = [], [], [], [], [], []; veda = None
    if T.get('partes') or T.get('blancos'):   # a tiros se mueven cosas: su recorrido y la línea de tiro quedan libres
        veda = puerto.Veda(T, C, ruta)
        for M in MS: M.veda, M.listas = veda, [halos, vapor, climas, ropa]
    def dentro(x, y, z, m=0., salvo=None): return any(c is not salvo and c['b'][0]-m < x < c['b'][3]+m and c['b'][1]-m < y < c['b'][4]+m and c['b'][2]-m < z < c['b'][5]+m for c in C)
    # ---- piezas que se repiten
    @entera
    def neon(M, p, q, k, pot=1., n=(0, 1, 0), r=.024, br=2.2):
        M.tubo(p, q, r, (LET['blanco'][0]+.01, LET['blanco'][1]+.01), 6, grupo='luz', tinte=tuple(v*br for v in COL[k])); e = [abs(p[i]-q[i]) for i in range(3)]; g = [(p[i]+q[i])/2+n[i]*.06 for i in range(3)]; ej = e.index(max(e)); M.luz(g, max(e), .05, n, 4.2*pot*max(e)/3, COL[k], ej)
    @entera
    def lampara(M, x, y, z, n, pot=13):  # aplique de muro que alumbra hacia abajo
        X, Z = x+n[0]*.28, z+n[2]*.28; M.tubo((x, y+.12, z), (X, y+.1, Z), .02, 'acero', 6, fino=True); w, d = (.22, .62) if n[0] else (.62, .22); M.caja(X, y, Z, w, .09, d, 'acero', dens=.6)
        P = M.panel((X-w/2+.02, y-.004, Z-d/2+.02), (1, 0, 0), (0, 0, 1), w-.04, d-.04, 'plancha', dens=.2, fino=True); M.letra(P, 0, 0, P.w, P.h, LET['blanco'], .004, (5.5, 4., 2.4)); M.luz((X, y-.05, Z), .6, .18, (0, -1, 0), pot, COL['S'], 2 if n[0] else 0); halos.append([X, y-.05, Z, *COL['S'], .8])
    @entera
    def clima(M, P, a, b, s=1.):  # aire acondicionado colgado; (a,b) en el panel
        climas.append(P.p(a, b+.3, 0)); w, h, d = .86*s, .58*s, .34*s; ti = R.choice([(1.25, 1.22, 1.12), (1., .98, .9), (1.3, 1.3, 1.28)]); n = P.n; ej = abs(n[0]) > .5
        c = P.p(a, b, d/2+.05); M.caja(c[0], c[1], c[2], d if ej else w, h, w if ej else d, 'plancha', tinte=ti, dens=1.2, fino=True)
        F = P.p(a, b+h/2, d+.054); q = lambda u, v: tuple(F[i]+P.u[i]*u+P.v[i]*v for i in range(3)); M.disco(q(-w*.13, 0), n, h*.40, 'acero', 12, (.35, .35, .36), fino=True); M.disco(q(-w*.13, 0), tuple(v*1.0 for v in n), h*.10, 'plancha', 8, (.6, .6, .6), fino=True)
        for k in range(4): M.liston(P, a+w*.36, b+h*.18+h*.18*k, w*.18, .02, d+.05, d+.062, 'acero', 'u', .4, fino=True)
        for v in (-w*.34, w*.34): e = P.p(a+v, b-.05, d/2+.03); M.caja(e[0], e[1], e[2], d if ej else .04, .05, .04 if ej else d, 'acero', dens=.4, fino=True)
        y1 = max(.1, b-R.uniform(.6, 2.2)); M.tubo(P.p(a+w*.38, b+.05, .04), P.p(a+w*.38+.04, y1, .03), .018, 'lona', 5, .4, (.16, .16, .17), fino=True); y2 = b-.02
        if y2 > 1.7: M.calco(P, a-w*.4, y2-1.6, .7, 1.6, CAL[R.choice(('oxido', 'hollin'))])
    @entera
    def letv(M, P, a, b, k, h=3.4, pot=1.):  # letrero vertical que sobresale, se lee por las dos caras
        cel = LET[k]; w = h*180/780; n, u = P.n, P.u; c = P.p(a, b, .22+w/2); ej = abs(n[0]) > .5; M.caja(c[0], b_(c, 0), c[2], (w+.07) if ej else .15, h+.07, .15 if ej else (w+.07), 'acero', 'xXyYzZ', .6)
        for s in (1, -1):
            nn = tuple(v*s for v in u); U = cruz((0, 1, 0), nn); o = tuple(c[i]+nn[i]*.079-U[i]*w/2 for i in range(3)); o = (o[0], c[1]+.035, o[2])
            from malla import Panel; Q = Panel(o, U, (0, 1, 0), w, h, 0); M.letra(Q, 0, 0, w, h, cel); g = Q.p(w/2, h/2, .08); M.luz(g, w, h, nn, 9*pot*h/3.4, COL[k[-1]]); halos.append([*g, *COL[k[-1]], .40])
        for y in (.35, h-.35): e = P.p(a, b+y, .13); M.caja(e[0], e[1], e[2], .26 if ej else .05, .05, .05 if ej else .26, 'acero', dens=.4, fino=True)
    b_ = lambda c, d: c[1]+d
    @entera
    def leth(M, P, a, b, k, w=4.2, pot=1., sale=.16):
        h = w*200/850; c = P.p(a, b, sale/2); ej = abs(P.n[0]) > .5; M.caja(c[0], c[1]-.03, c[2], sale if ej else w+.07, h+.06, w+.07 if ej else sale, 'acero', dens=.5); M.letra(P, a-w/2, b, w, h, LET[k], sale+.012); g = P.p(a, b+h/2, sale+.08); M.luz(g, w, h, P.n, 11*pot*w/4.2, COL[k[-1]]); halos.append([*g, *COL[k[-1]], .42])
    def eligeletra(t, s):
        # en el puerto no hay letras verdes: ese color es de los blancos
        d = 'ARAC'[s % 4] if PUERTO else DOMINA[(s+TONO) % len(DOMINA)]; K = [k for k in LET if k[0] == t and k[1:-1].isdigit() and not (PUERTO and k[-1] == 'V')]; F = [k for k in K if k[-1] == d or (d == 'L' and k[-1] == 'M')]; return R.choice(F if F and R.random() < .6 else K)
    # ---- fachada con vida: vanos hundidos, marcos, cornisas, climas, cañerías
    ESTILOS = [('revoque', (.52, .66, .66)), ('revoque', (.86, .62, .40)), ('revoque', (.70, .44, .42)), ('ladrillo', (1, 1, 1)), ('pintado', (.55, .62, .74)), ('pintado', (.80, .74, .60)), ('mosaico', (.30, .52, .56)), ('mosaico', (.62, .36, .32)), ('hormigon', (1, 1, 1)), ('hormigon', (.86, .92, 1)), ('tabla', (1, 1, 1))]
    def cubre(c, cara, sal=.9):
        """rectángulos (a0,b0,a1,b1) de la cara tapados por otras cajas, y pisos que la tocan"""
        b = c['b']; k = 0 if cara in 'xX' else 2; pos = b[k+3] if cara in 'XZ' else b[k]; s = 1 if cara in 'XZ' else -1; j = 2-k; tap, pis = [], []
        for o in C:
            if o is c: continue
            q = o['b']; lo, hi = (q[k]-pos)*s, (q[k+3]-pos)*s; lo, hi = min(lo, hi), max(lo, hi)
            if hi < .02 or lo > sal or q[j] > b[j+3] or q[j+3] < b[j]: continue
            a0, a1 = q[j], q[j+3]; w = b[j+3]-b[j]
            if cara in 'xZ': a0, a1 = a0-b[j], a1-b[j]
            else: a0, a1 = b[j+3]-a1, b[j+3]-a0
            if o['p'] == 'piso': pis.append((max(0, a0), min(w, a1), q[4]))
            if lo < .35: tap.append((a0, q[1], a1, q[4]))
        return tap, pis
    def cara(M, c, k, mat, tinte, y0=None, y1=None, **q):
        b = c['b']; y0 = b[1] if y0 is None else y0; y1 = b[4] if y1 is None else y1; h = y1-y0
        if k == 'X': return M.panel((b[3], y0, b[5]), (0, 0, -1), (0, 1, 0), c['t'][2], h, mat, tinte=tinte, **q)
        if k == 'x': return M.panel((b[0], y0, b[2]), (0, 0, 1), (0, 1, 0), c['t'][2], h, mat, tinte=tinte, **q)
        if k == 'Z': return M.panel((b[0], y0, b[5]), (1, 0, 0), (0, 1, 0), c['t'][0], h, mat, tinte=tinte, **q)
        return M.panel((b[3], y0, b[2]), (-1, 0, 0), (0, 1, 0), c['t'][0], h, mat, tinte=tinte, **q)
    def fachada(M, c, k, mat, tinte, s):
        b = c['b']; W = c['t'][2 if k in 'xX' else 0]; tap, pis = cubre(c, k); Y0 = b[1]; H = b[4]-Y0; n = CARAS[k]; fx, fz = c['c'][0]+n[0]*(c['t'][0]/2+2), c['c'][2]+n[2]*(c['t'][2]/2+2); lejos = cerca(fx, fz)[0] > 14
        libre = lambda a0, b0, a1, b1, m=.12: a0 > .25 and a1 < W-.25 and not any(a0-m < t[2] and a1+m > t[0] and b0-m+Y0 < t[3] and b1+m+Y0 > t[1] for t in tap)
        piso = lambda a: max([p[2] for p in pis if p[0]-.2 <= a <= p[1]+.2], default=None)
        base = (pis[0][2] if pis else 0)-Y0; PH = 2.9; paso = R.choice((2.5, 2.8, 3.3, 2.2)); vw, vh = R.choice(((1.3, 1.35), (1.6, 1.3), (1.05, 1.5), (1.9, 1.25))); vid = R.choice((.75, .6, .85)); prob = .85 if not lejos else .6
        hoyos, V, D = [], [], []; nc = max(1, int((W-.9)/paso)); m0 = (W-nc*paso)/2; fila = -8
        while base+fila*PH < H-1.2:
            y = base+fila*PH; fila += 1
            if y < .1: continue
            for i in range(nc):
                a = m0+paso*(i+.5); p = piso(a); bajo = p is not None and -.5 < y+Y0-p < 1.5
                if bajo:   # planta que toca la azotea: cortinas metálicas, puertas y alguna ventana
                    q = R.random()
                    if q < .22 and libre(a-1.05, y+.02, a+1.05, y+2.3): D.append(('cortina', a, y))
                    elif q < .42 and libre(a-.5, y+.02, a+.5, y+2.15): hoyos.append((a-.46, y+.0, a+.46, y+2.08)); D.append(('puerta', a, y))
                    elif q < .72 and libre(a-vw/2, y+.95, a+vw/2, y+.95+vh): V.append((a, y+.95, vw, vh, 1))
                    continue
                if y+.8+vh < H-.45 and libre(a-vw/2, y+.8, a+vw/2, y+.8+vh) and R.random() < prob: V.append((a, y+.8, vw, vh, 0))
        for a, y, w, h, z in V: hoyos.append((a-w/2, y, a+w/2, y+h))
        P = cara(M, c, k, mat, tinte, hoyos=hoyos, dens=.45 if lejos else 1.); G = .16; ej = k in 'xX'; an = R.choice([(.30, .30, .32), (.9, .88, .82), (.45, .30, .22)])
        def marco(a, y, w, h, z):
            for o, u, v, l, t in ((P.p(a-w/2, y, -G), P.n, P.v, G, h), (P.p(a+w/2, y, 0), tuple(-q for q in P.n), P.v, G, h), (P.p(a-w/2, y, 0), P.u, tuple(-q for q in P.n), w, G), (P.p(a-w/2, y+h, -G), P.u, P.n, w, G)): M.panel(o, u, v, l, t, mat, dens=.6, tinte=tinte, fino=False)
            on = R.random(); M.pieza(P, a-w/2, y, w, h, tinte=((.35+R.random()*.65) if on < vid else 0., R.random(), R.random()), hondo=G-.01)
            if lejos: return
            t = .05; K = dict(tinte=an, fino=True)
            for x in (a-w/2+t/2, a+w/2-t/2): M.liston(P, x, y, t, h, -G, -.09, 'plancha', 'lr', **K)
            for yy in (y, y+h-t): M.liston(P, a, yy, w-2*t, t, -G, -.09, 'plancha', 'ud', **K)
            M.liston(P, a, y+t, .045, h-2*t, -G, -.07, 'plancha', 'lr', **K); M.liston(P, a, y-.07, w+.2, .07, 0, .13, 'tabla', dens=.6)
            if y > 1.8 and R.random() < .8: M.calco(P, a-w/2, y-1.5, min(w, 1.), 1.42, CAL['hollin'])
            arriba = (piso(a) is None) or (y+Y0-piso(a) > 2.6)
            if arriba and R.random() < .32 and libre(a-.5, y-.82, a+.5, y-.16, 0): clima(M, P, a+R.uniform(-.15, .15), y-.80)
            elif arriba and R.random() < .13:   # toldo de lona
                q = R.choice([(.9, .22, .16), (.16, .42, .5), (.85, .66, .25)]); o = P.p(a-w/2-.12, y+h-.28, .62); vv = uni(tuple(P.p(0, .42, 0)[i]-P.p(0, 0, .62)[i] for i in range(3))); M.panel(o, P.u, vv, w+.24, .75, 'lona', tinte=q, fino=True); M.panel(tuple(o[i]+P.u[i]*(w+.24) for i in range(3)), tuple(-g for g in P.u), vv, w+.24, .75, 'lona', tinte=q, fino=True)
            elif arriba and R.random() < .12:   # ropa tendida bajo la lluvia
                A, Bb = P.p(a-w/2-.1, y+.1, .34), P.p(a+w/2+.1, y+.1, .34); M.cable(A, Bb, .05, .006, 4)
                for j in range(R.randint(2, 4)): l = R.uniform(.35, .6); o = P.p(a-w/2+.1+j*.36, y+.06-l, .34); q = R.choice([(.8, .8, .78), (.5, .16, .14), (.18, .3, .5), (.7, .6, .3)]); M.panel(o, P.u, P.v, .28, l, 'lona', tinte=q, fino=True); M.panel(tuple(o[i]+P.u[i]*.28 for i in range(3)), tuple(-g for g in P.u), P.v, .28, l, 'lona', tinte=q, fino=True)
        for v in V: marco(*v)
        for t, a, y in D:
            if t == 'puerta':
                q = R.choice([(.9, .30, .22), (.25, .5, .5), (.5, .5, .52)])
                for o, u, v, l, tt in ((P.p(a-.46, y, -.12), P.n, P.v, .12, 2.08), (P.p(a+.46, y, 0), tuple(-g for g in P.n), P.v, .12, 2.08), (P.p(a-.46, y+2.08, -.12), P.u, P.n, .92, .12)): M.panel(o, u, v, l, tt, mat, dens=.6, tinte=tinte)
                M.panel(P.p(a-.46, y, -.12), P.u, P.v, .92, 2.08, 'chapa', tinte=q); e = P.p(a+.34, y+1., -.08); M.caja(e[0], e[1], e[2], .05, .16, .05, 'acero', dens=.4, fino=True); lampara(M, *P.p(a, y+2.35, 0), P.n, 10)
                if R.random() < .5: M.calco(P, a+.62, y+1.0, .5, .7, CAL[f'a{R.randrange(7)}'])
            else:         # cortina metálica ondulada de verdad
                q = R.choice([(.95, .20, .13), (.18, .46, .55), (.9, .62, .16), (.55, .57, .58)]); w, h, nn = 2., 2.15, 26; r = M.rect(w, h)
                for j in range(nn):
                    y0, y1 = y+.03+h*j/nn, y+.03+h*(j+1)/nn; ym = (y0+y1)/2
                    for (ya, da), (yb, db) in (((y0, .012), (ym, .036)), ((ym, .036), (y1, .012))):
                        nr = uni(tuple(P.n[i]*(yb-ya)-P.v[i]*(db-da) for i in range(3))); M.quad('pbr', [P.p(a-w/2, ya, da), P.p(a+w/2, ya, da), P.p(a+w/2, yb, db), P.p(a-w/2, yb, db)], nr, P.u, [((a-w/2)/3, ya/3), ((a+w/2)/3, ya/3), ((a+w/2)/3, yb/3), ((a-w/2)/3, yb/3)], [(r, x, (yy-y-.03)/h) for x, yy in ((0, ya), (1, ya), (1, yb), (0, yb))], q, 8)
                e = P.p(a, y+h+.03, .07); M.caja(e[0], e[1], e[2], .14 if ej else w+.2, .24, w+.2 if ej else .14, 'plancha', dens=.8)
                for x in (-w/2-.05, w/2+.05): e = P.p(a+x, y, .03); M.caja(e[0], e[1], e[2], .06 if ej else .09, h+.05, .09 if ej else .06, 'acero', dens=.6)
                if R.random() < .75: kk = eligeletra('h', s); leth(M, P, a, y+h+.42, kk, 3.0 if W > 5 else 2.4, 1.1) if libre(a-1.6, y+h+.4, a+1.6, y+h+1.2, 0) else None
        if lejos: return P
        # cornisas de cada losa, coronación y zócalo sucio
        y = base-8*PH
        while y < H-.6:
            if y > .3 and libre(.3, y-.1, W-.3, y+.02, 0) and mat != 'mosaico': M.liston(P, W/2, y-.12, W, .12, 0, .06, 'tabla', dens=.7)
            y += PH
        # bajadas de agua y cables
        for _ in range(max(1, int(W/7))):
            a = R.uniform(.35, W-.35); r = R.choice((.035, .05, .065)); lo = max(.1, (piso(a)-Y0) if piso(a) is not None else H-9)
            if libre(a-.1, lo+.05, a+.1, H-.1, 0) and not any(q[0]-.12 < a < q[2]+.12 for q in hoyos):
                M.tubo(P.p(a, lo, r+.03), P.p(a, H-.05, r+.03), r, 'chapa', 8, .8, R.choice([(.5, .5, .5), (.4, .5, .5), (.62, .42, .3)])); yy = lo+.5
                while yy < H: M.liston(P, a, yy, r*3, .045, .0, r*2+.045, 'acero', 'udlr', .4, fino=True); yy += 1.9
        for _ in range(int(W/5)):
            a = R.uniform(.4, W-2.2); p = piso(a); y = R.uniform(2.5, 4.2)+(p-Y0 if p is not None else 0)
            if y < H-.4 and libre(a, y-.2, min(W-.3, a+3), y+.1, 0): M.cable(P.p(a, y, .035), P.p(min(W-.3, a+R.uniform(2, 5)), y+R.uniform(-.3, .3), .035), R.uniform(.02, .18), .012, 5)
        # mugre, afiches y rayados al alcance de la mano
        for p in pis:
            y = p[2]-Y0; l = p[1]-p[0]
            if y < 0 or y > H-1: continue
            for _ in range(int(l/2.6)):
                a = R.uniform(p[0], p[1])-.3; q = R.random()
                if q < .55 and libre(a-.3, y+.9, a+.4, y+1.8, .05) and not any(t[0]-.7 < a < t[2]+.3 and t[1] < y+1.8 and t[3] > y+.9 for t in hoyos): M.calco(P, a, y+R.uniform(.9, 1.25), .46, .64, CAL[f'a{R.randrange(7)}'], giro=R.uniform(-.06, .06))
            if l > 6 and R.random() < .55:
                w = R.uniform(2.4, 3.6); a = R.uniform(p[0]+.3, p[1]-w-.3); hh = w*.256
                if not any(t[0] < a+w and t[2] > a and t[1] < y+1+hh and t[3] > y+.7 for t in hoyos): M.calco(P, a, y+.8, w, hh, CAL[f'g{R.randrange(4)}'])
        return P
    # ---- cosas de techo: silueta contra el cielo
    def estanque(M, x, y, z, a, h, hoop=True):
        r = a/2-.04; m, t = R.choice([('madera', (.8, .72, .66)), ('chapa', (.55, .6, .62)), ('chapa', (.8, .45, .3))]); p = .55 if h > 2 else .2
        for sx in (-1, 1):
            for sz in (-1, 1): M.caja(x+sx*r*.66, y, z+sz*r*.66, .1, p, .1, 'acero', 'xXzZ', .7)
        M.caja(x, y+p, z, a*.86, .1, a*.86, 'acero'); M.torno((x, y+p+.1, z), [(r, 0), (r, h-p-.62)], m, 18, t, tapa=False); M.torno((x, y+h-.52, z), [(r+.05, 0), (r*.5, .3), (.12, .52)], 'chapa', 18, (.42, .43, .45))
        for k in range(5): yy = y+p+.25+(h-p-.95)*k/4; M.torno((x, yy, z), [(r+.012, 0), (r+.012, .045)], 'acero', 18, tapa=False, dens=.4)
        for k in range(int((h-p)/.3)): M.caja(x, y+p+.2+k*.3, z+r+.05, .36, .025, .025, 'acero', 'xXyYzZ', .3, fino=True)
        for s_ in (-.18, .18): M.caja(x+s_, y+p*.3, z+r+.05, .03, h-p-.1, .03, 'acero', 'xXzZ', .3, fino=True)
        M.tubo((x+r*.7, y, z+r*.5), (x+r*.7, y+p+.1, z+r*.5), .05, 'chapa', 8)
    def equipo(M, x, y, z, w, h, d, giro=0.):  # condensador grande con ventiladores arriba
        ti = R.choice([(1.1, 1.1, 1.05), (.85, .95, 1.), (1.2, 1.15, .95)]); S = M.caja(x, y+.12, z, w, h-.12, d, 'plancha', tinte=ti, dens=1.2, giro=giro)
        for sx in (-1, 1): M.caja(x+sx*w*.36*math.cos(giro), y, z-sx*w*.36*math.sin(giro), .1, .12, d*.9, 'acero', 'xXzZ', .4, giro=giro)
        nf = 2 if max(w, d) > 1.8 else 1; T_ = S['Y']
        for j in range(nf):
            a, b = (T_.w*(j+.5)/nf, T_.h/2) if w >= d else (T_.w/2, T_.h*(j+.5)/nf); r = min(T_.w/(nf if w >= d else 1), T_.h/(1 if w >= d else nf))*.38; q = T_.p(a, b, 0); M.torno(q, [(r, 0), (r*1.03, .07)], 'acero', 16, tapa=False, dens=.5); M.disco((q[0], q[1]+.03, q[2]), (0, 1, 0), r*.97, 'acero', 14, (.2, .2, .21)); M.disco((q[0], q[1]+.06, q[2]), (0, 1, 0), r*.22, 'plancha', 8, (.5, .5, .5))
            for t in range(4): an_ = t*math.pi/4; M.caja(q[0], q[1]+.065, q[2], r*2, .012, .012, 'acero', 'xXYzZ', .2, giro=an_, fino=True)
        for k in 'xXzZ':
            P = S[k]
            for j in range(int((P.h-.3)/.11)): M.liston(P, P.w/2, .15+j*.11, P.w*.8, .03, 0, .018, 'acero', 'u', .25, fino=True)
        M.calco(S['Z'], .1, max(0, S['Z'].h-1.2), .5, 1.1, CAL['oxido'])
    def antena(M, x, y, z, h):
        M.tubo((x, y, z), (x, y+h, z), .03, 'acero', 6)
        for k in range(R.randint(2, 5)): yy = y+h*(.55+.1*k); l = R.uniform(.3, .8); g = R.random()*3; M.tubo((x-l*math.cos(g), yy, z-l*math.sin(g)), (x+l*math.cos(g), yy, z+l*math.sin(g)), .012, 'acero', 4, .3)
        if h > 3.5: halos.append([x, y+h+.05, z, 1, .06, .03, -.5])   # luz roja que late
    def parabola(M, x, y, z, r=.42):
        g = R.random()*6.28; n = uni((math.cos(g), .7, math.sin(g))); M.tubo((x, y, z), (x, y+.7, z), .03, 'acero', 6); c = (x, y+.75, z); M.disco(c, n, r, 'plancha', 14, (1.2, 1.2, 1.2)); M.disco(tuple(c[i]-n[i]*.03 for i in range(3)), tuple(-v for v in n), r, 'plancha', 14, (.7, .7, .7)); M.tubo(c, tuple(c[i]+n[i]*r*.8 for i in range(3)), .012, 'acero', 4)
    def sombrero(M, x, y, z, h=.8, r=.16):  # tubo de ventilación con vapor
        M.torno((x, y, z), [(r, 0), (r, h), (r*1.7, h+.05), (r*1.7, h+.12), (.03, h+.28)], 'chapa', 12, (.62, .64, .66)); R.random() < .5 and vapor.append([x, y+h+.2, z, .5])
    def baranda(M, a, b, y, h=1.0):
        d = math.dist(a, b); n = max(1, int(d/1.5)); F = lambda t, yy: (a[0]+(b[0]-a[0])*t, yy, a[1]+(b[1]-a[1])*t)
        for i in range(n+1): M.tubo(F(i/n, y), F(i/n, y+h), .022, 'chapa', 6, .5, (.55, .55, .5), fino=True)
        for k in (.5, 1): M.tubo(F(0, y+h*k), F(1, y+h*k), .02, 'chapa', 6, .5, (.55, .55, .5), fino=k < 1)
    def techoalto(M, c, s):
        """lo que hay sobre un edificio donde no se corre"""
        b = c['b']; y = b[4]; w, d = c['t'][0], c['t'][2]; M.panel((b[0], y, b[5]), (1, 0, 0), (0, 0, -1), w, d, 'techo', dens=.5)
        for x, z, a, e in ((c['c'][0], b[2]+.09, w, .18), (c['c'][0], b[5]-.09, w, .18), (b[0]+.09, c['c'][2], .18, d-.36), (b[3]-.09, c['c'][2], .18, d-.36)): M.caja(x, y, z, a, .34, e, 'tabla', dens=.7)
        l = max(w, d); L_ = w > d; k = R.uniform(1, 2)
        while k < l-1.2:
            x, z = (b[0]+k, c['c'][2]+R.uniform(-.3, .3)) if L_ else (c['c'][0]+R.uniform(-.3, .3), b[2]+k); q = R.random()
            if q < .24: equipo(M, x, y, z, 1.5, R.uniform(.9, 1.3), 1.1, 0 if L_ else math.pi/2)
            elif q < .36 and min(w, d) > 2.4: estanque(M, x, y, z, 1.7, R.uniform(2., 2.8))
            elif q < .56: antena(M, x, y, z, R.uniform(2, 5.5))
            elif q < .70: parabola(M, x, y, z)
            elif q < .88: sombrero(M, x, y, z, R.uniform(.5, 1.2), R.uniform(.1, .2))
            k += R.uniform(1.6, 3.2)
    # ---- 1. techos por donde se corre
    cruces = []   # dónde la ruta entra y sale de cada azotea
    for c in C:
        if c['p'] != 'piso': continue
        b = c['b']; M = MS[sector(c['c'][0], c['c'][2])]; w, d = c['t'][0], c['t'][2]; y = b[4]; mat = R.choice(('techo', 'techo', 'loseta', 'techo')); tt = R.choice([(1, 1, 1), (.9, .95, 1), (1, .95, .88)]); c['tabla'] = CANAL and (w < 9.5 or w > 18); mat, tt = (('madera', (.80, .74, .66)) if c['tabla'] else ('loseta', (.92, 1, .98))) if CANAL else (mat, tt); c['agua'] = sum(o['p'] == 'piso' and .6 < o['b'][4]-y < 2 and o['b'][0] < b[3] and o['b'][3] > b[0] and (abs(o['b'][5]-b[2]) < .1 or abs(o['b'][2]-b[5]) < .1) for o in C) > 1; W = M.panel((b[0], y, b[5]), (1, 0, 0), (0, 0, -1), w, d, mat, tinte=(0, 0, 0) if c['agua'] else tt); c['P'] = W   # hondo entre dos azoteas: canaleta con agua
        for k in 'xXzZ':   # canto de la losa y remate de lata
            tap, _ = cubre(c, k, .3); P = cara(M, c, k, 'hormigon', (1, 1, 1)); l = P.w; lib = [(0, l)]
            for t in tap:
                if t[3] > y-.05: lib = [z for a0, a1 in lib for z in ((a0, min(a1, t[0])), (max(a0, t[2]), a1)) if z[1]-z[0] > .25]
            ej = k in 'xX'
            for a0, a1 in lib:
                e = P.p((a0+a1)/2, P.h-.10, .02); M.caja(e[0], e[1], e[2], .05 if ej else a1-a0, .115, a1-a0 if ej else .05, 'chapa', tinte=(.5, .5, .52), dens=.8); e = P.p((a0+a1)/2, P.h, -.09); M.caja(e[0], e[1]-.002, e[2], .2 if ej else a1-a0, .025, a1-a0 if ej else .2, 'chapa', 'xXYzZ', 1., (.42, .43, .45)); M.tubo(P.p(a0+.1, P.h-.42, .09), P.p(a1-.1, P.h-.42, .09), .05, 'chapa', 8, .6, (.5, .5, .5))
                x = a0+.4
                while x < a1-1: M.calco(P, x, 0, .5, .98, CAL[R.choice(('hollin', 'oxido', 'hollin'))]); x += R.uniform(1, 3)
        if CANAL: c['muelle'] = M
        else: torres.append([c['c'][0], b[1], c['c'][2], w-.1, 60, d-.1, R.random(), .55+R.random()*.4])
    pisos = [c for c in C if c['p'] == 'piso']
    for a, q, s0, l in seg:
        n = max(2, int(l/.1)); an_ = None
        for i in range(n+1):
            t = i/n; x, z = a[0]+(q[0]-a[0])*t, a[2]+(q[2]-a[2])*t; yy = a[1]+(q[1]-a[1])*t; ahora = next((c for c in pisos if c['b'][0] <= x <= c['b'][3] and c['b'][2] <= z <= c['b'][5] and abs(c['b'][4]-yy) < 9), None)
            if i and ahora is not an_: cruces.append((x, z, an_, ahora, (q[0]-a[0], q[2]-a[2])))
            an_ = ahora
    # por cada azotea, el borde por donde se sale (ámbar) y por donde se llega (cian)
    vistos = set()
    for x, z, de, a, v in cruces:
        for c, k, col in ((de, 1, 'A'), (a, -1, 'C')):
            if c is None or (de and a and abs(de['b'][4]-a['b'][4]) < .1): continue
            b = c['b']; d = {'x': abs(x-b[0]), 'X': abs(x-b[3]), 'z': abs(z-b[2]), 'Z': abs(z-b[5])}; e = min(d, key=d.get)
            if (c['i'], e, col) in vistos: continue
            vistos.add((c['i'], e, col)); M = MS[sector(x, z)]; j = 2 if e in 'xX' else 0; m = z if j == 2 else x; lo, hi = max(b[j]+.25, m-4.2), min(b[j+3]-.25, m+4.2); f = {'x': b[0]+.12, 'X': b[3]-.12, 'z': b[2]+.12, 'Z': b[5]-.12}[e]; y = b[4]
            for o in C:   # sin atravesar las cajas que haya encima del borde
                q = o['b']
                if o is not c and q[1] < y+.1 < q[4] and (q[0]-.05 < f < q[3]+.05 if j == 2 else q[2]-.05 < f < q[5]+.05):
                    if q[j+3] < m: lo = max(lo, q[j+3]+.1)
                    elif q[j] > m: hi = min(hi, q[j]-.1)
            if hi-lo < .8: continue
            P0, P1 = ((f, y+.05, lo), (f, y+.05, hi)) if j == 2 else ((lo, y+.05, f), (hi, y+.05, f)); neon(M, P0, P1, col, .9 if col == 'A' else .7)
            if c.get('P') and col == 'A':   # franja de peligro pintada antes del salto
                W = c['P']; ga = 0
                while ga < hi-lo-.9:
                    u = (lo+ga)-b[0] if j == 0 else (f-b[0]+(.35 if e == 'x' else -.65)); t = b[5]-(lo+ga) if j == 2 else b[5]-f
                    if j == 0: M.calco(W, u, t+(-.66 if e == 'z' else .36), min(2.5, hi-lo-ga), .3, CAL['franja'])
                    else: M.calco(W, u-1.1, t-1.4, 2.5, .3, CAL['franja'], giro=math.pi/2)
                    ga += 2.5
    # suelo con historia: parches, rejillas, tapas, flechas, cables
    for c in pisos:
        b = c['b']; W = c['P']; M = MS[sector(c['c'][0], c['c'][2])]; A = W.w*W.h; ocup = [o['b'] for o in C if o is not c and o['b'][1] < b[4]+.2 and o['b'][4] > b[4]+.02]
        def cabeen(x, y, w, h): X0, Z1 = b[0]+x, b[5]-y; return 0 < x and x+w < W.w and 0 < y and y+h < W.h and not any(q[0] < X0+w and q[3] > X0 and q[2] < Z1 and q[5] > Z1-h for q in ocup)
        if c.get('agua'): continue
        for n, (q, w, h) in (('mancha', (A/26, 3.2, 1.5)), ('grieta', (A/40, 2.4, .9)), ('tapa', (A/130, .8, .8)), ('rejilla', (A/90, 2., .3)), ('e', (A/170, 2.4, .77))):
            for _ in range(int(q+R.random())):
                x, y = R.uniform(0, W.w-w), R.uniform(0, W.h-h)
                if cabeen(x, y, w, h): M.calco(W, x, y, w, h, CAL[n if n != 'e' else f'e{R.randrange(4)}'], giro=R.choice((0, math.pi)) if n in ('mancha', 'grieta') else 0)
        for a, q, s0, l in seg:   # flechas de pintura en la línea de carrera
            if l < 7: continue
            t = .5; x, z = a[0]+(q[0]-a[0])*t, a[2]+(q[2]-a[2])*t
            if b[0]+1 < x < b[3]-1 and b[2]+1 < z < b[5]-1 and abs(b[4]-a[1]-(q[1]-a[1])*t) < .4 and cabeen(x-b[0]-.8, b[5]-z-.8, 1.6, 1.6): M.calco(W, x-b[0]-.8, b[5]-z-.42, 1.6, .85, CAL['flecha'], giro=math.atan2(-(q[2]-a[2]), q[0]-a[0]))
    from types import SimpleNamespace; from malla import Panel; import tren
    UT = SimpleNamespace(hacia=lambda x, z: nearest(seg, x, z)[:2], C=C, blancos=T.get('blancos') or [], CARAS=CARAS, cubre=cubre, cerca=cerca, estanque=estanque, equipo=equipo, vapor=vapor, climas=climas, R=R, LET=LET, CAL=CAL, COL=COL, ESTILOS=ESTILOS, halos=halos, neon=neon, letv=letv, cara=cara, fachada=fachada, techoalto=techoalto, antena=antena, leth=leth, torres=torres, elige=eligeletra, pan=lambda o, s: Panel(o, (0, 0, s), (0, 1, 0), 10., .9, 0) if s < 0 else Panel(o, (0, 0, -1), (0, 1, 0), 10., .9, 0))
    # ---- 2. edificios, muros para correr y cosas
    def guia_(M, P, l, y0, y1):
        """seña de «por aquí se corre»: dos tubos iguales y flechas que avanzan. Se reconoce por la forma, no solo por el color"""
        for yy in (y0, y1): neon(M, P.p(.25, yy, .05), P.p(l-.25, yy, .05), 'C', .7, P.n)
        av = nearest(seg, *(P.p(l/2, 0)[i] for i in (0, 2)))[2]; M.letra(P, .3, y1-.36, l-.6, .28, (0, 0, 1, 1), .03, COL['C'], 1 if sum(av[i]*P.u[i] for i in range(3)) > 0 else 2)
    for c in C:
        if c.get('muelle'): canales.muelle(c['muelle'], c, UT)
    for c in C:
        b, p = c['b'], c['p']; x, _, z = c['c']; w, h, d = c['t']; y = b[1]; s = sector(x, z); M = MS[s]
        if p == 'piso': continue
        M.veda = veda if p in ('fachada', 'pantalla') else None   # lo que choca del trazado no se quita
        if p == 'vagon': tren.vagon(M, c, UT, sum(o['p'] == 'vagon' and o['i'] < c['i'] for o in C)); continue
        if p == 'cabina': tren.cabina(M, c, UT); continue
        if CANAL and p in ('ponton', 'puesto'): getattr(canales, p)(M, c, UT); continue
        if PUERTO and p == 'fachada':
            if min(w, d) < 1: puerto.mampara(M, c, UT, s); continue
            for k in 'xXzZ': puerto.bodega(M, c, k, UT, s)
            puerto.techo_puerto(M, c, UT, s); torres.append([x, b[1], z, w-.02, 60, d-.02, R.random(), .4+R.random()*.5]); continue
        if p in ('fachada', 'pantalla') and max(w, d) > 3:
            corre = c['m'].get('muro'); mat, ti = R.choice(canales.FACHADAS if CANAL else ESTILOS) if not corre else (('mosaico', R.choice([(.26, .42, .50), (.48, .26, .40)])) if p == 'fachada' else ('plancha', (.42, .43, .47)))
            for k in 'xXzZ':
                n = CARAS[k]; l = d if k in 'xX' else w; mx, mz = x+n[0]*(w/2+.6), z+n[2]*(d/2+.6)
                D, S_, yr = min((cerca(x+n[0]*(w/2+.02)+(0 if n[0] else (q-.5)*w), z+n[2]*(d/2+.02)+(0 if n[2] else (q-.5)*d)) for q in (.2, .5, .8)), key=lambda t: t[0])
                if not corre:
                    if l < 2: P = cara(M, c, k, mat, ti, dens=.5); continue
                    P = fachada(M, c, k, mat, ti, s); CANAL and canales.casa(M, c, k, P, UT); continue
                P = cara(M, c, k, mat, ti)
                # la cara que se corre es la que mira a la ruta
                lado_ = (mx-x)*(nearest(seg, x, z)[0]-x)+(mz-z)*(nearest(seg, x, z)[1]-z) > 0
                if l < 6 or not lado_ or D > 5: continue
                ya = yr-b[1]
                if p == 'pantalla':
                    H_ = min(4.7, h-.4); y0 = max(.15, min(h-H_-.2, ya-1.15)); L_ = l-.5; asp = L_/H_; K = {'A': 5.12, 'B': 2.96, 'C': 2.155}; q = min(K, key=lambda t: abs(math.log(K[t]/asp))+R.random()*.25); cel = list(LET[q])
                    if K[q] > asp: e = (cel[2]-cel[0])*(1-asp/K[q])/2; cel[0] += e; cel[2] -= e
                    else: e = (cel[3]-cel[1])*(1-K[q]/asp)/2; cel[1] += e; cel[3] -= e
                    M.letra(P, .25, y0, L_, H_, cel, .05); ej = k in 'xX'
                    for yy in (y0-.09, y0+H_): e = P.p(l/2, yy, .035); M.caja(e[0], e[1], e[2], .07 if ej else l, .09, l if ej else .07, 'acero', dens=.8)
                    for i in range(int(L_/2.6)+1): e = P.p(.25+min(L_, i*2.6), y0, .058); M.caja(e[0], e[1], e[2], .014 if ej else .035, H_, .035 if ej else .014, 'acero', 'xXzZ', .4)
                    cc = {'A': 'M', 'B': 'C', 'C': 'L'}[q]; m = max(1, round(L_/5))
                    for i in range(m): M.luz(P.p(.25+L_*(i+.5)/m, y0+H_/2, .14), L_/m, H_*.95, P.n, 7.2*L_/m*.95, COL[cc])
                    guia_(M, P, l, y0-.22 if y0 > .4 else y0+.02, min(h-.12, y0+H_+.52))
                else:
                    y0, y1 = max(.3, ya-.35), min(h-.3, ya+2.9); guia_(M, P, l, y0, y1)
                    av = nearest(seg, x, z)[2]; sg = 1 if sum(av[i]*P.u[i] for i in range(3)) > 0 else -1; f = LET['flecha']; cel = f if sg > 0 else [f[2], f[1], f[0], f[3]]
                    for i in range(int(l/6.5)): M.letra(P, 1.5+i*6.5, (y0+y1)/2-.4, 1.76, .8, cel, .02)
                    for i in range(max(1, int(l/6.5))): M.luz(P.p(min(l-1, 2.4+i*6.5), (y0+y1)/2, .1), 1.7, .6, P.n, 5, COL['A'])
            techoalto(M, c, s)
            if TREN: tren.carro(M, c, TREN['vias'])
            else: ti2 = R.random(); torres.append([x, b[1], z, w-.02, 60, d-.02, ti2, .4+R.random()*.5])
            continue
        if p == 'ducto':
            S = M.caja(x, y, z, w, h, d, 'plancha', tinte=(.85, .86, .9), dens=1.2); L_ = w > d; l = max(w, d); k = .35
            while k < l: e = -l/2+k; M.caja(x+(e if L_ else 0), y-.015, z+(0 if L_ else e), .06 if L_ else w+.05, h+.03, d+.05 if L_ else .06, 'acero', dens=.7); k += 1.18
            for q in 'zZ' if L_ else 'xX':
                P = S[q]; a = .1; hb = min(.28, h*.35)
                while a < P.w-2.3: M.calco(P, a, .02 if y-b[1] == 0 else 0, 2.3, hb, CAL['franja'], sale=.006); a += 2.35
            if h > 1:     # viga alta: se pasa por debajo
                for q, dz in ((-1, -d/2-.03), (1, d/2+.03)): (neon(M, (x-l*.43, y+.05, z+dz), (x+l*.43, y+.05, z+dz), 'A' if TREN else 'M', .8, (0, -1, 0)) if L_ else neon(M, (x+q*(w/2+.03), y+.05, z-l*.43), (x+q*(w/2+.03), y+.05, z+l*.43), 'A' if TREN else 'M', .8, (0, -1, 0)))
            else: (neon(M, (x-l*.45, y+h+.03, z), (x+l*.45, y+h+.03, z), 'C' if TREN else 'A', .6) if L_ else neon(M, (x, y+h+.03, z-l*.45), (x, y+h+.03, z+l*.45), 'C' if TREN else 'A', .6))
        elif p == 'estanque': estanque(M, x, y, z, min(w, d), h)
        elif p == 'clima': equipo(M, x, y, z, w, h, d)
        elif p == 'columna':
            S = M.caja(x, y, z, w, h, d, 'hormigon'); [M.calco(S[k], .02, .02, S[k].w-.04, .3, CAL['franja']) for k in 'xXzZ']
        elif p == 'kiosco':
            q = R.choice([(.95, .22, .14), (.2, .5, .56)]); M.caja(x, y, z, w-.1, 1.02, d-.1, 'pintado', tinte=q); M.caja(x, y+1.02, z, w, .06, d, 'acero'); M.caja(x, y+h-.32, z, w, .32, d, 'plancha', tinte=q); lx = 1 if nearest(seg, x, z)[0] > x else -1
            for sx in (-1, 1):
                for sz in (-1, 1): M.caja(x+sx*(w/2-.06), y+1.08, z+sz*(d/2-.06), .08, h-1.4, .08, 'acero', 'xXzZ', .6)
            M.caja(x-lx*(w/2-.08), y+1.08, z, .06, h-1.4, d-.16, 'plancha', tinte=(1.2, 1., .8)); fr = M.panel((x+lx*w/2, y+h-.34, z+(d/2 if lx > 0 else -d/2)), (0, 0, -lx), (0, 1, 0), d, .34, 'plancha'); leth(M, fr, d/2, .30, 'h2A' if 'h2A' in LET else eligeletra('h', s), 2.6, 1.2)
            for j in range(3): M.torno((x-lx*.3, y+1.08, z-.8+j*.7), [(.15, 0), (.17, .22), (.12, .26)], 'acero', 12, (1.4, 1.4, 1.4)); vapor.append([x-lx*.3, y+1.4, z-.8+j*.7, .35])
            M.luz((x, y+h-.36, z), w*.7, d*.8, (0, -1, 0), 22, COL['S']); halos.append([x, y+h-.6, z, *COL['S'], .9])
            for j in range(4): zz = z-d*.38+j*d*.25; M.torno((x+lx*(w/2+.02), y+h-.62, zz), [(.05, 0), (.10, .06), (.10, .2), (.05, .26)], 'lona', 10, (1., .16, .1)); 
        elif p == 'ventilador':
            M.caja(x, y, z, w, h, d, 'chapa', 'xXzZ', tinte=(.95, .62, .12)); Y = y+h; M.panel((b[0], y+.03, b[5]), (1, 0, 0), (0, 0, -1), w, d, 'acero', tinte=(.25, .25, .27)); n = 14
            for i in range(n+1): M.caja(b[0]+.03+(w-.06)*i/n, Y-.05, z, .035, .05, d, 'acero', 'xXYzZ', .5)
            for i in range(5): M.caja(x, Y-.055, b[2]+.03+(d-.06)*i/4, w, .05, .05, 'acero', 'xXYzZ', .5)
            for q0, q1 in (((b[0]-.06, b[2]-.06), (b[3]+.06, b[2]-.06)), ((b[0]-.06, b[5]+.06), (b[3]+.06, b[5]+.06)), ((b[0]-.06, b[2]-.06), (b[0]-.06, b[5]+.06)), ((b[3]+.06, b[2]-.06), (b[3]+.06, b[5]+.06))): neon(M, (q0[0], Y-.04, q0[1]), (q1[0], Y-.04, q1[1]), 'C', 1.1)
            M.luz((x, y+.1, z), w*.8, d*.8, (0, 1, 0), 40, COL['C']); fans.append([x, y+.10, z, min(w, d)*.46, c['m'].get('sube', 15)]); vapor.append([x, Y, z, 2.])
        elif p == 'portico':
            for sx in (-1, 1):
                for sz in (-1, 1): M.caja(x+sx*(w/2-.07), y, z+sz*(d/2-.07), .14, h, .14, 'acero')
            k = 0
            while k < h-1.4:
                for sx in (-1, 1): M.tubo((x+sx*(w/2-.07), y+k, z-d/2+.07), (x+sx*(w/2-.07), y+k+1.4, z+d/2-.07), .035, 'acero', 6); M.tubo((x+sx*(w/2-.07), y+k, z+d/2-.07), (x+sx*(w/2-.07), y+k+1.4, z-d/2+.07), .035, 'acero', 6)
                k += 1.4
            neon(M, (x, y+.2, b[5]+.03), (x, y+h-.2, b[5]+.03), 'B', 1.2, (0, 0, 1))
        elif max(w, h, d) > 2.4 and min(w, d) < 1: M.caja(x, y, z, w, h, d, 'tabla'); 
        elif h > 6: M.caja(x, y, z, w, h, d, 'acero'); neon(M, (x, y+.2, b[5]+.03), (x, y+h-.2, b[5]+.03), 'B', 1.2, (0, 0, 1))
        else:            # caja suelta: cajón de madera, baúl de lata o bulto con lona
            q = R.random()
            if q < .45:
                S = M.caja(x, y, z, w-.03, h-.02, d-.03, 'madera')
                for k in 'xXzZ':
                    P = S[k]; ej = k in 'xX'
                    for a, bb, ww, hh in ((P.w/2, 0, P.w, .1), (P.w/2, P.h-.1, P.w, .1), (.05, .1, .1, P.h-.2), (P.w-.05, .1, .1, P.h-.2)): e = P.p(a, bb, .008); M.caja(e[0], e[1], e[2], .03 if ej else ww, hh, ww if ej else .03, 'madera', dens=.8, tinte=(.8, .76, .7))
            elif q < .8: S = M.caja(x, y, z, w-.03, h, d-.03, 'chapa', tinte=R.choice([(.35, .5, .42), (.75, .3, .16), (.8, .55, .16)])); [M.caja(x, y+h*t, z, w, .05, d, 'acero', dens=.6) for t in (.02, .5, .93)]
            else: S = M.caja(x, y, z, w-.03, h, d-.03, 'lona', tinte=(.18, .34, .5)); M.caja(x, y, z, w, .12, d, 'madera')
            M.calco(S['Z'], .1, .15, min(.5, S['Z'].w-.2), min(.6, S['Z'].h-.2), CAL['hollin'])
    for M in MS: M.veda = veda
    # ---- 3. letreros a lo largo de la carrera, sobre las fachadas libres
    puestas = []
    m = 6.
    while m < L:
        a, q, s0, l = next(t for t in seg if t[2]+t[3] >= m); t = (m-s0)/max(l, .01); px, py, pz = [a[i]+(q[i]-a[i])*t for i in range(3)]; v = uni((q[0]-a[0], 0, q[2]-a[2])); s = sector(px, pz); M = MS[s]
        for sg in R.sample((1, -1), 2):
            n = (v[2]*sg, 0, -v[0]*sg); mejor = None
            for c in C:
                if c['p'] != 'fachada' or c['m'].get('muro'): continue
                b = c['b']; k = ('x' if n[0] > 0 else 'X') if abs(n[0]) > .7 else ('z' if n[2] > 0 else 'Z') if abs(n[2]) > .7 else None
                if not k: continue
                j = 0 if k in 'xX' else 2; pl = b[j+3] if k in 'XZ' else b[j]; dd = abs(pl-(px, py, pz)[j]); o = (px, py, pz)[2-j]
                if b[2-j]+1 < o < b[5-j]-1 and .5 < dd < 13 and (pl-(px, py, pz)[j])*n[j] > 0 and (mejor is None or dd < mejor[0]): mejor = (dd, c, k, pl, o)
            if not mejor: continue
            dd, c, k, pl, o = mejor; b = c['b']; hy = b[4]-py; pt = (pl, py, o) if k in 'xX' else (o, py, pl)
            if any(math.dist(pt, e) < 6 for e in puestas): continue
            from malla import Panel; aa = {'X': b[5]-o, 'x': o-b[2], 'Z': o-b[0], 'z': b[3]-o}[k]; P = Panel({'X': (b[3], b[1], b[5]), 'x': (b[0], b[1], b[2]), 'Z': (b[0], b[1], b[5]), 'z': (b[3], b[1], b[2])}[k], *{'X': ((0, 0, -1), (0, 1, 0)), 'x': ((0, 0, 1), (0, 1, 0)), 'Z': ((1, 0, 0), (0, 1, 0)), 'z': ((-1, 0, 0), (0, 1, 0))}[k], c['t'][2 if k in 'xX' else 0], c['t'][1], 0)
            for corr in (0, 1.2, -1.2, 2.4, -2.4):   # que ningún aire acondicionado tape las letras
                X_, _, Z0 = P.p(aa+corr, 0)
                if 1 < aa+corr < P.w-1 and all(math.hypot(X_-e[0], Z0-e[2]) > .85 or not -.2 < e[1]-py < 6 for e in climas): aa += corr; break
            if hy > 5.2: letv(M, P, aa, py-b[1]+R.uniform(2.3, 2.8), eligeletra('v', s), min(R.uniform(3., 4.2), hy-2.7), 1.2)
            elif hy > 3.4: letv(M, P, aa, py-b[1]+2.2, eligeletra('v', s), hy-1.6+R.uniform(0, 1), 1.1)
            else: lampara(M, *P.p(aa, min(hy-.3, 2.6)+py-b[1], 0), P.n)
            puestas.append(pt); break
        # farol de respaldo si el tramo quedó oscuro
        m += R.uniform(15, 22) if PUERTO else R.uniform(6.5, 9)
    for (x, y, z), k, sg in FLECHAS.get(T['id'], []):
        x += T.get('dx', 0)
        from malla import Panel; M = MS[sector(x, z)]; w = 7.; U = {'Z': (1, 0, 0), 'z': (-1, 0, 0), 'X': (0, 0, -1), 'x': (0, 0, 1)}[k]; P = Panel((x-U[0]*w/2, y, z-U[2]*w/2), U, (0, 1, 0), w, 3.2, 0); f = LET['flecha']; e = P.p(w/2, 0, .12); M.caja(e[0], e[1]-.05, e[2], w+.1, 3.28, .2, 'acero'); M.letra(P, 0, 0, w, 3.18, f if sg > 0 else [f[2], f[1], f[0], f[3]], .235); M.luz(P.p(w/2, 1.6, .32), w*.8, 2., P.n, 60, COL['A']); halos.append([*P.p(w/2, 1.6, .4), *COL['A'], .7])
    # cables que cruzan de lado a lado (sobre el tren no: ahí pasan los pórticos)
    m = 3.
    while m < L and not TREN:
        a, q, s0, l = next(t for t in seg if t[2]+t[3] >= m); t = (m-s0)/max(l, .01); p = [a[i]+(q[i]-a[i])*t for i in range(3)]; v = uni((q[0]-a[0], 0, q[2]-a[2])); M = MS[sector(p[0], p[2])]
        A = [ (p[0]+v[2]*g*R.uniform(5, 6.5)+v[0]*R.uniform(-3, 3), p[1]+R.uniform(5.2, 8.5), p[2]-v[0]*g*R.uniform(5, 6.5)+v[2]*R.uniform(-3, 3)) for g in (1, -1)]
        for j in range(R.randint(1, 3)): M.cable(tuple(A[0][i]+j*.12 for i in range(3)), tuple(A[1][i]-j*.1 for i in range(3)), R.uniform(.4, 1.2), R.choice((.012, .018, .026)))
        m += R.uniform(4, 8)
    # ---- 3b. lo que pasa rozando: cada 5 o 6 m algo cruza por encima de los ojos (azar propio: no mueve el resto)
    Z_ = random.Random(T['id']+'cerca'); chorros, palomas = [], []
    TELAS = [(.82, .80, .74), (.60, .13, .11), (.14, .28, .50), (.74, .56, .20), (.16, .38, .30), (.70, .36, .44), (.09, .09, .11)]
    def alto_piso(x, y, z): return max((c['b'][4] for c in C if c['b'][0] < x < c['b'][3] and c['b'][2] < z < c['b'][5] and y-1.5 < c['b'][4] < y+.7), default=None)
    def ancla(p, n, up):
        """dónde amarrar hacia el lado n: un muro que no se corre, o un poste al borde de la azotea"""
        borde = None; g = .4
        while g < 8.5:
            x, z = p[0]+n[0]*g, p[2]+n[2]*g; o = next((c for c in C if c['b'][0] <= x <= c['b'][3] and c['b'][2] <= z <= c['b'][5] and c['b'][1] < p[1]+up < c['b'][4]), None)
            if o: return None if o['m'].get('muro') or o['p'] == 'pantalla' or g < 1.4 else (x, p[1]+up, z, None)
            f = alto_piso(x, p[1], z)
            if f is not None: borde = (x, p[1]+up, z, f, g)
            g += .1
        return borde[:4] if borde and borde[4] > 1.7 else None
    saltos = [q for q in T.get('ruta') or [] if len(q) > 3 and q[3] in ('salta', 'impulso')]; m = 9.; k = 0
    while m < L-6 and not TREN:   # sobre el tren todo lo de la ciudad pasa: no hay de dónde colgar
        a, q, s0, l = next(t for t in seg if t[2]+t[3] >= m); t = (m-s0)/max(l, .01); p = [a[i]+(q[i]-a[i])*t for i in range(3)]; v = uni((q[0]-a[0], 0, q[2]-a[2])); M = MS[sector(p[0], p[2])]; m += Z_.uniform(4.6, 6.4)
        if any(math.hypot(p[0]-f[0], p[2]-f[2]) < 5 for f in fans): continue
        # donde se salta o se cae, más arriba y sin ropa: nada tapa el aterrizaje
        vuelo = any(math.hypot(p[0]-r[0], p[2]-r[2]) < 11 for r in saltos); up = Z_.uniform(3.9, 4.4) if vuelo else Z_.uniform(2.8, 3.15); A, Bb = [ancla(p, (v[2]*g, 0, -v[0]*g), up) for g in (1, -1)]
        if not A or not Bb: continue
        with M.una():
            for e in (A, Bb):
                if e[3] is not None: M.tubo((e[0], e[3], e[2]), (e[0], e[1]+.25, e[2]), .035, 'acero', 6); M.caja(e[0], e[3], e[2], .18, .03, .18, 'acero', 'xXzZY', .4)
            W = math.dist(A[:3], Bb[:3]); u = tuple((Bb[i]-A[i])/W for i in range(3)); en = lambda f, cae: (A[0]+u[0]*W*f, A[1]+u[1]*W*f-cae*4*f*(1-f), A[2]+u[2]*W*f); k += 1; tipo = (k+Z_.randrange(2)) % 5
            if tipo == 0 and (vuelo or PUERTO): tipo = 2 if vuelo else 3
            if tipo == 0:      # cordel con ropa
                M.cable(A[:3], Bb[:3], .10, .007, 4); x = .5
                while x < W-1.:
                    w = Z_.uniform(.36, .7); h = Z_.uniform(.45, .85); c = en((x+w/2)/W, .10)
                    h = min(h, max(.35, c[1]-p[1]-2.3))
                    if Z_.random() < .8: ropa.append([*c, u[0], u[2], w, h, *Z_.choice(TELAS), Z_.random()])
                    x += w+Z_.uniform(.08, .5)
            elif tipo == 1:    # guirnalda de ampolletas
                M.cable(A[:3], Bb[:3], .22, .009, 6); n = int(W/.9)
                for j in range(1, n): c = en(j/n, .22); M.tubo((c[0], c[1]-.02, c[2]), (c[0], c[1]-.09, c[2]), .016, 'acero', 5, .3, fino=True); M.tubo((c[0], c[1]-.09, c[2]), (c[0], c[1]-.17, c[2]), .028, (LET['blanco'][0]+.01, LET['blanco'][1]+.01), 6, grupo='luz', tinte=(3.2, 1.9, .8)); halos.append([c[0], c[1]-.13, c[2], *COL['S'], .13])
                c = en(.5, .22); M.luz((c[0], c[1]-.2, c[2]), W*.8, .1, (0, -1, 0), 7, COL['S'], 0 if abs(u[0]) > .5 else 2)
            elif tipo == 2:    # enredo de cables
                for j in range(Z_.randint(4, 7)): M.cable(tuple(A[i]+Z_.uniform(-.12, .12) for i in range(3)), tuple(Bb[i]+Z_.uniform(-.12, .12) for i in range(3)), Z_.uniform(.02, .26), Z_.choice((.009, .013, .02)), 6)
                c = en(.3, .15); M.torno((c[0], c[1]-.1, c[2]), [(.10, 0), (.12, .03), (.12, .13), (.10, .16)], 'lona', 8, (.12, .12, .13))
            elif tipo == 3:    # caño y bandeja que cruzan
                r = Z_.choice((.05, .08, .11)); M.tubo(A[:3], Bb[:3], r, 'chapa', 8, .8, Z_.choice([(.6, .6, .6), (.62, .40, .28), (.35, .5, .5)])); M.tubo((A[0]+v[0]*.25, A[1]+.1, A[2]+v[2]*.25), (Bb[0]+v[0]*.25, Bb[1]+.1, Bb[2]+v[2]*.25), .025, 'acero', 6)
                for f in (.25, .5, .75): c = en(f, 0); M.tubo((c[0]-u[0]*.03, c[1], c[2]-u[2]*.03), (c[0]+u[0]*.03, c[1], c[2]+u[2]*.03), r*1.25, 'acero', 8, .4)
            else:              # viga con un tubo colgado
                ej = abs(u[0]) > .5; c = en(.5, 0); M.caja(c[0], c[1], c[2], W if ej else .1, .1, .1 if ej else W, 'acero', dens=.6); g = Z_.uniform(.35, .65); c = en(g, 0); lw = .6; M.caja(c[0], c[1]-.16, c[2], lw*2+.1 if ej else .12, .05, .12 if ej else lw*2+.1, 'plancha', dens=.5)
                for e in (-lw*.8, lw*.8): M.tubo((c[0]+u[0]*e, c[1]-.12, c[2]+u[2]*e), (c[0]+u[0]*e, c[1], c[2]+u[2]*e), .008, 'acero', 4, .3, fino=True)
                M.tubo((c[0]-u[0]*lw, c[1]-.18, c[2]-u[2]*lw), (c[0]+u[0]*lw, c[1]-.18, c[2]+u[2]*lw), .018, (LET['blanco'][0]+.01, LET['blanco'][1]+.01), 6, grupo='luz', tinte=(1.9, 2.3, 2.4)); M.luz((c[0], c[1]-.24, c[2]), lw*2, .08, (0, -1, 0), 8, COL['B'], 0 if ej else 2)
    # postes con transformador y maraña de cables, uno por tramo; y una animita con velas
    libres = [c for c in C if c['p'] == 'piso' and min(c['t'][0], c['t'][2]) > 5]
    for k in range(NS):
        S_ = [c for c in libres if sector(c['c'][0], c['c'][2]) == k]; M = MS[k]
        for _ in range(40):
            if not S_: break
            c = Z_.choice(S_); b = c['b']; lar = c['t'][2] > c['t'][0]; g = Z_.choice((0, 1)); e = .28; x = (b[0]+e if g else b[3]-e) if lar else Z_.uniform(b[0]+1.5, b[3]-1.5); z = Z_.uniform(b[2]+1.5, b[5]-1.5) if lar else (b[2]+e if g else b[5]-e); y = b[4]
            if cerca(x, z)[0] < 2.6 or dentro(x, y+1, z, .3) or dentro(x, y+4, z, .3): continue
            with M.una():
                M.tubo((x, y, z), (x, y+6.4, z), .13, 'hormigon', 10, 1., r2=.09); X, Zz = (1, 0) if lar else (0, 1); s_ = (1 if g else -1)
                for yy, w in ((5.9, 1.5), (5.3, 1.1)): M.caja(x, y+yy, z, w if lar else .09, .09, .09 if lar else w, 'acero', dens=.6); [M.torno((x+X*f*w, y+yy+.09, z+Zz*f*w), [(.035, 0), (.05, .04), (.03, .07), (.045, .11)], 'plancha', 8, (.5, .3, .2)) for f in (-.42, -.2, .2, .42)]
                tx, tz = x+X*s_*.36, z+Zz*s_*.36; M.torno((tx, y+3.9, tz), [(.24, 0), (.26, .05), (.26, .72), (.2, .8)], 'chapa', 12, (.5, .54, .55)); [M.torno((tx+f, y+4.7, tz), [(.03, 0), (.045, .05), (.02, .16)], 'plancha', 6, (.5, .3, .2)) for f in (-.12, .12)]
                for j in range(3): M.torno((x, y+3.1+j*.05, z), [(.2+.03*j, 0), (.21+.03*j, .035)], 'lona', 10, (.09, .09, .10), tapa=False)
                for j in range(9):
                    an = Z_.uniform(0, 6.283); r = Z_.uniform(7, 16); f = Z_.uniform(-.6, .6); M.cable((x+X*f, y+Z_.choice((3.2, 5.4, 6.05)), z+Zz*f), (x+math.cos(an)*r, y+Z_.uniform(4.5, 8.5), z+math.sin(an)*r), Z_.uniform(.3, 1.1), Z_.choice((.009, .012, .02)), 7)
            break
    for c in Z_.sample(libres, min(2, len(libres))):
        for _ in range(30):
            b = c['b']; x, z = Z_.choice((b[0]+.5, b[3]-.5)), Z_.uniform(b[2]+1, b[5]-1); y = b[4]
            if cerca(x, z)[0] < 2.4 or dentro(x, y+.5, z, .5): continue
            M = MS[sector(x, z)]; M.caja(x, y, z, .62, .12, .62, 'hormigon'); s_ = 1 if x < c['c'][0] else -1; M.caja(x-s_*.2, y+.12, z, .08, .5, .5, 'pintado', tinte=(.9, .5, .62)); [M.caja(x, y+.12, z+f, .46, .5, .05, 'pintado', tinte=(.9, .5, .62)) for f in (-.24, .24)]
            for f in (-1, 1): M.caja(x, y+.62, z+f*.15, .58, .04, .32, 'chapa', tinte=(.7, .25, .2))
            M.caja(x-s_*.1, y+.7, z, .03, .22, .03, 'acero', dens=.4); M.caja(x-s_*.1, y+.82, z, .03, .03, .13, 'acero', dens=.4)
            for f, h in ((-.13, .10), (-.02, .16), (.10, .08), (.16, .12)): M.tubo((x+s_*.12, y+.12, z+f), (x+s_*.12, y+.12+h, z+f), .018, 'plancha', 6, .4, (1.2, 1.1, .9)); M.tubo((x+s_*.12, y+.13+h, z+f), (x+s_*.12, y+.175+h, z+f), .009, (LET['blanco'][0]+.01, LET['blanco'][1]+.01), 4, grupo='luz', tinte=(5, 2.6, .8), r2=.002)
            M.luz((x+s_*.2, y+.38, z), .35, .2, (s_, 0, 0), 3.2, COL['A']); halos.append([x+s_*.14, y+.32, z, *COL['A'], .32]); break
    # canaletas que botan agua al vacío y palomas en los bordes
    for c in libres:
        b = c['b']; y = b[4]-.28
        for k, n in (('x', (-1, 0)), ('X', (1, 0)), ('z', (0, -1)), ('Z', (0, 1))):
            for _ in range(2):
                x = {'x': b[0], 'X': b[3]}.get(k, Z_.uniform(b[0]+.8, b[3]-.8)); z = {'z': b[2], 'Z': b[5]}.get(k, Z_.uniform(b[2]+.8, b[5]-.8)); xx, zz = x+n[0]*.7, z+n[1]*.7
                if any(dentro(xx, y-h, zz, .1) for h in (0, 1.5, 3, 5)) or Z_.random() < .35: continue
                M = MS[sector(x, z)]; M.tubo((x-n[0]*.05, y, z-n[1]*.05), (x+n[0]*.32, y-.04, z+n[1]*.32), .07, 'chapa', 8, .6, (.6, .5, .42)); chorros.append([x+n[0]*.32, y-.05, z+n[1]*.32, n[0], n[1], Z_.uniform(.8, 1.2)]); break
        for _ in range(12):
            g = Z_.choice((0, 1)); x, z = (b[0]+.25 if g else b[3]-.25), Z_.uniform(b[2]+2, b[5]-2)
            if 2.2 < cerca(x, z)[0] < 6 and not dentro(x, b[4]+.3, z, .3): palomas.append([x, b[4], z]); break
    # ---- 4. meta y puntos
    me = T.get('meta') or dict(zip(('x0', 'y0', 'z0', 'x1', 'y1', 'z1'), ruta[-1]*2)); cx, cz, y = (me['x0']+me['x1'])/2, (me['z0']+me['z1'])/2, me['y0']
    if T.get('meta'):   # un tramo de «Sin fin» no termina: no lleva aro
        M = MS[sector(cx, cz)]
        from malla import Panel
        aa = next((c for c in C if c['p'] == 'portico'), None); zz = aa['b'][5]+.05 if aa else cz; ty = min((c['b'][4] for c in C if c['p'] == 'portico'), default=y+9.6)
        e = ruta[-1][0]-ruta[-2][0]; f = ruta[-1][2]-ruta[-2][2]; r = 2.1
        if abs(e) > abs(f):   # se llega de costado: el aro mira hacia quien viene
            g = 1 if e > 0 else -1; ty = y+6.6
            for yy in (ty-1.1, ty-.2): M.caja(cx+g*.3, yy, cz, .16, .16, me['z1']-me['z0']+.6, 'acero')
            ca = max(ty-1.2-r, y+2.7+r); P = Panel((cx, ca-r, cz-g*r), (0, 0, g), (0, 1, 0), 2*r, 2*r, 0); n = (-g, 0, 0)
        else:
            for yy in (ty-1.3, ty-.2): M.caja(cx, yy, zz-.3, me['x1']-me['x0']+.6, .16, .16, 'acero')
            ca = max(ty-1.6-r, y+2.7+r)   # la flecha pasa por sobre la cabeza: atravesarla deja la pantalla en blanco
            P = Panel((cx-r, ca-r, zz), (1, 0, 0), (0, 1, 0), 2*r, 2*r, 0); n = (0, 0, 1); M.caja(cx, ty-1.65, zz-.1, .1, .5, .1, 'acero')
        c = P.p(r, r, .2); M.letra(P, 0, 0, 2*r, 2*r, LET['aro'], 0, (1.5, 1.5, 1.5), 3); M.luz(c, 2*r, 2*r, n, 60, COL['B']); halos.append([*c, *COL['B'], 1.6])
    # ---- 5. la ciudad alrededor: volúmenes detrás de los muros y torres
    if PUERTO: puerto.alrededor(MS, UT, T, sector)
    if CANAL: canales.alrededor(MS[0], UT, T)
    for c in C:
        if TREN or PUERTO or CANAL or c['p'] not in ('fachada', 'pantalla') or max(c['t'][0], c['t'][2]) < 6: continue   # sobre el tren las torres se van hacia atrás: ninguna va pegada a un muro
        x, _, z = c['c']; b = c['b']; lar = c['t'][2] > c['t'][0]; nx, nz, _ = nearest(seg, x, z); s = (1 if x > nx else -1) if lar else (1 if z > nz else -1); hon = R.uniform(8, 13); se = R.uniform(1.2, 2.4); l = (c['t'][2] if lar else c['t'][0])*R.uniform(.7, 1.)
        for f in (1., .6):   # se achica si toca otra parte del recorrido
            h2 = hon*f; X = (b[3] if s > 0 else b[0])+s*(se+h2/2) if lar else x; Z = z if lar else (b[5] if s > 0 else b[2])+s*(se+h2/2); w, d = (h2, l) if lar else (l, h2)
            if all(q['b'][0] > X+w/2+1 or q['b'][3] < X-w/2-1 or q['b'][2] > Z+d/2+1 or q['b'][5] < Z-d/2-1 or q is c for q in C):
                up = b[4]+R.choice((R.uniform(2, 7), R.uniform(8, 26), R.uniform(12, 40))); torres.append([X, up, Z, w, up+62, d, R.random(), R.random()]); torres.append([(b[3] if s > 0 else b[0])+s*se/2 if lar else x, b[4]-.05, z if lar else (b[5] if s > 0 else b[2])+s*se/2, se if lar else l, b[4]+60, l if lar else se, R.random(), R.random()]); break
    mx, mz = cx, cz; ix, iz = ruta[0][0], ruta[0][2]; dv = uni((mx-ix, 0, mz-iz)); corona = [round(mx+dv[0]*560, 1), round(mz+dv[2]*560, 1)]
    xs = [q[0] for q in ruta]; zs = [q[2] for q in ruta]; G = 25; X = math.floor((min(xs)-330)/G)
    # Sobre el tren las torres dan la vuelta y pasan por todo el recorrido: van en
    # casillas a los lados de un pasillo, y así no tocan el tren, La Corona ni otra torre.
    zt = [math.floor((min(zs)-330)/G), math.ceil((max(zs)+330)/G)]; vuelta = (zt[1]-zt[0])*G if TREN else 0
    for s, f, k in ((s, f, k) for s in (-1, 1) for f in range(12) for k in range(*zt)) if TREN else ():
        lejos = PASILLO+f*G; w, d = R.uniform(12, 20), R.uniform(12, 20)
        if R.random() < (.12 if lejos < 90 else .30 if lejos < 180 else .5): continue
        x, z = corona[0]+s*(lejos+G/2)+R.uniform(-1, 1)*(G/2-w/2-.3), (k+.5)*G+R.uniform(-1, 1)*(G/2-d/2-.3)
        up = R.uniform(-13, 5) if R.random() < (.55 if f == 0 else .42) else R.uniform(6, 34) if R.random() < .55 else R.uniform(40, 120)
        torres.append([x, up, z, w, up+70, d, R.random(), R.random()])
        if up > 18 and R.random() < .6: q = R.uniform(.45, .75); torres.append([x+R.uniform(-1, 1), up+R.uniform(4, 16), z, w*q, 22, d*q, R.random(), R.random()])
    while X*G < max(xs)+330 and not TREN:
        Z = math.floor((min(zs)-330)/G)
        while Z*G < max(zs)+330:
            x, z = X*G+R.uniform(-4, 4), Z*G+R.uniform(-4, 4); Z += 1; dd, _, yr = cerca(x, z)
            if dd < (150 if PUERTO else 40 if CANAL else 23) or dd > 330 or R.random() < (.12 if dd < 90 else .30 if dd < 180 else .5): continue
            w, d = R.uniform(12, 20), R.uniform(12, 20)
            if any(q['b'][0] < x+w/2+2.5 and q['b'][3] > x-w/2-2.5 and q['b'][2] < z+d/2+2.5 and q['b'][5] > z-d/2-2.5 for q in C): continue
            ang = abs(math.degrees(math.atan2((x-mx)*dv[2]-(z-mz)*dv[0], (x-mx)*dv[0]+(z-mz)*dv[2])))   # abre la vista hacia La Corona
            up = yr+(R.uniform(-26, -4) if R.random() < .42 else R.uniform(6, 34) if R.random() < .55 else R.uniform(40, 120)); 
            if ang < 24 or (abs((x-ix)*dv[2]-(z-iz)*dv[0]) < 60 and (x-ix)*dv[0]+(z-iz)*dv[2] > 0): up = min(up, yr+R.uniform(-22, 5))
            if CANAL and up < 0: continue
            torres.append([x, up, z, w, up+70, d, R.random(), R.random()])
            if up > yr+18 and R.random() < .6: k = R.uniform(.45, .75); torres.append([x+R.uniform(-1, 1), up+R.uniform(4, 16), z, w*k, 22, d*k, R.random(), R.random()])
        X += 1
    # letreros grandes en las torres cercanas (van con el dibujo del último sector que las ve)
    for t in torres:
        x, up, z, w, h, d = t[:6]; dd, _, yr = cerca(x, z)
        if 'dx' in T and not en_franja(t, T['L']): continue        # «Sin fin»: esa torre no se dibuja, su letrero tampoco
        if not TREN and 24 < dd < 130 and up > yr+4 and R.random() < .42:
            nx, nz, _ = nearest(seg, x, z); k = ('X' if nx > x else 'x') if abs(nx-x)*d > abs(nz-z)*w else ('Z' if nz > z else 'z'); U = {'Z': (1, 0, 0), 'z': (-1, 0, 0), 'X': (0, 0, -1), 'x': (0, 0, 1)}[k]; n = CARAS[k]; l = d if k in 'xX' else w; M = MS[sector(x, z)]; o = (x+n[0]*(w/2+.35)-U[0]*l/2, 0, z+n[2]*(d/2+.35)-U[2]*l/2); P = Panel(o, U, (0, 1, 0), l, up, 0); q = R.random()
            if q < .5: kk = R.choice([e for e in LET if e[0] == 'v']); hh = min(up-yr+8, R.uniform(8, 15)); ww = hh*.23; M.letra(P, R.choice((.6, l-ww-.6)), up-hh-R.uniform(.5, 3), ww, hh, LET[kk], 0, (1.4, 1.4, 1.4))
            elif q < .75: kk = R.choice([e for e in LET if e[0] == 'h']); ww = l*.86; M.letra(P, l*.07, up-ww*.235-1, ww, ww*.235, LET[kk], 0, (1.4, 1.4, 1.4))
            else: kk = R.choice('BC'); as_ = 2.96 if kk == 'B' else 2.155; ww = l*.92; M.letra(P, l*.04, up-ww/as_-R.uniform(1, 6), ww, ww/as_, LET[kk], 0, (1.2, 1.2, 1.2))
    if TREN: n = len(halos); V_ = Malla(random.Random(T['id']+'via')); V_.via = tren.LARGO; tren.via(V_, UT, TREN['vias']); del halos[n:]; MS.append(V_)   # sus halos no pueden quedar quietos
    return dict(mallas=MS, torres=torres, halos=halos, vapor=vapor, fans=fans, ropa=ropa, chorros=chorros, palomas=palomas, corona=corona, vuelta=vuelta, largo=L, ruta=ruta, cajas=C)

def nearest(seg, x, z):
    """punto de la ruta más cercano y dirección en que se avanza"""
    o = (1e9,)
    for a, b, s0, l in seg:
        dx, dz = b[0]-a[0], b[2]-a[2]; q = dx*dx+dz*dz or 1; t = min(1, max(0, ((x-a[0])*dx+(z-a[2])*dz)/q)); X, Z = a[0]+dx*t, a[2]+dz*t; d = math.hypot(x-X, z-Z)
        if d < o[0]: o = (d, X, Z, uni((dx, 0, dz)))
    return o[1:]
if __name__ == '__main__':
    import sys; V = viste(json.load(open(sys.argv[1])))
    for i, M in enumerate(V['mallas']): print(i, {k: len(G['i'])//3 for k, G in M.g.items()}, 'verts', sum(len(G['p']) for G in M.g.values()), 'rects', len(M.rects), 'area', round(sum(a*b for a, b in M.rects)), 'luces', len(M.luces))
    print('ropa', len(V['ropa']), 'chorros', len(V['chorros']), 'palomas', len(V['palomas']), 'halos', len(V['halos'])); print('torres', len(V['torres']), 'corona', V['corona'], 'largo', V['largo'])

en_franja = lambda o, L: o[2]+o[5]/2 < 0 and o[2]-o[5]/2 > -L-4

def viste_tramos(T):
    """«Sin fin»: cada tramo es un nivel chico de un solo sector, lejos de los
    demás (T['aparte'] metros en x), y se junta todo en un archivo. `rangos` dice
    qué adornos son de cada tramo, para que el juego los corra con él."""
    T.setdefault('aparte', 1000)   # las zonas no lo dicen
    V = dict(mallas=[], corona=[0, 0], vuelta=0, ruta=[], largo=0, cajas=[]); LISTAS = ('torres', 'halos', 'vapor', 'fans', 'ropa', 'chorros', 'palomas'); V.update({k: [] for k in LISTAS}); V['rangos'] = []; V['listas'] = []
    for i, t in enumerate(T['tramos']):
        if T.get('agua') and T['id'] == 'canales': t = dict(t, cajas=canales.prepara(t))
        dx = i*T['aparte']; q = lambda c: [c[0]+dx, c[1], c[2], c[3]+dx, c[4], c[5], *c[6:]]
        v = viste(dict(id='sinfin-'+t['id'], tema=T['id'], sitios=t.get('sitios'), datos=t.get('datos'), sectores=1, tono=i*3, dx=dx, L=t['L'], inicio=dict(x=dx, y=0, z=-.5), malos=[], puntos=[], cajas=[q(c) for c in t['cajas']], ruta=[[p[0]+dx, *p[1:]] for p in t['ruta']]+[[t['sale'][0]+dx, t['sale'][1], -t['L']]]))
        # las torres se quedan en la franja del tramo: así no topan con el que toque al lado
        v['torres'] = [o for o in v['torres'] if en_franja(o, t['L'])]
        V['rangos'].append({k: [len(V[k]), len(V[k])+len(v[k])] for k in LISTAS}); V['mallas'] += v['mallas']; V['ruta'] += v['ruta']
        for k in LISTAS: V[k] += v[k]
    return V
