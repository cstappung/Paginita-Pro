"""La Alborada, el arma prodigiosa: un gramófono que dispara la salida del sol.
Corazón de sol en su jaula de vidrio, bocina de pétalos, diapasón y manivela."""
from comun import *
from fotonica import ovoide, aro
YC = .0900

def bocina(a, z0, z1, r0, r1, mat, hueso, petalos=10, gr=.0013):
    n, m = (20, petalos * 8) if LOD.fino else (4, petalos * 2); v = []; th = np.linspace(0, 2 * math.pi, m, endpoint=False)
    def fila(t, d):
        w = abs(np.cos(th * petalos / 2)) ** .55; r = r0 + (r1 - r0) * (.24 * t + .76 * t ** 4.2); r = r * (1 - .13 * t ** 5 * (1 - w)) - d; z = z0 + (z1 - z0) * t - .012 * t ** 6 * (w - .5) * -1; onda = .0011 * t ** 1.5 * np.cos(th * petalos); return np.c_[(r + onda) * np.cos(th), YC + (r + onda) * np.sin(th), np.broadcast_to(z, th.shape)]
    T = np.linspace(0, 1, n) ** .8; F = [fila(t, 0) for t in T] + [fila(t, gr * (1 if t > .02 else 1)) for t in T[::-1]]; k = len(F); f = []
    for i in range(k):
        for j in range(m): j2 = (j + 1) % m; i2 = (i + 1) % k; f.append((i * m + j, i * m + j2, i2 * m + j2, i2 * m + j))
    P = Pieza(np.concatenate(F), f, mat, hueso); import taller
    if taller._volumen(P) < 0: P.f = [q[::-1] for q in P.f]
    return a.pon(P)

