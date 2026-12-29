"""Los Canales (FILO, 5.000 a 10.000 m): la ciudad baja con el agua hasta el
primer piso. Viste los tramos con `tema: 'canales'` (viste.py): muelles de piedra
y de madera, casas hundidas, puestos, grúas con su cadena y faroles de papel. El
agua, las argollas, las barcas y los rivales los dibuja src/filo/zonas/canales.js."""
import math
from malla import Panel, uni, cruz, entera
import puerto

AGUA, HONDO = -3.4, -4.6          # el agua (motor) y hasta dónde se construye: más abajo no se ve
FAROL = {'S': (1, .50, .20), 'R': (1, .16, .08), 'C': (.12, .78, .85)}
MUSGO = (.30, .46, .20)
FACHADAS = [('revoque', (.36, .56, .56)), ('revoque', (.80, .56, .34)), ('revoque', (.62, .34, .30)), ('ladrillo', (1, .92, .86)), ('ladrillo', (.7, .8, .84)), ('pintado', (.42, .52, .56)), ('revoque', (.70, .68, .56)), ('hormigon', (.84, .92, .92))]

def prepara(t):
    """las cajas llegan hondo para chocar; aquí se recortan un poco bajo el agua"""
    return [[c[0], max(c[1], HONDO), *c[2:]] if c[6].get('papel') in ('fachada', 'pantalla') else c for c in t['cajas']]

# ---------- piezas ----------
def piel(M, A, mat, tinte, grupo='pbr'):
    """manto entre secciones: A[i][j] puntos, mira hacia donde gira i×j"""
    n, m = len(A), len(A[0]); L = sum(math.dist(A[i][0], A[i+1][0]) for i in range(n-1)); W = sum(math.dist(A[0][j], A[0][j+1]) for j in range(m-1)) or 1; r = M.rect(L, W, .7)
    from texturas import CAPAS, METROS
    k = METROS[mat]
    for i in range(n-1):
        for j in range(m-1):
            q = [A[i][j], A[i+1][j], A[i+1][j+1], A[i][j+1]]; a = [q[2][e]-q[0][e] for e in range(3)]; b = [q[3][e]-q[1][e] for e in range(3)]; nn = cruz(a, b)
            if sum(v*v for v in nn) < 1e-10: continue
            t = uni([q[1][e]-q[0][e] for e in range(3)]) if math.dist(q[0], q[1]) > 1e-4 else (1, 0, 0)
            uv = [(x*L/k, y*W/k) for x, y in ((i/(n-1), j/(m-1)), ((i+1)/(n-1), j/(m-1)), ((i+1)/(n-1), (j+1)/(m-1)), (i/(n-1), (j+1)/(m-1)))]
            M.quad(grupo, q, uni(nn), t, uv, [(r, x, y) for x, y in ((i/(n-1), j/(m-1)), ((i+1)/(n-1), j/(m-1)), ((i+1)/(n-1), (j+1)/(m-1)), (i/(n-1), (j+1)/(m-1)))], tinte, CAPAS.index(mat))
@entera
def farolito(M, H, x, y, z, s=1., col='R', pot=0., cae=.25):
    """farol de papel colgado de (x, y+cae, z); pot: cuánto alumbra lo de alrededor"""
    B = (H.LET['blanco'][0]+.01, H.LET['blanco'][1]+.01); c = FAROL[col]; k = 2.1 if pot else 1.7; r, h = .17*s, .40*s
    if cae: M.tubo((x, y, z), (x, y+cae, z), .008, 'lona', 3, .2, (.1, .1, .1), fino=True)
    for (a, ra), (b, rb), g in zip(((0, .55), (.28, 1.), (.72, 1.)), ((.28, 1.), (.72, 1.), (1, .55)), (.75, 1., .8)): M.tubo((x, y-h+h*a, z), (x, y-h+h*b, z), r*ra, B, 8, grupo='luz', tinte=tuple(v*k*g for v in c), r2=r*rb)
    for yy in (y-h-.035*s, y-.005): M.torno((x, yy, z), [(r*.58, 0), (r*.58, .04*s)], 'madera', 8, (.5, .22, .12), .3)
    H.halos.append([x, y-h/2, z, *c, .55*s])
    if pot: M.luz((x, y-h-.08*s, z), .5*s, .5*s, (0, -1, 0), pot, c)
