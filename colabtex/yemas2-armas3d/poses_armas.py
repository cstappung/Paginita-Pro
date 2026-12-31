"""Qué tomas necesita cada arma (la cuenta está en poses.py)."""
import sys
P_ = sys.modules.get('poses') or sys.modules['__main__']
V, MP, HM, np = P_.V, P_.MP, P_.HM, P_.np
gesto = HM.gesto
ABIERTA = gesto([(0, 8, 5)] * 4, (2, 0, -2, -4), ((0, 0, 0), (8, 0, 0), (6, 0, 0)))
SUAVE = gesto([(20, 20, 10)] * 4, (3, 0, -2, -4), ((0, 0, 0), (10, 0, 0), (10, 0, 0)))
PALMA = gesto([(14, 20, 12), (12, 20, 12), (12, 22, 14), (14, 24, 16)], (6, 1, -4, -10), ((-10, -6, 0), (8, 0, 0), (10, 0, 0)))

def pistola(H, T):
    P, A, s = P_.derecha(H, T)
    s['apoyo'] = P_.pose(H, *MP.sosten(H, P, A))
    c = T.campo((-.1, -.18, -.12), (.1, .09, .12), solo=('cargador',)); o = T.o('cargador')
    s['carga'] = P_.pose(H, *P_.toma(H, c, (.25, .30, -.92), (-.90, -.30, -.30), MP.EJE * -.058 + V(-.045, -.02, .06), (1, 0, -.2), SUAVE, hunde=.003), 'cargador', o)
    s['empuja'] = P_.pose(H, *P_.toma(H, c, (.30, .22, -.93), (-.12, -.98, -.18), (-.012, -.13, .075), (0, 1, 0), PALMA, cierra=(), dedo_gordo=False), 'cargador', o)
    k = T.campo((-.08, .04, -.18), (.08, .16, .1), solo=('corredera',)); s['tira'] = P_.pose(H, *P_.toma(H, k, (.93, .10, -.35), (-.10, .98, .20), (-.075, .135, .040), (0, -1, 0), gesto([(18, 30, 20)] * 4, (3, 0, -2, -4), ((0, 0, 0), (10, 0, 0), (10, 0, 0))), hunde=.002), 'corredera', T.o('corredera')); return s


# ---------- piezas comunes ----------
GANCHO = gesto([(14, 34, 24)] * 4, (3, 0, -2, -4), ((0, 0, 0), (10, 0, 0), (10, 0, 0)))
YEMAS = gesto([(18, 26, 14), (16, 26, 14), (18, 28, 16), (24, 32, 20)], (3, 0, -3, -7), ((10, 0, 0), (6, 0, 0), (6, 0, 0)))

def una(v): v = V(*v); return v / np.linalg.norm(v)
def agarra(H, T, h, c, dedos, dorso, G=SUAVE, al=.085, solo=None, lejos=.040, hunde=.002, espejo=True, caja=.13, sin=(), origen=None, fija=None, gordo=True, quieta=False, cierra=(0, 1, 2, 3)):
    """La mano llega con la palma mirando a `c`: `al` es a qué distancia de la
    muñeca queda lo que se toma (.085 la palma, .13 los dedos, .16 las yemas).
    `fija`: el hueso gira pero la mano no (una manivela)."""
    a, b, c = una(dedos), una(dorso), V(*c); b = una(b - a * (a @ b)); lo, hi = c - caja, c + caja
    s = T.campo(lo, hi, solo=solo, sin=sin); p = c + b * lejos - a * al
    r = P_.pose(H, *P_.toma(H, s, a, b, p, None if quieta else -b, G, espejo, hunde=hunde, tope=.055, dedo_gordo=gordo, cierra=cierra), h, T.o(h) if origen is None and h != 'raiz' else (0, 0, 0) if origen is None else origen)
    if fija is not None: r['g'] = [int(round(x * 1e4)) for x in V(*fija) - V(*T.o(h))]
    return r

def cuna(H, T, y, z, h='raiz', dedos=(.55, .15, -.80), dorso=(-.35, -.93, 0), sin=('cargador',)):
    """La izquierda acuna un guardamanos desde abajo; `y` es la cara de abajo."""
    return agarra(H, T, h, (0, y, z), dedos, dorso, sin=sin, hunde=.003)
