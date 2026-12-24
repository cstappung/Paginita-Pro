"""Qué tomas necesita cada arma (la cuenta está en poses.py)."""
import sys
P_ = sys.modules.get('poses') or sys.modules['__main__']
V, MP, HM, np = P_.V, P_.MP, P_.HM, P_.np
gesto = HM.gesto
ABIERTA = gesto([(0, 8, 5)] * 4, (2, 0, -2, -4), ((0, 0, 0), (8, 0, 0), (6, 0, 0)))
SUAVE = gesto([(20, 20, 10)] * 4, (3, 0, -2, -4), ((0, 0, 0), (10, 0, 0), (10, 0, 0)))
PALMA = gesto([(14, 20, 12), (12, 20, 12), (12, 22, 14), (14, 24, 16)], (6, 1, -4, -10), ((-10, -6, 0), (8, 0, 0), (10, 0, 0)))

def pistola(H, T):
    P, A, s = P_.derecha(H, T); todo = T.campo((-.12, -.14, -.14), (.09, .15, .13), sin=()); m = MP.malla_puesta(H, P, A)
    s['apoyo'] = P_.pose(H, *P_.toma(H, lambda p: np.minimum(m(p), todo(p)), (.37, -.27, -.88), (-.86, -.10, -.36), (-.052, .012, .064), (1, 0, -.35), ABIERTA, hunde=.003, meta=V(-.022, .040, -.052)))
    c = T.campo((-.1, -.18, -.12), (.1, .09, .12), solo=('cargador',)); o = T.o('cargador')
    s['carga'] = P_.pose(H, *P_.toma(H, c, (.25, .30, -.92), (-.90, -.30, -.30), MP.EJE * -.058 + V(-.045, -.02, .06), (1, 0, -.2), SUAVE, hunde=.003), 'cargador', o)
    s['empuja'] = P_.pose(H, *P_.toma(H, c, (.30, .22, -.93), (-.12, -.98, -.18), (-.012, -.13, .075), (0, 1, 0), PALMA, cierra=(), dedo_gordo=False), 'cargador', o)
    k = T.campo((-.08, .04, -.18), (.08, .16, .1), solo=('corredera',)); s['tira'] = P_.pose(H, *P_.toma(H, k, (.93, .10, -.35), (-.10, .98, .20), (-.075, .135, .040), (0, -1, 0), gesto([(18, 30, 20)] * 4, (3, 0, -2, -4), ((0, 0, 0), (10, 0, 0), (10, 0, 0))), hunde=.002), 'corredera', T.o('corredera')); return s

RECETAS = dict(cascarita=pistola)