def hilera(M, H, p, q, cae, paso, cols='RSR', s=1., luz=5.):
    """cuerda con faroles de p a q"""
    M.cable(p, q, cae, .012, 8); n = max(2, int(math.dist(p, q)/paso))
    for i in range(1, n):
        t = i/n; c = [p[k]+(q[k]-p[k])*t for k in range(3)]; farolito(M, H, c[0], c[1]-cae*4*t*(1-t)-.05, c[2], s, cols[i % len(cols)], luz if i % 3 == 1 else 0, .06)
def libres(H, c, k, y, m=.2):
    """tramos [a0, a1] de un lado del muelle sin nada pegado"""
    l = c['t'][2 if k in 'xX' else 0]; L = [(0, l)]
    for t in H.cubre(c, k, .5)[0]:
        if t[3] > y: L = [q for a, b in L for q in ((a, min(b, t[0]-m)), (max(a, t[2]+m), b)) if q[1]-q[0] > .6]
    return L
def lado(c, k):
    b = c['b']; o, u, l = {'X': ((b[3], 0, b[5]), (0, 0, -1), b[5]-b[2]), 'x': ((b[0], 0, b[2]), (0, 0, 1), b[5]-b[2]), 'Z': ((b[0], 0, b[5]), (1, 0, 0), b[3]-b[0]), 'z': ((b[3], 0, b[2]), (-1, 0, 0), b[3]-b[0])}[k]
    return lambda a, y, d=0.: (o[0]+u[0]*a-u[2]*d, y, o[2]+u[2]*a+u[0]*d), u, l
def poste(M, H, x, y0, z, n, y=2.95, col='S', pot=15.):
    """poste de farol parado fuera del borde; n: hacia adentro"""
    M.tubo((x, y0, z), (x, y+.18, z), .055, 'acero', 8, r2=.04); M.torno((x, y0, z), [(.12, 0), (.12, .3), (.07, .42)], 'acero', 8); X, Z = x+n[0]*.55, z+n[2]*.55
    M.tubo((x, y+.1, z), (X, y+.1, Z), .022, 'acero', 6, .4); M.tubo((x, y-.3, z), (x+n[0]*.3, y+.1, z+n[2]*.3), .014, 'acero', 5, .3, fino=True); farolito(M, H, X, y-.02, Z, 1.25, col, pot, .1)
def muelle(M, c, H):
    """lo de abajo y los bordes de un piso: piedra si es ancho, pilotes si es de tablas"""
    R = H.R; b = c['b']; y = b[4]; tabla = c['tabla']; D = .12
    for k in 'xXzZ':
        F, u, l = lado(c, k); costado = k in 'xX' and c['t'][2] > 6
        if tabla:
            n = max(1, round(l/3.4)); lib = libres(H, c, k, y) if costado else []
            for i in range(n+1):
                a = min(l-.14, max(.14, l*i/n)); alto = any(q[0] <= a <= q[1] for q in lib); p = F(a, 0, .17 if alto else -.2)
                M.tubo((p[0], HONDO, p[2]), (p[0], y+.55 if alto else y-.3, p[2]), .15, 'madera', 8, .7, (.62, .58, .5), tapas=alto)
                M.torno((p[0], AGUA-.3, p[2]), [(.165, 0), (.165, .75)], 'hormigon', 8, MUSGO, .5, False)
                if alto:
                    M.torno((p[0], y+.3, p[2]), [(.175, 0), (.175, .09)], 'lona', 8, (.75, .66, .45), .3, False)
                    if i and any(q[0] <= l*(i-1)/n and a <= q[1] for q in lib): p0 = F(max(.14, l*(i-1)/n), 0, .17); M.cable((p0[0], y+.36, p0[2]), (p[0], y+.36, p[2]), .16, .022, 6, (.55, .46, .30))
            p, q = F(.1, y-1.0, -.2), F(l-.1, y-1.0, -.2); M.tubo(p, q, .11, 'madera', 6, .6, (.5, .46, .4))
        else:
            o = F(0, HONDO, -D); M.panel(o, u, (0, 1, 0), l, y-1.1-HONDO+.02, 'ladrillo', tinte=(.62, .72, .70), dens=.8); P = Panel(o, u, (0, 1, 0), l, y-1.1-HONDO, 0)
            M.panel(F(0, HONDO, -D+.02), u, (0, 1, 0), l, AGUA-HONDO+.55+R.uniform(-.1, .15), 'hormigon', tinte=MUSGO, dens=.6)
            n = max(1, round(l/2.9))
            for i in range(n+1):
                a = min(l-.2, max(.2, l*i/n)); p = F(a, HONDO, .03); M.caja(p[0], HONDO, p[2], .2, y-.35-HONDO, .2, 'madera', 'xXzZY', .5, (.45, .42, .38))
                if i < n and R.random() < .4 and costado: llanta(M, F(l*(i+.5)/n, y-1.55, .12), u)
        if not costado: continue
        for a0, a1 in libres(H, c, k, y+.5):
            a = a0+min(1.4, (a1-a0)/2); nn = (u[2], 0, -u[0])
            while a < a1-.3:
                p = F(a, 0, .2); poste(M, H, p[0], y-.9, p[2], tuple(-v for v in (-u[2], 0, u[0])), col='R' if R.random() < .25 else 'S'); a += R.uniform(6.5, 8.5)
            if not tabla and a1-a0 > 5:   # escala al agua
                a = R.uniform(a0+2, a1-2)
                for e in (-.2, .2): M.tubo(F(a+e, AGUA-.4, .09), F(a+e, y+.02, .09), .02, 'acero', 5, .4, (.8, .5, .3))
                for i in range(9): M.tubo(F(a-.2, AGUA+.1+i*.36, .09), F(a+.2, AGUA+.1+i*.36, .09), .014, 'acero', 4, .3, fino=True)
