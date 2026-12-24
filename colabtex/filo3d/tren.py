"""El nivel del tren (T['tren']): vagones, locomotora y la vía que pasa hacia atrás.
La vía es un tramo de LARGO metros que el juego repite y corre; por eso va en su
propia malla (`via=True`), con su propia luz. Cerca de la vía no se usan ámbar,
celeste ni magenta: son la seña de los pórticos que hieren (moviles.js)."""
import math
LARGO = 80.
ROJO, VERDE = (.62, .10, .08), (.16, .30, .27)
def vagon(M, c, H, n):
    """n: cuántos vagones van antes; da color y número. El techo queda a ras de la caja: sus relieves no pasan de 2 cm"""
    R = H.R; b = c['b']; x, _, z = c['c']; w, h, d = c['t']; y = b[4]; hundido = y < -.5; angosto = w < 4; col = (ROJO, VERDE, (.30, .32, .35), (.55, .42, .16))[n % 4]
    T_ = M.panel((b[0], y, b[5]), (1, 0, 0), (0, 0, -1), w, d, 'rombo' if hundido or angosto else 'plancha', tinte=(.62, .64, .66) if not hundido else (.5, .5, .5)); c['P'] = T_
    k = .6
    while k < d-.3:   # costillas y remaches del techo
        M.caja(x, y-.03, b[5]-k, w, .048, .07, 'acero', 'XxYZz', .7); k += 1.5 if not hundido else 2.4
    for s in (-1, 1): M.caja(x+s*(w/2-.06), y-.05, z, .12, .07, d, 'acero', 'XxYZz', .8)
    for zz in (b[2]+.10, b[5]-.10): H.neon(M, (b[0]+.3, y+.03, zz), (b[3]-.3, y+.03, zz), 'B', .16, r=.014, br=.9)   # el borde, para medir el salto entre vagones
    for _ in range(int(d/4)): a, e = R.uniform(.3, w-1.9), R.uniform(.5, d-2.5); M.calco(T_, a, e, 1.5, 1.4, H.CAL['mancha'], giro=R.uniform(0, 6))
    M.calco(T_, w/2-.8, d/2-.4, 1.6, .85, H.CAL['flecha'], giro=math.pi/2, tinte=(.8, .8, .8))
    if angosto:       # estanque: la pasarela va encima de un cilindro acostado
        r = 1.5; M.tubo((x, y-r-.12, b[2]+.3), (x, y-r-.12, b[5]-.3), r, 'chapa', 22, tinte=(.62, .64, .66)); M.disco((x, y-r-.12, b[5]-.3), (0, 0, 1), r, 'chapa', 22, (.6, .6, .6)); M.disco((x, y-r-.12, b[2]+.3), (0, 0, -1), r, 'chapa', 22, (.6, .6, .6))
        for i in range(5): zz = b[2]+2+(d-4)*i/4; M.tubo((x, y-r-.12, zz-.06), (x, y-r-.12, zz+.06), r+.03, 'acero', 22)
        for s in (-1, 1): M.caja(x+s*(w/2-.03), y-.16, z, .06, .16, d, 'pintado', tinte=(.9, .2, .12))
    else:
        for k in 'xX':
            W, P0 = d, None; hoy = []; paso = 1.9; m = int((W-2.4)/paso)
            if not hundido and h > 3: hoy = [(1.2+(W-2.4-m*paso)/2+i*paso+.2, h-1.75, 1.2+(W-2.4-m*paso)/2+i*paso+1.7, h-.75) for i in range(m) if i % 5 != 2]
            P = H.cara(M, c, k, 'pintado', tuple(v*1.5 for v in col), hoyos=hoy)
            for a0, y0, a1, y1 in hoy:
                M.pieza(P, a0, y0, a1-a0, y1-y0, R.choice((4, 11, 3, 13)), tinte=(R.uniform(.5, .95), R.uniform(0, .5), R.random()), hondo=.07)
                for aa, bb, ww, hh in ((a0, y0-.05, a1-a0, .05), (a0, y1, a1-a0, .05)): M.liston(P, (a0+a1)/2, bb, a1-a0+.1, hh, 0, .03, 'acero', 'ud', .5, fino=True)
            M.liston(P, W/2, h-2.15, W, .22, 0, .015, 'plancha', 'ud', .8, (1.1, 1.05, .95)); M.liston(P, W/2, h-.14, W, .14, 0, .06, 'acero', 'ud', .8)
            for i in range(int(W/3)): M.calco(P, .3+i*3., h-1.9, .8, 1.7, H.CAL[R.choice(('hollin', 'oxido'))])
            for i in range(2): a = R.uniform(1, W-5); M.calco(P, a, .5, 3.2, .82, H.CAL[f'g{R.randrange(4)}'])
        for k in 'zZ':
            P = H.cara(M, c, k, 'chapa', col); e = P.p(P.w/2, h-2.3, .05); M.caja(e[0], e[1], e[2], 1., 2.0, .08, 'plancha', tinte=(.3, .3, .32))
    # abajo: bastidor, ruedas y enganche con su fuelle
    y1 = -3.35 if not hundido else b[1]-.1; M.caja(x, -3.75, z, min(w, 3), .4, d-.6, 'acero', 'xXzZ')
    for q in (b[2]+3, b[5]-3):
        M.caja(x, -4.35, q, 2.4, .5, 3.4, 'acero', 'xXzZ')
        for zz in (q-1.1, q+1.1):
            for s in (-1, 1): M.tubo((x+s*.95, -4.42, zz), (x+s*1.15, -4.42, zz), .46, 'acero', 14, tapas=True); M.disco((x+s*.95, -4.42, zz), (-s, 0, 0), .46, 'acero', 14)
    if d > 20: M.caja(x, -3.4, b[2]-1, 1.4, 1.5 if hundido else 2.4, 2.1, 'lona', 'xXYy', tinte=(.10, .10, .11))