def der(H, T): return P_.derecha(H, T)[2]
def desplaza(p, v): return {**p, 'h': 'raiz', 'p': [int(round(a + b * 1e4)) for a, b in zip(p['p'], v)]}
def refleja(p): x, y, z, w = p['q']; return {**p, 'p': [-p['p'][0], *p['p'][1:]], 'q': [x, -y, -z, w]}
PERILLA_IZQ = dict(dedos=(.35, .25, -.90), dorso=(-.85, .45, -.20), G=GANCHO, al=.118)

# ---------- cada una ----------
def batidora(H, T):
    s = der(H, T); s['apoyo'] = cuna(H, T, .062, -.175)
    s['carga'] = agarra(H, T, 'cargador', (-.120, .076, -.062), (.15, .35, -.92), (-.20, -.92, -.33), solo=('cargador',))
    s['tira'] = agarra(H, T, 'cerrojo', (-.045, .100, -.048), **PERILLA_IZQ); return s

def revuelta(H, T):
    s = der(H, T); s['apoyo'] = cuna(H, T, .046, -.215, 'bomba', sin=('cargador', 'cartucho'))
    o = V(*T.o('cartucho')); q = V(0, .0655, -.180)
    s['carga'] = agarra(H, T, 'cartucho', (0, .056, -.176), (.80, .22, -.56), (-.05, -.96, -.26), YEMAS, al=.140, solo=('cartucho',), lejos=.030)
    s['mete'] = desplaza(s['carga'], o + V(0, .030, -.066) - q); return s

def omelet(H, T):
    s = der(H, T); s['apoyo'] = cuna(H, T, .058, -.235)
    s['carga'] = agarra(H, T, 'cargador', (0, -.020, -.128), (.42, .25, -.87), (-.88, -.30, -.36), solo=('cargador',))
    s['tira'] = agarra(H, T, 'cerrojo', (.020, .108, -.0667), (.88, -.20, -.42), (.10, .97, -.20), GANCHO, al=.105); return s

def merengue(H, T):
    s = der(H, T); s['apoyo'] = agarra(H, T, 'raiz', (0, .036, -.110), (.30, .22, -.93), (-.80, -.25, .54), sin=('cargador',))
    s['carga'] = agarra(H, T, 'cargador', (0, -.135, .046), (.35, .30, -.88), (-.55, -.80, -.25), solo=('cargador',))
    s['tira'] = agarra(H, T, 'cerrojo', (0, .124, -.032), (.84, .02, -.54), (-.10, .98, -.18), GANCHO, al=.120); return s

def benedictina(H, T):
    s = der(H, T); s['apoyo'] = cuna(H, T, .056, -.265)
    s['carga'] = agarra(H, T, 'cargador', (-.012, -.022, -.140), (.60, .20, -.77), (-.50, -.85, -.15), solo=('cargador',))
    s['tira'] = agarra(H, T, 'palanca', (-.030, .1175, -.070), **PERILLA_IZQ); return s

def codorniz(H, T):
    P, A, s = P_.derecha(H, T); s['apoyo'] = P_.pose(H, *MP.sosten(H, P, A))
    s['canon'] = agarra(H, T, 'basculante', (0, .070, -.150), (.55, .20, -.80), (-.45, -.89, 0), sin=('cargador',))
    s['carga'] = agarra(H, T, 'cargador', (0, .088, .006), (.80, .52, -.30), (-.25, -.16, .95), al=.128, lejos=.034, solo=('cargador',)); return s

def docena(H, T):
    s = der(H, T); s['apoyo'] = cuna(H, T, .052, -.245, sin=('cargador', 'caja', 'cinta'))
    s['tapa'] = agarra(H, T, 'tapa', (0, .135, -.005), (.70, -.10, -.70), (-.10, .99, -.10), al=.105)
    s['carga'] = agarra(H, T, 'caja', (-.040, -.002, -.140), (.50, .18, -.84), (-.72, -.66, -.20), solo=('caja',))
    s['cinta'] = agarra(H, T, 'cinta', (-.044, .085, -.100), (.62, .42, -.66), (-.76, .20, -.62), YEMAS, al=.145, lejos=.030, solo=('cinta',))
    s['tiraDer'] = agarra(H, T, 'cerrojo', (.045, .080, -.080), (-.30, .22, -.92), (.86, .42, -.20), GANCHO, al=.118, espejo=False); return s