@entera
def llanta(M, c, u, r=.34):
    P = [(math.cos(t*math.pi/4)*r, math.sin(t*math.pi/4)*r) for t in range(9)]
    for (a, b), (e, f) in zip(P, P[1:]): M.tubo((c[0]+u[0]*a, c[1]+b, c[2]+u[2]*a), (c[0]+u[0]*e, c[1]+f, c[2]+u[2]*e), .10, 'lona', 6, .3, (.09, .09, .10), fino=True)
def ponton(M, c, H):
    b = c['b']; x, _, z = c['c']; w, _, d = c['t']; y = b[4]; M.caja(x, y-.16, z, w, .16, d, 'madera', tinte=(.85, .8, .7)); M.caja(x, y-.34, z, w-.3, .18, d-.3, 'acero', 'xXzZ', tinte=(.7, .4, .25))
    nx, nz = max(2, round(w/1.5)), max(1, round(d/1.6)); R = H.R
    for i in range(nx):
        for j in range(nz):
            if 0 < i < nx-1 and 0 < j < nz-1: continue
            M.torno((b[0]+w*(i+.5)/nx, HONDO, b[2]+d*(j+.5)/nz), [(.36, 0), (.36, y-.34-HONDO)], 'pintado', 10, R.choice([(.12, .34, .55), (.85, .38, .10), (.2, .42, .36)]), .5, False)
    for a in (0, 1): z0 = b[2]+.06 if a else b[5]-.06; H.neon(M, (b[0]+.2, y+.03, z0), (b[3]-.2, y+.03, z0), 'A' if a else 'C', .6)
def puesto(M, c, H):
    """puesto del mercado flotante: mesón con canastos, toldo a rayas y faroles; mira a la ruta"""
    R = H.R; b = c['b']; x, _, z = c['c']; w, h, d = c['t']; y = b[1]; s = 1 if H.hacia(x, z)[0] > x else -1; ti = R.choice([(.9, .24, .16), (.14, .5, .52), (.9, .56, .16)]); T_ = (.8, .72, .6)
    M.caja(x, y, z, w-.12, .92, d-.12, 'madera', 'xXzZ', tinte=(.7, .6, .5)); M.caja(x, y+.92, z, w, .06, d, 'madera', tinte=T_)
    for sx in (-1, 1):
        for sz in (-1, 1): M.caja(x+sx*(w/2-.07), y+.98, z+sz*(d/2-.07), .1, h-1.35, .1, 'madera', 'xXzZ', .6, T_)
    M.caja(x-s*(w/2-.1), y+.98, z, .05, h-1.5, d-.2, 'tabla', 'xXzZY', tinte=ti); n = 8; ya, yb = y+h-.02, y+h-.42; xa, xb = x-s*(w/2+.05), x+s*(w/2+.42)
    for i in range(n):   # toldo a rayas, con faldón
        z0, z1 = b[2]-.12+(d+.24)*i/n, b[2]-.12+(d+.24)*(i+1)/n; t = ti if i % 2 else (.86, .82, .72); a, e = (xa, xb) if s > 0 else (xb, xa); fa, fe = (ya, yb) if s > 0 else (yb, ya); v = uni((e-a, fe-fa, 0)); L = math.hypot(e-a, fe-fa)
        M.panel((a, fa, z1), v, (0, 0, -1), L, z1-z0, 'lona', tinte=t); M.panel((a, fa-.02, z0), v, (0, 0, 1), L, z1-z0, 'lona', tinte=tuple(q*.7 for q in t), dens=.5)
        M.panel((xb, yb-.24, z1 if s > 0 else z0), (0, 0, -s), (0, 1, 0), z1-z0, .25, 'lona', tinte=t, dens=.6)
    COS = [(.95, .5, .1), (.85, .2, .12), (.35, .62, .2), (.92, .8, .3), (.6, .3, .55)]
    for i in range(4):
        for j in range(2):
            px, pz = x+s*(w*.28-j*.62), b[2]+d*(i+.5)/4; M.torno((px, y+.98, pz), [(.22, 0), (.27, .16)], 'madera', 9, (.95, .8, .5), .5, False); t = R.choice(COS); M.torno((px, y+1.10, pz), [(.25, 0), (.17, .1), (.05, .15)], 'lona', 9, t, .5)
    for i in (.2, .8): farolito(M, H, x+s*(w/2+.2), y+h-.62, b[2]+d*i, 1.1, 'R', 7, .1)
    M.luz((x, y+h-.5, z), w*.6, d*.7, (0, -1, 0), 26, FAROL['S']); M.caja(x, y+h-.44, z, .12, .05, d*.7, 'plancha', tinte=(1.5, 1.2, .8), fino=True); H.halos.append([x, y+h-.6, z, *FAROL['S'], .9]); H.vapor.append([x, y+1.3, z, .35])
