"""La Fundición de Nimbo: viste los tramos de la zona 10.000–15.000 m de «Sin fin».

Una nave de acero sobre un lago de metal fundido: pasarelas de plancha, hornos de
ladrillo con la boca encendida, cañerías y lámparas frías arriba. La luz grande
viene de ABAJO (el metal) y es naranja; la que ayuda a leer el camino es fría.
hornea.py lo usa cuando el JSON trae `"tema": "fundicion"`. Solo viste cajas fijas:
planchas, persianas, prensas y llamas las dibuja src/filo/zonas/fundicion.js, y la
nave de alrededor también (no lleva luz horneada)."""
import math, random, json, os
from types import SimpleNamespace
from malla import Malla, Panel, uni, cruz, entera
import puerto
AQUI = os.path.dirname(os.path.abspath(__file__)); CEL = json.load(open(f'{AQUI}/celdas.json')); LET, CAL = CEL['letrero'], CEL['calco']
COL = {'F': (1, .36, .07), 'A': (1, .52, .14), 'C': (.10, .72, 1), 'B': (.70, .86, 1), 'S': (1, .70, .42), 'R': (1, .13, .06)}
HONDO = 9.                              # metros de la pasarela al metal: el mismo número que en fundicion.js
CARAS = {'x': (-1, 0, 0), 'X': (1, 0, 0), 'z': (0, 0, -1), 'Z': (0, 0, 1)}
LADRI, CHAPA, HORM = ('ladrillo', (.95, .80, .74)), ('plancha', (.44, .47, .50)), ('hormigon', (.62, .60, .60))
PINT = [(.16, .30, .34), (.52, .30, .08), (.34, .36, .37), (.34, .12, .08)]
HOT = lambda k=1.: tuple(v*k for v in (1.15, .24, .03))
VACIO = (LET['blanco'][0]+.01, LET['blanco'][1]+.01, LET['blanco'][0]+.012, LET['blanco'][1]+.012)