def poche(H, T):
    s = der(H, T); s['apoyo'] = cuna(H, T, .048, -.240)
    s['carga'] = agarra(H, T, 'cargador', (0, .014, -.130), (.45, .22, -.86), (-.35, -.93, -.05), al=.100, solo=('cargador',))
    s['perilla'] = agarra(H, T, 'cerrojo', (.050, .062, .050), (-.35, .30, -.88), (.72, -.66, -.20), GANCHO, al=.128, espejo=False, sin=('raiz',)); return s

def volcan(H, T):
    s = der(H, T); s['apoyo'] = cuna(H, T, .046, -.180, 'canones')
    s['carga'] = agarra(H, T, 'carga1', (0, .118, -.062), (.80, .42, -.42), (-.35, .10, .93), al=.118, solo=('carga1', 'carga2')); return s

def fotonica(H, T):
    P, A, s = P_.derecha(H, T); s['apoyo'] = P_.pose(H, *MP.sosten(H, P, A))
    s['tira'] = agarra(H, T, 'palanca', (-.030, .100, .023), (.78, .34, -.52), (-.60, .60, .52), YEMAS, al=.140, lejos=.030, solo=('palanca',))
    s['carga'] = agarra(H, T, 'cargador', (0, .131, -.018), (.78, -.18, -.60), (-.18, .96, -.20), al=.112, solo=('cargador',)); return s

def alborada(H, T):
    s = der(H, T); s['apoyo'] = cuna(H, T, .028, -.165)
    s['jaula'] = agarra(H, T, 'jaula', (0, .122, -.060), (.78, -.10, -.60), (-.10, .98, -.16), al=.115, solo=('jaula',))
    s['carga'] = agarra(H, T, 'corazon', (0, .114, -.062), (.60, -.15, -.78), (-.25, .95, -.20), al=.112, solo=('corazon',))
    s['tira'] = agarra(H, T, 'manivela', (-.053, .121, .032), (.66, .20, -.72), (-.55, .78, -.28), YEMAS, al=.128, lejos=.030, solo=('manivela',), fija=(-.053, .115, .032)); return s

def burbujera(H, T):
    s = der(H, T); s['apoyo'] = cuna(H, T, .029, -.150)
    s['carga'] = agarra(H, T, 'cargador', (-.0575, .1430, -.035), (.45, .30, -.84), (-.86, .30, -.42), al=.100, solo=('cargador',))
    s['tira'] = agarra(H, T, 'cargador', (-.0730, .1620, -.035), (.72, .10, -.68), (-.40, .88, -.25), YEMAS, al=.130, lejos=.030, solo=('cargador',), fija=(-.0575, .1430, -.035)); return s

def centella(H, T):
    s = der(H, T); s['apoyo'] = cuna(H, T, .039, -.155)
    s['carga'] = agarra(H, T, 'cargador', (-.037, .101, -.060), (.40, .28, -.87), (-.88, .20, -.42), al=.100, solo=('cargador',))
    s['tira'] = agarra(H, T, 'manivela', (-.053, .121, .032), (.66, .20, -.72), (-.55, .78, -.28), YEMAS, al=.128, lejos=.030, solo=('manivela',), fija=(-.053, .115, .032)); return s

def sarten(H, T):
    P, A, s = P_.derecha(H, T); G = [list(q) for q in A]
    for k in range(3): G[k] = [max(0, G[3 + k][0] - 20), 2, 0]
    c = T.campo((-.07, -.13, -.14), (.07, .14, .10)); MP.cierra(H, G, P, c, (0,)); p = P_.pose(H, P, G); return dict(gatillo=p, aprieta=p, fuera=p, izq=refleja(p))

COSTADO = dict(dedos=(.38, .10, -.92), dorso=(-.92, -.05, -.38))
def duro(H, T): return dict(apoyo=agarra(H, T, 'raiz', (-.021, 0, 0), **COSTADO, al=.098, caja=.09))
def gallina(H, T): return dict(apoyo=agarra(H, T, 'raiz', (-.010, .030, 0), (.50, .16, -.85), (-.62, -.76, -.20), al=.095, sin=('alaIzq', 'alaDer', 'pataIzq', 'pataDer', 'llave')))
def botella(H, T): return dict(apoyo=agarra(H, T, 'raiz', (-.029, -.030, 0), **COSTADO, al=.090))

RECETAS = {f.__name__: f for f in (batidora, revuelta, omelet, merengue, benedictina, codorniz, docena, poche, volcan, fotonica, alborada, burbujera, centella, sarten)}
RECETAS['cascarita'] = pistola
COSAS = {f.__name__: f for f in (duro, gallina, botella)}
RECETAS.update(COSAS)