def disena():
    a = Arma('alborada'); a.hueso('corazon', (0, YC, -.0620), suelto=True); a.hueso('manivela', (-.0250, .0840, .0320)); a.hueso('engrane', (-.0230, .0840, .0050)); a.hueso('bocina', (0, YC, -.1300)); a.hueso('diapason', (0, YC, -.2050)); a.hueso('jaula', (0, YC + .030, -.0250))
    mango(a, 'nogal', arm='laton', med='cromo'); guarda(a, 'laton'); gatillo(a, 'cromo')
    # --- caja de madera y culata ---
    a.loft([dict(c=(0, .0800, -.0230), a=.0185, b=.0270, n=3.2), dict(c=(0, .0800, .0100), a=.0205, b=.0280, n=3), dict(c=(0, .0800, .0500), a=.0200, b=.0270, n=2.9), dict(c=(0, .0790, .0900), a=.0150, b=.0190, n=2.5), dict(c=(0, .0750, .1250), a=.0135, b=.0165, n=2.2), dict(c=(0, .0680, .1800), a=.0160, b=.0240, n=2.3), dict(c=(0, .0560, .2400), a=.0185, b=.0400, n=2.5), dict(c=(0, .0520, .2850), a=.0190, b=.0480, n=2.7)], 'nogal', seg=36, tramos=3, tapas=.08)
    a.loft([dict(c=(0, .0518, .2865), a=.0196, b=.0488, n=2.7), dict(c=(0, .0510, .2960), a=.0188, b=.0480, n=2.7)], 'laton', seg=34, tramos=1, tapas=.15)
    a.placa([(-.1800, .0440, .003), (.0300, .0480, .003), (.0300, .0570, .003), (-.1800, .0560, .003)], .0130, 'laton', bisel=.0016)
    for q in (-1, 1):                                                    # soles de latón en la culata
        a.solido(circ(.2350, .0580, .0100, 28), .0170, .0196, 'laton', bisel=.0008).escala(x=q); a.solido(circ(.2350, .0580, .0056, 24), .0190, .0208, 'yema', bisel=.0014).escala(x=q)
        if LOD.fino:
            for i in range(12): a.caja((0, .0140, 0), (.0020, .0050 if i % 2 else .0034, .0018), 'laton', bisel=.0004).gira('x', i * 30, (0, 0, 0)).mueve(q * .0180, .0580, .2350).chica()
    a.texto('ALBORADA', (.0204, .0660, .044), .0082, 'laton', lado=1, hondo=.0005)
    # --- maquinaria al costado ---
    a.placa([(-.0140, .0640, .010), (-.0140, .1040, .010), (.0520, .1040, .010), (.0520, .0640, .010)], .0040, 'laton', x=-.0200, bisel=.0010)
    a.solido(dientes(.0320, .0840, .0165, 22), -.0252, -.0222, 'cobre', 'manivela', bisel=.0004, pasos=1, huecos=[circ(.0320 + .0088 * math.cos(w), .0840 + .0088 * math.sin(w), .0034, 14) for w in np.arange(5) * 2 * math.pi / 5]); a.solido(dientes(.0050, .0840, .0118, 15), -.0252, -.0222, 'cromo', 'engrane', bisel=.0004, pasos=1, huecos=[circ(.0050 + .0060 * math.cos(w), .0840 + .0060 * math.sin(w), .0022, 12) for w in np.arange(4) * math.pi / 2]); a.cil((-.0245, .0840, .0050), .0026, .0060, 'laton', 'engrane', 'x', seg=14)
    a.cil((-.0300, .0840, .0320), .0042, .0160, 'cromo', 'manivela', 'x', seg=20); a.placa([(.0275, .0800, .004), (.0365, .0800, .004), (.0350, .1190, .003), (.0290, .1190, .003)], .0040, 'cromo', 'manivela', x=-.0365, bisel=.0010); a.cil((-.0410, .1150, .0320), .0022, .0090, 'cromo', 'manivela', 'x', seg=12)
    a.torno([(-.0420, 0), (-.0420, .0045, .001), (-.0480, .0066, .004), (-.0590, .0070, .004), (-.0640, .0040, .003), (-.0640, 0)], 'baquelita', 'manivela', (0, .1150, .0320), 'x', seg=20)
    # --- jaula del sol ---
    for z in (-.0265, -.0985): aro(a, z + .0040, z - .0040, .0275, .0160, 'laton', b=.0012); aro(a, z + .0018, z - .0018, .0290, .0200, 'cobre', b=.0006)
    a.cil((0, YC, -.0245), .0240, .0050, 'cromo', seg=28); a.cil((0, YC, -.1010), .0240, .0050, 'cromo', seg=28)
    for k in range(6):
        w = math.pi / 6 + k * math.pi / 3; h = 'jaula' if k in (0, 1, 2) else 'raiz'; a.barre([(q * math.cos(w), YC + q * math.sin(w), z) for z, q in ((-.0270, .0262), (-.0400, .0312), (-.0625, .0332), (-.0850, .0312), (-.0980, .0262))], rect(-.0022, -.0011, .0022, .0011, .0004), 'laton', h, arriba=(math.cos(w), math.sin(w), 0), suave=4)
    ovoide(a, (0, YC, -.0625), .0660, .0262, 'vidrio', 'corazon', 36, 24, punta=.05); a.bola((0, YC, -.0625), .0150, 'sol', 'corazon', seg=28)
    if LOD.fino:
        for k in range(8): w = k * math.pi / 4; a.tubo([(q * math.cos(w + z * 30), YC + q * math.sin(w + z * 30), -.0625 + z) for z, q in ((-.0200, .0060), (-.0140, .0165), (0, .0200), (.0140, .0165), (.0200, .0060))], .0006, 'filamento', 'corazon', seg=5, suave=4)
    for s in (1, -1): a.torno([(s * .0285, 0), (s * .0285, .0105, .0006), (s * .0325, .0105, .0008), (s * .0350, .0060, .001), (s * .0350, 0)], 'cromo', 'corazon', (0, YC, -.0625), seg=26)
    # --- garganta, bocina y diapasón ---
    a.torno([(-.1020, .0100), (-.1020, .0255, .002), (-.1080, .0255, .002), (-.1180, .0170, .006), (-.1320, .0150, .001), (-.1320, .0100)], 'laton', c=(0, YC, 0), seg=36, cerrado=True)
    for i in range(3): aro(a, -.1180 - i * .0060, -.1212 - i * .0060, .0190 - i * .0008, .0120, 'cobre', b=.0010)
    bocina(a, -.1290, -.3420, .0140, .0640, 'laton', 'bocina'); a.cil((0, YC, -.1480), .0085, .0400, 'interior', 'bocina', seg=16)
    for q in (-1, 1): a.barre([(q * .0060, YC, -.2080), (q * .0110, YC, -.2160), (q * .0135, YC, -.2300), (q * .0135, YC, -.3200), (q * .0135, YC, -.3760)], rect(-.0040, -.0026, .0040, .0026, .0010), 'cromo', 'diapason', arriba=(1, 0, 0), suave=5, escala=lambda t: 1 - .30 * t); a.bola((q * .0135, YC, -.3790), .0046, 'cromo', 'diapason', seg=16)
    a.barre([(-.0070, YC, -.2090), (0, YC, -.2045), (.0070, YC, -.2090)], rect(-.0040, -.0026, .0040, .0026, .0008), 'cromo', 'diapason', arriba=(0, 0, 1), suave=5); a.cil((0, YC, -.1820), .0032, .0500, 'cromo', 'diapason', seg=14); a.bola((0, YC, -.2230), .0056, 'sol', 'diapason', seg=18)
    # --- empuñadura de adelante ---
    a.loft([dict(c=(0, .0440, -.1100), a=.0150, b=.0130, n=2.6), dict(c=(0, .0425, -.1350), a=.0190, b=.0165, n=2.4), dict(c=(0, .0425, -.1850), a=.0195, b=.0170, n=2.4), dict(c=(0, .0440, -.2180), a=.0150, b=.0130, n=2.5)], 'nogal', seg=30, tramos=4, tapas=.4)
    a.torno([(-.2200, 0), (-.2200, .0125, .001), (-.2250, .0125, .002), (-.2310, .0060, .003), (-.2330, 0)], 'laton', c=(0, .0440, 0), seg=26); a.placa([(-.2060, .0500, .002), (-.2180, .0500, .002), (-.2160, .0740, .002), (-.2080, .0740, .002)], .0060, 'laton', bisel=.0010)
    # --- miras ---
    a.barre([(0, .1040, .0560), (0, .1180, .0640), (0, .1340, .0600), (0, .1440, .0500), (0, .1520, .0470)], rect(-.0028, -.0016, .0028, .0016, .0006), 'laton', arriba=(0, 0, 1), suave=5, escala=lambda t: 1.4 - .5 * t)
    a.solido(circ(0, .1620, .0105, 32), .0445, .0490, 'laton', eje='z', bisel=.0010, huecos=[circ(0, .1620, .0078, 30)])
    a.barre([(0, .1000, -.1120), (0, .1160, -.1500), (0, .1220, -.2200), (0, .1390, -.2950), (0, .1580, -.3300)], rect(-.0018, -.0014, .0018, .0014, .0005), 'laton', arriba=(1, 0, 0), suave=5); a.bola((0, .1620, -.3320), .0032, 'yema', seg=16)
    a.punto('boca', 0, YC, -.4030); a.punto('mira', 0, .1620, .0468); a.punto('guion', 0, .1620, -.3320); a.punto('perno', 0, 0, 0)
    return a

if __name__ == '__main__': corre('alborada', disena)