def casa(M, c, k, P, H):
    """lo que se suma a una fachada: verdín en la línea del agua, balcones y faroles en ménsulas"""
    R = H.R; b = c['b']; Y0 = b[1]; W = P.w
    if Y0 < AGUA: M.liston(P, W/2, 0, W, AGUA-Y0+.5+R.uniform(0, .25), 0, .03, 'hormigon', 'u', .5, MUSGO)
    if W < 3: return
    a = .2
    while a < W-.9 and Y0 < AGUA: M.calco(P, a, AGUA-Y0+.4, .8, 1.4, H.CAL['hollin'], sale=.008); a += R.uniform(1.1, 2.4)
    tap, pis = H.cubre(c, k)
    if not pis: return
    ok = lambda a0, y0, a1, y1: a0 > .1 and a1 < W-.1 and y1 < P.h and not any(a0 < t[2] and a1 > t[0] and y0+Y0 < t[3] and y1+Y0 > t[1] for t in tap)
    for p in pis:
        y = p[2]-Y0; a = p[0]+R.uniform(.8, 2)
        while a < p[1]-.4:
            if ok(a-.25, y+2.4, a+.25, y+3.1): q = P.p(a, y+3.02, .5); M.tubo(P.p(a, y+3.02, 0), P.p(a, y+3.02, .55), .02, 'madera', 5, .4, (.6, .4, .3)); farolito(M, H, q[0], q[1]-.12, q[2], 1.15, 'R' if R.random() < .7 else 'S', 11 if R.random() < .75 else 0, .12)
            a += R.uniform(2.6, 4.2)
        for f in range(1, 4):   # balcones de madera
            yy = y+f*2.9+.02; a = p[0]+R.uniform(.6, 3)
            while a < p[1]-2.6:
                l = R.uniform(1.9, 2.8)
                if yy+1.05 < P.h-.2 and R.random() < .5 and ok(a, yy-.1, a+l, yy+1): balcon(M, P, a, yy, l, R.choice([(.62, .2, .12), (.2, .4, .38), (.6, .48, .34)]), H)
                a += l+R.uniform(1.2, 4)
@entera
def balcon(M, P, a, y, l, t, H):
    M.liston(P, a+l/2, y-.1, l, .1, 0, .6, 'madera', tinte=t); M.liston(P, a+l/2, y+.82, l, .07, .54, .6, 'madera', 'udlr', .5, t); n = max(3, int(l/.26))
    for i in range(n+1): M.liston(P, a+.03+(l-.06)*i/n, y, .035, .82, .555, .585, 'madera', 'lr', .3, t, fino=True)
    for e in (a+.03, a+l-.03): M.tubo(P.p(e, y+.85, .57), P.p(e, y+.85, 0), .028, 'madera', 4, .4, t)
    for e in (a+.2, a+l-.2): M.tubo(P.p(e, y-.55, .0), P.p(e, y-.08, .45), .035, 'madera', 5, .4, t)
    if H.R.random() < .55: M.liston(P, a+l*.3, y+.02, .5, .24, .2, .45, 'pintado', tinte=(.7, .35, .2), fino=True); M.torno(P.p(a+l*.3, y+.26, .33), [(.12, 0), (.26, .16), (.05, .42)], 'lona', 7, (.16, .4, .14), .4)

