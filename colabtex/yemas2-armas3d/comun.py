"""Lo que se repite en las armas: el mango (igual en todas, para que la mano
derecha quede siempre bien puesta), el guardamonte, el gatillo y unos adornos."""
from taller import *

R = .298; C, S = math.cos(R), math.sin(R)
g = lambda s, f, *r: (-s * S - f * C, s * C - f * S, *r)      # del mango (subir, adelante) a (z, y)
CACHA = [(-.0560, -.0165, .005), (-.0560, .0160, .005), (-.030, .0152, .03), (-.010, .0166, .03), (.018, .0148, .02), (.0335, .0150, .006), (.0370, -.0140, .007), (.022, -.0165, .015), (-.004, -.0195, .03), (-.040, -.0172, .03)]

def mango(a, cacha='baquelita', arm='pavon', med='laton', dibujo='huevo'):
    a.placa([g(-.0665, -.0215, .003), g(-.0665, .0200, .003), g(-.040, .0198, .03), g(-.012, .0212, .03), g(.020, .0192, .02), g(.046, .021, .003), g(.0535, -.0270, .004), g(.030, -.0215, .02), g(-.004, -.0240, .03), g(-.045, -.0212, .03)], .0205, arm, bisel=.0022, pasos=3)
    for q in (-1, 1):
        a.solido([g(*k) for k in CACHA], 0, .0058, cacha, bisel=.0040, pasos=4, paso=12).escala(x=q).mueve(q * .0098)
        if dibujo == 'huevo': z, y = g(-.010, -.0015); a.solido(huevo(z, y, .0072, giro_=R), 0, .0012, med, bisel=.0005).escala(x=q).mueve(q * .0152)
        if dibujo == 'rayas' and LOD.fino:
            for i in range(9): z, y = g(-.040 + i * .0075, -.001); a.caja((0, 0, 0), (.0011, .0022, .024), cacha, bisel=.0005, r=.001).gira('x', -math.degrees(R)).mueve(q * .0156, y, z).chica()
        for s, f in ((-.047, -.003), (.0265, .0035)): z, y = g(s, f); a.tornillo((q * .0154, y, z), .0030, q, med, ang=40 + s * 900)
    a.placa([g(-.0700, -.0205, .002), g(-.0700, .0190, .002), g(-.0660, .0190, .001), g(-.0660, -.0205, .001)], .0190, med, bisel=.0012)

def guarda(a, mat='pavon', ancho=.0098):
    a.placa([(-.022, .052, .006), (-.0265, .026, .012), (-.040, .0175, .010), (-.066, .0168, .009), (-.0815, .0300, .012), (-.0865, .0520, .003)], ancho, mat, bisel=.0016, pasos=3, huecos=[[(-.0275, .049, .003), (-.0315, .0285, .010), (-.0425, .0215, .008), (-.064, .0208, .007), (-.0765, .0320, .010), (-.0795, .049, .003)]])

def gatillo(a, mat='laton'):
    a.hueso('gatillo', (0, .0535, -.0445))
    a.placa([(-.0400, .0545, .001), (-.0495, .0545, .001), (-.0515, .0460, .006), (-.0508, .0370, .008), (-.0560, .0275, .0015), (-.0530, .0262, .0012), (-.0465, .0345, .008), (-.0448, .0450, .006)], .0072, mat, 'gatillo', bisel=.0014, pasos=3)
    a.punto('gatillo', 0, .034, -.053); a.punto('eje', 0, C, -S)

def dientes(a0, b0, r, n, hondo=.18):
    """Contorno de una rueda dentada."""
    r1 = r * (1 - hondo); out = []
    for i in range(n):
        for t, q in ((-.27, r1), (-.17, r), (.17, r), (.27, r1)): w = 2 * math.pi * (i + t) / n; out.append((a0 + q * math.cos(w), b0 + q * math.sin(w)))
    return out

def bala(a, p, r=.0042, largo=.030, mat='laton', punta='cobre', hueso='bala', eje_=(0, 0, -1)):
    """Un cartucho apuntando a -z con la vaina atrás."""
    x, y, z = p; a.torno([(largo * .45, 0), (largo * .45, r, .0004), (largo * .40, r, .0002), (largo * .385, r * .86), (largo * .36, r * .99), (-largo * .16, r * .96, .002), (-largo * .26, r * .70, .002), (-largo * .34, r * .70), (-largo * .34, 0)], mat, hueso, (x, y, z), seg=18)
    a.torno([(-largo * .30, 0), (-largo * .30, r * .64), (-largo * .42, r * .62, .006), (-largo * .55, r * .30, .004), (-largo * .60, 0)], punta, hueso, (x, y, z), seg=18)

def doblada(a, cont, grosor, radio, y, mat, hueso='raiz', huecos=(), **k):
    """Una chapa plana (z a lo largo, u de lado a lado) enrollada sobre un caño a la altura `y`."""
    p = a.solido([(q[0], q[1], *q[2:]) for q in cont], 0, grosor, mat, hueso, 'z', huecos=huecos, paso=6, **k); v = p.v; t = v[:, 1] / radio; r = radio + v[:, 2]; z = v[:, 0].copy()
    p.v = np.c_[r * np.sin(t), y + r * np.cos(t), z]
    if _vol(p) < 0: p.f = [q[::-1] for q in p.f]
    return p
from taller import _volumen as _vol
