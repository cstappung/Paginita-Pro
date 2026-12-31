"""Los seis enemigos del Balneario. python bichos.py ahogado|cangrejo|erizo|pulpo|buzo|almirante|gorros [lado]
En metros, mirando a +z y parados en y = 0."""
import sys
from esculpe import *
import pieles as pi

def dientes(b, h, borde, c, sentido, n, desde, hasta, largo, mat='diente', gr=.017, meter=.02, sem=1, g='d', centro=(0, 0)):
    r = np.random.default_rng(sem)
    for i in range(n):
        a = np.radians(desde + (hasta - desde) * (i + .5) / n + r.uniform(-3, 3)); p = borde(a); L = largo * r.uniform(.6, 1.25) * (1.25 if r.random() < .25 else 1); d = uni([-np.sin(a) * .25 + r.uniform(-.1, .1), sentido, -np.cos(a) * .25])
        b.palo(mat, h, p - d * meter, p + d * L, gr * r.uniform(.8, 1.2), .0025, g=f'{g}{h}', k=.004)

def percebes(b, h, sup, lista, sem=3, mat='percebe', esc=1.):
    r = np.random.default_rng(sem)
    for (p, n) in lista:
        n = uni(n)
        for _ in range(r.integers(3, 6)):
            q = np.asarray(p) + np.cross(n, r.normal(size=3)) * .045 * esc; R = r.uniform(.019, .036) * esc; g = f'pc{len(b.P)}'; b.tarro(mat, h, q, n + r.normal(size=3) * .15, R * .8, R * 1.2, R * .7, g=g, borde=.003); b.bola('hoyo', h, q + n * R * .95, R * .42, g=g, op='-', k=.004)

def ahogado():
    b = Bicho('ahogado'); b.sueltos = ['tapa', 'lengua', 'brazoD', 'brazoI', 'musloD', 'musloI']; C, R, H = v3(0, 1.16, 0), .405, .63; H_ = b.hueso
    H_('raiz', None, (0, .62, 0)); H_('base', 'raiz', (0, .74, 0)); H_('tapa', 'base', (0, 1.19, -.33)); H_('ojoD', 'tapa', (.15, 1.43, .29)); H_('ojoI', 'tapa', (-.155, 1.40, .31))
    H_('lengua', 'base', (0, 1.0, .12)); H_('lengua2', 'lengua', (.02, 1.075, .3)); H_('algaD', 'tapa', (.33, 1.5, .02)); H_('algaI', 'tapa', (-.33, 1.5, .02)); H_('algaT', 'tapa', (0, 1.5, -.33)); H_('boya', 'base', (.36, .78, .12))
    for s, n in ((1, 'D'), (-1, 'I')):
        H_('brazo' + n, 'base', (s * .37, 1.02, .02)); H_('codo' + n, 'brazo' + n, (s * .575, .80, 0)); H_('mano' + n, 'codo' + n, (s * .70, .555, .06)); H_('dedos' + n, 'mano' + n, (s * .735, .445, .085))
        H_('muslo' + n, 'raiz', (s * .17, .60, 0)); H_('pierna' + n, 'muslo' + n, (s * .185, .345, .025)); H_('pie' + n, 'pierna' + n, (s * .19, .085, 0))
    # la quebradura: baja adelante, sube hacia la bisagra de la nuca y va en zigzag
    dz = lambda a: .038 * (np.abs(((a * 11 / 6.2832 + .35 * np.sin(a * 3 + 1)) % 1) * 2 - 1) - .5) + .016 * np.sin(a * 7 + 2)
    corte = lambda a: 1.185 - .075 * np.cos(a) + dz(a) * (.55 + .45 * np.cos(a))
    def linea(sg, ab):
        def f(P): a = np.arctan2(P[..., 0], P[..., 2]); return sg * (P[..., 1] - corte(a) - sg * ab * (.35 + .65 * np.clip(np.cos(a), 0, 1))) * .8
        return f
    boca = lambda rr, hh: (lambda P: (np.linalg.norm((P - C) / v3(rr, hh, rr), axis=-1) - 1) * rr * .9)
    for h, sg, g in (('base', 1, 'abajo'), ('tapa', -1, 'arriba')):
        b.huevo('cascara', h, C, R, H, g=g); b.corta('carne', boca(.335, .50), C, .52, g=g, k=.012); b.corta('filo', linea(-sg, .012), C, 1.2, g=g, k=.003)
        # pulpa que forra por dentro
    b.bola('yema', 'base', (0, .93, .0), (.29, .17, .28), g='nucleo'); b.tubo('lengua', ['lengua', 'lengua', 'lengua2', 'lengua2'], [(0, .96, -.06, .085), (0, 1.03, .1, .085), (.015, 1.075, .24, .07), (.03, 1.06, .37, .052), (.045, .985, .45, .026)], g='lengua', k=.03, blando=.03)
    sup = lambda a, y, e=0: v3(np.sin(a), 0, np.cos(a)) * ((R + e) * (1 - .15 * (y - 1.16) / H - .05 * ((y - 1.16) / H) ** 2) * np.sqrt(max(0, 1 - ((y - 1.16) / H) ** 2))) + v3(0, y, 0)
    dientes(b, 'tapa', lambda a: sup(a, corte(a) + .02, -.028), C, -1, 17, -112, 112, .068, sem=4, g='da'); dientes(b, 'base', lambda a: sup(a, corte(a) - .012, -.03), C, 1, 15, -104, 104, .066, sem=9, g='db')
    # ojos: uno salido y otro hundido en su hoyo
    b.bola('hueco', 'tapa', (.15, 1.43, .34), .098, g='arriba', op='-', k=.018); b.bola('hueco', 'tapa', (-.155, 1.40, .345), .078, g='arriba', op='-', k=.014)
    b.bola('ojo', 'ojoD', (.15, 1.43, .30), .094, g='oD', dato=(.06, -.03, 1)); b.bola('ojo2', 'ojoI', (-.155, 1.40, .315), .062, g='oI', dato=(-.05, 0, 1))
    for s, x, y, z, r in ((1, .15, 1.43, .302, .092), (-1, -.155, 1.40, .322, .064)):
        for k in range(7):
            a0, a1 = np.radians([200 + k * 20 * s if False else 18 + k * 24, 18 + (k + 1) * 24]); p = lambda a: v3(x + np.cos(a) * (r + .012), y + np.sin(a) * (r + .004) * .92, z + .045 - .3 * r * abs(np.cos(a))); b.palo('piel', 'tapa', p(a0), p(a1), .019 + .006 * np.sin(k), g='par%d' % s, k=.012)
        b.tubo('piel', 'tapa', [(x - .085, y - .055, z + .03, .012), (x, y - r - .012, z + .035, .017), (x + .085, y - .055, z + .03, .012)], g='par%d' % s, k=.012)
    b.caja('cascara', 'tapa', (.14, 1.548, .315), (.105, .021, .05), R=gira(-24, 14, -17), borde=.012, g='ceja', k=.02); b.caja('cascara', 'tapa', (-.16, 1.492, .335), (.088, .018, .045), R=gira(-24, -16, 21), borde=.012, g='ceja', k=.02)
    # pelo de algas
    r = np.random.default_rng(12)
    for i in range(19):
        a = np.radians(35 + i * 290 / 18 + r.uniform(-7, 7)) if i < 16 else np.radians([-22, -30, 12][i - 16]); largo = r.uniform(.45, .95) if i < 16 else [.30, .42, .2][i - 16]; w = r.uniform(.019, .032); hb = 'algaD' if np.sin(a) > .6 else 'algaI' if np.sin(a) < -.6 else 'algaT'; pts, hs = [], []
        for q in np.linspace(0, 1, 8):
            y = 1.79 - q * largo; e = .016 + .012 * np.sin(q * 9 + i); aa = a + .16 * np.sin(q * 5 + i * 2); p = sup(aa, max(y, 1.2), e) if y > 1.2 else sup(aa, 1.2, e) + v3(np.sin(aa) * .02, y - 1.2, np.cos(aa) * .02); pts.append((*p, w * (1 - .75 * q ** 2) + .003)); hs.append('tapa' if y > 1.5 or i >= 16 else hb)
        b.tubo('alga', hs, pts, g='alga', k=.012, blando=.03)
    b.bola('alga', 'tapa', (0, 1.775, 0), (.16, .045, .15), g='alga', k=.03)
    # estrella de mar pegada a la sien y percebes
    c0, n0 = sup(np.radians(62), 1.36, .012), uni([.85, .15, .5]); E = base(n0)
    for k in range(5): a = k * 1.2566 + .3; b.palo('estrella', 'tapa', c0, c0 + E @ v3(np.cos(a) * .115, np.sin(a) * .115, -.012), .026, .007, g='estre', k=.022)
    pc = lambda a, y: (sup(np.radians(a), y, .004), v3(np.sin(np.radians(a)), .1, np.cos(np.radians(a)))); percebes(b, 'tapa', None, [pc(-70, 1.32), pc(-48, 1.62), pc(150, 1.45), pc(-140, 1.38)], 3); percebes(b, 'base', None, [pc(38, .98), pc(-150, .97), pc(-30, .99)], 5)
    # traje de baño antiguo, a rayas y con un tirante
    ruedo = lambda a: .955 + .035 * np.sin(a * 3 + .6) + .02 * np.sin(a * 8)
    b.huevo('traje', 'base', C, R, H, infla=.013, g='traje'); b.corta('traje', lambda P: P[..., 1] * 0 + (ruedo(np.arctan2(P[..., 0], P[..., 2])) - P[..., 1]) * .85, C, 1.2, g='traje')
    b.tubo('ribete', 'base', [(*(sup(a, ruedo(a), .014)), .0105) for a in np.linspace(-np.pi, np.pi, 34)], g='traje', k=.006)
    b.tubo('traje', 'base', [(*sup(np.radians(a), y, .012), .021) for a, y in ((-24, .95), (-32, 1.0), (-42, 1.05), (-54, 1.085))], g='tira', k=.02); b.bola('boton', 'base', sup(np.radians(-24), .95, .03), .02, g='bot')
    # soga a la cintura con una boya
    b.tubo('soga', 'base', [(*sup(a, .775 + .025 * np.sin(a + .6), .026), .016) for a in np.linspace(-np.pi, np.pi, 26)], g='soga', k=.004); b.tubo('soga', 'boya', [(.355, .78, .13, .013), (.40, .70, .15, .012), (.405, .62, .155, .012)], g='soga2', blando=.02); b.bola('boya', 'boya', (.41, .535, .16), (.062, .085, .062), g='boya'); b.tarro('metal', 'boya', (.408, .625, .157), (0, 1, 0), .012, .02, g='boya', k=.004)
    # brazos hinchados, manos con membrana
    for s, n in ((1, 'D'), (-1, 'I')):
        g = 'ext' + n; A, K, M = v3(s * .355, 1.03, .02), v3(s * .575, .80, 0), v3(s * .70, .555, .06); br = dict(g=g, k=.035, blando=.03)
        b.palo('piel', 'brazo' + n, A, K, .066, .047, **br); b.bola('piel', 'brazo' + n, (A + K) / 2 + v3(s * .01, .02, 0), (.062, .10, .066), R=base(K - A)[:, [0, 2, 1]], **br); b.palo('piel', 'codo' + n, K, M, .054, .04, **br); b.bola('piel', 'codo' + n, K * .62 + M * .38, (.066, .11, .07), R=base(M - K)[:, [0, 2, 1]], **br)
        b.aro('soga', 'codo' + n, K * .2 + M * .8, M - K, .047, .012, g=g + 's'); b.aro('soga', 'codo' + n, K * .28 + M * .72, M - K, .05, .012, g=g + 's')
        d = uni(M - K); X = uni(np.cross(d, [0, 0, 1])); Y = np.cross(X, d); pa = M + d * .07; b.bola('piel', 'mano' + n, pa, (.056, .072, .032), R=np.stack([X, d, Y], 1), **br)
        for k, (u, L, ab) in enumerate(((-.043, .1, -.3), (-.015, .125, -.09), (.015, .125, .1), (.043, .095, .3))):
            p0 = pa + X * u + d * .045; p1 = p0 + uni(d + X * ab + Y * .15) * L * .55; p2 = p1 + uni(d + X * ab * .7 + Y * .55) * L * .5; p3 = p2 + uni(d + Y * 1.1) * .062; b.palo('piel', 'dedos' + n, p0, p1, .0185, .0165, **br); b.palo('piel', 'dedos' + n, p1, p2, .017, .013, **br); b.palo('una', 'dedos' + n, p2 - d * .006, p3, .0115, .0015, g=g + 'u', k=.002)
        b.bola('membrana', 'dedos' + n, pa + d * .085 + Y * .006, (.058, .035, .006), R=np.stack([X, d, Y], 1), **br); q0 = pa - X * s * -.04; t1 = q0 + uni(X * -s * .9 + d * .5 + Y * .5) * .06 if False else pa + X * (-.05 if s > 0 else .05) + d * -.01; b.tubo('piel', 'mano' + n, [(*t1, .02), (*(t1 + uni(X * (-1 if s > 0 else 1) + d + Y * .7) * .05), .016), (*(t1 + uni(X * (-.6 if s > 0 else .6) + d * 1.3 + Y) * .09), .008)], **br)
        # piernas flacas con rodilla marcada
        g = 'pno' + n; br = dict(br, g=g)
        A, K, T = v3(s * .165, .64, 0), v3(s * .185, .345, .025), v3(s * .19, .085, 0); b.palo('piel', 'muslo' + n, A, K, .076, .05, **br); b.bola('piel', 'pierna' + n, K + v3(0, 0, .014), .055, **br); b.palo('piel', 'pierna' + n, K, T, .05, .034, **br); b.bola('piel', 'pierna' + n, K * .65 + T * .35 + v3(0, 0, -.018), (.05, .09, .052), **br)
        b.tarro('traje', 'muslo' + n, A * .62 + K * .38, K - A, .082, .102, .098, hueco=.016, g='panta' + n, k=.01, blando=.015); b.bola('piel', 'pie' + n, (s * .19, .075, .0), (.04, .045, .055), **br)
        if s > 0: # una aleta de buceo
            b.bola('goma', 'pie' + n, (s * .19, .055, .055), (.062, .05, .11), g='aleta', k=.03); b.caja('goma', 'pie' + n, (s * .20, .026, .235), (.105, .011, .15), R=gira(4, 4, 0), borde=.01, g='aleta', k=.035)
            for x in (-.085, 0, .085): b.palo('goma', 'pie' + n, (s * .19 + x * .4, .05, .10), (s * .20 + x * 1.05, .026, .375), .013, .009, g='aleta', k=.012)
        else:
            for k, x in enumerate((-.45, -.03, .4)): p0 = v3(s * .19 + x * .06, .04, .03); p1 = p0 + v3(np.sin(x) * .13, -.012, np.cos(x) * .13); p2 = p1 + v3(np.sin(x) * .055, -.018, np.cos(x) * .055); b.palo('piel', 'pie' + n, p0, p1, .03, .02, **br); b.palo('una', 'pie' + n, p1, p2, .015, .002, g=g + 'u', k=.002)
            b.bola('membrana', 'pie' + n, (s * .19, .03, .10), (.075, .008, .07), **br); b.palo('piel', 'pie' + n, (s * .19, .04, -.02), (s * .19, .022, -.10), .024, .01, **br)
    m = dict(cascara=pi.cascara(), filo=pi.liso('#efe4c4', .55, .002, '#c9ab74'), carne=pi.carne(), hueco=pi.carne(('#120808', '#2a1010', '#4a2018')), yema=pi.yema(.7, ('#8a9a12', '#e8d02a', '#fff08a')), lengua=pi.carne(('#4a1428', '#8a2c3c', '#b85a5a'), asp=.16), diente=pi.diente,
        ojo=pi.ojo(), ojo2=pi.ojo(('#fff2a0', '#d8c02a', '#4a4a08'), pupila=(.14, .14), luz=1.), piel=pi.piel(), membrana=pi.piel(('#5a4a3c', '#8a7a5a', '#a89a78'), vena='#5a2a2a', asp=.3), una=pi.liso('#2a2018', .3, .001, '#6a5638'), alga=pi.alga(), estrella=pi.liso('#c8502a', .7, .004, '#e08a4a', f2=30), percebe=pi.percebe, hoyo=pi.liso('#15120e', .9),
        traje=pi.tela('#a8322a', '#d9cfb0'), ribete=pi.tela('#a8322a'), boton=pi.liso('#d8c890', .3), soga=pi.soga(), boya=pi.tela('#c4442a', '#e8dcc0', .085, trama=0, asp=.4, tinte=0, sucio=.6), metal=pi.metal(), goma=pi.liso('#b88a1e', .5, .001, '#7a6a2a'))
    return b, m, dict(paso=.0088, caras=7600, lejos=1900)