# ---------- de dónde cuelgan las argollas ----------
def grua(M, H, x, y, z, s):
    """grúa de muelle parada en el agua, al lado s; la argolla cuelga de la punta"""
    X = x+s*8.6; A = (.92, .58, .10); Y = y+1.75; K = dict(tinte=A, dens=.7)
    M.caja(X, HONDO, z, 2.6, AGUA+.75-HONDO, 2.6, 'hormigon', tinte=(.8, .84, .8)); M.torno((X, AGUA+.75, z), [(.95, 0), (.95, .5), (.7, .6)], 'acero', 14)
    for a in (-.45, .45):
        for b in (-.45, .45): M.caja(X+a, AGUA+1.3, z+b, .13, Y-AGUA-1.3, .13, 'pintado', 'xXzZ', **K)
    k = AGUA+1.3
    while k < Y-1.: 
        for b in (-.45, .45): M.tubo((X-.45, k, z+b), (X+.45, k+1, z+b), .035, 'pintado', 5, .5, A)
        for a in (-.45, .45): M.tubo((X+a, k+1, z-.45), (X+a, k, z+.45), .035, 'pintado', 5, .5, A); 
        k += 1
    M.caja(X, Y-.1, z, 1.3, .25, 1.3, 'acero'); M.caja(X+s*.9, Y+.15, z, 2.6, 1.1, 1.2, 'pintado', tinte=A); M.caja(X+s*2.5, Y+.05, z, .9, 1.3, 1.5, 'hormigon'); P = M.panel((X-s*.35, Y+.4, z-s*-.6), (0, 0, -s*-1), (0, 1, 0), 1.2, .8, 'plancha') if 0 else None
    l0, l1 = x-s*.7, X-s*.4; W = abs(l1-l0); m = (l0+l1)/2
    for b, yy, g in ((-.28, .15, .10), (.28, .15, .10), (0, .75, .12)): M.caja(m, Y+yy, z+b, W, g, g, 'pintado', **K)
    n = int(W/.75)
    for i in range(n):
        a, e = l0+(l1-l0)*i/n, l0+(l1-l0)*(i+1)/n; c = (a+e)/2
        for b in (-.28, .28): M.tubo((a, Y+.2, z+b), (c, Y+.8, z), .024, 'pintado', 4, .4, A); M.tubo((c, Y+.8, z), (e, Y+.2, z+b), .024, 'pintado', 4, .4, A)
    M.tubo((X, Y+2.6, z), (l0+s*.6, Y+.85, z), .02, 'acero', 4, .3); M.tubo((X, Y+2.6, z), (X+s*2.4, Y+1.2, z), .02, 'acero', 4, .3); M.tubo((X, Y+1.2, z), (X, Y+2.7, z), .06, 'pintado', 6, .5, A)
    H.neon(M, (l0, Y+.1, z+.36), (l1, Y+.1, z+.36), 'C', 1.1, (0, 0, 1)); cadena(M, x, y, Y+.1, z); H.halos.append([X, Y+2.8, z, 1, .06, .03, -.6]); foco(M, H, x+s*1.2, Y+.08, z)
def cadena(M, x, y, Y, z):
    M.torno((x, Y-.32, z), [(.13, 0), (.16, .1), (.16, .3)], 'acero', 8); yy = y+.52; i = 0
    while yy < Y-.3: M.caja(x, yy, z, .07 if i % 2 else .02, .11, .02 if i % 2 else .07, 'acero', 'xXzZ', .3); yy += .1; i += 1
def foco(M, H, x, y, z):
    M.torno((x, y-.26, z), [(.2, 0), (.14, .14), (.05, .26)], 'plancha', 10, (.25, .3, .3)); Q = Panel((x-.12, y-.27, z-.12), (1, 0, 0), (0, 0, 1), .24, .24, 0); M.letra(Q, 0, 0, .24, .24, H.LET['blanco'], 0, (3.4, 4.4, 4.6)); M.luz((x, y-.32, z), .5, .5, (0, -1, 0), 60, (.55, .95, 1)); H.halos.append([x, y-.36, z, .5, .95, 1, 1.1])