def carro(M, c, vias):
    """lo que lleva un muro: una viga con ruedas sobre su vía y brazos hasta el pie. Se ve por debajo de donde se corre"""
    b = c['b']; x, _, z = c['c']; d = c['t'][2]; v = min(vias, key=lambda q: abs(q-x)); y = b[1]
    M.caja(v, -4.05, z, .5, .5, d-1, 'acero', 'xXYyzZ')
    n = int(d/4)
    for i in range(n+1):
        zz = b[2]+.8+(d-1.6)*i/n; a, e = sorted((v, x)); M.caja((a+e)/2, y-.32, zz, e-a+.8, .3, .22, 'acero', 'xXYyzZ'); M.tubo((v, -3.7, zz), (x, y-.2, zz), .06, 'acero', 6)
    for q in (b[2]+3, b[5]-3):
        M.caja(v, -4.35, q, 2.4, .5, 3.4, 'acero', 'xXYzZ')
        for zz in (q-1.1, q+1.1):
            for s in (-1, 1): M.tubo((v+s*.95, -4.42, zz), (v+s*1.15, -4.42, zz), .46, 'acero', 14, tapas=True); M.disco((v+s*.95, -4.42, zz), (-s, 0, 0), .46, 'acero', 14)
def cabina(M, c, H):
    b = c['b']; x, _, z = c['c']; w, h, d = c['t']; y = b[1]; S = M.caja(x, y, z, w-.04, h-.02, d-.04, 'pintado', tinte=(.95, .16, .12)); M.caja(x, y+h-.05, z, w+.1, .06, d+.1, 'acero')
    for k in 'xXzZ': P = S[k]; M.caja(*(P.p(P.w/2, h*.42, .0)), .02, .02, .02, 'acero'); M.pieza(P, .3, h*.45, P.w-.6, h*.40, 13, tinte=(.7, .2, .3), hondo=-.03); M.liston(P, P.w/2, h*.28, P.w, .1, 0, .02, 'plancha', 'ud', .6, (1.2, 1.2, 1.1))
    f = b[2]-.06   # faros hacia adelante
    for s in (-1, 1): M.tubo((x+s*.9, y+.35, f), (x+s*.9, y+.35, f-.1), .17, (H.LET['blanco'][0]+.01, H.LET['blanco'][1]+.01), 12, grupo='luz', tinte=(4, 4, 4)); H.halos.append([x+s*.9, y+.35, f-.2, .9, .95, 1, 1.4])
    M.luz((x, y+.4, f-.2), 2., .3, (0, 0, -1), 60, H.COL['B'])