def cangrejo():
    b = Bicho('cangrejo'); b.sueltos = ['dedoD', 'dedoI']; H = b.hueso; H('raiz', None, (0, .27, 0)); H('concha', 'raiz', (0, .34, -.12))
    for s, n in ((1, 'D'), (-1, 'I')):
        H('ojo' + n, 'raiz', (s * .075, .33, .17)); H('brazo' + n, 'raiz', (s * .19, .26, .14)); H('codo' + n, 'brazo' + n, (s * .37, .33, .27)); H('pinza' + n, 'codo' + n, (s * .31, .30, .43)); H('dedo' + n, 'pinza' + n, (s * .275, .335, .56))
        for k in range(3): z = (.07, -.05, -.17)[k]; H(f'pata{n}{k}', 'raiz', (s * .21, .25, z)); H(f'cani{n}{k}', f'pata{n}{k}', (s * (.40 + .02 * (k == 1)), .40, z * 1.7 + .02)); H(f'pie{n}{k}', f'cani{n}{k}', (s * (.53 + .03 * (k == 1)), .16, z * 2.1 + .03))
    b.bola('quitina', 'raiz', (0, .27, 0), (.265, .125, .225), g='c', k=.03); b.bola('quitina', 'raiz', (0, .30, .1), (.19, .09, .15), g='c', k=.04)
    for k in range(9): a = np.radians(-80 + k * 20); b.palo('espina', 'raiz', (np.sin(a) * .22, .28, np.cos(a) * .19), (np.sin(a) * .305, .295, np.cos(a) * .27), .022, .003, g='c', k=.012)
    b.bola('panza', 'raiz', (0, .20, .02), (.2, .08, .19), g='c', k=.03); b.bola('hueco', 'raiz', (0, .245, .235), (.075, .038, .06), g='c', op='-', k=.02)
    for s in (1, -1):
        for k in range(3): b.tubo('panza', 'raiz', [(s * (.022 + k * .022), .262, .215, .016), (s * (.02 + k * .024), .232, .25, .013), (s * (.012 + k * .02), .19 + k * .01, .24, .006)], g='mand', k=.006)
    # la media cáscara que lleva de casco
    C = v3(0, .37, -.045); dz = lambda a: .022 * (np.abs(((a * 9 / 6.2832 + .3 * np.sin(a * 2)) % 1) * 2 - 1) - .5); b.huevo('cascara', 'concha', C, .245, .335, R=gira(-22), g='casc'); b.corta('carne', lambda P: (np.linalg.norm((P - C) @ gira(-22) / v3(.222, .31, .222), axis=-1) - 1) * .22, C, .32, g='casc', k=.006)
    b.corta('filo', lambda P: (P[..., 1] - .355 - dz(np.arctan2(P[..., 0], P[..., 2])) - .05 * np.clip(P[..., 2] * 4, 0, 1)) * .85, C, .7, g='casc', k=.002); percebes(b, 'concha', None, [((.17, .56, .02), (.8, .5, .1)), ((-.12, .60, -.14), (-.5, .7, -.4))], 7, esc=.95)
    b.tubo('yema', 'concha', [(.05, .40, .165, .03), (.06, .36, .19, .022), (.062, .32, .2, .015), (.063, .295, .205, .02)], g='chor', k=.02); b.bola('yema', 'concha', (0, .39, .0), (.15, .05, .13), g='chor', k=.03)
    for s, n in ((1, 'D'), (-1, 'I')):
        e = v3(s * .105, .47 + .03 * (s > 0), .235); b.tubo('quitina', 'ojo' + n, [(s * .075, .31, .16, .026), (s * .085, .39, .2, .016), (*e, .024)], g='ojo' + n, k=.012); b.bola('ojo', 'ojo' + n, e + v3(0, .022, .008), .05, g='ob' + n, dato=(s * .2, .1, 1)); b.palo('quitina', 'ojo' + n, e + v3(-.05, .05, .012), e + v3(.05, .05 + s * -.012, .012), .017, g='cej' + n)
        G = 1.28 if s > 0 else .92; A, K, W = v3(s * .19, .26, .14), v3(s * .37, .33, .27), v3(s * .31, .30, .43); o = dict(g='gar' + n, k=.014, blando=.012); b.palo('quitina', 'brazo' + n, A, K, .036, .043, **o); b.bola('quitina', 'codo' + n, K, .05, **o); b.palo('quitina', 'codo' + n, K, W, .045, .038, **o)
        for q in range(3): p = K + v3(s * .03, .03, .02) * (1 + q * .3); b.palo('espina', 'codo' + n, p, p + v3(s * .035, .03 - q * .02, .01), .014, .002, **o)
        c = W + v3(-s * .02, 0, .09 * G); b.bola('pinza', 'pinza' + n, c, v3(.062, .082, .115) * G, **o); tip = c + v3(-s * .055, -.02, .23) * G; b.tubo('pinza', 'pinza' + n, [(*(c + v3(-s * .01, -.045, .06) * G), .045 * G), (*(c + v3(-s * .02, -.06, .15) * G), .034 * G), (*tip, .006)], **o)
        D0 = v3(s * .275, .335, .56) if False else c + v3(-s * .005, .05, .07) * G; b.H[b.i('dedo' + n)] = ('dedo' + n, 'pinza' + n, D0); b.tubo('pinza', 'dedo' + n, [(*D0, .034 * G), (*(D0 + v3(-s * .012, .035, .075) * G), .028 * G), (*(D0 + v3(-s * .045, -.012, .165) * G), .005)], g='ded' + n, k=.012)
        for q in range(4): p = c + v3(-s * .02, -.034, .1 + q * .027) * G; b.bola('diente', 'pinza' + n, p, .012 * G, **o); p = D0 + v3(-s * .016, .012 - q * .003, .045 + q * .027) * G; b.bola('diente', 'dedo' + n, p, .011 * G, g='ded' + n, k=.006)
        for k in range(3):
            z = (.07, -.05, -.17)[k]; A = v3(s * .19, .25, z); K = v3(s * (.40 + .02 * (k == 1)), .40, z * 1.7 + .02); F = v3(s * (.53 + .03 * (k == 1)), .16, z * 2.1 + .03); T = v3(s * (.60 + .03 * (k == 1)), .0, z * 2.3 + .03); o = dict(g=f'p{n}{k}', k=.012, blando=.01)
            b.palo('quitina', f'pata{n}{k}', A, K, .033, .030, **o); b.bola('quitina', f'cani{n}{k}', K, .033, **o); b.palo('quitina', f'cani{n}{k}', K, F, .027, .019, **o); b.palo('punta', f'pie{n}{k}', F, T, .020, .003, **o); b.palo('espina', f'pata{n}{k}', A * .4 + K * .6 + v3(0, .02, 0), A * .4 + K * .6 + v3(s * .02, .07, 0), .013, .002, **o)
    qt = ('#4a1a10', '#a03e1c', '#d8803a'); m = dict(quitina=pi.quitina(qt), pinza=pi.quitina(('#5a1c10', '#b8421a', '#f0a04a'), punta='#1c0e0a'), punta=pi.liso('#24140e', .35, .001, '#7a3a1c'), espina=pi.liso('#e8c890', .35, .001, '#8a4a22'), panza=pi.quitina(('#8a5a34', '#d0a06a', '#f0d8a8')), hueco=pi.liso('#1a0a08', .4), cascara=pi.cascara(esc=.6, celda=.15), carne=pi.carne(esc=.6), filo=pi.liso('#efe4c4', .55), diente=pi.diente, percebe=pi.percebe, hoyo=pi.liso('#15120e', .9), yema=pi.yema(.7), ojo=pi.ojo(('#ffd23a', '#e8541a', '#4a0e08'), '#2a1a14', (.5, .12), 1., .9))
    return b, m, dict(paso=.0052, caras=6200, lejos=1500, talla=.6)