def cruza(M, H, x, y, z):
    """la argolla cuelga de un cable entre dos torres de madera"""
    Y = y+1.9; T_ = (.6, .52, .44)
    for s in (-1, 1):
        X = x+s*8.4
        for a in (-.7, .7): M.tubo((X+a, HONDO, z), (X+a*.25, Y+.5, z), .15, 'madera', 8, .7, T_, .11); M.torno((X+a*.98, AGUA-.3, z), [(.17, 0), (.17, .7)], 'hormigon', 8, MUSGO, .5, False)
        for f in (.25, .5, .75): yy = AGUA+(Y-AGUA)*f; ww = .7-.52*(yy-HONDO)/(Y+.5-HONDO); M.caja(X, yy, z, ww*2, .12, .1, 'madera', tinte=T_, dens=.5)
        H.neon(M, (X-s*.3, AGUA+1.2, z+.2), (X-s*.3, Y, z+.2), 'C', .8, (0, 0, 1)); poste_ = (X-s*.45, Y-.5, z); farolito(M, H, *poste_, 1.3, 'S', 14, .3); M.cable((X, Y+.45, z), (X+s*7, AGUA-.3, z), .2, .02, 6)
        H.halos.append([X, Y+.8, z, 1, .06, .03, -.7])
    for e in (0, .16): M.cable((x-8.4, Y+.4+e, z), (x+8.4, Y+.4+e, z), .42, .024, 12)
    cadena(M, x, y, Y+.02, z)
    for a in (-5.6, -2.8, 2.8, 5.6): t = (a+8.4)/16.8; farolito(M, H, x+a, Y+.4-.42*4*t*(1-t)-.05, z, .9, 'R', 0, .05)

# ---------- la ciudad en el agua ----------
@entera
def bote(M, H, x, z, g, l=4.2, col=(.2, .42, .4), luz=True):
    y = AGUA; c, q = math.cos(g), math.sin(g); T = lambda a, h, b: (x+a*c+b*q, y+h, z-a*q+b*c); S = [(-.5, .52, .52, .5), (-.3, .62, .46, .42), (0, .66, .44, .40), (.3, .5, .5, .46), (.5, .04, .78, .7)]   # (largo, manga, borda, fondo)
    out = [[T(a*l, -.25, -m*.6), T(a*l, h, -m)] for a, m, h, f in S]; piel(M, out, 'madera', col); piel(M, [[T(a*l, h, m), T(a*l, -.25, m*.6)] for a, m, h, f in S], 'madera', col)
    piel(M, [[T(a*l, h, -m), T(a*l, .1, -m*.7), T(a*l, .1, m*.7), T(a*l, h, m)] for a, m, h, f in S], 'madera', (.7, .55, .4)); piel(M, [[T(-.5*l, h, m) for m in (.52, -.52)] for h in (-.25, .52)], 'madera', col)
    for a in (-.25, .1): p = T(a*l, .34, 0); M.caja(p[0], p[1], p[2], .3, .05, 1.2, 'madera', giro=g, fino=True)
    if luz: p = T(-.42*l, .5, 0); M.tubo(p, (p[0], p[1]+1.5, p[2]), .025, 'madera', 5, .4); farolito(M, H, p[0], p[1]+1.35, p[2], .95, 'S', 8, .1)
def bricola(M, H, x, z, R):
    for i in range(3): a = i*2.09+R.random(); M.tubo((x+math.cos(a)*.42, HONDO, z+math.sin(a)*.42), (x+math.cos(a)*.1, AGUA+2.2+R.uniform(-.3, .4), z+math.sin(a)*.1), .12, 'madera', 7, .6, (.6, .54, .46), tapas=True)
    M.torno((x, AGUA+1.5, z), [(.3, 0), (.28, .16)], 'acero', 8, tapa=False); H.halos.append([x, AGUA+2.75, z, 1, .3, .06, -.5])
def farolroto(M, H, x, z, R):
    """farol de calle hundido, inclinado, que todavía alumbra"""
    a = R.uniform(-.35, .35); e = R.uniform(-.3, .3); p, q = (x, HONDO, z), (x+a*4, AGUA+R.uniform(2.4, 3.8), z+e*4); M.tubo(p, q, .085, 'acero', 8, .6, (.5, .6, .56), .06); g = R.random()*6.28; r = (q[0]+math.cos(g)*.9, q[1]+.25, q[2]+math.sin(g)*.9)
    M.tubo(q, r, .045, 'acero', 6, .5, (.5, .6, .56)); M.torno((r[0], r[1]-.3, r[2]), [(.22, 0), (.16, .16), (.05, .3)], 'plancha', 10, (.3, .4, .38)); farolito(M, H, r[0], r[1]-.2, r[2], .9, 'S', 16, 0)
