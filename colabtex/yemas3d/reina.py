"""Lo grande de la misión del Balneario. python reina.py reina|tentaculo|huevito [lado]
Mismo taller que bichos.py. En metros de molde: el juego las dibuja a otra escala
(js/balneario/reina.js y tentaculo.js), por eso los materiales van con esc grande."""
import sys
from esculpe import *
import pieles as pi
from bichos import dientes, percebes

PIEL = ('#12304a', '#2a6a80', '#74bcb0')


def reina():
    b = Bicho('reina'); b.sueltos = ['parA', 'parB', 'mand', 'ojo']; H = b.hueso
    H('raiz', None, (0, 0, -.1)); H('torso', 'raiz', (0, .55, -.1)); H('cuello', 'torso', (0, 1.2, -.1)); H('cabeza', 'cuello', (0, 1.7, -.08))
    O = v3(0, 2.13, .34); H('ojo', 'cabeza', O); H('parA', 'cabeza', O); H('parB', 'cabeza', O); H('mand', 'cabeza', (0, 1.74, .02))
    for s, n in ((1, 'D'), (-1, 'I')):
        for k in range(5): a = np.radians((74, 48, 22, -4, -30)[k]); H(f'gola{n}{k}', 'cuello', (s * np.cos(a) * .42, 1.38 + np.sin(a) * .36, -.22))
    xs = np.linspace(-1, 1, 7)
    for i, x in enumerate(xs):
        z = .46 - .16 * x * x; H(f'barba{i}0', 'mand', (x * .34, 1.50, z)); H(f'barba{i}1', f'barba{i}0', (x * .40, 1.22, z + .10)); H(f'barba{i}2', f'barba{i}1', (x * .43, 1.10, z + .12))
    q = dict(k=.14, blando=.09)
    # cuerpo que sale del agua, cuello y cabeza
    b.tubo('piel', ['raiz', 'torso', 'cuello', 'cabeza'], [(0, -.75, -.14, 1.02), (0, .30, -.12, .80), (0, 1.0, -.12, .46), (0, 1.75, -.12, .40)], **q)
    for s in (1, -1): b.bola('piel', 'torso', (s * .78, .42, -.08), (.42, .38, .40), **q); [b.bola('panza', 'torso', (s * .16, .40 - q * .22, .47 + q * .12), (.32 + .04 * q, .15, .17), k=.06, blando=.08) for q in range(5)]
    b.bola('piel', 'cabeza', (0, 2.12, -.12), (.70, .56, .62), **q); b.bola('piel', 'cabeza', (0, 2.42, -.40), (.60, .52, .56), **q); b.bola('piel', 'cabeza', (0, 1.88, .22), (.46, .22, .36), **q)
    for s in (1, -1): b.bola('piel', 'cabeza', (s * .46, 1.98, .16), (.24, .25, .26), k=.1); b.tubo('piel', 'cabeza', [(s * .04, 2.34, .56, .05), (s * .20, 2.42, .52, .075), (s * .40, 2.47, .38, .07), (s * .60, 2.46, .16, .05), (s * .74, 2.56, .02, .012)], k=.10)
    # el gran ojo, con dos párpados sueltos
    b.bola('hueco', 'cabeza', O, .335, op='-', k=.05); b.bola('ojo', 'ojo', O, .285, g='ob', dato=(0, 0, 1)); b.bola('carne', 'cabeza', O - v3(0, 0, .1), .30, g='fondo')
    for n, s in (('parA', 1), ('parB', -1)):
        d = lambda P, O=O: np.abs(np.linalg.norm(P - O, axis=-1) - .312) - .021; b.pieza('parpado', n, d, O, .34, g=n)
        b.corta('labio', (lambda s: lambda P: s * (P[..., 1] - O[1] + .02) - .003 - .03 * np.cos(P[..., 0] * 5) * (s < 0) * 0)(s), O, .5, g=n, k=.02); b.corta('labio', lambda P: P[..., 2] - O[2] + .02, O, .5, g=n, k=.01)
        b.tubo('parpado', n, [(*(O + v3(np.sin(t) * .315 * np.cos(.42), s * .315 * np.sin(.42), np.cos(t) * .315 * np.cos(.42))), .026) for t in np.linspace(-1.15, 1.15, 9)], g=n, k=.03); b.tubo('parpado', n, [(*(O + v3(np.sin(t) * .315 * np.cos(.85), s * .315 * np.sin(.85), np.cos(t) * .315 * np.cos(.85))), .022) for t in np.linspace(-1., 1., 9)], g=n, k=.03)
    for s in (1, -1): # ojos chicos, siempre abiertos
        for x, y, z, r in ((.50, 2.10, .34, .085), (.575, 1.93, .27, .062), (.42, 1.93, .42, .05)): e = v3(s * x, y, z); d = uni(v3(s * .55, .05, 1)); b.bola('piel', 'cabeza', e - d * .02, r * 1.35, k=.04); b.bola('hueco', 'cabeza', e + d * r * .5, r * 1.02, op='-', k=.02); b.bola('ojito', 'cabeza', e + d * r * .1, r, g=f'oj{s}{x}', dato=d)
    # boca ancha: tres filas de dientes arriba y dos abajo
    B = v3(0, 1.70, .40); b.corta('carne', lambda P: (np.linalg.norm((P - B) / v3(.37, .155, .40), axis=-1) - 1) * .155, B, .42, k=.04); b.bola('garganta', 'cabeza', B - v3(0, 0, .16), (.24, .10, .10), op='-', k=.03)
    b.bola('piel', 'mand', (0, 1.565, .20), (.40, .125, .40), g='m', k=.05); b.bola('piel', 'mand', (0, 1.53, .42), (.24, .10, .20), g='m', k=.08); b.corta('carne', lambda P: (np.linalg.norm((P - v3(0, 1.70, .24)) / v3(.33, .13, .36), axis=-1) - 1) * .13, (0, 1.70, .24), .4, g='m', k=.03)
    for f, (n, y, sg, m, L) in enumerate((('cabeza', 1.800, -1, 15, .115), ('cabeza', 1.795, -1, 12, .075), ('mand', 1.615, 1, 14, .11), ('mand', 1.62, 1, 11, .07))):
        w = 1 - .2 * (f % 2); dientes(b, n, (lambda w, y: lambda a: v3(np.sin(a) * .315 * w, y - .03 * abs(np.sin(a)) * 0, .20 + np.cos(a) * .345 * w))(w, y), None, sg, m, -78, 78, L, gr=.021, meter=.03, sem=20 + f, g=f'd{f}')
    # la barba: tentáculos que cuelgan del mentón
    for i, x in enumerate(xs):
        z = .46 - .16 * x * x; h = [f'barba{i}{k}' for k in range(3)]; L = .46 + .10 * (i % 2) + .22 * abs(x); pts = [(x * .32, 1.55, z - .04, .078), (x * .36, 1.36, z + .08, .070), (x * .40, 1.22, z + .10, .060), (x * .43, 1.22 - (L - .33) * .45, z + .12, .046), (x * .45, 1.22 - (L - .33) * .8, z + .11, .034), (x * .48, 1.55 - L - .04, z + .17, .012)]
        b.tubo('barba', [h[0], h[0], h[1], h[1], h[2]], pts, g=f'ba{i}', k=.03, blando=.035)
        for j in range(12): t = j / 12 * 4.8; a = int(t); p = np.array(pts[a]) * (1 - t + a) + np.array(pts[a + 1]) * (t - a); b.tarro('ventosa', h[min(2, a // 2)], p[:3] + v3(0, 0, p[3] * .86), (0, 0, 1), p[3] * .16, p[3] * .32, p[3] * .42, g=f'vb{i}', borde=.003, k=.003)
    # la gola: un cuello de aletas abierto como abanico, con sus varillas
    for s, n in ((1, 'D'), (-1, 'I')):
        A = np.radians([74, 48, 22, -4, -30]); C = v3(0, 1.38, -.22); T = [1.62, 1.86, 1.78, 1.46, 1.06]
        for k in range(5):
            u = v3(s * np.cos(A[k]), np.sin(A[k]), -.16); u = uni(u); a = C + u * .36; e = C + u * T[k]; m = C + u * (T[k] * .62) + v3(0, 0, .05); b.tubo('varilla', f'gola{n}{k}', [(*a, .055), (*m, .036), (*e, .008)], g='gola' + n, k=.03, blando=.05)
        def tela(P, s=s, k0=None):
            q = P - C; x, y, z = q[..., 0] * s, q[..., 1], q[..., 2]; r = np.hypot(x, y); t = np.arctan2(y, x); R = np.interp(-t, -A, T); w = np.abs(np.cos((t - A[2]) / np.radians(26) * np.pi)); R = R * (.80 + .17 * w ** 2) ; h = z + .16 * r - .05 * np.sin(np.pi * np.clip(r / 1.25, 0, 1)) + .045 * np.cos(t / np.radians(26) * 2 * np.pi) * np.clip(r, 0, 1)
            return np.maximum(np.maximum(np.abs(h) * .8 - .012, r - R), np.maximum(t - A[0] - .02, A[4] - .02 - t) * np.maximum(r, .1)) * .9
        for k in range(5): # un pedazo de tela por varilla, para que cada una mande lo suyo
            lo = (A[k] + A[k + 1]) / 2 if k < 4 else -9; hi = (A[k] + A[k - 1]) / 2 if k else 9; u = uni(v3(s * np.cos(A[k]), np.sin(A[k]), -.16))
            b.pieza('membrana', f'gola{n}{k}', (lambda lo, hi, s: lambda P: np.maximum(tela(P, s), np.maximum(np.arctan2(P[..., 1] - C[1], (P[..., 0] - C[0]) * s) - hi, lo - np.arctan2(P[..., 1] - C[1], (P[..., 0] - C[0]) * s)) * .5))(lo, hi, s), C + u * T[k] * .55, T[k] * .72, g='gola' + n, k=.012, blando=.09)
    # la corona: el huevo del que nació, roto en puntas, con la yema adentro
    E, RE = v3(0, 2.92, -.32), gira(-8); dz = lambda a: .42 * (np.abs(((a * 9 / 6.2832 + .12 * np.sin(a * 2)) % 1) * 2 - 1) - .5) + .05 * np.sin(a * 3 + 1); b.huevo('cascara', 'cabeza', E, .68, .98, grosor=.05, R=RE, g='cor')
    b.corta('filo', lambda P: (lambda q: (.20 + dz(np.arctan2(q[..., 0], q[..., 2])) - q[..., 1]) * .55)((P - E) @ RE), E, 1.2, g='cor', k=.006); b.bola('yema', 'cabeza', E + v3(0, .02, 0), (.58, .44, .58), g='yo')
    b.aro('oro', 'cabeza', E + RE @ v3(0, -.30, 0), RE @ v3(0, 1, 0), .655, .05, g='or', k=.01)
    for i in range(9): a = (i + .5) * 2 * np.pi / 9; d = RE @ v3(np.sin(a), 0, np.cos(a)); b.bola(('joya', 'perla')[i % 2], 'cabeza', E + RE @ v3(0, -.30, 0) + d * .70, .058 if i % 2 else .07, g=f'j{i}')
    # corales que le crecieron entre las puntas
    r = np.random.default_rng(6)
    for i in range(10):
        a = r.uniform(0, 6.28); d = RE @ v3(np.sin(a), 0, np.cos(a)); p = E + RE @ v3(0, -.34, 0) + d * .64; u = uni(d + v3(0, r.uniform(.6, 1.6), 0)); L = r.uniform(.22, .42); pp = p + u * L; b.palo('coral', 'cabeza', p, pp, .036, .022, g='co', k=.02)
        for _ in range(3): w = uni(u + r.normal(size=3) * .6); c = p + u * L * r.uniform(.45, 1); b.palo('coral', 'cabeza', c, c + w * L * .5, .022, .010, g='co', k=.015)
    for s in (1, -1):
        c = v3(s * .88, .58, -.10); RH = gira(0, 0, -s * 42); b.huevo('cascara', 'torso', c, .40, .46, grosor=.04, R=RH, g=f'ho{s}'); b.corta('filo', (lambda c, RH: lambda P: (lambda q: q[..., 1] - .02 - .16 * (np.abs(((np.arctan2(q[..., 0], q[..., 2]) * 8 / 6.2832) % 1) * 2 - 1) - .5))((P - c) @ RH) * .6)(c, RH), c, .8, g=f'ho{s}', k=.006)
        for i in range(5): a = np.radians(-60 + 30 * i); d = RH @ uni(v3(np.sin(a) * .9, .9, np.cos(a) * .5)); b.palo('coral', 'torso', c + d * .36, c + d * .62, .05, .012, g=f'hc{s}', k=.02)
    # el collar de huevos: falta uno, justo al medio
    K, RK = v3(0, .80, -.06), gira(14); b.aro('oro', 'cuello', K, RK @ v3(0, 1, 0), .74, .032, g='cl', k=.01)
    for i in range(17):
        a = (i - 8) * 2 * np.pi / 17; d = RK @ v3(np.sin(a), 0, np.cos(a)); c = K + d * .775
        b.tarro('oro', 'cuello', c - v3(0, .045, 0), (0, 1, 0), .032, .055, .092, g=f'cz{i}', borde=.006)
        if i != 8: b.huevo('huevo', 'cuello', c + v3(0, .06, 0), .080, .108, g=f'hu{i}')
    b.marcas['hueco'] = [round(float(x), 4) for x in K + RK @ v3(0, 0, 1) * .775 + v3(0, .06, 0)]; b.marcas['herida'] = [.30, 2.56, .24]
    b.bola('herida', 'cabeza', (.30, 2.56, .20), (.10, .10, .10), op='-', k=.05); b.bola('carne', 'cabeza', (.30, 2.54, .17), .09, k=.03)
    percebes(b, 'torso', None, [((1.02, .22, .16), (.8, .1, .5)), ((-1.0, .12, .2), (-.8, .1, .5)), ((.66, -.12, .62), (.5, 0, 1)), ((-.62, -.2, .66), (-.5, 0, 1))], 5, esc=2.8); percebes(b, 'cabeza', None, [((-.62, 2.36, .12), (-.8, .4, .4)), ((.66, 2.26, -.1), (.9, .3, 0)), ((-.52, 2.62, -.02), (-.7, .6, .3))], 6, esc=2.2)
    e = 2.6; m = dict(piel=pi.anillos(PIEL, esc=e, luz=.9), panza=pi.piel(('#5a8a90', '#94beb0', '#e0e4c4'), '#8a5a7a', esc=e, asp=.25), barba=pi.anillos(('#101c30', '#2a4860', '#6a6a94'), esc=1.6, luz=.8), parpado=pi.piel(('#2a5a6a', '#5a9a98', '#a8d8c0'), '#4a2a5a', esc=e, asp=.24), labio=pi.liso('#7a3a5a', .2, .002, '#a85a70', e), ojo=pi.ojo(('#fff6b0', '#ffc23a', '#a8380e'), '#d8d0b0', (.13, .50), 1.1, .72), ojito=pi.ojo(('#eaffd0', '#7affd0', '#0e5a5a'), '#1a3038', (.62, .16), 1.2, .9),
        hueco=pi.liso('#0a0a14', .4), herida=pi.carne(('#2a0a10', '#8a1a1c', '#d85030'), esc=e), carne=pi.carne(('#2a0a18', '#6a1c2c', '#b04a50'), esc=e), garganta=pi.liso('#07040a', .3), diente=pi.diente, ventosa=pi.liso('#d0a8b4', .28, .001, '#8a5a7c'), membrana=pi.anillos(('#4a1c5a', '#b03a74', '#ff9a7a'), esc=2.4, luz=1.1), varilla=pi.piel(('#3a1c44', '#7a3a60', '#d89080'), '#2a1030', esc=e, asp=.25), cascara=corona(e), filo=pi.liso('#fff2d0', .5, .002, '#d8b880', e), yema=pi.yema(.9),
        oro=pi.metal('#e0b040', '#7a4a1c', '#4a8a78', asp=.24, gasto=.35, esc=e), joya=pi.liso('#1ab8a0', .06, 0, '#0a5a6a', luz=.35), perla=pi.liso('#f4ece4', .12, 0, '#d8c8d0'), coral=pi.liso('#e8543a', .6, .004, '#f49a6a', 1.4), huevo=pi.cascara(('#c8b898', '#ece0c4', '#fff8e8'), '#5a7a6a', esc=.9, grieta=.5), percebe=pi.percebe, hoyo=pi.liso('#15120e', .9))
    return b, m, dict(paso=.0245, caras=30000, lejos=8000, talla=3., mezcla=.003)


def tentaculo():
    """Recto hacia arriba, con las ventosas mirando a +z. 10 de largo y 16 huesos."""
    b = Bicho('tentaculo'); H = b.hueso; N, L = 16, 10.; Y = np.linspace(0, L, N + 1); [H(f't{i}', f't{i-1}' if i else None, (0, Y[i], 0)) for i in range(N)]
    R = lambda y: .78 * (1 - y / L) ** .72 * (1 - .12 * np.exp(-((y - 0) / 1.2) ** 2)) + .045 + .03 * np.sin(y * 2.1) * (1 - y / L); T = np.linspace(-.4, L, 40); h = lambda y: f't{int(np.clip(y / L * N, 0, N - 1))}'
    b.tubo('piel', [h((T[j] + T[j + 1]) / 2) for j in range(39)], [(0, y, 0, R(max(y, 0))) for y in T], k=.10, blando=.16)
    b.tubo('vientre', [h((T[j] + T[j + 1]) / 2) for j in range(38)], [(0, y, R(max(y, 0)) * .42, R(max(y, 0)) * .70) for y in T[:39]], k=.08, blando=.16)
    y = .5; j = 0
    while y < L - .25: # dos hileras de ventosas, más chicas hacia la punta
        r = R(y); s = 1 if j % 2 else -1; q = r * .34 + .008; n = uni(v3(s * .34, 0, 1)); c = v3(s * r * .40, y, r * .42) + n * r * .64
        b.tarro('ventosa', h(y), c, n, q * .30, q * .80, q * 1.08, g=f'v{j}', borde=.006, k=.01); b.bola('fondo', h(y), c + n * q * .34, (q * .78, q * .78, q * .34), R=base(n), g=f'v{j}', op='-', k=.01); b.bola('fondo', h(y), c + n * q * .02, q * .2, g=f'v{j}', k=.02); y += q * 1.06 + .01; j += 1
    for i in range(26): # cresta de espinas por el lomo
        y = .3 + i * .335; r = R(y); b.palo('espina', h(y), (0, y, -r * .8), (.03 * np.sin(i * 2.3), y + .14 + .1 * r, -r * 1.12 - .16 * (r + .25)), .05 + .06 * r, .008, k=.05)
    r = np.random.default_rng(4); l = []
    for i in range(11): y = .3 + i * .62 + r.uniform(-.1, .1); a = np.pi + r.uniform(-1.5, 1.5); d = v3(np.sin(a), 0, np.cos(a)); l.append((y, d))
    for y, d in l: percebes(b, h(y), None, [(v3(0, y, 0) + d * R(y) * .98, d)], int(y * 100), esc=3.4 * (R(y) + .25))
    # un pedazo de red y una soga que se le enredaron
    for y0 in (1.6, 1.95, 4.4): b.tubo('soga', h(y0), [(np.sin(a) * (R(y0) + .05), y0 + .16 * np.sin(a + y0), np.cos(a) * (R(y0) * 1.02 + .10 + .08 * np.cos(a)), .045) for a in np.linspace(0, 6.283, 22)], g=f'so{y0}')
    e = 4.2; m = dict(piel=pi.anillos(PIEL, esc=e, luz=1.), vientre=pi.piel(('#3a3a5a', '#8a6a8a', '#d8a8a0'), '#4a2a5a', esc=e, asp=.22), ventosa=pi.liso('#d8a8ac', .25, .001, '#a0607c', e), fondo=pi.liso('#5a2440', .25, .001, '#8a3a5a', e), espina=pi.liso('#c8b890', .4, .001, '#3a4a4a', e), percebe=pi.percebe, hoyo=pi.liso('#15120e', .9), soga=pi.soga(esc=1.6))
    return b, m, dict(paso=.035, caras=12000, lejos=4200, talla=4.2)


def huevito():
    """El huevo de la ofrenda y lo que lleva dentro. La cáscara va en dos mitades sueltas."""
    b = Bicho('huevito'); b.sueltos = ['tapa', 'cria', 'ojoD', 'ojoI', 'risa']; H = b.hueso; H('raiz', None, (0, 0, 0)); H('tapa', 'raiz', (0, .40, -.20)); H('cria', 'raiz', (0, .22, 0)); H('cabeza', 'cria', (0, .34, .0)); H('ojoD', 'cabeza', (.085, .42, .11)); H('ojoI', 'cabeza', (-.085, .42, .11)); H('coleta', 'cabeza', (0, .60, 0))
    H('risa', 'cabeza', (0, .33, .12))
    for s, n in ((1, 'D'), (-1, 'I')): H('aleta' + n, 'cria', (s * .12, .28, .05)); H('aletb' + n, 'aleta' + n, (s * .21, .20, .09))
    C, R0, H0 = v3(0, .36, 0), .27, .36; dz = lambda a: .045 * (np.abs(((a * 10 / 6.2832 + .2 * np.sin(a * 3)) % 1) * 2 - 1) - .5); corte = lambda P: (P[..., 1] - .42 - dz(np.arctan2(P[..., 0], P[..., 2]))) * .8
    b.huevo('cascara', 'raiz', C, R0, H0, grosor=.022, g='ab'); b.corta('filo', lambda P: -corte(P) + .001, C, .6, g='ab', k=.002); b.huevo('cascara', 'tapa', C, R0, H0, grosor=.022, g='ar'); b.corta('filo', corte, C, .6, g='ar', k=.002)
    q = dict(k=.06, blando=.03); b.bola('piel', 'cria', (0, .20, 0), (.15, .13, .14), **q); b.bola('piel', 'cabeza', (0, .40, .0), (.185, .165, .165), **q); b.bola('piel', 'cabeza', (0, .53, -.02), (.11, .10, .10), **q); b.tubo('piel', 'coleta', [(0, .58, -.02, .05), (.01, .655, -.01, .03), (.03, .685, .02, .018)], **q)
    for s, n in ((1, 'D'), (-1, 'I')): # los ojos tienen dos caras: adelante la tierna, atrás la de verdad
        e = v3(s * .088, .415, .098); b.bola('ojo', 'ojo' + n, e, .072, g='oj' + n, dato=(s * .25, .1, 1)); b.tubo('piel', ['aleta' + n, 'aletb' + n], [(s * .10, .27, .06, .042), (s * .20, .20, .10, .034), (s * .24, .12, .16, .014)], **q); b.bola('rubor', 'cabeza', (s * .140, .335, .090), (.034, .021, .03), k=.02)
    b.bola('boca', 'cabeza', (0, .335, .162), (.022, .013, .03), op='-', k=.012)
    # la sonrisa de verdad: aparte, porque aparece al final y no le cabe en la cara
    L = np.array([(-.150, .372, .098), (-.108, .322, .140), (-.055, .294, .168), (0, .286, .176), (.055, .294, .168), (.108, .322, .140), (.150, .372, .098)]); b.tubo('boca', 'risa', [(*p, .008 + .024 * (1 - abs(i - 3) / 3) ** .6) for i, p in enumerate(L)], g='ri', k=.012)
    for i in range(17):
        t = (i + .5) / 17 * 6; j = int(t); p = L[j] + (L[min(6, j + 1)] - L[j]) * (t - j); g = (1 - abs(t - 3) / 3.3) ** .6; z = v3(p[0] * .08, 0, .026 * g + .007)
        for u in (1, -1): b.palo('diente', 'risa', p + z + v3(0, u * .024 * g, -.006), p + z + v3(0, u * .001, .003), .0095 * (.5 + .5 * g), .003, g=f'di{u}', k=.002)
    for i in range(6): a = i * np.pi / 3 + .3; b.tubo('piel', 'cria', [(np.sin(a) * .09, .13, np.cos(a) * .09, .05), (np.sin(a) * .15, .075, np.cos(a) * .15, .034), (np.sin(a) * .185, .085, np.cos(a) * .185, .014)], k=.03)
    m = dict(cascara=venas(), filo=pi.liso('#e8dcc4', .5, .001, '#8a6a68', .6), piel=pi.anillos(('#2a6a80', '#5ac0b8', '#b8f0d8'), esc=.55, luz=.9), ojo=dos_caras(), rubor=pi.liso('#ff8a8a', .4), boca=pi.liso('#12030a', .3), diente=pi.liso('#fff6e0', .2, 0, '#e8d8b0', 1, .25))
    return b, m, dict(paso=.0062, caras=11000, lejos=2400, talla=.8)


def corona(e):
    """Cáscara vieja pero lavada por el mar: marfil, grietas doradas que alumbran y verdín abajo."""
    def f(P, N, Z):
        p = P / e; q = p + np.stack([fbm(p, 6, 211), fbm(p, 6, 212), fbm(p, 6, 213)], -1) * .035; n = fbm(p, 4, 214); c = pi.lin(['#b8a88c', '#e6dcc2', '#fff8e6'], n * .8 + .6); b1, az = celdas(q, .2, 2); m = paso01(-.05, .3, fbm(p, 2.4, 217)); g = (1 - paso01(0, .013, b1)) * m; b2, _ = celdas(q, .07, 5); g2 = (1 - paso01(0, .006, b2)) * paso01(.1, .4, fbm(p, 3, 219))
        c = c * (1 - .10 * (az - .5)[:, None]); v = paso01(.12, .5, fbm(p, 5, 221)); c = mez(c, hexa('#6a9a8a'), v * .45); c = mez(c, hexa('#ffb43a'), g * .9); c = mez(c, hexa('#6a5a48'), g2 * .6); return c, .38 + .2 * n, g * .9, 0, (-.006 * g - .002 * g2 + .0015 * fbm(p, 50, 222, 3)) * e
    return f


def dos_caras():
    """Un ojo por lado: negro, enorme y con brillos adelante; atrás, el de ella."""
    mala = pi.ojo(('#fff6b0', '#ffc23a', '#a8380e'), '#0c0508', (.12, .62), 1.6, .95)
    def f(P, N, Z):
        D = np.stack([np.asarray(z['dato'], float) / np.linalg.norm(z['dato']) for z in Z]); j, c = pi.cerca(P, Z); q = P - c[j]; q /= np.linalg.norm(q, axis=1, keepdims=True); co = (q * D[j]).sum(1)
        X = np.cross([0., 1, 0], D[j]); X /= np.linalg.norm(X, axis=1, keepdims=True); Y = np.cross(D[j], X); x, y = (q * X).sum(1), (q * Y).sum(1); an = np.arccos(np.clip(co, -1, 1))
        t = an / 1.0; c1 = pi.lin(['#120c16', '#1c1622', '#5a3a1e'], np.clip(t - .1, 0, 1)); m = 1 - paso01(.92, 1.0, t); c1 = mez(np.broadcast_to(hexa('#ffc84a'), (len(P), 3)), c1, m)
        b1 = 1 - paso01(.20, .24, np.hypot(x + .24, y - .34)); b2 = 1 - paso01(.09, .12, np.hypot(x - .26, y + .24)); br = np.clip(b1 + b2, 0, 1); c1 = mez(c1, hexa('#ffffff'), br)
        Z2 = [{**z, 'dato': tuple(-np.asarray(z['dato'], float))} for z in Z]; c2, asp, l2, _, h2 = mala(P, N, Z2); at = paso01(.05, -.05, co)
        return mez(c1, c2, at), .08, br * .7 * (1 - at) + l2 * at, 0, h2 * at
    return f


def venas():
    """Cáscara de hueso, casi transparente: por debajo le corren venas que laten."""
    def f(P, N, Z):
        q = P + np.stack([fbm(P, 7, 211), fbm(P, 7, 212), fbm(P, 7, 213)], -1) * .05; n = fbm(P, 9, 201); g = np.abs(fbm(q, 5, 204, 2)); h = np.abs(fbm(q + .3, 11, 205, 2)); baja = paso01(.62, .05, P[:, 1]); v = (1 - paso01(.006, .040, g)) * (.6 + .4 * baja); w = (1 - paso01(.003, .030, h)) * paso01(-.35, .1, fbm(P, 5, 206)) * .7; m = np.clip(v + w * .7, 0, 1); an = paso01(.10, .0, g)
        c = pi.lin(['#b9ac9c', '#e2d8c6', '#fbf3e2'], n + .5); c = mez(c, hexa('#7a4a56'), an * .45); c = mez(c, hexa('#4a0f22'), m * .9); c = mez(c, hexa('#5a5f52'), paso01(.2, .55, fbm(P, 6, 207)) * .3 * baja); return c, .30 + .15 * n, m * .55 + an * .05, 0, .0010 * fbm(P, 60, 203, 3) + .0022 * m
    return f


if __name__ == '__main__':
    n = sys.argv[1]; b, m, o = globals()[n]()
    if len(sys.argv) > 2: o['lado'] = int(sys.argv[2])
    fabrica(b, m, **o)