def erizo():
    b = Bicho('erizo'); b.sueltos = ['quijada', 'cola', 'dorsal', 'arpon', 'ojoD', 'ojoI', 'aletaD', 'aletaI', 'musloD', 'musloI']; H = b.hueso; C, R0, H0 = v3(0, 1.12, 0), .68, .63; H('raiz', None, (0, .56, 0)); H('cuerpo', 'raiz', (0, 1.0, 0)); H('quijada', 'cuerpo', (0, 1.02, .42)); H('cola', 'cuerpo', (0, 1.05, -.66)); H('dorsal', 'cuerpo', (0, 1.72, -.18)); H('arpon', 'cuerpo', (.36, 1.52, -.2))
    for s, n in ((1, 'D'), (-1, 'I')):
        H('ojo' + n, 'cuerpo', (s * .33, 1.36, .47)); H('aleta' + n, 'cuerpo', (s * .66, 1.08, .1)); H('punta' + n, 'aleta' + n, (s * .84, 1.05, .1)); H('muslo' + n, 'raiz', (s * .27, .60, 0)); H('pierna' + n, 'muslo' + n, (s * .30, .34, .04)); H('pie' + n, 'pierna' + n, (s * .30, .09, 0))
    b.huevo('cuero', 'cuerpo', C, R0, H0, k=.04); b.bola('panza', 'cuerpo', C + v3(0, -.13, .12), (.62, .47, .60), k=.05); b.bola('cuero', 'cuerpo', (0, 1.10, .5), (.30, .24, .26), k=.12)
    for s in (1, -1): b.bola('cuero', 'cuerpo', (s * .33, 1.38, .47), .165, k=.05); b.bola('hueco', 'cuerpo', (s * .345, 1.37, .54), .135, op='-', k=.02)
    b.corta('boca', lambda P: (np.linalg.norm((P - v3(0, 1.08, .75)) / v3(.17, .085, .3), axis=-1) - 1) * .085, (0, 1.08, .75), .3, k=.03)
    for hu, sg in (('cuerpo', 1), ('quijada', -1)):
        b.tubo('labio', hu, [(x, 1.08 + sg * .095 * np.sqrt(max(0, 1 - (x / .205) ** 2)), .765 - 1.1 * x * x, .04 - .5 * abs(x) * .06) for x in np.linspace(-.2, .2, 11)], g='lab' + hu, k=.02, blando=.02)
        for x in (-.06, .06): b.caja('diente', hu, (x, 1.08 + sg * .052, .755), (.054, .052, .022), R=gira(sg * -8, x * 120, 0), borde=.016, g='di' + hu, k=.004)
    for s, n in ((1, 'D'), (-1, 'I')):
        b.bola('ojo', 'ojo' + n, (s * .338, 1.37, .50), .122, g='ob' + n, dato=(s * .22, 0, 1)); b.tubo('cuero', 'cuerpo', [(s * .338 + np.cos(a) * .135, 1.37 + np.sin(a) * .13, .565 - .05 * abs(np.cos(a)) - .02 * s * np.cos(a), .03) for a in np.linspace(.1 if s > 0 else -.25, 3.3 if s > 0 else 3.05, 9)], g='par' + n, k=.02)
        # aletas en abanico
        for k in range(6): a = np.radians(-52 + k * 21); d = v3(s * np.cos(a), np.sin(a), -.25); p0 = v3(s * .63, 1.08, .1); b.tubo('rayo', ['aleta' + n, 'punta' + n], [(*p0, .034), (*(p0 + d * .19), .022), (*(p0 + d * .37), .006)], g='al' + n, k=.03, blando=.03)
        b.bola('aleta', 'aleta' + n, (s * .77, 1.08, .06), (.16, .15, .014), R=gira(0, -s * 14, 0), g='al' + n, k=.02, blando=.03); b.bola('aleta', 'punta' + n, (s * .88, 1.08, .035), (.13, .22, .010), R=gira(0, -s * 14, 0), g='al' + n, k=.02, blando=.03)
        A, K, T = v3(s * .26, .66, 0), v3(s * .30, .34, .04), v3(s * .30, .09, 0); o = dict(g='pi' + n, k=.04, blando=.035); b.palo('cuero', 'muslo' + n, A, K, .125, .085, **o); b.palo('cuero', 'pierna' + n, K, T, .082, .06, **o); b.bola('cuero', 'pie' + n, T + v3(0, -.01, .02), (.085, .07, .1), **o)
        for x in (-.5, 0, .5): p0 = T + v3(x * .08, -.04, .06); p1 = p0 + v3(np.sin(x) * .17, -.03, np.cos(x) * .17); b.palo('cuero', 'pie' + n, p0, p1, .045, .028, **o); b.palo('una', 'pie' + n, p1, p1 + v3(np.sin(x) * .07, -.012, np.cos(x) * .07), .02, .003, g='pu' + n)
        b.bola('aleta', 'pie' + n, T + v3(0, -.065, .15), (.12, .012, .10), **o)
    for k in range(6): a = np.radians(-60 + k * 24); d = v3(0, np.sin(a), -np.cos(a)); b.palo('rayo', 'cola', v3(0, 1.05, -.62), v3(0, 1.05, -.66) + d * .34, .035, .007, g='co', k=.03, blando=.03)
    b.bola('aleta', 'cola', (0, 1.05, -.82), (.012, .23, .17), g='co', k=.02)
    for k in range(5): b.palo('rayo', 'dorsal', (0, 1.68, .06 - k * .12), (0, 1.93 - k * .035, -.04 - k * .15), .026, .006, g='do', k=.025)
    b.bola('aleta', 'dorsal', (0, 1.74, -.2), (.012, .15, .28), g='do', k=.02)
    r = np.random.default_rng(5); N = 190
    for i in range(N):
        y = 1 - 2 * (i + .5) / N; a = i * 2.39996; q = np.sqrt(1 - y * y); d = v3(np.sin(a) * q, y, np.cos(a) * q)
        if y < -.62 or (d[2] > .55 and -.5 < y < .62 and abs(d[0]) < .74) or abs(d[0]) > .93 and abs(y) < .25 or abs(d[0]) < .12 and d[2] < .3: continue
        an = 1 - .15 * y - .05 * y * y; p = C + d * v3(R0 * an, H0, R0 * an); u = uni(d / v3(R0, H0, R0) ** 2 + v3(0, .3, -.6)); L = r.uniform(.12, .23) * (1.15 if y > 0 else .75); b.palo('espina', 'cuerpo', p - u * .03, p + u * L, .030, .003, g='cuerpo' if i % 1 else 'esp', k=.0, blando=.004); b.bola('cuero', 'cuerpo', p - u * .012, .042, k=.025)
    b.palo('madera', 'arpon', (.30, 1.44, -.05), (.72, 2.02, -.72), .021, g='ar'); b.tubo('soga', 'arpon', [(.66, 1.94, -.63, .012), (.76, 1.72, -.68, .011), (.74, 1.5, -.72, .011), (.80, 1.32, -.7, .011)], g='ar2'); b.aro('soga', 'arpon', (.66, 1.94, -.63), (.42, .58, -.67), .026, .012, g='ar3'); b.aro('soga', 'arpon', (.68, 1.965, -.66), (.42, .58, -.67), .026, .012, g='ar3')
    m = dict(cuero=pi.moteado(), panza=pi.cascara(('#a8966a', '#dcc995', '#f2e6be'), '#7a7a44', 1.4, 2., .2, 1.4), labio=pi.piel(('#6a3a34', '#a8604a', '#d8947a'), '#8a2a2a'), boca=pi.liso('#1a0808', .3), hueco=pi.liso('#1c120a', .4), diente=pi.diente, ojo=pi.ojo(('#fff0a0', '#ffb01a', '#8a3a08'), '#e8dcb0', (.3, .12), 1.1, .72), rayo=pi.quitina(('#5a3a14', '#a87a2a', '#e0c070')), aleta=pi.piel(('#6a4a1c', '#b8802a', '#e8c46a'), '#8a3a1a', vena='#6a2a12', asp=.28), una=pi.liso('#2a1a10', .3), espina=pi.puas(C, .66), madera=pi.liso('#5a4028', .8, .003, '#8a6a44', f2=14), soga=pi.soga())
    return b, m, dict(paso=.0105, caras=8600, lejos=2100, talla=1.25)