def letrero(M, H, x, z, R):
    """señal de calle asomada: lo que queda de la avenida"""
    s = 1 if H.hacia(x, z)[0] > x else -1; y = AGUA+R.uniform(.7, 1.3)
    for e in (-1.1, 1.1): M.tubo((x, HONDO, z+e), (x, y+1.15, z+e), .06, 'acero', 6, .5)
    M.caja(x, y, z, .08, 1.1, 3.4, 'pintado', tinte=(.05, .28, .22)); P = Panel((x+s*.05, y, z+s*1.7), (0, 0, -s), (0, 1, 0), 3.4, 1.1, 0); puerto.texto(M, P, 1.7, .36, .42, R.choice(('CENTRAL', 'CORONA', 'NIMBO')))
    M.luz((x+s*.6, y+1.3, z), .3, 2.6, uni((-s, -.7, 0)), 9, (.8, .95, 1))
def techobus(M, H, x, z, R):
    l = 8.6; M.caja(x, HONDO, z, 2.5, AGUA+.55-HONDO, l, 'pintado', tinte=(.95, .62, .1), giro=R.uniform(-.25, .25)); M.caja(x, AGUA+.55, z-1.5, 1., .2, 1.4, 'plancha'); H.halos.append([x, AGUA+.75, z+3.6, 1, .45, .06, -.9])
def inclinada(M, H, x, z, s, R):
    """torre que se está yendo de lado; s: hacia qué lado queda la ruta"""
    g = -s*R.uniform(.12, .2); c, q = math.cos(g), math.sin(g); T = lambda a, h, b: (x+a*c-h*q, HONDO-2+a*q+h*c, z+b); w, d, h = R.uniform(9, 12), R.uniform(9, 13), R.uniform(14, 26); V = lambda *v: uni([T(*v)[i]-T(0, 0, 0)[i] for i in range(3)]); mat, ti = R.choice(FACHADAS)
    U = V(0, 1, 0); caras = [(T(s*w/2, 0, s*d/2), (0, 0, -s), U, d), (T(-w/2, 0, d/2), V(1, 0, 0), U, w), (T(w/2, 0, -d/2), V(-1, 0, 0), U, w)]
    for i, (o, u, v, l) in enumerate(caras):
        P = M.panel(o, u, v, l, h, mat, tinte=ti, dens=.35); n = int(l/2.5)
        for f in range(1, int(h/2.9)):
            M.liston(P, l/2, f*2.9-.2, l, .16, 0, .1, 'tabla', 'ud', .3)
            for j in range(n):
                on = R.random() < .45; M.pieza(P, (l-n*2.5)/2+j*2.5+.55, f*2.9+.5, 1.4, 1.4, tinte=(R.uniform(.3, .8) if on else 0., R.random(), R.random()), hondo=-.02)
        if i == 0: k = H.elige('v', 0); ww = 1.8; M.letra(P, l-ww-.5, h-ww*4.33-1, ww, ww*4.33, H.LET[k], .3, (1.4, 1.4, 1.4)); M.caja(*P.p(l-ww/2-.5, h-ww*4.33-1.1, .14), .28, .01, .01, 'acero', fino=True); H.halos.append([*P.p(l-ww/2-.5, h-5, .6), *H.COL[k[-1]], 1.2])
    M.panel(T(-w/2, h, d/2), V(1, 0, 0), (0, 0, -1), w, d, 'techo', dens=.3); H.antena(M, *T(0, h-.2, 0), 5)