def via(M, H, vias):
    """tramo de z 0 a −LARGO: viaducto, rieles, postes con luz y los edificios que pasan.
    Pasa por todo el recorrido: nada puede entrar donde están el tren, los pórticos o quien juega"""
    R = H.R; L = LARGO; x0, x1 = vias[0]-6.3, vias[-1]+6.3; xm = (x0+x1)/2; Y = -5.3
    M.panel((x0, Y, 0), (1, 0, 0), (0, 0, -1), x1-x0, L, 'hormigon', tinte=(.7, .7, .74))
    for x in (x0-9, x1): M.panel((x, -16.4, 0), (1, 0, 0), (0, 0, -1), 9, L, 'techo', tinte=(.6, .6, .64), dens=.3)   # la calle, abajo: sin ella se ve cielo entre la vía y los edificios
    for s, x in ((-1, x0), (1, x1)):
        M.caja(x, Y-1.6, -L/2, .35, 2.5, L, 'hormigon', 'xXY'); M.caja(x-s*.19, Y+.62, -L/2, .03, .1, L, 'acero', 'xXY')
        for i in range(8): M.calco(H.pan((x-s*.18, Y-.0, -i*10. if s > 0 else -(i+1)*10.), s), 1.+R.random()*5, .0, 1.2, .85, H.CAL[R.choice(('hollin', 'oxido', 'mancha'))])
    for v in vias:
        for i in range(int(L/.8)): M.caja(v, Y, -.4-i*.8, 2.5, .14, .26, 'tabla' if i % 9 else 'madera', 'xXYZz', .6)
        for s in (-1, 1): M.caja(v+s*.75, Y+.14, -L/2, .09, .15, L, 'acero', 'xXY', 1.)
    # postes cada 20 m: su luz barre el techo del tren (materiales.js la repite con uFarol)
    for i in range(4):
        z = -10.-20*i
        for s, x in ((-1, x0-.6), (1, x1+.6)):
            M.tubo((x, Y-1, z), (x, 6.4, z), .11, 'acero', 8, r2=.07); M.tubo((x, 6.3, z), (x-s*1.1, 6.7, z), .05, 'acero', 6); X = x-s*1.2; M.caja(X, 6.62, z, .9, .1, .3, 'plancha', dens=.7)
            M.tubo((X-.38, 6.59, z), (X+.38, 6.59, z), .045, (H.LET['blanco'][0]+.01, H.LET['blanco'][1]+.01), 6, grupo='luz', tinte=(2.6, 2.9, 3.)); M.luz((X, 6.52, z), .8, .25, (0, -1, 0), 34, H.COL['B'], 0)
            for yy, xx in ((5.2, x), (4.7, x), (3.9, x)): M.cable((xx, yy, z), (xx, yy, z-20), .35, .016, 5)
    # edificios a los dos lados, bajos: se corre mirando los techos
    i = 0
    for s, xb in ((-1, x0-4.2), (1, x1+4.2)):
        z = 0.
        while z > -L+4:
            l = min(R.uniform(13, 21), L+z); l = L+z if L+z-l < 8 else l; hon = R.uniform(9, 13); top = R.choice((-1.5, 1.2, 3.8, 6.5, 9.5)); xx = xb+s*R.uniform(0, 2.2); q = [min(xx, xx+s*hon), -17., z-l+.6, max(xx, xx+s*hon), top, z-.6]; c = dict(b=q, m={}, p='fachada', i=900+i, c=[(q[k]+q[k+3])/2 for k in range(3)], t=[q[k+3]-q[k] for k in range(3)]); i += 1
            mat, ti = R.choice(H.ESTILOS); g = sum(ti)/3; ti = tuple(g+(v-g)*.4 for v in ti)   # pintura deslavada: el costado recibe solo luz del cielo y un muro rojo se veía plano
            k = 'X' if s < 0 else 'x'; P = H.fachada(M, c, k, mat, ti, 0); H.techoalto(M, c, 0)
            for kk in 'zZ': H.cara(M, c, kk, mat, ti, dens=.5)
            pega = lambda v: 7. if v > -1 or v < 1-L else 3.5   # lejos del canto, y más en el empalme: el tramo vecino lleva los letreros de otro color
            z0, z1 = P.p(0, 0, 0)[2], P.p(P.w, 0, 0)[2]; lo, hi = pega(z0), P.w-pega(z1); lo, hi = (lo, hi) if lo < hi else (P.w/2, P.w/2); puestos = []
            for _ in range(R.randint(1, 2)):
                K = [n for n in H.LET if n[0] == 'v' and n[1:-1].isdigit() and n[-1] in 'VRLB']; a = lo+(hi-lo)*R.random(); q = (17+min(top-3.6, R.uniform(-3.5, 2)), R.choice(K), R.uniform(3, 4.4), 1.3)
                if all(abs(a-o) > 1.6 for o in puestos): puestos.append(a); H.letv(M, P, a, *q)
            z -= l