def pulpo():
    b = Bicho('pulpo'); H = b.hueso; H('raiz', None, (0, .82, 0)); H('cabeza', 'raiz', (0, .92, 0)); H('manto', 'cabeza', (0, 1.16, -.04)); H('sifon', 'cabeza', (0, .95, .20)); H('ojoD', 'cabeza', (.2, 1.09, .15)); H('ojoI', 'cabeza', (-.2, 1.09, .15))
    M, RM = v3(0, 1.42, -.14), gira(-24); b.bola('pulpo', 'manto', M, (.335, .43, .35), R=RM, k=.08, blando=.05); b.bola('pulpo', 'cabeza', (0, 1.03, .02), (.27, .20, .25), k=.09, blando=.05); b.bola('pulpo', 'raiz', (0, .82, 0), (.24, .12, .24), k=.06, blando=.05)
    # la cáscara que le quedó puesta de gorro
    dz = lambda a: .05 * (np.abs(((a * 8 / 6.2832 + .3 * np.sin(a * 2)) % 1) * 2 - 1) - .5) + .03 * np.sin(a * 2 + 1); W = M + v3(0, .03, -.02); b.huevo('cascara', 'manto', W, .375, .47, grosor=.022, R=RM, g='casc')
    def bajo(P): q = (P - W) @ RM; return (q[..., 1] - .07 - dz(np.arctan2(q[..., 0], q[..., 2]))) * .85
    b.corta('filo', bajo, W, .9, g='casc', k=.002); q0 = W + RM @ v3(.2, .3, .16); b.corta('filo', lambda P: np.linalg.norm(P - q0, axis=-1) - .1 - .02 * np.sin(P[..., 0] * 60) - .02 * np.sin(P[..., 1] * 50), q0, .16, g='casc'); percebes(b, 'manto', None, [(W + RM @ v3(-.27, .26, .06), (-.8, .4, .3)), (W + RM @ v3(.05, .3, -.31), (0, .5, -.8))], 11)
    for s, n in ((1, 'D'), (-1, 'I')):
        e = v3(s * .215, 1.10, .15); b.bola('pulpo', 'cabeza', e, (.125, .12, .12), k=.05, blando=.03); b.bola('hueco', 'cabeza', e + v3(s * .04, .0, .06), .095, op='-', k=.015); b.bola('ojo', 'ojo' + n, e + v3(s * .022, .002, .03), .1, g='ob' + n, dato=(s * .55, .02, 1)); d = uni([s * .55, 0, 1]); X = v3(d[2], 0, -d[0])
        for q, y0 in ((1, .055), (-1, -.07)): b.tubo('pulpo', 'cabeza', [(*(e + v3(s * .022, 0, .03) + X * x + d * (.108 - 3.6 * x * x) + v3(0, y0 - q * 3.2 * x * x + s * x * .25 * (q > 0), 0)), .026 - abs(x) * .06) for x in np.linspace(-.105, .105, 7)], g='par' + n + str(q), k=.015)
    b.tubo('labio', 'sifon', [(0, .94, .16, .085), (0, .935, .26, .07), (0, .945, .34, .062), (0, .955, .385, .07)], g='sif', k=.03, blando=.03); b.bola('boca', 'sifon', (0, .957, .43), (.045, .045, .08), g='sif', op='-', k=.012)
    for i in range(8):
        a = np.radians(22.5 + 45 * i); d = v3(np.sin(a), 0, np.cos(a)); L = v3(d[2], 0, -d[0]); pts = [(.13, .80, .095), (.30, .70, .085), (.47, .44, .07), (.60, .17, .054), (.78, .05, .038), (.98, .045, .012)]; P = [d * r + v3(0, y, 0) for r, y, _ in pts]; hs = []
        for k in range(5): H(f't{i}{k}', f't{i}{k-1}' if k else 'raiz', P[k]); hs.append(f't{i}{k}')
        # curva suave entre los puntos
        T = np.linspace(0, 5, 16); cu = np.stack([np.interp(T, range(6), [p[j] for p in P]) for j in range(3)], 1); cu[1:-1] = (cu[:-2] + 2 * cu[1:-1] + cu[2:]) / 4; ra = np.interp(T, range(6), [p[2] for p in pts]); b.tubo('pulpo', [hs[min(4, int((T[j] + T[j + 1]) / 2))] for j in range(15)], [(*cu[j], ra[j]) for j in range(16)], g=f'te{i}' if i % 1 else 'cuerpo', k=.05, blando=.05)
        for j in range(2, 15):
            t = uni(cu[min(j + 1, 15)] - cu[j - 1]); ab = uni(np.cross(L, t)); ab = ab if ab[1] < 0 or (abs(ab[1]) < .5 and ab @ d < 0) else -ab
            for s in (1, -1): c = cu[j] + ab * ra[j] * .86 + L * s * ra[j] * .42; b.tarro('ventosa', hs[min(4, int(T[j]))], c, ab, ra[j] * .16, ra[j] * .30, ra[j] * .38, g=f'v{i}', k=.004, borde=.004)
        w = (P[1] + d * .02); b.bola('membrana', hs[0], d * .24 + v3(0, .715, 0), (.10, .03, .10), k=.05, blando=.05)
    m = dict(pulpo=pi.anillos(), membrana=pi.anillos(), cascara=pi.cascara(), filo=pi.liso('#efe4c4', .55), hueco=pi.liso('#160a18', .4), labio=pi.piel(('#5a2440', '#94406a', '#cc7a94'), '#3a1030', asp=.2), boca=pi.liso('#0c0410', .2), ventosa=pi.liso('#d8a0a4', .3, .001, '#a8607a'), percebe=pi.percebe, hoyo=pi.liso('#15120e', .9), ojo=pi.ojo(('#f8ffb0', '#c8e03a', '#3a5a10'), '#c8b89a', (.62, .13), 1., .85))
    return b, m, dict(paso=.0098, caras=8600, lejos=2100, talla=1.1)