def alrededor(M, H, T):
    """casas hundidas hasta el primer piso a los dos lados, y lo que asoma del agua"""
    R = H.R; L = T['L']; dx = T['dx']; C = H.C; D = T.get('datos') or {}; quieto = []
    for a in D.get('argolla') or []: (grua(M, H, a['x']+dx, a['y'], a['z'], a['brazo']) if a['brazo'] else cruza(M, H, a['x']+dx, a['y'], a['z'])); quieto += [(a['x']+dx+a['brazo']*8.6 if a['brazo'] else a['x']+dx+e, a['z'], 4.5) for e in (-8.4, 8.4)]
    for a in D.get('barca') or []: quieto.append((a['x']+dx, a['z'], 5.5))
    for q in T.get('sitios') or []:
        if 'b' in q['t'] and 'sale' in q: s = q['sale']; quieto += [(q['x']+dx+(s[0]-q['x'])*f, q['z']+(s[2]-q['z'])*f, 3.) for f in (0, .4)]
    def cabe(x, z, w, d, m=1.): return -L+d/2+.6 < z < -d/2-.6 and all(math.hypot(max(0, abs(x-a)-w/2), max(0, abs(z-b)-d/2)) > r for a, b, r in quieto) and not any(q['b'][0] < x+w/2+m and q['b'][3] > x-w/2-m and q['b'][2] < z+d/2+m and q['b'][5] > z-d/2-m for q in C)
    casas = []
    for s in (-1, 1):
        z = -R.uniform(.8, 3); torcida = R.random() < .8
        while z > -L+7:
            d = R.uniform(8, 14); d = min(d, L+z-.8); w = R.uniform(9, 12); zc = z-d/2; z -= d+R.uniform(1.2, 4.5); rx = H.hacia(dx, zc)[0]; x = rx+s*(R.uniform(18.5, 22)+w/2)
            for _i in range(6):   # que ninguna parte de la ruta le quede cerca
                if min(H.cerca(x-s*w/2, zc+e*d/2)[0] for e in (-1, 0, 1)) > 17: break
                x += s*3
            if not cabe(x, zc, w, d): continue
            if torcida and R.random() < .3: torcida = False; inclinada(M, H, x+s*3, zc, -s, R); continue
            up = R.uniform(.6, 3) if R.random() < .3 else R.uniform(5, 14) if R.random() < .8 else R.uniform(18, 32); b = [x-w/2, HONDO, zc-d/2, x+w/2, up, zc+d/2]; c = dict(b=b, p='fachada', m={}, i=-1, c=[x, (HONDO+up)/2, zc], t=[w, up-HONDO, d]); mat, ti = R.choice(FACHADAS); k = 'X' if s < 0 else 'x'; casas.append(c)
            for kk in (k, 'z', 'Z'): P = H.fachada(M, c, kk, mat, ti, 0); casa(M, c, kk, P, H); P0 = P if kk == k else P0
            H.techoalto(M, c, 0); H.torres.append([x, HONDO, zc, w-.02, 40, d-.02, R.random(), .4+R.random()*.5]); H.torres.append([x, up-.02, zc, w-.06, up-HONDO, d-.06, R.random(), .4+R.random()*.5])
            if up > 5 and R.random() < .75:
                if R.random() < .5: H.letv(M, P0, R.uniform(1, d-1), up-HONDO-4.6-R.uniform(0, 1), H.elige('v', 0), 4.2, 1.6)
                else: ww = min(d-1, R.uniform(4.5, 7)); H.leth(M, P0, d/2, up-HONDO-2, H.elige('h', 0), ww, 1.6)
            if R.random() < .7 and up > 2.5:   # luz de la casa sobre el agua
                q = P0.p(R.uniform(2, d-2), 3.1, .5); farolito(M, H, *q, 1.4, R.choice('RSS'), 16, .2)
    # cuerdas de faroles de orilla a orilla, por encima de cualquier columpio
    z = -R.uniform(8, 14)
    while z < 0 and z > -L+5:
        A = [next((c for c in casas if c['c'][0]*s > dx*s and c['b'][2]+1 < z < c['b'][5]-1 and c['b'][4] > 4), None) for s in (-1, 1)]
        if all(A): a, b = A; hilera(M, H, (a['b'][3]+.1, max(13., a['b'][4]-1) if a['b'][4] > 13.5 else a['b'][4]+.2, z), (b['b'][0]-.1, max(13., b['b'][4]-1) if b['b'][4] > 13.5 else b['b'][4]+.2, z+R.uniform(-2, 2)), 1., 1.7, R.choice(('RSR', 'RRC', 'SSR')), 1.5, 9) if min(a['b'][4], b['b'][4]) > 11.5 else None
        z -= R.uniform(9, 16)
    COSAS = [(bricola, .8, .8), (farolroto, 1.4, 1.4), (bote, 4.2, 4.2), (letrero, .6, 3.6), (bote, 4.2, 4.2), (bricola, .8, .8), (farolroto, 1.4, 1.4), (techobus, 4, 9)]
    n = 0
    for i in range(160):
        f, w, d = COSAS[n % len(COSAS)]; z = -R.uniform(2, L-2); rx = H.hacia(dx, z)[0]; x = rx+R.choice((-1, 1))*R.uniform(4.5, 17.5)
        if not cabe(x, z, w, d, .5) or H.cerca(x, z)[0] < (5 if f is bote else 7) or any(c['b'][0]-.5 < x+w/2 and c['b'][3]+.5 > x-w/2 and c['b'][2]-.5 < z+d/2 and c['b'][5]+.5 > z-d/2 for c in casas): continue
        bote(M, H, x, z, R.random()*6.28, R.uniform(3.6, 4.8), R.choice([(.2, .42, .4), (.7, .24, .14), (.8, .62, .3), (.24, .3, .42)]), R.random() < .7) if f is bote else f(M, H, x, z, R); quieto.append((x, z, max(w, d)/2+2.2)); n += 1
        if n >= L/6: break