def viste(T, k0):
    R = random.Random('fundicion-'+T['id']); M = Malla(random.Random('f'+T['id'])); dx = T['dx']
    C = [dict(b=q[:6], m=(q[6] if len(q) > 6 and q[6] else {}), i=i) for i, q in enumerate(T['cajas'])]
    for c in C: b = c['b']; c['p'] = c['m'].get('papel', ''); c['c'] = [(b[k]+b[k+3])/2 for k in range(3)]; c['t'] = [b[k+3]-b[k] for k in range(3)]
    ruta = [tuple(q[:3]) for q in T['ruta']]; seg = []; L = 0
    for a, b in zip(ruta, ruta[1:]): l = math.dist(a, b); seg.append((a, b, L, l)); L += l
    H = SimpleNamespace(halos=[], vapor=[], climas=[], LET=LET, CAL=CAL, COL=COL, R=R)
    def cerca(x, z):
        o = (1e9, 0, 0, (0, 0, -1))
        for a, b, s0, l in seg:
            ex, ez = b[0]-a[0], b[2]-a[2]; q = ex*ex+ez*ez or 1; t = min(1, max(0, ((x-a[0])*ex+(z-a[2])*ez)/q)); d = math.hypot(x-a[0]-ex*t, z-a[2]-ez*t)
            if d < o[0]: o = (d, a[0]+ex*t, a[2]+ez*t, uni((ex, 0, ez)), a[1]+(b[1]-a[1])*t)
        return o
    def cara(c, k, mat, tinte, **q):
        b = c['b']; h = b[4]-b[1]; y0 = b[1]
        o, u, w = {'X': ((b[3], y0, b[5]), (0, 0, -1), c['t'][2]), 'x': ((b[0], y0, b[2]), (0, 0, 1), c['t'][2]), 'Z': ((b[0], y0, b[5]), (1, 0, 0), c['t'][0]), 'z': ((b[3], y0, b[2]), (-1, 0, 0), c['t'][0])}[k]
        return M.panel(o, u, (0, 1, 0), w, h, mat, tinte=tinte, **q)
    def cubre(c, cara_, sal=.9):
        b = c['b']; k = 0 if cara_ in 'xX' else 2; pos = b[k+3] if cara_ in 'XZ' else b[k]; s = 1 if cara_ in 'XZ' else -1; j = 2-k; tap, pis = [], []
        for o in C:
            if o is c: continue
            q = o['b']; lo, hi = sorted(((q[k]-pos)*s, (q[k+3]-pos)*s))
            if hi < .02 or lo > sal or q[j] > b[j+3] or q[j+3] < b[j]: continue
            a0, a1 = (q[j]-b[j], q[j+3]-b[j]) if cara_ in 'xZ' else (b[j+3]-q[j+3], b[j+3]-q[j])
            if o['p'] == 'piso': pis.append((max(0, a0), min(b[j+3]-b[j], a1), q[4]))
            if lo < .35: tap.append((a0, q[1], a1, q[4]))
        return tap, pis
    @entera
    def neon(M, p, q, k, pot=1., n=(0, 1, 0), r=.024, br=2.2):
        M.tubo(p, q, r, VACIO[:2], 6, grupo='luz', tinte=tuple(v*br for v in COL[k])); e = [abs(p[i]-q[i]) for i in range(3)]; g = [(p[i]+q[i])/2+n[i]*.06 for i in range(3)]; ej = e.index(max(e)); M.luz(g, max(e), .05, n, 4.2*pot*max(e)/3, COL[k], ej)
    def lampara(x, y, z, pot=52):          # campana industrial colgada: la luz fría del camino
        M.tubo((x, y+.5, z), (x, y+3.6, z), .02, 'acero', 5, .3, fino=True); M.torno((x, y, z), [(.46, 0), (.40, .16), (.16, .36), (.10, .52)], 'plancha', 16, (.30, .34, .36)); M.disco((x, y+.05, z), (0, -1, 0), .42, 'plancha', 16, (.5, .5, .5))
        P = Panel((x-.26, y+.03, z-.26), (1, 0, 0), (0, 0, 1), .52, .52, 0); M.letra(P, 0, 0, .52, .52, LET['blanco'], .012, tuple(v*4.2 for v in COL['B'])); M.luz((x, y-.05, z), .8, .8, (0, -1, 0), pot, COL['B']); H.halos.append([x, y-.08, z, *COL['B'], 1.5])
    # ---------- el metal de abajo: la luz grande ----------
    xs = [q[0] for q in ruta]; x0, x1 = min(xs), max(xs); z = -6.
    while z > -T['L']:
        d = cerca((x0+x1)/2, z); cx = d[1]; y = d[4]-HONDO
        for s in (-1, 1): M.luz((cx+s*15, y+.4, z), 17, 13, (0, 1, 0), 620, COL['F'])
        M.luz((cx, y+.4, z), 9, 13, (0, 1, 0), 240, COL['F']); z -= 13
    # ---------- pasarelas ----------
    def viga(p, q, y, h=.62, a=.34, tinte=(.42, .36, .32)):   # doble T de p a q (x, z)
        l = math.dist(p, q); cx, cz = (p[0]+q[0])/2, (p[1]+q[1])/2; ex = abs(p[0]-q[0]) > abs(p[1]-q[1]); w, d = (l, a) if ex else (a, l)
        for yy in (y-h, y-.07): M.caja(cx, yy, cz, w, .07, d, 'plancha', 'xXyYzZ', .5, tinte)
        M.caja(cx, y-h+.07, cz, w if ex else .06, h-.14, .06 if ex else d, 'plancha', 'xXzZ', .5, tinte)
    pisos = [c for c in C if c['p'] == 'piso']; lamps = []
    for c in pisos:
        b = c['b']; w, _, d = c['t']; y = b[4]; ocup = [o['b'] for o in C if o is not c and o['b'][1] < y+.2 and o['b'][4] > y+.02]; tt = R.choice([(.62, .64, .68), (.74, .70, .66), (.56, .60, .64)])
        W = c['P'] = M.panel((b[0], y, b[5]), (1, 0, 0), (0, 0, -1), w, d, 'rombo', tinte=tt); M.panel((b[0], b[1], b[2]), (1, 0, 0), (0, 0, 1), w, d, 'plancha', dens=.3, tinte=(.4, .36, .34))
        for k in 'xXzZ':   # canto: plancha remachada con franja
            P = cara(c, k, 'plancha', (.42, .40, .40)); a = .05
            while a < P.w-.5: M.calco(P, a, P.h-.42, min(2.3, P.w-a-.05), .30, CAL['franja']); a += 2.3
            for yy in (.0, P.h-.09): M.liston(P, P.w/2, yy, P.w, .09, 0, .06, 'acero', 'ud', .6)
            a = .5
            while a < P.w-.2: M.liston(P, a, .09, .07, P.h-.18, 0, .045, 'acero', 'lr', .4, fino=True); a += 1.25
        # juntas entre planchas, tablero cruzado y manchas
        n = max(1, round(d/3.2))
        for i in range(1, n): zz = b[5]-d*i/n; M.panel((b[0]+.03, y+.006, zz+.05), (1, 0, 0), (0, 0, -1), w-.06, .10, 'acero', dens=.5, tinte=(.5, .5, .5), fino=True)
        cab = lambda x, z_, ww, hh: x > .1 and x+ww < w-.1 and z_ > .1 and z_+hh < d-.1 and not any(q[0]-b[0] < x+ww and q[3]-b[0] > x and b[5]-q[2] > z_ and b[5]-q[5] < z_+hh for q in ocup)
        for nm, q, ww, hh in (('mancha', w*d/22, 3.2, 1.5), ('rejilla', w*d/45, 2., .3), ('tapa', w*d/150, .8, .8)):
            for _ in range(int(q+R.random())):
                x, z_ = R.uniform(0, max(.1, w-ww)), R.uniform(0, max(.1, d-hh))
                if cab(x, z_, ww, hh): M.calco(W, x, z_, ww, hh, CAL[nm if nm != 'e' else f'e{R.randrange(4)}'], sale=.009)
        for a, q, s0, l in seg:   # flechas de pintura
            if l < 8: continue
            x, z_ = (a[0]+q[0])/2-b[0]-.8, b[5]-(a[2]+q[2])/2-.42
            if abs((a[1]+q[1])/2-y) < .4 and cab(x, z_, 1.6, .85): M.calco(W, x, z_, 1.6, .85, CAL['flecha'], giro=math.atan2(-(q[2]-a[2]), q[0]-a[0]), sale=.01)
        # estructura: vigas, diagonales y pilares que bajan al metal
        for s in (-1, 1): viga((c['c'][0]+s*(w/2-.4), b[2]+.1), (c['c'][0]+s*(w/2-.4), b[5]-.1), b[1])
        zz = b[5]-1.4
        while zz > b[2]+.6:
            viga((b[0]+.3, zz), (b[3]-.3, zz), b[1]-.05, .5, .3)
            for s in (-1, 1):
                X = c['c'][0]+s*(w/2-.55); M.caja(X, b[1]-HONDO-1, zz, .34, HONDO+.5, .34, 'plancha', 'xXzZ', .35, (.40, .34, .30))
                M.tubo((X, b[1]-3.4, zz), (X-s*min(2.2, w/3), b[1]-.6, zz), .07, 'plancha', 6, .3, (.4, .34, .3))
            zz -= 7.6
    def alto(x, y, z): return max((q['b'][4] for q in pisos if q['b'][0] < x < q['b'][3] and q['b'][2] < z < q['b'][5] and abs(q['b'][4]-y) < 1), default=None)
    # cantos: ámbar donde se sale, celeste donde se llega
    vistos = set()
    for a, q, s0, l in seg:
        n = max(2, int(l/.1)); an = False
        for i in range(n+1):
            t = i/n; x, yy, z = [a[j]+(q[j]-a[j])*t for j in range(3)]; ah = next((c for c in pisos if c['b'][0] <= x <= c['b'][3] and c['b'][2] <= z <= c['b'][5] and abs(c['b'][4]-yy) < 4), None)
            if an is not False and ah is not an:
                for c, col in ((an, 'A'), (ah, 'C')):
                    if c is None or (an and ah and abs(an['b'][4]-ah['b'][4]) < .1): continue
                    b = c['b']; D_ = {'x': abs(x-b[0]), 'X': abs(x-b[3]), 'z': abs(z-b[2]), 'Z': abs(z-b[5])}; e = min(D_, key=D_.get)
                    if (c['i'], e) in vistos: continue
                    vistos.add((c['i'], e)); j = 2 if e in 'xX' else 0; m = z if j == 2 else x; lo, hi = max(b[j]+.2, m-4), min(b[j+3]-.2, m+4); f = {'x': b[0]+.1, 'X': b[3]-.1, 'z': b[2]+.1, 'Z': b[5]-.1}[e]; y = b[4]+.05
                    if hi-lo > .8: neon(M, *(((f, y, lo), (f, y, hi)) if j == 2 else ((lo, y, f), (hi, y, f))), col, .8)
            an = ah
    # ---------- hornos, naves de máquinas y muros ----------
    def boca(P, a, y, w, h, hot):
        """boca de horno: arco de ladrillo con el fuego adentro y su reja"""
        M.letra(P, a-w/2, y, w, h, LET['blanco'], .03, HOT(hot)); M.luz(P.p(a, y+h/2, .2), w, h, P.n, 46*hot*w*h/3, COL['F']); H.halos.append([*P.p(a, y+h/2, .35), *COL['F'], 1.0])
        for x in (a-w/2-.13, a+w/2+.13): M.liston(P, x, y-.1, .26, h+.2, 0, .22, 'plancha', 'lrud', .8, (.36, .34, .33))
        for yy in (y-.24, y+h): M.liston(P, a, yy, w+.78, .24, 0, .26, 'plancha', 'lrud', .8, (.36, .34, .33))
        n = max(2, int(w/.34))
        for i in range(1, n): M.liston(P, a-w/2+w*i/n, y, .05, h, .05, .12, 'acero', 'lr', .3, (.3, .26, .24))
        M.liston(P, a, y+h*.5, w, .06, .06, .14, 'acero', 'ud', .3, (.3, .26, .24)); M.calco(P, a-w/2, y+h+.25, min(w, 1.2), 1.4, CAL['hollin'])
    def volante(P, a, y, r=.26, t=(.62, .10, .06)):
        c = P.p(a, y, .24); M.tubo(P.p(a, y, 0), c, .03, 'acero', 6, .3); u, v = P.u, P.v; pr = None
        for i in range(13):
            q = i*math.pi/6; e = tuple(c[j]+(u[j]*math.cos(q)+v[j]*math.sin(q))*r for j in range(3))
            if pr: M.tubo(pr, e, .026, 'pintado', 6, .5, t, fino=True)
            pr = e
        for q in (0, 1.05, 2.1): M.tubo(*[tuple(c[j]+s*(u[j]*math.cos(q)+v[j]*math.sin(q))*r for j in range(3)) for s in (-1, 1)], .016, 'pintado', 5, .4, t, fino=True)
    def nave(c, k):
        b = c['b']; tap, pis = cubre(c, k); Wd = c['t'][2 if k in 'xX' else 0]; A = b[4]-b[1]; ej = k in 'xX'; n = CARAS[k]
        cx, cz = c['c'][0]+n[0]*(c['t'][0]/2+1), c['c'][2]+n[2]*(c['t'][2]/2+1); D = cerca(cx, cz); lejos = D[0] > 11
        if Wd < 2 or lejos: cara(c, k, c['mat'][0], c['mat'][1], dens=.4); return
        P = cara(c, k, *c['mat'][:2]); Y0 = b[1]; f = (pis[0][2] if pis else D[4])-Y0; horno = c['tipo'] == 'horno'
        libre = lambda a0, b0, a1, b1, m=.1: a0 > .15 and a1 < P.w-.15 and b0 > .05 and b1 < A-.1 and not any(a0-m < t[2] and a1+m > t[0] and b0-m+Y0 < t[3] and b1+m+Y0 > t[1] for t in tap)
        # pilares de acero y fajas
        nc = max(1, round(Wd/4.4)); paso = Wd/nc; ocu = []
        for i in range(nc+1):
            a = min(P.w-.2, max(.2, paso*i)); M.liston(P, a, 0, .34, A, 0, .12, 'plancha', 'lr', .7, (.40, .36, .34)); 
            for yy in range(int(A/1.1)): M.liston(P, a, .5+yy*1.1, .40, .10, .12, .15, 'acero', 'ud', .3, (.5, .46, .42), fino=True)
        for yy in (f-1.15, f+3.05, A-.5):
            if .2 < yy < A-.3: M.liston(P, P.w/2, yy, P.w, .30, 0, .14, 'plancha', 'ud', .7, (.46, .40, .36))
        for i in range(nc):
            a = paso*(i+.5); w = min(2.3, paso-1.5); q = R.random()
            if horno and i % 2 == (c['i'] % 2) and libre(a-w/2-.4, f+3.6, a+w/2+.4, f+5.4) and f+5.7 < A: boca(P, a, f+3.75, w, 1.35, R.uniform(.8, 1.25)); ocu.append(a)
            elif A-f > 6 and libre(a-w/2, f+3.8, a+w/2, f+5.4):   # ventanal alto con luz de taller
                for j in range(3): M.letra(P, a-w/2+j*w/3+.05, f+3.9, w/3-.1, 1.3, LET['blanco'], .02, tuple(v*(.9+.5*R.random()) for v in ((.10, .15, .20) if R.random() < .5 else (.42, .15, .035))))
                M.liston(P, a, f+3.8, w+.12, .09, 0, .10, 'acero', 'ud', .4); M.liston(P, a, f+5.2, w+.12, .09, 0, .10, 'acero', 'ud', .4); M.luz(P.p(a, f+4.5, .15), w, 1.2, P.n, 6, COL['B'])
            # bajo la pasarela: bocas de colada que alumbran hacia el metal
            if f > 5 and R.random() < .5 and libre(a-w/2-.3, f-4.4, a+w/2+.3, f-2.4): boca(P, a, f-4.2, w, 1.3, .9)
            if not pis or not libre(a-w/2, f+.2, a+w/2, f+2.9): continue
            q = R.random()
            if q < .30:      # tablero eléctrico con pilotos y manómetros
                S = P.p(a, f+.75, .001); M.liston(P, a, f+.75, 1.5, 1.35, 0, .11, 'pintado', 'udlr', 1., R.choice(PINT))
                for j in range(4):
                    for l_ in range(2): M.letra(P, a-.58+j*.32, f+1.72-l_*.2, .07, .07, LET['blanco'], .118, R.choice([(2.4, .3, .1), (.2, 2., .5), (2.2, 1.2, .2), (.3, .3, .3)]))
                for x in (-.4, 0, .4): e = P.p(a+x, f+1.16, .115); M.disco(e, P.n, .13, 'plancha', 12, (1.3, 1.3, 1.2), fino=True); M.liston(P, a+x+.02, f+1.14, .012, .10, .118, .122, 'acero', '', .2, (.1, .1, .1), fino=True)
                M.calco(P, a-.7, f+.78, .5, .6, CAL['oxido'], sale=.115)
            elif q < .55: volante(P, a-.4, f+1.3); volante(P, a+.45, f+1.05, .20, (.10, .34, .42)); M.tubo(P.p(a-.4, f+.1, .1), P.p(a-.4, f+2.9, .1), .08, 'chapa', 8, .7, (.55, .42, .34)); M.tubo(P.p(a+.45, f+.1, .09), P.p(a+.45, f+2.9, .09), .06, 'chapa', 8, .7, (.42, .44, .46))
            elif q < .78:    # rejilla de ventilación
                M.liston(P, a, f+.6, w*.8, 1.6, 0, .05, 'plancha', 'udlr', .7, (.5, .48, .46))
                for j in range(9): M.liston(P, a, f+.72+j*.155, w*.72, .06, .05, .10, 'acero', 'ud', .3, (.6, .56, .52), fino=j % 2 == 1)
            else: puerto.texto(M, P, a, f+1.1, .85, R.choice(('COLADA', 'HORNO')) if w > 2 and paso > 5 else str(R.randint(1, 24)), (1.3, .82, .16), sale=.012); M.calco(P, a-.4, f+.9, .46, .64, CAL[f'a{R.randrange(7)}'])
        for p in pis:   # zócalo con franja y cañerías a lo largo, sobre la cabeza
            l = p[1]-p[0]; g = p[2]-Y0
            if l < 2 or g > A-1: continue
            x = p[0]+.05
            while x < p[1]-.4: M.calco(P, x, g+.04, min(2.3, p[1]-x-.02), .30, CAL['franja'], sale=.008) if libre(x, g+.03, min(P.w-.16, x+2.3), g+.3, 0) else 0; x += 2.35
            y = g+3.42
            if y+.5 < A and l > 4:
                for r, dy, sal, t in ((.13, .10, .30, (.62, .36, .22)), (.08, .40, .24, (.42, .46, .50)), (.055, -.16, .22, (.50, .16, .10))): M.tubo(P.p(p[0]+.1, y+dy, sal), P.p(p[1]-.1, y+dy, sal), r, 'chapa', 9, .8, t)
                x = p[0]+1.1
                while x < p[1]-.4: M.liston(P, x, y-.26, .08, .9, 0, .40, 'acero', 'udlr', .4, fino=True); x += 2.2
        for _ in range(int(Wd/2.4)):
            a = R.uniform(.2, P.w-1.2); M.calco(P, a, R.uniform(max(.1, f-3), max(.2, A-1.8)), 1., 1.5, CAL[R.choice(('oxido', 'hollin', 'oxido'))], sale=.006)
        if horno and pis: H.vapor.append([*P.p(P.w*R.random(), A-.3, .4), .6])
    def techo(c):
        b = c['b']; y = b[4]; w, d = c['t'][0], c['t'][2]; M.panel((b[0], y, b[5]), (1, 0, 0), (0, 0, -1), w, d, 'plancha', dens=.5, tinte=(.42, .40, .38)); l = max(w, d); L_ = w > d; k = R.uniform(1.2, 2)
        while k < l-1.2:
            x, z = (b[0]+k, c['c'][2]) if L_ else (c['c'][0], b[2]+k); q = R.random()
            if q < .34: h = R.uniform(4, 9); M.torno((x, y, z), [(.62, 0), (.62, .3), (.44, .5), (.40, h), (.50, h+.05), (.50, h+.3)], 'chapa', 16, (.46, .38, .34), .5); H.vapor.append([x, y+h+.4, z, .8]); [M.torno((x, y+e, z), [(.47, 0), (.47, .12)], 'acero', 16, tapa=False, dens=.4) for e in (1.4, 3.)]
            elif q < .60: M.torno((x, y, z), [(.95, 0), (1.05, .15), (1.05, 1.9), (.8, 2.3), (.2, 2.45)], 'plancha', 18, R.choice(PINT)); M.tubo((x, y+2.3, z), (x+(1.5 if L_ else 0), y+3.2, z+(0 if L_ else 1.5)), .12, 'chapa', 8, .5, (.6, .4, .3))
            elif q < .80: M.caja(x, y, z, 1.6, 1.3, 1.6, 'plancha', tinte=R.choice(PINT)); M.caja(x, y+1.3, z, 1.75, .1, 1.75, 'acero')
            k += R.uniform(2., 3.4)
    def guia(P, l, y0, y1):
        for yy in (y0, y1): neon(M, P.p(.25, yy, .05), P.p(l-.25, yy, .05), 'C', .8, P.n)
        av = cerca(*(P.p(l/2, 0)[i] for i in (0, 2)))[3]; M.letra(P, .3, y1-.36, l-.6, .28, (0, 0, 1, 1), .03, COL['C'], 1 if sum(av[i]*P.u[i] for i in range(3)) > 0 else 2)
    nf = 0
    for c in C:
        b, p = c['b'], c['p']; x, _, z = c['c']; w, h, d = c['t']; y = b[1]
        if p == 'piso': continue
        if p in ('fachada', 'pantalla') and max(w, d) > 3:
            if c['m'].get('muro'):     # muro para correr: plancha laminada lisa con su seña celeste
                for k in 'xXzZ':
                    P = cara(c, k, 'plancha', (.50, .53, .58)); n = CARAS[k]; D = cerca(x+n[0]*(w/2+.3), z+n[2]*(d/2+.3)); to = (D[1]-x)*n[0]+(D[2]-z)*n[2]
                    if P.w < 6 or to < 0 or D[0] > 5: continue
                    ya = D[4]-b[1]; guia(P, P.w, max(.3, ya-.35), min(h-.3, ya+3.1)); a = 1.2
                    while a < P.w-1: M.liston(P, a, .05, .07, h-.1, 0, .02, 'acero', '', .4); a += 2.4
                    for i in range(max(1, int(P.w/7))): M.luz(P.p(min(P.w-1, 3+i*7), ya+1.4, .12), 2.4, .6, P.n, 7, COL['C'])
                techo(c); continue
            c['tipo'] = 'horno' if (nf+k0) % 3 != 1 else 'taller'; c['mat'] = (*(LADRI if c['tipo'] == 'horno' else R.choice((CHAPA, HORM))),); nf += 1
            for k in 'xXzZ': nave(c, k)
            techo(c); continue
        if p == 'ducto':   # barra o caño que se salta o se pasa por abajo
            S = M.caja(x, y, z, w, h, d, 'plancha', tinte=(.66, .44, .18), dens=1.1); ex = w > d
            for q in 'zZ' if ex else 'xX':
                P = S[q]; a = .05
                while a < P.w-.4: M.calco(P, a, .02, min(2.3, P.w-a-.03), min(.3, h*.4), CAL['franja'], sale=.006); a += 2.35
        elif p == 'estanque':   # cuchara de colada llena
            r = min(w, d)/2-.05; M.torno((x, y, z), [(r*.70, .12), (r*.78, .2), (r, h-.35), (r+.02, h-.3)], 'plancha', 22, (.42, .36, .33), tapa=False)
            for t in (.3, .62, .92): M.torno((x, y+h*t-.1, z), [(r*(.74+.26*t)+.03, 0), (r*(.74+.26*t)+.05, .1)], 'acero', 22, (.6, .55, .5), tapa=False, dens=.4)
            for sx in (-1, 1): M.caja(x+sx*(r+.02), y, z, .22, h*.82, .5, 'plancha', tinte=(.60, .38, .08)); M.tubo((x+sx*(r-.05), y+h*.7, z), (x+sx*(r+.05), y+h*.7, z), .16, 'acero', 12, tapas=True)
            P = Panel((x-r*.68, y+h-.34, z+r*.68), (1, 0, 0), (0, 0, -1), r*1.36, r*1.36, 0); M.disco((x, y+h-.36, z), (0, 1, 0), r-.02, 'plancha', 22, (.4, .2, .1)); M.letra(P, 0, 0, P.w, P.h, LET['blanco'], .02, HOT(1.3)); M.luz((x, y+h-.2, z), r*1.5, r*1.5, (0, 1, 0), 60, COL['F']); H.halos.append([x, y+h-.1, z, *COL['F'], 1.3])
        elif p == 'clima':      # motor con sus aletas
            t = R.choice(PINT[:2]); M.caja(x, y, z, w, .16, d, 'plancha', tinte=(.4, .38, .36)); M.tubo((x-w*.42, y+.16+(h-.2)/2, z), (x+w*.34, y+.16+(h-.2)/2, z), (h-.22)/2, 'pintado', 16, 1., t, tapas=True); M.disco((x-w*.42, y+.16+(h-.2)/2, z), (-1, 0, 0), (h-.22)/2, 'pintado', 16, t)
            for i in range(6): X = x-w*.32+i*w*.11; M.tubo((X, y+.16+(h-.2)/2, z), (X+.03, y+.16+(h-.2)/2, z), (h-.2)/2+.03, 'pintado', 16, .5, t, tapas=True)
        elif p == 'columna': M.caja(x, y, z, w, h, d, 'plancha', tinte=(.6, .4, .12))
        else:                   # lingotes apilados, los de arriba todavía calientes
            nl = max(2, round(h/.3)); hh = h/nl
            for i in range(nl):
                for j in range(3):
                    o = (j-1)*(w if i % 2 else d)/3; g = i == nl-1 and j == 1
                    S = M.caja(x+(o if i % 2 else 0), y+i*hh+.01, z+(0 if i % 2 else o), w/3-.04 if i % 2 else w-.03, hh-.03, d-.03 if i % 2 else d/3-.04, 'plancha', 'xXzZY', .7, (1.5, .5, .2) if g else (.62, .58, .56))
                    if g: M.letra(S['Y'], .05, .04, S['Y'].w-.1, S['Y'].h-.08, LET['blanco'], .006, HOT(.5)); M.luz((x, y+h+.1, z), .6, .4, (0, 1, 0), 9, COL['F'])
    # ---------- islas: hornos, cucharas colgadas y torres de cañería que salen del metal ----------
    def lejos_de(x, z, r): return cerca(x, z)[0] > r+7.5 and not any(c['b'][0]-r < x < c['b'][3]+r and c['b'][2]-r < z < c['b'][5]+r for c in C)
    s = 9.; lado = 1 if k0 % 2 else -1
    while s < L-4:
        a, q, s0, l = next(t for t in seg if t[2]+t[3] >= s); t = (s-s0)/max(l, .01); p = [a[i]+(q[i]-a[i])*t for i in range(3)]; v = uni((q[0]-a[0], 0, q[2]-a[2])); n = (v[2], 0, -v[0]); lado = -lado; tipo = R.choice(('horno', 'horno', 'cuchara', 'caños')); r = {'horno': 3.1, 'cuchara': 1.7, 'caños': 1.6}[tipo]
        for d in (R.uniform(11.5, 15), R.uniform(15, 19), 21):
            x, z = p[0]+n[0]*lado*d, p[2]+n[2]*lado*d
            if lejos_de(x, z, r) and -T['L']+3 < z < -3: break
        else: s += 6; continue
        w = uni((p[0]-x, 0, p[2]-z)); u = (w[2], 0, -w[0]); y0 = p[1]-HONDO-.6
        if tipo == 'horno':
            h = HONDO+R.uniform(5, 11); M.torno((x, y0, z), [(r+.5, 0), (r+.5, 1.2), (r, 1.6), (r, h*.62), (r*.62, h*.86), (r*.62, h), (r*.74, h+.05), (r*.74, h+.5)], R.choice(('ladrillo', 'plancha', 'chapa')), 26, R.choice(((.86, .72, .66), (.46, .42, .40), (.52, .40, .34))), .5)
            for e in (2.6, h*.33, h*.60): M.torno((x, y0+e, z), [(r+.07, 0), (r+.07, .28)], 'plancha', 26, (.42, .37, .34), tapa=False, dens=.4)
            for e in (h*.40, HONDO+1.4):   # boca con su marco, mirando al camino
                if e+1.6 > h*.60: continue
                o = (x+w[0]*(r+.12)-u[0]*1.0, y0+e, z+w[2]*(r+.12)-u[2]*1.0); P = M.panel(o, u, (0, 1, 0), 2., 1.5, 'plancha', tinte=(.3, .27, .25)); M.letra(P, .22, .2, 1.56, 1.1, LET['blanco'], .03, HOT(1.2)); M.luz(P.p(1., .75, .3), 1.6, 1.1, P.n, 60, COL['F']); H.halos.append([*P.p(1., .75, .4), *COL['F'], 1.1])
                for i in range(5): M.liston(P, .34+i*.33, .2, .05, 1.1, .04, .12, 'acero', 'lr', .3, (.3, .26, .24))
            M.tubo((x, y0+h, z), (x, y0+h+9, z), r*.34, 'chapa', 14, .4, (.42, .36, .33)); H.vapor.append([x-u[0]*r, y0+h*.7, z-u[2]*r, .9])
            for g in (-1, 1): X, Z = x+u[0]*g*(r+.35), z+u[2]*g*(r+.35); M.tubo((X, y0, Z), (X, y0+h*.8, Z), .16, 'chapa', 8, .5, (.55, .34, .22)); M.tubo((X, y0+h*.8, Z), (x+u[0]*g*r*.6, y0+h*.86, z+u[2]*g*r*.6), .16, 'chapa', 8, .5, (.55, .34, .22))
        elif tipo == 'cuchara':
            y = p[1]+R.uniform(-3, 4.5); M.torno((x, y, z), [(.05, 0), (1.05, .05), (1.2, .2), (1.55, 2.2), (1.62, 2.25)], 'plancha', 22, (.42, .36, .33), tapa=False)
            for e in (.5, 1.3, 2.05): M.torno((x, y+e, z), [(1.24+e*.17, 0), (1.24+e*.17, .13)], 'acero', 22, (.6, .55, .5), tapa=False, dens=.4)
            M.disco((x, y+2.05, z), (0, 1, 0), 1.5, 'plancha', 22, (.4, .2, .1)); P = Panel((x-1.02, y+2.07, z+1.02), (1, 0, 0), (0, 0, -1), 2.04, 2.04, 0); M.letra(P, 0, 0, 2.04, 2.04, LET['blanco'], .02, HOT(1.3)); M.luz((x, y+2.3, z), 2.2, 2.2, (0, 1, 0), 70, COL['F']); H.halos.append([x, y+2.2, z, *COL['F'], 1.4])
            for g in (-1, 1): X, Z = x+u[0]*g*1.7, z+u[2]*g*1.7; M.tubo((X, y+1.5, Z), (X, y+4.4, Z), .07, 'acero', 7, .4, (.6, .45, .12)); M.tubo((X, y+4.4, Z), (x, y+5.1, z), .07, 'acero', 7, .4, (.6, .45, .12)); M.tubo((x+u[0]*g*.12, y+5.1, z+u[2]*g*.12), (x+u[0]*g*.12, p[1]+20, z+u[2]*g*.12), .035, 'acero', 5, .3, (.5, .48, .45))
        else:
            h = HONDO+R.uniform(6, 14)
            for i, (g, e) in enumerate(((-1, 0), (0, .5), (1, 0), (.4, -.9))): X, Z = x+u[0]*g+w[0]*e, z+u[2]*g+w[2]*e; rr = (.34, .22, .28, .16)[i]; M.tubo((X, y0, Z), (X, y0+h-i, Z), rr, 'chapa', 12, .6, ((.52, .32, .22), (.40, .44, .46), (.46, .40, .20), (.42, .14, .09))[i], tapas=True); H.vapor.append([X, y0+h-i, Z, .5]) if i == 0 else None
            for e in (3, 7, 11): M.caja(x, y0+e, z, 2.9, .16, 2.9, 'plancha', tinte=(.40, .35, .32)) if e < h-3 else None
            M.letra(Panel((x+w[0]*1.5-u[0]*.6, y0+HONDO+2.6, z+w[2]*1.5-u[2]*.6), u, (0, 1, 0), 1.2, .3, 0), 0, 0, 1.2, .3, LET['blanco'], .02, tuple(v_*2.2 for v_ in COL['B'])); M.luz((x+w[0]*1.7, y0+HONDO+2.7, z+w[2]*1.7), 1.2, .3, w, 14, COL['B'])
        s += R.uniform(10, 16)
    # ---------- arriba: cerchas de lado a lado, cables y las lámparas frías ----------
    s = 5.
    while s < L:
        a, q, s0, l = next(t for t in seg if t[2]+t[3] >= s); t = (s-s0)/max(l, .01); p = [a[i]+(q[i]-a[i])*t for i in range(3)]; v = uni((q[0]-a[0], 0, q[2]-a[2])); n = (v[2], 0, -v[0]); y = p[1]+R.uniform(8.2, 9.4)
        A, B = [tuple(p[i]+n[i]*g*21+(y if i == 1 else 0)-(p[1] if i == 1 else 0) for i in range(3)) for g in (-1, 1)]
        for e in (0, .9): M.tubo((A[0], A[1]+e, A[2]), (B[0], B[1]+e, B[2]), .09, 'plancha', 6, .4, (.40, .35, .32))
        for i in range(16):
            f = lambda u, e: (A[0]+(B[0]-A[0])*u, A[1]+e, A[2]+(B[2]-A[2])*u); M.tubo(f(i/16, 0 if i % 2 else .9), f((i+1)/16, .9 if i % 2 else 0), .045, 'plancha', 5, .3, (.40, .35, .32), fino=True)
        for g in (A, B, tuple((A[i]*2+B[i])/3 for i in range(3)), tuple((A[i]+B[i]*2)/3 for i in range(3))): M.tubo((g[0], g[1]+.9, g[2]), (g[0], g[1]+17, g[2]), .035, 'acero', 5, .3, (.5, .48, .45), fino=True)
        if alto(p[0], p[1], p[2]) is not None or R.random() < .5: lampara(p[0]+n[0]*R.uniform(-1.4, 1.4), y-2.6, p[2]+n[2]*R.uniform(-1.4, 1.4))
        s += R.uniform(8.5, 11)
    return dict(M=M, halos=H.halos, vapor=[q for q in H.vapor if q[2] < 0 and q[2] > -T['L']], ruta=ruta)

def viste_tramos(T):
    V = dict(mallas=[], corona=[0, 0], vuelta=0, ruta=[], largo=0, cajas=[], rangos=[], cielo=.55, nave=[.42, .135, .045]); LISTAS = ('torres', 'halos', 'vapor', 'fans', 'ropa', 'chorros', 'palomas'); V.update({k: [] for k in LISTAS})
    for i, t in enumerate(T['tramos']):
        dx = i*T['aparte']; q = lambda c: [c[0]+dx, c[1], c[2], c[3]+dx, c[4], c[5], *c[6:]]
        v = viste(dict(id=t['id'], dx=dx, L=t['L'], cajas=[q(c) for c in t['cajas']], ruta=[[dx, 0, -.5]]+[[p[0]+dx, *p[1:3]] for p in t['ruta']]+[[t['sale'][0]+dx, t['sale'][1], -t['L']]]), i)
        V['rangos'].append({k: [len(V[k]), len(V[k])+len(v.get(k, []))] for k in LISTAS}); V['mallas'].append(v['M']); V['ruta'] += v['ruta']
        for k in LISTAS: V[k] += v.get(k, [])
    return V