def buzo():
    b = Bicho('buzo'); b.sueltos = ['casco', 'cabeza', 'ancla', 'mang1', 'farol']; H = b.hueso; H('raiz', None, (0, .95, 0)); H('torso', 'raiz', (0, 1.12, 0)); H('casco', 'torso', (0, 2.06, .03)); H('cabeza', 'torso', (0, 2.04, .03)); H('mang1', 'torso', (0, 2.42, -.36)); H('mang2', 'mang1', (.10, 2.2, -.72)); H('mang3', 'mang2', (.18, 1.7, -.82)); H('farol', 'torso', (-.36, 1.12, .42))
    for s, n in ((1, 'D'), (-1, 'I')): H('brazo' + n, 'torso', (s * .50, 1.86, 0)); H('codo' + n, 'brazo' + n, (s * .80, 1.45, .02)); H('mano' + n, 'codo' + n, (s * .93, 1.04, .12)); H('dedos' + n, 'mano' + n, (s * .95, .92, .16)); H('muslo' + n, 'raiz', (s * .24, .92, 0)); H('pierna' + n, 'muslo' + n, (s * .28, .52, .03)); H('pie' + n, 'pierna' + n, (s * .28, .15, 0))
    H('ancla', 'manoD', (.95, .90, .17)); C = v3(0, 1.45, 0); T = dict(k=.06, blando=.05)
    b.huevo('lona', 'torso', C, .56, .66, **T); b.bola('lona', 'raiz', (0, .98, 0), (.42, .26, .37), **T)
    for y, e in ((1.32, .018), (1.18, .02), (1.62, .014)): b.aro('lona', 'torso', (0, y, 0), (.05, 1, .04), .535 - abs(y - 1.4) * .22, e, k=.05)
    for a, y, r in ((25, 1.52, .15), (-60, 1.38, .13), (165, 1.5, .17), (100, 1.62, .1)): d = v3(np.sin(np.radians(a)), 0, np.cos(np.radians(a))); c = d * .60 + v3(0, y, 0); b.corta('hilacha', (lambda c, r: lambda P: np.linalg.norm((P - c) * v3(1, .7, 1), axis=-1) - r - .02 * np.sin(P[..., 1] * 60 + P[..., 0] * 40))(c, r), c, r * 1.6, k=.008)
    b.huevo('cascara', 'torso', C, .545, .64, g='dentro', infla=-.012)
    # gola de bronce con pernos y casco de tres ventanas
    b.bola('bronce', 'torso', (0, 1.93, .0), (.50, .17, .40), g='gola', k=.03); b.tarro('bronce', 'torso', (0, 2.04, .03), (0, 1, 0), .045, .335, .31, g='gola', k=.03); b.bola('bronce', 'torso', (0, 1.86, .22), (.30, .2, .22), g='gola', k=.05)
    for k in range(12): a = k * np.pi / 6 + .26; b.tarro('perno', 'torso', (np.sin(a) * .42, 1.985, np.cos(a) * .335), (np.sin(a) * .5, 1, np.cos(a) * .5), .022, .028, .022, g='per')
    c = v3(0, 2.36, .03); b.bola('bronce', 'casco', c, (.365, .37, .375), g='casco', k=.02); b.tarro('bronce', 'casco', (0, 2.085, .03), (0, 1, 0), .035, .325, g='casco', k=.03); b.corta('hueco', lambda P: np.linalg.norm(P - c, axis=-1) - .335, c, .34, g='casco', k=.004); b.corta('hueco', lambda P: np.maximum(np.hypot(P[..., 0], P[..., 2] - .03) - .29, np.abs(P[..., 1] - 2.05) - .1), (0, 2.05, .03), .32, g='casco')
    for e, r, w in ((v3(0, .02, 1), .155, .385), (v3(1, .06, .22), .115, .375), (v3(-1, .06, .22), .115, .375)):
        e = uni(e); q = c + e * w; b.tarro('bronce', 'casco', q - e * .02, e, .05, r + .035, r + .03, g='casco', k=.02); b.tarro('hueco', 'casco', q + e * .06, e, .05, r, r + .008, g='casco', op='-', k=.004); b.tarro('vidrio', 'casco', q - e * .005, e, .012, r + .01, g='vid'); X = base(e)
        for k in range(8): a = k * np.pi / 4 + .39; b.tarro('perno', 'casco', q + e * .034 + X @ v3(np.cos(a) * (r + .018), np.sin(a) * (r + .018), 0), e, .012, .014, g='per2')
        for u in ((-.05, .05) if r > .12 else (0,)): b.palo('bronce', 'casco', q + e * .035 + X @ v3(u, -r, 0), q + e * .035 + X @ v3(u, r, 0), .011, g='rej', k=.004); b.palo('bronce', 'casco', q + e * .035 + X @ v3(-r, u, 0), q + e * .035 + X @ v3(r, u, 0), .011, g='rej', k=.004)
    b.tarro('bronce', 'casco', (0, 2.72, .06), (0, 1, .1), .05, .09, .06, g='casco', k=.02); b.aro('bronce', 'casco', (0, 2.79, .06), (1, 0, 0), .04, .013, g='casco', k=.01); b.tarro('bronce', 'casco', (.17, 2.62, -.2), (.5, .8, -.7), .06, .045, g='casco', k=.02)
    # la cabeza de huevo de adentro
    h = v3(0, 2.31, .03); b.huevo('cascara', 'cabeza', h, .225, .285, g='cab'); b.corta('boca', lambda P: np.maximum(np.abs(P[..., 1] - 2.21 - .018 * np.abs((P[..., 0] * 14 % 1) * 2 - 1) + 1.2 * P[..., 0] ** 2) - .024, .1 - P[..., 2]), h, .4, g='cab', k=.008); b.palo('lona', 'torso', (0, 1.98, .02), (0, 2.12, .03), .16, .12, g='cuello', k=.03)
    for s, n in ((1, 'D'), (-1, 'I')): b.bola('boca', 'cabeza', (s * .088, 2.34, .235), .062, g='cab', op='-', k=.012); b.bola('ojo', 'cabeza', (s * .088, 2.34, .205), .055 + .008 * s, g='oj', dato=(0, 0, 1))
    b.tubo('goma', ['mang1', 'mang1', 'mang2', 'mang2', 'mang3', 'mang3'], [(0, 2.42, -.30, .05), (.03, 2.40, -.52, .046), (.10, 2.2, -.72, .046), (.15, 1.95, -.80, .045), (.18, 1.7, -.82, .045), (.19, 1.45, -.80, .044), (.2, 1.25, -.83, .055)], g='mang', k=.03, blando=.05); b.tarro('bronce', 'casco', (0, 2.42, -.36), (0, -.1, -1), .04, .07, g='mang2')
    # cinturón de plomos, cuchillo y farol
    for k in range(11):
        a = k * 2 * np.pi / 11 + .28; r1 = v3(np.sin(a) * .485, 1.13, np.cos(a) * .46); b.caja('plomo', 'raiz', r1, (.095, .075, .045), R=gira(0, np.degrees(a), 0), borde=.018, g='cint')
    b.aro('cuero', 'raiz', (0, 1.13, 0), (0, 1, 0), .455, .034, g='cinb'); b.caja('bronce', 'raiz', (0, 1.13, .49), (.09, .085, .022), borde=.012, g='heb'); b.tubo('cuero', 'raiz', [(.5, 1.12, .12, .03), (.535, .95, .13, .036), (.54, .78, .14, .028)], g='vaina')
    b.palo('cuero', 'raiz', (.5, 1.14, .12), (.5, 1.26, .12), .024, g='vaina'); b.tarro('bronce', 'farol', (-.38, .94, .46), (0, 1, 0), .09, .075, .06, g='far', k=.01); b.tarro('luz', 'farol', (-.38, .95, .46), (0, 1, 0), .055, .08, g='luz'); b.aro('bronce', 'farol', (-.375, 1.07, .455), (0, .2, 1), .045, .009, g='far2')
    for a in (0, 1.57, 3.14, 4.71): b.palo('bronce', 'farol', (-.38 + np.cos(a) * .085, .86, .46 + np.sin(a) * .085), (-.38 + np.cos(a) * .075, 1.04, .46 + np.sin(a) * .075), .009, g='far2')
    for s, n in ((1, 'D'), (-1, 'I')):
        A, K, W = v3(s * .46, 1.80, 0), v3(s * .80, 1.45, .02), v3(s * .93, 1.04, .12); o = dict(g='br' + n, k=.05, blando=.05); b.palo('lona', 'brazo' + n, A, K, .185, .145, **o); b.palo('lona', 'codo' + n, K, W, .15, .115, **o); b.bola('lona', 'codo' + n, K, .16, **o)
        for q in (.35, .62): b.aro('lona', 'brazo' + n, A + (K - A) * q, K - A, .155, .018, g='br' + n, k=.04, blando=.02)
        for q in (.25, .5): b.aro('lona', 'codo' + n, K + (W - K) * q, W - K, .13, .016, g='br' + n, k=.04, blando=.02)
        b.tarro('cuero', 'codo' + n, K * .14 + W * .86, W - K, .045, .135, .13, g='pu' + n, borde=.015); d = uni(W - K); f = uni(v3(-s * .1, -.2, 1)); X = uni(np.cross(d, f)); f = np.cross(X, d); pm = W + d * .09; g = dict(g='ma' + n, k=.035, blando=.03); b.bola('guante', 'mano' + n, pm, (.11, .12, .075), R=np.stack([X, d, f], 1), **g)
        for u in (-.065, 0, .065): p0 = pm + X * u + d * .07 + f * .01; p1 = p0 + d * .06 + f * .07; p2 = p1 - d * .015 + f * .085; p3 = p2 - d * .075 + f * .005; b.tubo('guante', 'dedos' + n, [(*p0, .042), (*p1, .04), (*p2, .037), (*p3, .03)], **g)
        b.tubo('guante', 'mano' + n, [(*(pm - X * s * -.085), .045), (*(pm - X * s * -.12 + f * .08 + d * .02), .04), (*(pm - X * s * -.07 + f * .15 + d * .03), .034)], **g)
        A, K, F = v3(s * .22, .98, 0), v3(s * .28, .52, .03), v3(s * .28, .15, 0); o = dict(g='cuerpo', k=.05, blando=.05); b.palo('lona', 'muslo' + n, A, K, .215, .16, **o); b.palo('lona', 'pierna' + n, K, F + v3(0, .06, 0), .165, .13, **o); b.aro('lona', 'pierna' + n, K + v3(0, -.13, 0), (0, 1, 0), .14, .02, k=.04)
        z = dict(g='bo' + n, k=.03); b.bola('cuero', 'pie' + n, (s * .28, .14, .02), (.145, .15, .17), **z); b.bola('cuero', 'pie' + n, (s * .29, .10, .17), (.14, .10, .19), **z); b.caja('plomo', 'pie' + n, (s * .285, .035, .10), (.155, .035, .27), borde=.02, g='su' + n); b.bola('bronce', 'pie' + n, (s * .29, .085, .25), (.143, .09, .125), g='pt' + n)
        for y in (.13, .22): b.aro('cuero', 'pie' + n, (s * .28, y, .03), (0, 1, .35), .15, .018, g='co' + n)
    # el ancla: la caña cruza la mano y las uñas van adelante
    p = lambda y, z: v3(.955, .915 + y, .19 + z); b.palo('fierro', 'ancla', p(0, -.42), p(0, .98), .042, .054, g='anc', k=.03); b.palo('fierro', 'ancla', p(0, -.36) - v3(.30, 0, 0), p(0, -.36) + v3(.30, 0, 0), .03, g='anc', k=.02); b.aro('fierro', 'ancla', p(0, -.5), (1, 0, 0), .075, .02, g='anc2')
    for q in (-1, 1): b.bola('fierro', 'ancla', p(0, -.36) + v3(q * .30, 0, 0), .048, g='anc', k=.01)
    for s in (1, -1):
        b.tubo('fierro', 'ancla', [(*p(s * .50 * np.sin(t), .98 - .46 * (1 - np.cos(t))), .055 - .017 * t) for t in np.linspace(0, 1.25, 8)], g='anc', k=.02); q = p(s * .47, .66); b.caja('fierro', 'ancla', q, (.10, .018, .12), R=gira(s * -62), borde=.012, g='anc', k=.015); b.palo('fierro', 'ancla', q, p(s * .56, .50), .05, .006, g='anc', k=.02)
    for k in range(6): b.aro('fierro', 'codoD', v3(.80, 1.45, .02) * (1 - k * .13) + v3(.93, 1.04, .12) * k * .13 + v3(0, 0, 0), (.3 * (-1) ** k, -.8, .3), .155 - k * .004, .02, g='cad%d' % k)
    b.bola('alga', 'torso', (.30, 1.99, .12), (.17, .05, .13), g='al', k=.03); b.tubo('alga', 'torso', [(.38, 1.97, .2, .04), (.45, 1.78, .3, .035), (.44, 1.55, .37, .02), (.42, 1.4, .4, .008)], g='al', k=.03); b.tubo('alga', 'casco', [(-.1, 2.72, .08, .05), (-.26, 2.62, .16, .04), (-.35, 2.42, .16, .03), (-.38, 2.2, .14, .01)], g='al2', k=.03)
    percebes(b, 'casco', None, [((.2, 2.63, .18), (.6, .8, .5)), ((-.18, 2.55, -.24), (-.5, .6, -.7))], 4, esc=1.4); percebes(b, 'torso', None, [((-.38, 1.99, .14), (-.5, .8, .4))], 6, esc=1.4)
    m = dict(lona=pi.tela('#7d7148', None, trama=.0007, tinte=0, sucio=1., esc=1.5), hilacha=pi.liso('#3a3220', .95), cascara=pi.cascara(grieta=1.6, celda=.2, lum=.7), bronce=pi.metal('#a87c36', asp=.28, gasto=.5, esc=1.6), perno=pi.metal('#c89a4a', gasto=.3), hueco=pi.liso('#0c0a08', .7), vidrio=pi.liso('#ffb83a', .06, 0, '#e87a1a', 1., 1., 5), boca=pi.liso('#140806', .5), ojo=pi.ojo(('#fff0a0', '#ff9a1a', '#7a1e08'), '#d8c89a', (.16, .16)), goma=pi.liso('#2c2a26', .55, .002, '#4a4436'), plomo=pi.metal('#6a6c70', '#4a4644', '#7a8074', .5, .5), cuero=pi.liso('#4a2e1c', .55, .003, '#6e4a2c'), guante=pi.liso('#5a3c22', .6, .004, '#8a6238'), luz=pi.liso('#ffd87a', .1, 0, '#ffb040', luz=1.3), fierro=pi.metal('#55504a', '#6a3218', '#4a5a4a', .42, .72), alga=pi.alga(), percebe=pi.percebe, hoyo=pi.liso('#15120e', .9))
    return b, m, dict(paso=.0145, caras=11500, lejos=2900, talla=1.6)

def almirante():
    b = Bicho('almirante'); b.sueltos = ['placaD', 'placaI', 'nucleo', 'gorro', 'dedoD', 'dedoI']; H = b.hueso; H('raiz', None, (0, 1.6, 0)); H('concha', 'raiz', (0, 1.9, -.45)); H('placaD', 'raiz', (.52, 1.62, 1.0)); H('placaI', 'raiz', (-.52, 1.62, 1.0)); H('gorro', 'raiz', (0, 2.72, .45)); H('mastil', 'concha', (-.35, 3.7, -.9)); H('nucleo', 'raiz', (0, 1.52, .95))
    for s, n in ((1, 'D'), (-1, 'I')):
        H('tallo' + n, 'raiz', (s * .36, 2.5, .98)); H('ojo' + n, 'tallo' + n, (s * .46, 2.88, 1.22)); H('mand' + n, 'raiz', (s * .2, 2.2, 1.2)); H('hombro' + n, 'raiz', (s * .98, 1.8, .82)); H('codo' + n, 'hombro' + n, (s * 1.78, 2.02, 1.35)); H('pinza' + n, 'codo' + n, (s * 1.52, 1.72, 2.1)); H('dedo' + n, 'pinza' + n, (s * 1.45, 1.98, 2.5))
        for k in range(3): z = (.45, -.15, -.75)[k]; H(f'pata{n}{k}', 'raiz', (s * .98, 1.5, z)); H(f'cani{n}{k}', f'pata{n}{k}', (s * (1.75 + .1 * (k == 1)), 2.15, z * 1.5 + .05)); H(f'pie{n}{k}', f'cani{n}{k}', (s * (2.3 + .1 * (k == 1)), .85, z * 1.9 + .08))
        for k in range(3): x = (.22, .42, .62)[k]; H(f'barba{n}{k}', 'raiz', (s * x, 2.08, 1.22 - .12 * k)); H(f'barbb{n}{k}', f'barba{n}{k}', (s * (x + .07), 1.68, 1.42 - .14 * k))
    o = dict(k=.12, blando=.05); b.bola('quitina', 'raiz', (0, 1.85, .25), (1.12, .62, .92), **o); b.bola('quitina', 'raiz', (0, 2.3, .55), (.82, .46, .62), **o); b.bola('panza', 'raiz', (0, 1.42, .35), (.86, .40, .82), **o)
    for k in range(11): a = np.radians(-95 + k * 19); b.palo('espina', 'raiz', (np.sin(a) * .98, 2.02, .25 + np.cos(a) * .80), (np.sin(a) * 1.30, 2.14, .25 + np.cos(a) * 1.06), .10, .012, k=.05) if abs(k - 5) > 1 else None
    b.corta('carne', lambda P: (np.linalg.norm((P - v3(0, 1.52, 1.25)) / v3(.52, .46, .5), axis=-1) - 1) * .46, (0, 1.52, 1.25), .55, k=.05); b.bola('yema', 'nucleo', (0, 1.52, .98), (.40, .37, .34), g='nuc')
    for s, n in ((1, 'D'), (-1, 'I')): # las dos placas que tapan el corazón
        c = v3(0, 1.52, .84); b.huevo('cascara', 'placa' + n, c, .58, .52, grosor=.07, g='pl' + n); b.corta('filo', (lambda s: lambda P: (s * P[..., 0] - .012 - .05 * (np.abs(((P[..., 1] * 4.2 + .3) % 1) * 2 - 1) - .5)) * .7)(s), c, 1.2, g='pl' + n, k=.006); b.corta('filo', lambda P: (P[..., 2] - .98) * 1., c, 1.2, g='pl' + n)
    # la concha: un huevo enorme, roto y remendado, con ojos de buey y cañones
    E, RE = v3(0, 2.72, -.78), gira(-30); en = lambda x, y, z: E + RE @ v3(x, y, z); b.huevo('cascara', 'concha', E, 1.10, 1.36, R=RE, g='con'); b.corta('carne', lambda P: (np.linalg.norm((P - E) @ RE / v3(1.02, 1.27, 1.02), axis=-1) - 1) * 1.0, E, 1.4, g='con', k=.02)
    dz = lambda a: .16 * (np.abs(((a * 9 / 6.2832 + .3 * np.sin(a * 2)) % 1) * 2 - 1) - .5); 
    def rota(P): q = (P - E) @ RE; return (.80 + dz(np.arctan2(q[..., 0], q[..., 2])) + .22 * np.sin(np.arctan2(q[..., 0], q[..., 2]) + .8) - q[..., 1]) * .8
    b.corta('filo', rota, E, 2, g='con', k=.006); b.bola('yema', 'concha', en(0, .15, 0), (.86, .42, .86), R=RE, g='yo')
    for s in (1, -1):
        for y, z, r in ((-.05, .35, .19), (.45, -.1, .15)): d = uni(v3(s, 0, z)); q = E + RE @ (d * (1.07 if y < .2 else .98) + v3(0, y, 0)); e = RE @ d; b.tarro('bronce', 'concha', q, e, .07, r + .06, r + .05, g='ob', borde=.015); b.tarro('hueco', 'concha', q + e * .07, e, .05, r, g='ob', op='-'); b.tarro('luz', 'concha', q + e * .01, e, .02, r + .01, g='ob2')
        q = E + RE @ (uni(v3(s * .8, -.1, -.6)) * 1.0); e = RE @ uni(v3(s, .05, -.35)); b.tarro('fierro', 'concha', q + e * .18, e, .32, .15, .11, g='can', borde=.02); b.tarro('fierro', 'concha', q + e * .48, e, .05, .135, .14, g='can', borde=.015); b.tarro('hueco', 'concha', q + e * .5, e, .1, .07, g='can', op='-')
    for k, (x, y, z, a) in enumerate(((-.35, .1, -1.02, 20), (.1, .32, -1.06, -12), (.38, -.25, -1.0, 8), (-.1, -.3, -1.08, -4))): b.caja('madera', 'concha', en(x, y, z), (.42, .085, .035), R=RE @ gira(0, x * 40, a), borde=.015, g=f'tab{k}'); [b.bola('perno', 'concha', en(x + u * .36, y + u * np.sin(np.radians(a)) * .36, z - .045), .025, g='cl') for u in (-1, 1)]
    percebes(b, 'concha', None, [(en(.7, .55, .5), RE @ v3(.7, .4, .5)), (en(-.8, .3, .55), RE @ v3(-.8, .2, .5)), (en(-.75, .1, -.75), RE @ v3(-.7, .1, -.7)), (en(.85, -.4, -.45), RE @ v3(.8, -.3, -.4)), (en(.5, .35, -.9), RE @ v3(.5, .3, -.8)), (en(-.5, .75, .55), RE @ v3(-.5, .6, .5))], 8, esc=3.2)
    r = np.random.default_rng(3)
    for i in range(12): a = i * .5236 + .2; pt = []; L = r.uniform(.5, 1.2); [pt.append((*(E + RE @ (v3(np.sin(a + .1 * np.sin(q * 6)), 0, np.cos(a + .1 * np.sin(q * 6))) * (1.13 * np.sqrt(max(.05, 1 - ((.62 - q * L) / 1.37) ** 2)) * (1 - .15 * (.62 - q * L) / 1.36)) + v3(0, .62 - q * L, 0))), .06 * (1 - .8 * q) + .01)) for q in np.linspace(0, 1, 6)]; b.tubo('alga', 'concha', pt, g='alg', k=.04)
    m0 = v3(-.35, 3.55, -1.2); b.palo('madera', 'mastil', m0, m0 + v3(-.1, 1.05, -.35), .065, .05, g='mas'); b.palo('madera', 'mastil', m0 + v3(-.46, .74, -.24), m0 + v3(.36, .82, -.3), .038, .03, g='mas', k=.02); q = m0 + v3(-.06, .42, -.27); b.caja('bandera', 'mastil', q, (.36, .32, .016), R=gira(-14, 0, 6), borde=.012, g='ban'); [b.corta('bandera', (lambda c, rr: lambda P: np.linalg.norm(P - c, axis=-1) - rr)(q + v3(x, y, 0), rr), q + v3(x, y, 0), rr, g='ban') for x, y, rr in ((-.3, -.34, .12), (-.05, -.38, .1), (.2, -.33, .13), (.37, -.1, .06), (.12, .02, .05))]
    b.tarro('bronce', 'mastil', m0 + v3(.34, .60, -.29), (0, 1, 0), .10, .075, .06, g='fa', borde=.012); b.tarro('luz', 'mastil', m0 + v3(.34, .60, -.29), (0, 1, 0), .065, .082, g='fa2')
    # bicornio con ribete dorado y la calavera de huevo
    G = v3(0, 2.98, .46); RG = gira(9); b.bola('pano', 'gorro', G + RG @ v3(0, .02, -.05), (.60, .28, .42), R=RG, g='gor', k=.05)
    for z, y1 in ((.20, .50), (-.28, .60)):
        c = G + RG @ v3(0, .0, z); f = (lambda c, y1: lambda P: (lambda q: np.maximum(np.maximum(np.hypot(q[..., 0] / 1.02, (q[..., 1] + .32) / (y1 + .32)) - 1, -(q[..., 1] + .20 - .22 * q[..., 0] ** 2 * 1.2)) * .42, np.abs(q[..., 2] + .10 * q[..., 0] ** 2 * np.sign(z)) - .045))((P - c) @ RG))(c, y1); b.pieza('pano', 'gorro', f, c, 1.1, g='gor', k=.03)
        b.tubo('oro', 'gorro', [(*(c + RG @ v3(np.sin(a) * 1.0, np.cos(a) * (y1 + .32) - .32, -.10 * np.sin(a) ** 2 * np.sign(z))), .038) for a in np.linspace(-1.36, 1.36, 19)], g='rib', k=.01)
    e = G + RG @ v3(0, .27, .28); b.huevo('filo', 'gorro', e, .15, .18, g='cal'); [b.bola('hueco', 'gorro', e + v3(s * .05, .015, .115), .036, g='cal', op='-') for s in (1, -1)]; b.palo('oro', 'gorro', e + v3(-.24, -.2, .0), e + v3(.24, -.02, .0), .024, g='hue'); b.palo('oro', 'gorro', e + v3(.24, -.2, .0), e + v3(-.24, -.02, .0), .024, g='hue')
    for s, n in ((1, 'D'), (-1, 'I')):
        # charreteras, medallas, ojos, mandíbulas y barba de tentáculos
        q = v3(s * .92, 2.42, .30); d = uni(v3(s * .6, 1, .1)); b.tarro('oro', 'raiz', q, d, .055, .30, .26, g='ch', borde=.03); [b.palo('oro', 'raiz', q + base(d) @ v3(np.cos(a) * .27, np.sin(a) * .27, 0), q + base(d) @ v3(np.cos(a) * .33, np.sin(a) * .33, 0) - v3(0, .19, 0), .032, .02, g='fl', k=.006) for a in np.linspace(0, 6.28, 17)[:-1]]
        b.tubo('quitina', 'tallo' + n, [(s * .34, 2.42, .92, .15), (s * .40, 2.66, 1.10, .095), (s * .45, 2.86, 1.2, .11)], g='ta' + n, k=.05, blando=.05); b.bola('ojo', 'ojo' + n, (s * .465, 2.97, 1.25), .185, g='ob' + n, dato=(s * .1, -.12, 1)); b.tubo('quitina', 'ojo' + n, [(s * .465 + np.cos(a) * .20, 2.985 + np.sin(a) * .185, 1.31 - .09 * abs(np.cos(a)), .052) for a in np.linspace(.25 - .35 * (s > 0) + .1, 3.0 - .35 * (s > 0) + .2, 8)], g='pr' + n, k=.03)
        b.tubo('panza', 'mand' + n, [(s * .22, 2.24, 1.10, .11), (s * .24, 2.12, 1.28, .09), (s * .10, 2.0, 1.36, .035)], g='md' + n, k=.04); b.palo('diente', 'mand' + n, (s * .13, 2.03, 1.35), (s * .03, 1.93, 1.36), .035, .006, g='md' + n, k=.01)
        for k in range(3): x = (.22, .42, .62)[k]; z = 1.22 - .12 * k; b.tubo('barba', [f'barba{n}{k}'] * 3 + [f'barbb{n}{k}'] * 3, [(s * x, 2.14, z - .06, .11), (s * (x + .02), 1.95, z + .13, .10), (s * (x + .05), 1.80, z + .18, .085), (s * (x + .07), 1.68, z + .20, .072), (s * (x + .10), 1.48, z + .16, .055), (s * (x + .06), 1.33, z + .12, .038), (s * (x - .03), 1.27, z + .15, .014)], g=f'ba{n}{k}', k=.05, blando=.08)
        # garras: la derecha es enorme
        A, K, W = v3(s * .98, 1.8, .82), v3(s * 1.78, 2.02, 1.35), v3(s * 1.52, 1.72, 2.1); g = 1.25 if s > 0 else .95; o = dict(g='ga' + n, k=.06, blando=.05); b.palo('quitina', 'hombro' + n, A, K, .21, .20, **o); b.bola('quitina', 'codo' + n, K, .26, **o); b.palo('quitina', 'codo' + n, K, W, .23, .19, **o); [b.palo('espina', 'codo' + n, K + (W - K) * q + v3(s * .14, .12, 0), K + (W - K) * q + v3(s * .32, .30, 0), .065, .008, **o) for q in (0, .33, .66)]
        c = W + v3(-s * .06, 0, .42 * g); b.bola('pinza', 'pinza' + n, c, v3(.30, .38, .52) * g, **o); b.tubo('pinza', 'pinza' + n, [(*(c + v3(0, -.2, .25) * g), .21 * g), (*(c + v3(-s * .06, -.27, .65) * g), .15 * g), (*(c + v3(-s * .22, -.10, 1.02) * g), .02)], **o); D0 = c + v3(0, .20, .28) * g; b.H[b.i('dedo' + n)] = ('dedo' + n, 'pinza' + n, D0); b.tubo('pinza', 'dedo' + n, [(*D0, .17 * g), (*(D0 + v3(-s * .05, .16, .36) * g), .135 * g), (*(D0 + v3(-s * .20, -.06, .76) * g), .018)], g='de' + n, k=.05)
        for q in range(5): b.bola('diente', 'pinza' + n, c + v3(-s * (.05 + q * .02), -.155 + q * .012, .42 + q * .115) * g, .058 * g, k=.02, g='ga' + n); b.bola('diente', 'dedo' + n, D0 + v3(-s * (.04 + q * .022), .055 - q * .012, .2 + q * .11) * g, .052 * g, k=.02, g='de' + n)
        percebes(b, 'pinza' + n, None, [(c + v3(s * .2, .28, 0) * g, (s * .6, .8, 0)), (c + v3(s * .28, .02, .1) * g, (s, .1, .2))], 9 + s, esc=2.6); b.aro('soga', 'pinza' + n, W + v3(-s * .02, 0, .02), W - K, .215 * g, .035, g='so'); b.aro('soga', 'pinza' + n, W + v3(-s * .03, -.01, .08), W - K, .235 * g, .035, g='so')
        for k in range(3):
            z = (.45, -.15, -.75)[k]; A = v3(s * .92, 1.5, z); K = v3(s * (1.75 + .1 * (k == 1)), 2.15, z * 1.5 + .05); F = v3(s * (2.3 + .1 * (k == 1)), .85, z * 1.9 + .08); T = v3(s * (2.5 + .1 * (k == 1)), 0, z * 2.05 + .08); o = dict(g=f'p{n}{k}', k=.05, blando=.04)
            b.palo('quitina', f'pata{n}{k}', A, K, .19, .16, **o); b.bola('quitina', f'cani{n}{k}', K, .19, **o); b.palo('quitina', f'cani{n}{k}', K, F, .155, .105, **o); b.bola('quitina', f'pie{n}{k}', F, .125, **o); b.palo('punta', f'pie{n}{k}', F, T, .11, .012, **o); [b.palo('espina', f'pata{n}{k}' if q < .5 else f'cani{n}{k}', p, p + v3(s * .1, .2 if q < .5 else .06, 0), .055, .006, **o) for q, p in ((0, A * .55 + K * .45 + v3(0, .1, 0)), (.2, A * .2 + K * .8 + v3(0, .1, 0)), (.7, K * .6 + F * .4 + v3(s * .08, 0, 0)))]
    for k, (x, c) in enumerate(((.62, 'medalla'), (.78, 'medalla'))): q = v3(x, 2.02 - .03 * k, 1.02 - .14 * k); b.caja('cinta', 'raiz', q + v3(0, .12, -.01), (.045, .085, .02), R=gira(-14, 34, 0), g='ci'); b.tarro('oro', 'raiz', q, (.55, .05, 1), .02, .075, g='me')
    b.aro('pano', 'raiz', (0, 2.30, .28), (0, 1, .22), .84, .13, g='cue', k=.05); b.aro('oro', 'raiz', (0, 2.375, .30), (0, 1, .22), .90, .035, g='cu2')
    qt = ('#2e2644', '#74403e', '#c0703e'); m = dict(quitina=pi.quitina(qt, esc=2.6), pinza=pi.quitina(('#3a1420', '#8a2a24', '#d8743a'), punta='#120a0e', esc=2.6), punta=pi.liso('#17121a', .3, .001, '#4a2c2c', 2.6), espina=pi.liso('#d8b888', .35, .001, '#7a4a34', 2.6), panza=pi.quitina(('#7a5a44', '#b8946a', '#e8d0a4'), esc=2.6), carne=pi.carne(esc=2.6), hueco=pi.liso('#0e0a0a', .6), yema=pi.yema(.8), cascara=pi.cascara(esc=2.6, celda=.2, grieta=1.5), filo=pi.liso('#efe4c4', .55, .002, '#c9ab74', 2.6), bronce=pi.metal('#a87c36', asp=.3, esc=2.6), oro=pi.metal('#d8a83a', '#7a4a1c', '#5a7a5a', .26, .34, 2.6), fierro=pi.metal('#4a4a4c', '#5a3018', '#4a5a4a', .42, .65, 2.6), perno=pi.metal(esc=2.), luz=pi.liso('#ffcf6a', .1, 0, '#ffa838', luz=1.4), madera=pi.liso('#4a3626', .8, .005, '#7a6044', 2.6), alga=pi.alga(esc=2.6), bandera=pi.tela('#7a1a1a', None, trama=.0006, tinte=0, esc=2.6), pano=pi.tela('#2c4684', None, trama=.0006, tinte=0, sucio=.7, esc=2.6), cinta=pi.liso('#a82a2a', .8), diente=pi.diente, barba=pi.anillos(('#241c38', '#54305a', '#a8607a'), 2.2, .5), ojo=pi.ojo(('#fff4a8', '#ffb01a', '#a02a08'), '#d8c89a', (.09, .5), 1.4, .75), percebe=pi.percebe, hoyo=pi.liso('#15120e', .9), soga=pi.soga(esc=2.2))
    return b, m, dict(paso=.028, caras=19000, lejos=5200, talla=3.2)

def gorros():
    """Lo que algunos ahogados llevan puesto, en la postura de molde del ahogado."""
    b = Bicho('gorros'); H = b.hueso; H('raiz', None, (0, 1, 0)); L = ['balde', 'marinero', 'capitan', 'bano', 'mascara', 'pato', 'chaleco']; [H(n, 'raiz', (0, 1.19, -.33) if i < 5 else (0, .74, 0)) for i, n in enumerate(L)]; b.sueltos = L; C, R, HH = v3(0, 1.16, 0), .405, .63
    e = uni(v3(-.12, 1, .1)); c = v3(0, 1.74, -.01); b.tarro('lata', 'balde', c, e, .165, .305, .235, g='balde', hueco=.014, borde=.005); b.tarro('lata', 'balde', c + e * .158, e, .008, .236, g='balde'); [b.aro('lata', 'balde', c + e * y, e, q, .011, g='balde', k=.006) for y, q in ((-.16, .305), (-.06, .285), (.15, .24))]; X = base(e); b.tubo('fierro', 'balde', [(*(c - e * .12 + X @ v3(np.cos(a) * .31, np.sin(a) * .34, -.16 * np.sin(a))), .009) for a in np.linspace(0, np.pi, 11)], g='asa'); [b.bola('fierro', 'balde', c - e * .12 + X @ v3(s * .305, 0, 0), .025, g='asa') for s in (1, -1)]
    e = uni(v3(.3, 1, .05)); c = v3(.06, 1.79, .0); b.tarro('blanco', 'marinero', c, e, .055, .20, .225, g='mar', borde=.03); b.bola('blanco', 'marinero', c + e * .04, (.17, .075, .17), g='mar', k=.03); b.aro('azul', 'marinero', c - e * .015, e, .212, .012, g='mar'); b.tubo('azul', 'marinero', [(-.06, 1.80, -.18, .014), (-.1, 1.72, -.27, .02), (-.12, 1.62, -.32, .022), (-.1, 1.52, -.36, .012)], g='cin'); b.bola('azul', 'marinero', c + e * .115, .03, g='mar')
    e = uni(v3(-.15, 1, .18)); c = v3(-.03, 1.775, .02); X = base(e); b.tarro('negro', 'capitan', c, e, .045, .225, .225, g='cap', borde=.01); b.bola('blanco', 'capitan', c + e * .085, (.285, .06, .285), R=X[:, [0, 2, 1]], g='cap', k=.03); b.bola('negro', 'capitan', c + X @ v3(0, -.19 if X[2, 1] < 0 else .19, -.04), (.19, .13, .014), R=X @ gira(14), g='vis'); b.aro('oro', 'capitan', c + e * .012, e, .226, .012, g='cap'); q = c + v3(0, .055, .235); b.palo('oro', 'capitan', q + v3(0, -.045, 0), q + v3(0, .045, 0), .01, g='anc'); b.palo('oro', 'capitan', q + v3(-.025, .025, 0), q + v3(.025, .025, 0), .008, g='anc'); b.tubo('oro', 'capitan', [(-.045 + q[0], q[1] - .015, q[2], .008), (q[0], q[1] - .048, q[2], .01), (.045 + q[0], q[1] - .015, q[2], .008)], g='anc')
    b.huevo('goma', 'bano', C, R, HH, infla=.034, g='ban'); b.corta('goma', lambda P: (P[..., 1] - 1.56 - .12 * P[..., 2]) * .9, C, 1, g='ban'); rr = np.random.default_rng(2)
    for i in range(24):
        y = rr.uniform(.72, .99); a = i * 2.4; q = np.sqrt(1 - y * y); n = v3(np.sin(a) * q, y, np.cos(a) * q); an = 1 - .15 * y - .05 * y * y; p = C + n * v3(R * an, HH, R * an) + uni(n) * .035; m = ('flor1', 'flor2', 'flor3')[i % 3]; X = base(n); [b.bola(m, 'bano', p + X @ v3(np.cos(t) * .028, np.sin(t) * .028, .008), .021, g=f'f{i}', k=.004) for t in np.linspace(0, 6.283, 6)[:-1]]; b.bola('oro', 'bano', p + uni(n) * .018, .014, g=f'f{i}')
    q = v3(0, 1.60, .27); X = base(uni(v3(0, .42, 1))); b.pieza('negro', 'mascara', lambda P: (lambda k: np.hypot(np.hypot(np.maximum(np.abs(k[..., 0]) - .10, 0), k[..., 1]) - .085, k[..., 2]) - .02)((P - q) @ X), q, .24, g='mas'); b.pieza('vidrio', 'mascara', lambda P: (lambda k: np.maximum(np.hypot(np.maximum(np.abs(k[..., 0]) - .10, 0), k[..., 1]) - .085, np.abs(k[..., 2]) - .006))((P - q) @ X), q, .24, g='vid')
    b.tubo('negro', 'mascara', [(np.sin(a) * .335, 1.60 + .02 * np.cos(a), np.cos(a) * .33 - .02, .013) for a in np.linspace(.62, 5.66, 20)], g='cor'); b.tubo('goma', 'mascara', [(.33, 1.38, .22, .02), (.40, 1.5, .16, .02), (.415, 1.75, .06, .019), (.40, 1.98, .0, .02)], g='tub', k=.02); b.tarro('flor1', 'mascara', (.398, 1.99, -.002), (0, 1, 0), .035, .026, g='tu2')
    b.aro('amarillo', 'pato', (0, .89, .02), (0, 1, .1), .475, .088, g='pat'); h = v3(0, 1.02, .60); b.tubo('amarillo', 'pato', [(0, .90, .52, .07), (0, 1.0, .585, .06), (0, 1.09, .59, .085)], g='pat', k=.04); b.bola('amarillo', 'pato', (0, 1.12, .60), (.085, .08, .09), g='pat', k=.02); b.bola('flor3', 'pato', (0, 1.105, .70), (.05, .018, .055), g='pic', k=.01); [b.bola('negro', 'pato', (s * .058, 1.145, .655), .016, g='op') for s in (1, -1)]; b.bola('amarillo', 'pato', (0, .98, -.49), (.05, .07, .09), g='pat', k=.05)
    b.huevo('naranja', 'chaleco', C, R, HH, infla=.055, g='cha'); b.corta('naranja', lambda P: np.minimum(np.minimum(P[..., 1] - .80, 1.075 - P[..., 1]), np.maximum(np.abs(P[..., 0]) - .035, -P[..., 2])), C, 1, g='cha', k=.03); [b.aro('blanco', 'chaleco', (0, y, 0), (0, 1, 0), q, .017, g='cor2') for y, q in ((.87, .435), (1.0, .455))]; [b.bola('blanco', 'chaleco', (x, y, q), .028, g='cor2', k=.01) for x, y, q in ((-.03, .87, .44), (.03, .87, .44), (-.03, 1.0, .46), (.03, 1.0, .46))]
    m = dict(lata=pi.metal('#7a94a0', '#7a3a18', '#5a6a5a', .4, .55), fierro=pi.metal('#5a5650'), blanco=pi.tela('#e4dcc4', tinte=0, sucio=.9), azul=pi.tela('#24406a', tinte=0), negro=pi.liso('#1a1a1c', .35, .001, '#2c2a28'), oro=pi.metal('#d8a83a', gasto=.25), goma=pi.liso('#5ab0a8', .4, .001, '#3a7a7a'), flor1=pi.liso('#e85a7a', .5), flor2=pi.liso('#f0e0c0', .5), flor3=pi.liso('#f08a2a', .5), vidrio=pi.liso('#2a4a50', .05), amarillo=pi.liso('#f0c02a', .3, .001, '#c88a1a'), naranja=pi.tela('#e0601a', tinte=0, sucio=.8))
    return b, m, dict(paso=.0082, caras=9000, lejos=3000)

if __name__ == '__main__':
    n = sys.argv[1]; b, m, o = globals()[n]()
    if len(sys.argv) > 2: o['lado'] = int(sys.argv[2])
    fabrica(b, m, **o)
